import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";

export default function Home() {
  const [freeUsername, setFreeUsername] = useState("");
  const [freeDiscordId, setFreeDiscordId] = useState("");
  const [paidUsername, setPaidUsername] = useState("");
  const [paidDiscordId, setPaidDiscordId] = useState("");
  const [loading, setLoading] = useState(false);

  const activateFree = trpc.activation.activateFree.useMutation();
  const requestInstant = trpc.activation.requestInstantInterview.useMutation();

  const handleFreeActivation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!freeUsername || !freeDiscordId) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }

    setLoading(true);
    try {
      const result = await activateFree.mutateAsync({
        discordUsername: freeUsername,
        discordId: freeDiscordId,
      });

      if (result.success) {
        toast.success(result.message);
        setFreeUsername("");
        setFreeDiscordId("");
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء التفعيل");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleInstantRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paidUsername || !paidDiscordId) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }

    setLoading(true);
    try {
      const result = await requestInstant.mutateAsync({
        discordUsername: paidUsername,
        discordId: paidDiscordId,
      });

      if (result.success) {
        toast.success(result.message);
        toast.info(result.ticketInstructions);
        setPaidUsername("");
        setPaidDiscordId("");
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("حدث خطأ أثناء إنشاء الطلب");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900" dir="rtl">
      {/* Header */}
      <header className="border-b border-orange-500 bg-black/50 backdrop-blur">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">NM</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">No Mercy Town</h1>
              <p className="text-orange-500 text-sm">متجر التفعيل</p>
            </div>
          </div>
          <Link href="/rules">
            <Button variant="outline" className="border-orange-500 text-orange-500 hover:bg-orange-500/10">
              الشروط والقوانين
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">
              مرحباً بك في متجر التفعيل
            </h2>
            <p className="text-gray-400 text-lg">
              اختر طريقة التفعيل المناسبة للحصول على الوصول الفوري
            </p>
          </div>

          {/* Activation Options */}
          <Tabs defaultValue="free" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-black/50 border border-orange-500/20">
              <TabsTrigger value="free" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
                تفعيل مجاني
              </TabsTrigger>
              <TabsTrigger value="instant" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
                مقابلة فورية
              </TabsTrigger>
            </TabsList>

            {/* Free Activation */}
            <TabsContent value="free" className="mt-8">
              <Card className="bg-black/50 border-orange-500/30 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-white">تفعيل مجاني</CardTitle>
                  <CardDescription className="text-gray-400">
                    احصل على رتبة Visitor مباشرة بدون أي تكاليف
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleFreeActivation} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="free-username" className="text-white">
                        اسم المستخدم في Discord
                      </Label>
                      <Input
                        id="free-username"
                        placeholder="مثال: UserName#1234"
                        value={freeUsername}
                        onChange={(e) => setFreeUsername(e.target.value)}
                        className="bg-gray-900/50 border-orange-500/30 text-white placeholder:text-gray-600"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="free-discord-id" className="text-white">
                        Discord ID
                      </Label>
                      <Input
                        id="free-discord-id"
                        placeholder="أيدك في Discord (أرقام فقط)"
                        value={freeDiscordId}
                        onChange={(e) => setFreeDiscordId(e.target.value)}
                        className="bg-gray-900/50 border-orange-500/30 text-white placeholder:text-gray-600"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2"
                    >
                      {loading ? "جاري التفعيل..." : "تفعيل الآن"}
                    </Button>
                  </form>

                  <div className="mt-6 p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                    <p className="text-gray-300 text-sm">
                      <span className="text-orange-500 font-bold">ملاحظة:</span> سيتم إضافتك تلقائياً إلى السيرفر برتبة Visitor
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Instant Interview */}
            <TabsContent value="instant" className="mt-8">
              <Card className="bg-black/50 border-orange-500/30 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-white">مقابلة فورية</CardTitle>
                  <CardDescription className="text-gray-400">
                    احصل على رتبة المقابلة الفورية بعد فتح تكيت
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleInstantRequest} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="instant-username" className="text-white">
                        اسم المستخدم في Discord
                      </Label>
                      <Input
                        id="instant-username"
                        placeholder="مثال: UserName#1234"
                        value={paidUsername}
                        onChange={(e) => setPaidUsername(e.target.value)}
                        className="bg-gray-900/50 border-orange-500/30 text-white placeholder:text-gray-600"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="instant-discord-id" className="text-white">
                        Discord ID
                      </Label>
                      <Input
                        id="instant-discord-id"
                        placeholder="أيدك في Discord (أرقام فقط)"
                        value={paidDiscordId}
                        onChange={(e) => setPaidDiscordId(e.target.value)}
                        className="bg-gray-900/50 border-orange-500/30 text-white placeholder:text-gray-600"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2"
                    >
                      {loading ? "جاري الإنشاء..." : "فتح تكيت الآن"}
                    </Button>
                  </form>

                  <div className="mt-6 space-y-3">
                    <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                      <p className="text-gray-300 text-sm">
                        <span className="text-orange-500 font-bold">💰 السعر: 5 دولار</span>
                      </p>
                      <p className="text-gray-300 text-sm mt-2">
                        <span className="text-orange-500 font-bold">💳 طريقة الدفع:</span> عن طريق التكيت
                      </p>
                      <p className="text-gray-400 text-sm mt-3">
                        بعد ملء النموذج، افتح تكيت في قناة #support وأخبر الفريق برقم الطلب والمبلغ المطلوب
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-orange-500/20 bg-black/50 mt-12 py-6">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          <p>© 2026 No Mercy Town. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
}
