import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Rules() {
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
              <p className="text-orange-500 text-sm">الشروط والقوانين</p>
            </div>
          </div>
          <Link href="/">
            <Button variant="outline" className="border-orange-500 text-orange-500 hover:bg-orange-500/10">
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto bg-black/50 border border-orange-500/30 rounded-lg p-8 backdrop-blur">
          <h2 className="text-3xl font-bold text-white mb-8 border-b border-orange-500/30 pb-4">
            شروط وقوانين متجر التفعيل
          </h2>

          <div className="space-y-6 text-gray-300">
            {/* Section 1 */}
            <section>
              <h3 className="text-xl font-bold text-orange-500 mb-3">1. التفعيل المجاني</h3>
              <p className="mb-2">
                التفعيل المجاني يمنح المستخدم رتبة "Visitor" في السيرفر بشكل فوري وتلقائي بعد ملء البيانات المطلوبة.
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>التفعيل المجاني مجاني تماماً ولا يتطلب أي دفع</li>
                <li>يتم إسناد الرتبة تلقائياً عند التفعيل</li>
                <li>لا يمكن استرجاع الرتبة بعد الحصول عليها</li>
              </ul>
            </section>

            {/* Section 2 */}
            <section>
              <h3 className="text-xl font-bold text-orange-500 mb-3">2. المقابلة الفورية</h3>
              <p className="mb-2">
                خدمة المقابلة الفورية تتطلب فتح تكيت في السيرفر والتواصل مع فريق الإدارة للموافقة على الطلب.
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>يتم إنشاء طلب المقابلة الفورية بعد ملء النموذج</li>
                <li>يجب فتح تكيت في قناة #support لإكمال العملية</li>
                <li>الموافقة على الطلب تتم من قبل فريق الإدارة</li>
                <li>بعد الموافقة، يتم إسناد رتبة "مقابلة فورية" تلقائياً</li>
              </ul>
            </section>

            {/* Section 3 - CRITICAL */}
            <section className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
              <h3 className="text-xl font-bold text-orange-500 mb-3">
                ⚠️ 3. سياسة عدم الاسترجاع (NO REFUND POLICY)
              </h3>
              <p className="mb-3 font-bold text-orange-400">
                جميع الخدمات غير قابلة للاسترجاع بأي حال من الأحوال
              </p>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>بمجرد الحصول على الرتبة، لا يمكن استرجاعها أو استرجاع أي مبالغ مالية</li>
                <li>لا يوجد استثناءات لهذه السياسة تحت أي ظرف من الظروف</li>
                <li>المستخدم يقبل هذه الشروط بالكامل عند التفعيل</li>
                <li>الإدارة غير مسؤولة عن أي تغييرات مستقبلية على الخدمات</li>
                <li>في حالة حذف الحساب أو الرتبة، لا يحق المطالبة باسترجاع أي شيء</li>
              </ul>
            </section>

            {/* Section 4 */}
            <section>
              <h3 className="text-xl font-bold text-orange-500 mb-3">4. البيانات الشخصية</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>نطلب اسم المستخدم و Discord ID فقط</li>
                <li>لا نطلب كلمات مرور أو بيانات حساسة</li>
                <li>البيانات المجمعة تُستخدم فقط لإسناد الرتب</li>
              </ul>
            </section>

            {/* Section 5 */}
            <section>
              <h3 className="text-xl font-bold text-orange-500 mb-3">5. الاستخدام المسيء</h3>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>يُحظر محاولة الاحتيال أو التلاعب بالنظام</li>
                <li>يُحظر استخدام بيانات شخص آخر</li>
                <li>الإدارة تحتفظ بحق إلغاء التفعيل في حالة الاستخدام المسيء</li>
              </ul>
            </section>

            {/* Section 6 */}
            <section>
              <h3 className="text-xl font-bold text-orange-500 mb-3">6. التعديلات على الشروط</h3>
              <p className="text-sm">
                الإدارة تحتفظ بحق تعديل هذه الشروط في أي وقت دون إشعار مسبق. استمرار استخدام الخدمة يعني قبولك للشروط الجديدة.
              </p>
            </section>

            {/* Section 7 */}
            <section>
              <h3 className="text-xl font-bold text-orange-500 mb-3">7. الاتفاق النهائي</h3>
              <p className="text-sm font-bold text-orange-400">
                بالضغط على زر التفعيل، أنت توافق بالكامل على جميع الشروط والقوانين المذكورة أعلاه، وخاصة سياسة عدم الاسترجاع.
              </p>
            </section>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-orange-500/30">
            <p className="text-gray-500 text-sm text-center">
              آخر تحديث: 2026 | جميع الحقوق محفوظة © No Mercy Town
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
