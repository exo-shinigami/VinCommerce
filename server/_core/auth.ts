import type { Request } from "express";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { COOKIE_NAME } from "../../shared/const";
import { verifyToken } from "./authRouter";

export async function authenticateRequest(req: Request): Promise<User | null> {
  try {
    // Get token from cookie
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) {
      return null;
    }

    // Verify token
    const payload = await verifyToken(token);
    if (!payload) {
      return null;
    }

    // Get user from database
    const user = await db.getUserById(payload.userId);
    return user;
  } catch {
    return null;
  }
}
