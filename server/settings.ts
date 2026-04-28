import { Request, Response } from "express";
import bcrypt from "bcrypt";

export async function getSettingsHandler(req: Request, res: Response) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }

  try {
    const db = (req as any).db;
    if (!db) {
      return res.status(500).json({ success: false, message: "قاعدة البيانات غير متاحة" });
    }

    // Get all settings
    const [settings] = await db.execute(
      "SELECT `key`, `value` FROM adminSettings"
    );

    return res.json(settings);
  } catch (error) {
    console.error("[Settings] Error fetching settings:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحميل الإعدادات" });
  }
}

export async function updatePasswordHandler(req: Request, res: Response) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }

  try {
    const { oldPassword, newPassword } = req.body;
    const db = (req as any).db;

    if (!db) {
      return res.status(500).json({ success: false, message: "قاعدة البيانات غير متاحة" });
    }

    // Get current password from settings
    const [settings] = await db.execute(
      "SELECT `value` FROM adminSettings WHERE `key` = 'admin_password_hash'"
    );

    if (!settings || settings.length === 0) {
      return res.status(400).json({ success: false, message: "كلمة المرور الحالية غير موجودة" });
    }

    const currentHash = (settings as any)[0].value;

    // Verify old password
    const isValid = await bcrypt.compare(oldPassword, currentHash);
    if (!isValid) {
      return res.status(401).json({ success: false, message: "كلمة المرور الحالية غير صحيحة" });
    }

    // Hash new password
    const newHash = await bcrypt.hash(newPassword, 10);

    // Update password
    await db.execute(
      "UPDATE adminSettings SET `value` = ? WHERE `key` = 'admin_password_hash'",
      [newHash]
    );

    return res.json({ success: true, message: "تم تحديث كلمة المرور بنجاح" });
  } catch (error) {
    console.error("[Settings] Error updating password:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحديث كلمة المرور" });
  }
}

export async function addStaffHandler(req: Request, res: Response) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }

  try {
    const { username, password, role } = req.body;
    const db = (req as any).db;

    if (!db) {
      return res.status(500).json({ success: false, message: "قاعدة البيانات غير متاحة" });
    }

    // Validate input
    if (!username || !password || !role) {
      return res.status(400).json({ success: false, message: "البيانات غير كاملة" });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Add staff member
    await db.execute(
      "INSERT INTO staff (username, passwordHash, role, isActive) VALUES (?, ?, ?, 1)",
      [username, passwordHash, role]
    );

    return res.json({ success: true, message: "تم إضافة الموظف بنجاح" });
  } catch (error: any) {
    console.error("[Settings] Error adding staff:", error);
    if (error.message.includes("Duplicate entry")) {
      return res.status(400).json({ success: false, message: "اسم المستخدم موجود بالفعل" });
    }
    return res.status(500).json({ success: false, message: "خطأ في إضافة الموظف" });
  }
}

export async function getStaffHandler(req: Request, res: Response) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }

  try {
    const db = (req as any).db;
    if (!db) {
      return res.status(500).json({ success: false, message: "قاعدة البيانات غير متاحة" });
    }

    // Get all staff members
    const [staff] = await db.execute(
      "SELECT id, username, role, isActive, createdAt FROM staff"
    );

    return res.json(staff);
  } catch (error) {
    console.error("[Settings] Error fetching staff:", error);
    return res.status(500).json({ success: false, message: "خطأ في تحميل الموظفين" });
  }
}

export async function deleteStaffHandler(req: Request, res: Response) {
  const adminSession = req.cookies?.admin_session;
  if (!adminSession) {
    return res.status(401).json({ success: false, message: "غير مصرح" });
  }

  try {
    const staffId = req.params.id || req.body?.staffId;
    const db = (req as any).db;

    if (!db || !staffId) {
      return res.status(400).json({ success: false, message: "بيانات غير صحيحة" });
    }

    // Delete staff member
    await db.execute("DELETE FROM staff WHERE id = ?", [parseInt(staffId)]);

    return res.json({ success: true, message: "تم حذف الموظف بنجاح" });
  } catch (error) {
    console.error("[Settings] Error deleting staff:", error);
    return res.status(500).json({ success: false, message: "خطأ في حذف الموظف" });
  }
}
