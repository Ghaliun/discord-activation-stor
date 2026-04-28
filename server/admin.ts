import { Request, Response } from "express";
import bcrypt from "bcrypt";

export async function adminLoginHandler(req: Request, res: Response) {
  const { username, password } = req.body;
  const db = (req as any).db;

  if (!db) {
    return res.status(500).json({ success: false, message: "قاعدة البيانات غير متاحة" });
  }

  try {
    // Check if it's the default admin login
    if (username === "admin" && password === "mghaliun#55") {
      res.cookie("admin_session", JSON.stringify({ username: "admin", role: "admin" }), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
      });
      return res.json({ success: true, message: "تم تسجيل الدخول", role: "admin" });
    }

    // Check staff table
    const [staff] = await db.execute(
      "SELECT id, username, passwordHash, role FROM staff WHERE username = ? AND isActive = 1",
      [username]
    );

    if (!staff || staff.length === 0) {
      return res.status(401).json({ success: false, message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
    }

    const staffMember = (staff as any)[0];
    const isPasswordValid = await bcrypt.compare(password, staffMember.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
    }

    res.cookie("admin_session", JSON.stringify({ username, role: staffMember.role, staffId: staffMember.id }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.json({ success: true, message: "تم تسجيل الدخول", role: staffMember.role });
  } catch (error) {
    console.error("[Admin] Login error:", error);
    return res.status(500).json({ success: false, message: "خطأ في تسجيل الدخول" });
  }
}

export function checkAdminSession(req: Request, res: Response, next: Function) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }
  next();
}

export function checkAdminRole(req: Request, res: Response, next: Function) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }

  try {
    const session = JSON.parse(adminSession);
    if (session.role !== "admin") {
      return res.status(403).json({ success: false, message: "ليس لديك صلاحيات كافية" });
    }
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "جلسة غير صحيحة" });
  }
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
    return res.status(500).json({ success: false, message: "خطأ في تحميل الطلبات" });
  }
}

export async function assignRoleHandler(req: Request, res: Response) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }

  try {
    const session = JSON.parse(adminSession);
    if (session.role !== "admin") {
      return res.status(403).json({ success: false, message: "ليس لديك صلاحيات كافية" });
    }

    const { activationId, action } = req.body;
    const db = (req as any).db;

    if (!db || !activationId || !action) {
      return res.status(400).json({ success: false, message: "بيانات غير صحيحة" });
    }

    // Convert action to status
    const status = action === "approve" ? "active" : "failed";

    // Update activation status
    await db.execute(
      "UPDATE activations SET status = ? WHERE id = ?",
      [status, parseInt(activationId)]
    );

    return res.json({ success: true, message: "تم تحديث الحالة" });
  } catch (error) {
    console.error("[Admin] Error assigning role:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحديث الحالة" });
  }
}
