import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { Link } from "wouter";

interface Activation {
  id: number;
  discordUsername: string;
  discordId: string;
  activationType: "free" | "paid";
  status: "pending" | "active" | "failed";
  createdAt: string;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const [activations, setActivations] = useState<Activation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedActivation, setSelectedActivation] = useState<Activation | null>(null);
  const [userRole, setUserRole] = useState<string>("user");

  useEffect(() => {
    // Check user role from session
    const sessionCookie = document.cookie
      .split("; ")
      .find((row) => row.startsWith("admin_session="));
    
    if (sessionCookie) {
      try {
        const cookieValue = sessionCookie.split("=")[1];
        const decodedValue = decodeURIComponent(cookieValue);
        const session = JSON.parse(decodedValue);
        console.log("Session:", session);
        setUserRole(session.role || "user");
      } catch (e) {
        console.error("Failed to parse session:", e);
      }
    } else {
      console.log("No admin_session cookie found");
    }

    fetchActivations();
  }, []);

  const fetchActivations = async () => {
    try {
      const response = await fetch("/api/admin/activations", {
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (response.status === 401) {
        setLocation("/admin/login");
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setActivations(data);
      }
    } catch (error) {
      toast.error("خطأ في تحميل البيانات");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (activationId: number) => {
    try {
      const response = await fetch("/api/admin/assign-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ activationId, status: "active" }),
      });

      if (response.ok) {
        toast.success("تم قبول الطلب");
        fetchActivations();
        setSelectedActivation(null);
      } else {
        toast.error("خطأ في قبول الطلب");
      }
    } catch (error) {
      toast.error("خطأ في الاتصال");
    }
  };

  const handleReject = async (activationId: number) => {
    try {
      const response = await fetch("/api/admin/assign-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ activationId, status: "failed" }),
      });

      if (response.ok) {
        toast.success("تم رفض الطلب");
        fetchActivations();
        setSelectedActivation(null);
      } else {
        toast.error("خطأ في رفض الطلب");
      }
    } catch (error) {
      toast.error("خطأ في الاتصال");
    }
  };

  const handleLogout = () => {
    document.cookie = "admin_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    setLocation("/admin/login");
    toast.success("تم تسجيل الخروج");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 p-4" dir="rtl">
      {/* Header */}
      <header className="border-b border-orange-500 bg-black/50 backdrop-blur mb-6 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">لوحة التحكم</h1>
            <p className="text-orange-500 text-sm">إدارة الطلبات والتفعيلات</p>
          </div>
          <div className="flex gap-2">
            {userRole === "admin" && (
              <Link href="/admin/settings">
                <Button
                  variant="outline"
                  className="border-orange-500 text-orange-500 hover:bg-orange-500/10"
                >
                  الإعدادات
                </Button>
              </Link>
            )}
            <Button
              onClick={handleLogout}
              variant="outline"
              className="border-orange-500 text-orange-500 hover:bg-orange-500/10"
            >
              تسجيل الخروج
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <div className="bg-black/50 border border-orange-500/30 rounded-lg p-6 backdrop-blur">
            <h2 className="text-2xl font-bold text-white mb-6">الطلبات</h2>

            {isLoading ? (
              <p className="text-gray-400 text-center py-8">جاري التحميل...</p>
            ) : activations.length === 0 ? (
              <p className="text-gray-400 text-center py-8">لا توجد طلبات</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {activations.map((activation) => (
                  <div
                    key={activation.id}
                    onClick={() => setSelectedActivation(activation)}
                    className={`p-4 rounded-lg border cursor-pointer transition ${
                      selectedActivation?.id === activation.id
                        ? "border-orange-500 bg-orange-500/10"
                        : "border-orange-500/30 bg-gray-900/50 hover:border-orange-500/60"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-bold">{activation.discordUsername}</p>
                        <p className="text-gray-400 text-sm">ID: {activation.discordId}</p>
                        <p className="text-gray-500 text-xs mt-1">
                          {activation.activationType === "free" ? "تفعيل مجاني" : "مقابلة فورية"}
                        </p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`inline-block px-3 py-1 rounded text-xs font-bold ${
                            activation.status === "pending"
                              ? "bg-yellow-500/20 text-yellow-400"
                              : activation.status === "active"
                              ? "bg-green-500/20 text-green-400"
                              : "bg-red-500/20 text-red-400"
                          }`}
                        >
                          {activation.status === "pending"
                            ? "قيد الانتظار"
                            : activation.status === "active"
                            ? "تم"
                            : "مرفوض"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div>
          {selectedActivation ? (
            <div className="bg-black/50 border border-orange-500/30 rounded-lg p-6 backdrop-blur sticky top-4">
              <h3 className="text-xl font-bold text-white mb-4">تفاصيل الطلب</h3>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-gray-400 text-sm">اسم المستخدم</p>
                  <p className="text-white font-bold">{selectedActivation.discordUsername}</p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm">Discord ID</p>
                  <p className="text-white font-bold">{selectedActivation.discordId}</p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm">نوع التفعيل</p>
                  <p className="text-white font-bold">
                    {selectedActivation.activationType === "free" ? "تفعيل مجاني" : "مقابلة فورية"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm">التاريخ</p>
                  <p className="text-white font-bold">
                    {new Date(selectedActivation.createdAt).toLocaleDateString("ar-SA")}
                  </p>
                </div>
              </div>

              {selectedActivation.status === "pending" && (
                <div className="space-y-3">
                  <Button
                    onClick={() => handleApprove(selectedActivation.id)}
                    className="w-full bg-green-500 hover:bg-green-600 text-white font-bold"
                  >
                    ✓ قبول الطلب
                  </Button>
                  <Button
                    onClick={() => handleReject(selectedActivation.id)}
                    className="w-full bg-red-500 hover:bg-red-600 text-white font-bold"
                  >
                    ✕ رفض الطلب
                  </Button>
                </div>
              )}

              {selectedActivation.status !== "pending" && (
                <div className="p-3 rounded-lg bg-gray-900/50 border border-orange-500/30">
                  <p className="text-gray-400 text-sm text-center">
                    {selectedActivation.status === "active"
                      ? "تم قبول هذا الطلب"
                      : "تم رفض هذا الطلب"}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-black/50 border border-orange-500/30 rounded-lg p-6 backdrop-blur sticky top-4">
              <p className="text-gray-400 text-center">اختر طلباً لعرض التفاصيل</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
