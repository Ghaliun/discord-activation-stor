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


export async function getActivationsHandler(req: Request, res: Response) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }

  try {
    const db = (req as any).db;
    if (!db) {
      return res.status(500).json({ success: false, message: "قاعدة البيانات غير متاحة" });
    }

    // Query activations directly
    const [activations] = await db.execute(
      "SELECT id, discordUsername, discordId, activationType, status, createdAt FROM activations ORDER BY createdAt DESC"
    );

    return res.json(activations);
  } catch (error) {
    console.error("[Admin] Error fetching activations:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحميل البيانات" });
  }
}

export async function assignRoleHandler(req: Request, res: Response) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }

  try {
    const { activationId } = req.body;
    const db = (req as any).db;

    if (!db) {
      return res.status(500).json({ success: false, message: "قاعدة البيانات غير متاحة" });
    }

    // Update status to active
    await db.execute(
      "UPDATE activations SET status = 'active' WHERE id = ?",
      [activationId]
    );

    return res.json({ success: true, message: "تم إسناد الرتبة بنجاح" });
  } catch (error) {
    console.error("[Admin] Error assigning role:", error);
    return res.status(500).json({ success: false, message: "خطأ في إسناد الرتبة" });
  }
}
