import { ObjectId } from "mongodb";
import { getCollection } from "../config/database.js";
import { AdminAllowedEmailDoc, UserDoc } from "../models/types.js";

export const ADMIN_ALLOWED_EMAILS_COLLECTION = "adminAllowedEmails";

export function normalizeAdminEmail(email: string): string {
  return String(email || "").trim().toLowerCase();
}

let indexInitialized = false;
let migrationDone = false;

export async function ensureAdminAllowedEmailsIndexes(): Promise<void> {
  if (indexInitialized) return;
  const col = await getCollection<any>(ADMIN_ALLOWED_EMAILS_COLLECTION);
  await col.dropIndex("uniq_emailHash").catch(() => {});
  await col.deleteMany({ email: { $exists: false } }).catch(() => {});
  await col.createIndex({ email: 1 }, { unique: true, name: "uniq_email" });
  indexInitialized = true;
}

/**
 * Idempotent migration:
 * If adminAllowedEmails has no active email entries, register existing active
 * admin users so existing owners are never locked out.
 */
export async function ensureInitialAdminAllowedEmails(): Promise<void> {
  await ensureAdminAllowedEmailsIndexes();
  if (migrationDone) return;

  const col = await getCollection<AdminAllowedEmailDoc>(ADMIN_ALLOWED_EMAILS_COLLECTION);
  const existingCount = await col.countDocuments({ status: "active", email: { $exists: true } });
  if (existingCount > 0) {
    migrationDone = true;
    return;
  }

  const usersCol = await getCollection<UserDoc>("users");
  const existingAdmins = await usersCol
    .find({
      isStaff: true,
      roles: "admin",
      isActive: { $ne: false },
    })
    .project({ _id: 1, email: 1 })
    .toArray();

  const now = new Date();
  for (const adminUser of existingAdmins) {
    if (!adminUser.email) continue;
    const email = normalizeAdminEmail(adminUser.email);
    const creatorId =
      adminUser._id && ObjectId.isValid(String(adminUser._id))
        ? new ObjectId(String(adminUser._id))
        : adminUser._id || null;

    await col.updateOne(
      { email },
      {
        $setOnInsert: {
          email,
          status: "active",
          createdBy: creatorId,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
  }

  migrationDone = true;
}

export async function isAdminEmailAllowed(email: string): Promise<boolean> {
  await ensureInitialAdminAllowedEmails();
  const normalized = normalizeAdminEmail(email);
  const col = await getCollection<AdminAllowedEmailDoc>(ADMIN_ALLOWED_EMAILS_COLLECTION);
  const match = await col.findOne({ email: normalized, status: "active" });
  return Boolean(match);
}
