import { ClerkExpressRequireAuth, StrictAuthProp } from "@clerk/clerk-sdk-node";
import { Request, Response, NextFunction } from "express";
import { db } from "../config/database.js";
import { usersTable } from "../db/schema.js";
import { eq } from "drizzle-orm";

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request extends StrictAuthProp {
      user?: typeof usersTable.$inferSelect;
    }
  }
}

export const requireAuth = ClerkExpressRequireAuth({
  // options if needed
});

export const syncUser = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.auth || !req.auth.userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const clerkId = req.auth.userId;

  try {
    // Check if user exists locally
    let [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId)).limit(1);

    if (!user) {
      // Lazy creation
      // Note: In production, we might want to fetch email from Clerk API here
      // For now, we'll use a placeholder or derived email if not critical
      // OR better: use Clerk Webhooks to create users reliably with all data.
      // Here we just ensure the record exists to satisfy FK constraints.
      [user] = await db
        .insert(usersTable)
        .values({
          clerkId,
          email: `${clerkId}@clerk.placeholder`, // We'd need to fetch the real one
        })
        .returning();
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};