import assert from "node:assert/strict";
import http from "node:http";
import { Duplex } from "node:stream";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import { verifyToken } from "../src/utils/jwt.js";

class MockSocket extends Duplex {
  chunks: Buffer[] = [];
  remoteAddress = "127.0.0.1";
  _read() {}
  _write(chunk: any, _encoding: string, callback: () => void) {
    this.chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    callback();
  }
}

async function invokeApp(
  method: string,
  url: string,
  body?: Record<string, any>,
  headers: Record<string, string> = {},
): Promise<{ status: number; headers: http.OutgoingHttpHeaders; bodyText: string }> {
  const socket = new MockSocket();
  const req = new http.IncomingMessage(socket as any);
  req.method = method;
  req.url = url;
  const payloadStr = body ? JSON.stringify(body) : undefined;
  req.headers = {
    host: "localhost:5001",
    ...headers,
    ...(payloadStr ? { "content-type": "application/json", "content-length": String(Buffer.byteLength(payloadStr)) } : {}),
  };

  if (payloadStr) {
    req.push(payloadStr);
  }
  req.push(null);

  const res = new http.ServerResponse(req);
  res.assignSocket(socket as any);

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };
    const origEnd = res.end.bind(res);
    (res as any).end = (...args: any[]) => {
      const out = origEnd(...args);
      setImmediate(done);
      return out;
    };
    res.on("finish", done);
    res.on("error", reject);
    (app as any)(req, res);
  });

  const raw = Buffer.concat(socket.chunks).toString("utf-8");
  const splitIdx = raw.indexOf("\r\n\r\n");
  const bodyText = splitIdx >= 0 ? raw.slice(splitIdx + 4) : raw;

  return {
    status: res.statusCode,
    headers: res.getHeaders(),
    bodyText,
  };
}

async function runSecurityTests() {
  let passed = 0;
  const check = async (name: string, fn: () => Promise<void>) => {
    await fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  };

  // 1. JWT alg=none and wrong-secret rejection
  await check("Reject unsigned alg=none JWT", async () => {
    const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(JSON.stringify({ userId: "1", email: "admin@rightangle.design", roles: ["admin"], isStaff: true })).toString("base64url");
    const unsigned = `${header}.${payload}.`;
    assert.equal(verifyToken(unsigned), null);
  });

  await check("Reject JWT signed with wrong secret", async () => {
    const forged = jwt.sign({ userId: "1", email: "admin@rightangle.design", roles: ["admin"], isStaff: true }, "wrong-secret");
    assert.equal(verifyToken(forged), null);
  });

  // 2. Forged Google login (email-only & unsigned JWT)
  await check("Reject email-only POST /api/auth/google without verified token", async () => {
    const res = await invokeApp("POST", "/api/auth/google", { email: "rightangle011@gmail.com" });
    assert.equal(res.status, 401);
  });

  await check("Reject unsigned JWT credential in POST /api/auth/google", async () => {
    const fakeJwt = jwt.sign({ email: "rightangle011@gmail.com", email_verified: true }, "attacker-secret");
    const res = await invokeApp("POST", "/api/auth/google", { credential: fakeJwt, email: "rightangle011@gmail.com" });
    assert.equal(res.status, 401);
  });

  // 3. Deny-by-default unauthenticated access to protected endpoints
  const protectedEndpoints: Array<[string, string]> = [
    ["GET", "/api/cms/overview"],
    ["PATCH", "/api/cms/homepage"],
    ["GET", "/api/clients"],
    ["GET", "/api/clients/logins"],
    ["GET", "/api/leads"],
    ["GET", "/api/finance/overview"],
    ["GET", "/api/dashboard/overview"],
    ["GET", "/api/settings"],
    ["PATCH", "/api/settings"],
    ["PUT", "/api/admin/settings/contact"],
    ["GET", "/api/admin/security/allowed-emails"],
    ["GET", "/api/notifications"],
    ["PATCH", "/api/notifications/read-all"],
    ["GET", "/api/media/drive-status"],
    ["POST", "/api/media/upload"],
    ["POST", "/api/media/bulk-delete"],
    ["GET", "/api/projects"],
    ["POST", "/api/projects"],
    ["GET", "/api/portal/me"],
    ["GET", "/api/favorites"],
    ["GET", "/api/team"],
    ["GET", "/api/vendors"],
  ];

  for (const [method, path] of protectedEndpoints) {
    await check(`Unauthenticated ${method} ${path} returns 401`, async () => {
      const res = await invokeApp(method, path);
      assert.equal(res.status, 401, `Expected 401 for ${method} ${path}, got ${res.status}`);
    });
  }

  // 4. OAuth callback CSRF state protection
  await check("Reject /api/media/oauth-callback without state", async () => {
    const res = await invokeApp("GET", "/api/media/oauth-callback?code=fake-code");
    assert.equal(res.status, 403);
  });

  await check("Reject /api/media/oauth-callback with forged state", async () => {
    const forgedState = jwt.sign({ purpose: "drive_oauth" }, "wrong-secret");
    const res = await invokeApp("GET", `/api/media/oauth-callback?code=fake-code&state=${encodeURIComponent(forgedState)}`);
    assert.equal(res.status, 403);
  });

  // 5. Public signup disabled
  await check("POST /api/auth/signup returns 403", async () => {
    const res = await invokeApp("POST", "/api/auth/signup", { email: "attacker@example.com", password: "Password123!" });
    assert.equal(res.status, 403);
  });

  // 6. Security headers & Cache-Control on sensitive routes
  await check("Security headers & no-store Cache-Control on /api/auth/me", async () => {
    const res = await invokeApp("GET", "/api/auth/me");
    assert.equal(res.headers["x-content-type-options"], "nosniff");
    assert.ok(String(res.headers["cache-control"] || "").includes("no-store"));
    assert.equal(res.headers["x-powered-by"], undefined);
  });

  console.log(`\nALL ${passed} SECURITY TESTS PASSED.`);
}

runSecurityTests().catch((err) => {
  console.error("SECURITY TEST FAILED:", err);
  process.exit(1);
});
