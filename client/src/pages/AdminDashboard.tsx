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
    // Fetch user session from server
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/admin/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          console.log("Session data:", data);
          setUserRole(data.role || "user");
        } else {
          console.error("Session check failed");
          setLocation("/admin/login");
        }
      } catch (error) {
        console.error("Failed to fetch session:", error);
        setLocation("/admin/login");
      }
    };

    fetchSession();
    fetchActivations();
  }, [setLocation]);

  const fetchActivations = async () => {
    try {
      const response = await fetch("/api/admin/activations", {
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setActivations(data);
      } else if (response.status === 401) {
        setLocation("/admin/login");
      }
    } catch (error) {
      console.error("Failed to fetch activations:", error);
      toast.error("فشل تحميل الطلبات");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      const response = await fetch("/api/admin/assign-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ activationId: id, action: "approve" }),
      });

      if (response.ok) {
        toast.success("تم قبول الطلب");
        fetchActivations();
      } else {
        const data = await response.json();
        toast.error(data.message || "فشل قبول الطلب");
      }
    } catch (error) {
      console.error("Error approving activation:", error);
      toast.error("حدث خطأ");
    }
  };

  const handleReject = async (id: number) => {
    try {
      const response = await fetch("/api/admin/assign-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ activationId: id, action: "reject" }),
      });

      if (response.ok) {
        toast.success("تم رفض الطلب");
        fetchActivations();
      } else {
        const data = await response.json();
        toast.error(data.message || "فشل رفض الطلب");
      }
    } catch (error) {
      console.error("Error rejecting activation:", error);
      toast.error("حدث خطأ");
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "include",
      });
      setLocation("/admin/login");
      toast.success("تم تسجيل الخروج");
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error("فشل تسجيل الخروج");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 p-6" dir="rtl">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white">لوحة التحكم</h1>
            <p className="text-orange-500 mt-2">إدارة الطلبات والتفعيلات</p>
          </div>
          <div className="flex gap-4">
            {userRole === "admin" && (
              <Link href="/admin/settings">
                <Button className="bg-orange-500 hover:bg-orange-600 text-white">
                  الإعدادات
                </Button>
              </Link>
            )}
            <Button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              تسجيل الخروج
            </Button>
          </div>
        </div>

        {/* Activations Table */}
        <div className="bg-black/50 border border-orange-500/30 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-orange-500/30 bg-black/80">
                  <th className="px-6 py-4 text-right text-orange-500 font-semibold">
                    اسم المستخدم
                  </th>
                  <th className="px-6 py-4 text-right text-orange-500 font-semibold">
                    Discord ID
                  </th>
                  <th className="px-6 py-4 text-right text-orange-500 font-semibold">
                    نوع التفعيل
                  </th>
                  <th className="px-6 py-4 text-right text-orange-500 font-semibold">
                    الحالة
                  </th>
                  <th className="px-6 py-4 text-right text-orange-500 font-semibold">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody>
                {activations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-400">
                      {isLoading ? "جاري التحميل..." : "لا توجد طلبات"}
                    </td>
                  </tr>
                ) : (
                  activations.map((activation) => (
                    <tr
                      key={activation.id}
                      className="border-b border-orange-500/10 hover:bg-orange-500/5 transition"
                    >
                      <td className="px-6 py-4 text-white">
                        {activation.discordUsername}
                      </td>
                      <td className="px-6 py-4 text-gray-300 font-mono text-sm">
                        {activation.discordId}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            activation.activationType === "free"
                              ? "bg-green-500/20 text-green-400"
                              : "bg-blue-500/20 text-blue-400"
                          }`}
                        >
                          {activation.activationType === "free"
                            ? "مجاني"
                            : "مدفوع"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            activation.status === "active"
                              ? "bg-green-500/20 text-green-400"
                              : activation.status === "failed"
                              ? "bg-red-500/20 text-red-400"
                              : "bg-yellow-500/20 text-yellow-400"
                          }`}
                        >
                          {activation.status === "active"
                            ? "نشط"
                            : activation.status === "failed"
                            ? "فشل"
                            : "قيد الانتظار"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {activation.status === "pending" && (
                            <>
                              <Button
                                onClick={() => handleApprove(activation.id)}
                                className="bg-green-600 hover:bg-green-700 text-white text-sm"
                              >
                                قبول
                              </Button>
                              <Button
                                onClick={() => handleReject(activation.id)}
                                className="bg-red-600 hover:bg-red-700 text-white text-sm"
                              >
                                رفض
                              </Button>
                            </>
                          )}
                          {activation.status !== "pending" && (
                            <span className="text-gray-500 text-sm">
                              {activation.status === "active"
                                ? "تم القبول"
                                : "تم الرفض"}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
