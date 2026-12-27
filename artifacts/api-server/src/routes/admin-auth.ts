import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, adminTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { rateLimit } from "express-rate-limit";
import { sessionCookieName, sessionCookieSecure, sessionSameSite } from "../lib/session-config";

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Try again later." },
});

router.post("/auth/login", loginLimiter, async (req, res): Promise<void> => {
  const rawUsername = typeof req.body?.username === "string" ? req.body.username : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const username = rawUsername.trim();

  if (!username || !password || username.length > 255 || password.length > 1024) {
    res.status(400).json({ error: "Username and password required" });
    return;
  }

  const [admin] = await db
    .select()
    .from(adminTable)
    .where(eq(adminTable.username, username));
  const valid = admin ? await bcrypt.compare(password, admin.passwordHash) : false;
  if (!admin || !valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  await new Promise<void>((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });
  req.session.adminId = admin.id;
  await new Promise<void>((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
  });
  res.json({ success: true, username: admin.username });
});

router.post("/auth/logout", (req, res, next): void => {
  req.session.destroy((err) => {
    if (err) {
      next(err);
      return;
    }
    res.clearCookie(sessionCookieName, {
      path: "/",
      httpOnly: true,
      secure: sessionCookieSecure,
      sameSite: sessionSameSite,
    });
    res.json({ success: true });
  });
});

router.get("/auth/me", (req, res): void => {
  if (req.session?.adminId) {
    res.json({ authenticated: true, adminId: req.session.adminId });
    return;
  }
  res.status(401).json({ authenticated: false });
});

export default router;
