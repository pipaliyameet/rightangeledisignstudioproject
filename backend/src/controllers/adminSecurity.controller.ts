import { Request, Response, NextFunction } from "express";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getCollection } from "../config/database.js";
import { ActivityLogDoc, AdminAllowedEmailDoc, UserDoc } from "../models/types.js";
import { sendSuccess, sendError } from "../utils/response.js";
import {
  ADMIN_ALLOWED_EMAILS_COLLECTION,
  ensureInitialAdminAllowedEmails,
  normalizeAdminEmail,
} from "../utils/adminEmailSecurity.js";
import { revokeUserSessions } from "../utils/session.js";
import { invalidateAuthUserCache } from "../middleware/auth.middleware.js";

const addAllowedEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, "Please enter a valid email address.")
    .max(254, "Email address is too long.")
    .email("Please enter a valid email address."),
});

export async function listAllowedAdminEmails(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await ensureInitialAdminAllowedEmails();

    const col = await getCollection<AdminAllowedEmailDoc>(ADMIN_ALLOWED_EMAILS_COLLECTION);
    const usersCol = await getCollection<UserDoc>("users");

    const docs = await col.find({ status: "active" }).sort({ createdAt: -1 }).toArray();

    const creatorIds = Array.from(
      new Set(docs.map((d) => (d.createdBy ? String(d.createdBy) : "")).filter(Boolean)),
    );
    const creatorObjectIds = creatorIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    const creators =
      creatorObjectIds.length > 0
        ? await usersCol
            .find({ _id: { $in: creatorObjectIds as any } })
            .project({ _id: 1, fullName: 1 })
            .toArray()
        : [];
    const creatorNameMap = new Map<string, string>(
      creators.map((c) => [String(c._id), c.fullName || "Studio Admin"]),
    );

    const items = docs.map((doc) => {
      const creatorId = doc.createdBy ? String(doc.createdBy) : null;
      return {
        id: String(doc._id),
        email: doc.email,
        status: doc.status,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
        createdBy: creatorId,
        creatorName: creatorId ? creatorNameMap.get(creatorId) || "Studio Admin" : "System Migration",
      };
    });

    return sendSuccess(res, {
      items,
      total: items.length,
      isRecoveryProtected: items.length <= 1,
    });
  } catch (err) {
    next(err);
  }
}

export async function addAllowedAdminEmail(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await ensureInitialAdminAllowedEmails();

    const parsed = addAllowedEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(
        res,
        parsed.error.issues[0]?.message || "Please enter a valid email address.",
        400,
        "VALIDATION_ERROR",
      );
    }

    const email = normalizeAdminEmail(parsed.data.email);
    const col = await getCollection<AdminAllowedEmailDoc>(ADMIN_ALLOWED_EMAILS_COLLECTION);

    const existing = await col.findOne({ email });
    if (existing) {
      return sendError(
        res,
        "This email is already authorized in the admin allowlist.",
        409,
        "DUPLICATE_ENTRY",
      );
    }

    const now = new Date();
    const creatorId =
      req.user?.id && ObjectId.isValid(req.user.id)
        ? new ObjectId(req.user.id)
        : req.user?.id || null;

    const doc: AdminAllowedEmailDoc = {
      email,
      status: "active",
      createdBy: creatorId,
      createdAt: now,
      updatedAt: now,
    };

    try {
      const result = await col.insertOne(doc as any);

      // If a user account with this email already exists (e.g. previously signed in as a client),
      // promote it to admin so it can immediately sign in to the studio admin panel.
      const usersCol = await getCollection<UserDoc>("users");
      const existingUser = await usersCol.findOne({ email });
      if (existingUser && (!existingUser.isStaff || !existingUser.roles?.includes("admin"))) {
        const promotedRoles = Array.from(
          new Set([...(existingUser.roles || []).filter((r) => r !== "client"), "admin"]),
        ) as UserDoc["roles"];
        await usersCol.updateOne(
          { _id: existingUser._id as any },
          {
            $set: {
              isStaff: true,
              roles: promotedRoles,
              title: existingUser.title && existingUser.title !== "Client" ? existingUser.title : "Studio Admin",
              isActive: true,
              updatedAt: now,
            },
          },
        );
        invalidateAuthUserCache(String(existingUser._id));
      }

      const activityCol = await getCollection<ActivityLogDoc>("activityLogs");
      await activityCol.insertOne({
        projectId: null,
        actorId: req.user?.id || null,
        actorLabel: req.user?.fullName || "Studio Admin",
        action: "Added Allowed Admin Email",
        entity: "security",
        entityId: String(result.insertedId),
        entityTitle: "Admin Email Allowlist",
        detail: `Authorized admin email: ${email}`,
        createdAt: now,
      });

      return sendSuccess(
        res,
        {
          item: {
            id: String(result.insertedId),
            email,
            status: "active",
            createdAt: now,
            updatedAt: now,
            createdBy: creatorId ? String(creatorId) : null,
            creatorName: req.user?.fullName || "Studio Admin",
          },
        },
        "Authorized admin email added.",
        201,
      );
    } catch (insertErr: any) {
      if (insertErr?.code === 11000) {
        return sendError(
          res,
          "This email is already authorized in the admin allowlist.",
          409,
          "DUPLICATE_ENTRY",
        );
      }
      throw insertErr;
    }
  } catch (err) {
    next(err);
  }
}

export async function removeAllowedAdminEmail(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await ensureInitialAdminAllowedEmails();

    const { id } = req.params;
    if (!id || !ObjectId.isValid(id)) {
      return sendError(res, "Invalid allowed email entry ID.", 400, "INVALID_ID");
    }

    const col = await getCollection<AdminAllowedEmailDoc>(ADMIN_ALLOWED_EMAILS_COLLECTION);
    const targetId = new ObjectId(id);
    const target = await col.findOne({ _id: targetId as any });

    if (!target) {
      return sendError(res, "Allowed email entry not found.", 404, "NOT_FOUND");
    }

    const activeCount = await col.countDocuments({ status: "active" });
    if (activeCount <= 1) {
      return sendError(
        res,
        "Cannot remove the final remaining allowed admin email. Add another authorized email first to avoid locking out admin recovery.",
        400,
        "LAST_RECOVERY_ACCOUNT",
      );
    }

    await col.deleteOne({ _id: targetId as any });

    // Immediately demote to client & revoke active admin sessions for any staff user matching this removed email
    const usersCol = await getCollection<UserDoc>("users");
    const removedEmailNorm = normalizeAdminEmail(target.email);
    const matchingUsers = await usersCol
      .find({ email: removedEmailNorm, isStaff: true })
      .project({ _id: 1 })
      .toArray();

    if (matchingUsers.length > 0) {
      await usersCol.updateMany(
        { email: removedEmailNorm, isStaff: true },
        {
          $set: {
            isStaff: false,
            roles: ["client"],
            title: "Client",
            updatedAt: new Date(),
          },
        },
      );
    }

    for (const staffUser of matchingUsers) {
      const uid = String(staffUser._id);
      await revokeUserSessions(uid, "Removed from allowed admin emails");
      invalidateAuthUserCache(uid);
    }

    const now = new Date();
    const activityCol = await getCollection<ActivityLogDoc>("activityLogs");
    await activityCol.insertOne({
      projectId: null,
      actorId: req.user?.id || null,
      actorLabel: req.user?.fullName || "Studio Admin",
      action: "Removed Allowed Admin Email",
      entity: "security",
      entityId: String(targetId),
      entityTitle: "Admin Email Allowlist",
      detail: `Removed allowed admin email (${target.email}) and revoked matching active sessions`,
      createdAt: now,
    });

    return sendSuccess(
      res,
      { id: String(targetId), removed: true },
      "Authorized admin email removed and matching sessions revoked.",
    );
  } catch (err) {
    next(err);
  }
}
