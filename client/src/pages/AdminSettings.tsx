import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface Staff {
  id: number;
  username: string;
  role: "admin" | "moderator" | "staff";
  isActive: number;
  createdAt: string;
}

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState<"password" | "staff">("password");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [newStaffUsername, setNewStaffUsername] = useState("");
  const [newStaffPassword, setNewStaffPassword] = useState("");
  const [newStaffRole, setNewStaffRole] = useState<"moderator" | "staff">("staff");

  useEffect(() => {
    if (activeTab === "staff") {
      fetchStaff();
    }
  }, [activeTab]);

  const fetchStaff = async () => {
    try {
      const response = await fetch("/api/admin/staff", {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setStaff(data);
      }
    } catch (error) {
      toast.error("خطأ في تحميل الموظفين");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error("كلمات المرور غير متطابقة");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/settings/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      if (response.ok) {
        toast.success("تم تحديث كلمة المرور بنجاح");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const data = await response.json();
        toast.error(data.message || "خطأ في تحديث كلمة المرور");
      }
    } catch (error) {
      toast.error("خطأ في الاتصال");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newStaffUsername || !newStaffPassword) {
      toast.error("البيانات غير كاملة");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          username: newStaffUsername,
          password: newStaffPassword,
          role: newStaffRole,
        }),
      });

      if (response.ok) {
        toast.success("تم إضافة الموظف بنجاح");
        setNewStaffUsername("");
        setNewStaffPassword("");
        setNewStaffRole("staff");
        fetchStaff();
      } else {
        const data = await response.json();
        toast.error(data.message || "خطأ في إضافة الموظف");
      }
    } catch (error) {
      toast.error("خطأ في الاتصال");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteStaff = async (staffId: number) => {
    if (!confirm("هل تريد حذف هذا الموظف؟")) return;

    try {
      const response = await fetch(`/api/admin/staff/${staffId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ staffId }),
      });

      if (response.ok) {
        toast.success("تم حذف الموظف بنجاح");
        fetchStaff();
      } else {
        toast.error("خطأ في حذف الموظف");
      }
    } catch (error) {
      toast.error("خطأ في الاتصال");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 p-4" dir="rtl">
      {/* Header */}
      <header className="border-b border-orange-500 bg-black/50 backdrop-blur mb-6 rounded-lg p-4">
        <h1 className="text-3xl font-bold text-white">الإعدادات</h1>
        <p className="text-orange-500 text-sm">إدارة كلمة المرور والموظفين</p>
      </header>

      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab("password")}
          className={`px-6 py-2 rounded-lg font-bold transition ${
            activeTab === "password"
              ? "bg-orange-500 text-white"
              : "bg-gray-900 text-gray-400 hover:bg-gray-800"
          }`}
        >
          تغيير كلمة المرور
        </button>
        <button
          onClick={() => setActiveTab("staff")}
          className={`px-6 py-2 rounded-lg font-bold transition ${
            activeTab === "staff"
              ? "bg-orange-500 text-white"
              : "bg-gray-900 text-gray-400 hover:bg-gray-800"
          }`}
        >
          إدارة الموظفين
        </button>
      </div>

      {/* Password Tab */}
      {activeTab === "password" && (
        <div className="max-w-md mx-auto">
          <div className="bg-black/50 border border-orange-500/30 rounded-lg p-6 backdrop-blur">
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  كلمة المرور الحالية
                </label>
                <Input
                  type="password"
                  placeholder="أدخل كلمة المرور الحالية"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="bg-gray-900 border-orange-500/30 text-white"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  كلمة المرور الجديدة
                </label>
                <Input
                  type="password"
                  placeholder="أدخل كلمة المرور الجديدة"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="bg-gray-900 border-orange-500/30 text-white"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  تأكيد كلمة المرور
                </label>
                <Input
                  type="password"
                  placeholder="أعد إدخال كلمة المرور الجديدة"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-gray-900 border-orange-500/30 text-white"
                  disabled={isLoading}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold"
                disabled={isLoading}
              >
                {isLoading ? "جاري التحديث..." : "تحديث كلمة المرور"}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Staff Tab */}
      {activeTab === "staff" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Staff Form */}
          <div className="lg:col-span-1">
            <div className="bg-black/50 border border-orange-500/30 rounded-lg p-6 backdrop-blur">
              <h3 className="text-xl font-bold text-white mb-4">إضافة موظف</h3>
              <form onSubmit={handleAddStaff} className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    اسم المستخدم
                  </label>
                  <Input
                    type="text"
                    placeholder="اسم المستخدم"
                    value={newStaffUsername}
                    onChange={(e) => setNewStaffUsername(e.target.value)}
                    className="bg-gray-900 border-orange-500/30 text-white"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    كلمة المرور
                  </label>
                  <Input
                    type="password"
                    placeholder="كلمة المرور"
                    value={newStaffPassword}
                    onChange={(e) => setNewStaffPassword(e.target.value)}
                    className="bg-gray-900 border-orange-500/30 text-white"
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    الدور
                  </label>
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value as "moderator" | "staff")}
                    className="w-full bg-gray-900 border border-orange-500/30 text-white rounded px-3 py-2"
                    disabled={isLoading}
                  >
                    <option value="staff">موظف (قبول/رفض)</option>
                    <option value="moderator">مشرف (صلاحيات أكثر)</option>
                  </select>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold"
                  disabled={isLoading}
                >
                  {isLoading ? "جاري الإضافة..." : "إضافة موظف"}
                </Button>
              </form>
            </div>
          </div>

          {/* Staff List */}
          <div className="lg:col-span-2">
            <div className="bg-black/50 border border-orange-500/30 rounded-lg p-6 backdrop-blur">
              <h3 className="text-xl font-bold text-white mb-4">الموظفين</h3>
              {staff.length === 0 ? (
                <p className="text-gray-400 text-center py-8">لا توجد موظفين</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {staff.map((member) => (
                    <div
                      key={member.id}
                      className="p-4 rounded-lg border border-orange-500/30 bg-gray-900/50 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-white font-bold">{member.username}</p>
                        <p className="text-gray-400 text-sm">
                          {member.role === "admin"
                            ? "مدير"
                            : member.role === "moderator"
                            ? "مشرف"
                            : "موظف"}
                        </p>
                      </div>
                      <Button
                        onClick={() => handleDeleteStaff(member.id)}
                        variant="outline"
                        className="border-red-500 text-red-500 hover:bg-red-500/10"
                      >
                        حذف
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
