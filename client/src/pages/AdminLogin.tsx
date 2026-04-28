import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      toast.error("الرجاء ملء جميع الحقول");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Login response:", data);
        console.log("Cookies after login:", document.cookie);
        toast.success("تم تسجيل الدخول");
        // Wait a bit for cookie to be set
        setTimeout(() => setLocation("/admin/dashboard"), 500);
      } else {
        const data = await response.json();
        console.error("Login failed:", data);
        toast.error(data.message || "اسم المستخدم أو كلمة المرور غير صحيحة");
      }
    } catch (error) {
      toast.error("حدث خطأ في الاتصال");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-500 rounded-lg flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">NM</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">No Mercy Town</h1>
          <p className="text-orange-500">لوحة التحكم</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="bg-black/50 border border-orange-500/30 rounded-lg p-8 backdrop-blur">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">تسجيل الدخول</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">اسم المستخدم</label>
              <Input
                type="text"
                placeholder="أدخل اسم المستخدم"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-gray-900 border-orange-500/30 text-white placeholder:text-gray-500"
                disabled={isLoading}
              />
              <p className="text-gray-500 text-xs mt-1">المدير: admin</p>
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">كلمة المرور</label>
              <Input
                type="password"
                placeholder="أدخل كلمة المرور"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-gray-900 border-orange-500/30 text-white placeholder:text-gray-500"
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 rounded-lg"
              disabled={isLoading}
            >
              {isLoading ? "جاري التحقق..." : "دخول"}
            </Button>
          </div>

          <div className="mt-6 pt-6 border-t border-orange-500/30">
            <p className="text-gray-500 text-sm text-center">
              هذه لوحة تحكم خاصة للإدارة فقط
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
