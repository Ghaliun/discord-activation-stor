import { Request, Response } from "express";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "mghaliun#55";

export function adminLoginHandler(req: Request, res: Response) {
  const { password } = req.body;

  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ success: false, message: "كلمة المرور غير صحيحة" });
  }

  res.cookie("admin_session", "true", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  });

  return res.json({ success: true, message: "تم تسجيل الدخول" });
}

export function checkAdminSession(req: Request, res: Response, next: Function) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }
  next();
}
