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

  useEffect(() => {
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

  const handleAssignRole = async (activationId: number) => {
    try {
      const response = await fetch("/api/admin/assign-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ activationId }),
      });

      if (response.ok) {
        toast.success("تم إسناد الرتبة بنجاح");
        fetchActivations();
        setSelectedActivation(null);
      } else {
        toast.error("خطأ في إسناد الرتبة");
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
            <Link href="/admin/settings">
              <Button
                variant="outline"
                className="border-orange-500 text-orange-500 hover:bg-orange-500/10"
              >
                الإعدادات
              </Button>
            </Link>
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
            <h2 className="text-2xl font-bold text-white mb-4">الطلبات</h2>

            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-400">جاري التحميل...</p>
              </div>
            ) : activations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400">لا توجد طلبات</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {activations.map((activation) => (
                  <div
                    key={activation.id}
                    onClick={() => setSelectedActivation(activation)}
                    className={`p-4 rounded-lg border cursor-pointer transition ${
                      selectedActivation?.id === activation.id
                        ? "border-orange-500 bg-orange-500/10"
                        : "border-orange-500/30 bg-gray-900/50 hover:bg-gray-900"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-bold">{activation.discordUsername}</p>
                        <p className="text-gray-400 text-sm">{activation.discordId}</p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`inline-block px-3 py-1 rounded text-sm font-bold ${
                            activation.status === "active"
                              ? "bg-green-500/20 text-green-400"
                              : activation.status === "pending"
                              ? "bg-yellow-500/20 text-yellow-400"
                              : "bg-red-500/20 text-red-400"
                          }`}
                        >
                          {activation.status === "active"
                            ? "تم"
                            : activation.status === "pending"
                            ? "قيد الانتظار"
                            : "فشل"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-1">
          {selectedActivation ? (
            <div className="bg-black/50 border border-orange-500/30 rounded-lg p-6 backdrop-blur">
              <h3 className="text-xl font-bold text-white mb-4">تفاصيل الطلب</h3>

              <div className="space-y-4">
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
                    {selectedActivation.activationType === "free" ? "مجاني" : "مقابلة فورية"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm">الحالة</p>
                  <p
                    className={`font-bold ${
                      selectedActivation.status === "active"
                        ? "text-green-400"
                        : selectedActivation.status === "pending"
                        ? "text-yellow-400"
                        : "text-red-400"
                    }`}
                  >
                    {selectedActivation.status === "active"
                      ? "تم"
                      : selectedActivation.status === "pending"
                      ? "قيد الانتظار"
                      : "فشل"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm">التاريخ</p>
                  <p className="text-white font-bold">
                    {new Date(selectedActivation.createdAt).toLocaleDateString("ar-SA")}
                  </p>
                </div>

                {selectedActivation.status === "pending" && (
                  <Button
                    onClick={() => handleAssignRole(selectedActivation.id)}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold mt-4"
                  >
                    إسناد الرتبة
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-black/50 border border-orange-500/30 rounded-lg p-6 backdrop-blur text-center">
              <p className="text-gray-400">اختر طلباً لعرض التفاصيل</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
