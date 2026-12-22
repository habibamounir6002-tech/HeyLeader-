import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpLeft, CheckCircle2 } from "lucide-react";
import { Brand } from "@/components/brand";
import { LanguageToggle } from "@/components/locale-controls";
import { DemoNotice } from "@/components/demo-notice";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";

const samples = [
  ["نتيجة قواعد البيانات لسه مظهرتش", "قيد الحل", "Database grades have not appeared yet", "Already in progress"],
  ["عايز أعمل تظلم على درجة مادة", "إرشاد موثّق", "I want to appeal a course grade", "Verified guidance"],
  ["فيه زميلة فقدت الوعي ومحتاجة مساعدة فورًا", "تصعيد عاجل", "A classmate fainted and needs immediate help", "Urgent escalation"],
  ["عايز أغير مجموعتي بسبب ظرف خاص", "بانتظار المندوب", "I need to change my group for a personal reason", "Needs a representative"],
  ["عندي مشكلة في مادة", "نحتاج تفاصيل", "I have a problem with a course", "More details needed"],
];

function DemoGuide() {
  const { pick } = useLocale();
  return (
    <div className="min-h-screen">
      <header className="border-b"><div className="container-sanad flex h-20 items-center justify-between"><Brand /><LanguageToggle /></div></header>
      <main className="container-sanad py-16 sm:py-24">
        <div className="max-w-3xl"><p className="text-sm font-semibold text-muted-foreground">{pick("دليل العرض", "Demo guide")}</p><h1 className="mt-4 text-4xl font-semibold sm:text-6xl">{pick("خمس مشاكل. خمس قرارات.", "Five problems. Five decisions.")}</h1><p className="mt-5 text-lg text-muted-foreground">{pick("ادخل كطالب أو كليدر دفعة وانسخ أي مثال. الأمثلة هنا توضيحية بس.", "Enter as a student or cohort leader and copy any example. These examples are illustrative only.")}</p></div>
        <div className="mt-8 max-w-xl"><DemoNotice /></div>
        <div className="mt-12 space-y-4">
          {samples.map((sample, index) => <article key={sample[0]} className="grid gap-4 rounded-2xl border bg-card p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center"><span className="font-mono text-sm text-muted-foreground">0{index + 1}</span><div><h2 className="text-lg font-semibold">{pick(sample[0], sample[2])}</h2><p className="mt-1 text-sm text-muted-foreground">{pick("القرار المتوقع", "Expected decision")}</p></div><span className="inline-flex items-center gap-2 rounded-full bg-lime/30 px-3 py-1.5 text-sm font-medium"><CheckCircle2 className="size-4" />{pick(sample[1], sample[3])}</span></article>)}
        </div>
        <Button asChild size="lg" className="mt-10 rounded-full"><Link to="/auth">{pick("ابدأ التجربة", "Start the demo")}<ArrowUpLeft className="rtl-flip" /></Link></Button>
      </main>
    </div>
  );
}

export const Route = createFileRoute("/demo-script")({
  head: () => ({ meta: [
    { title: "دليل تجربة HeyLeader" },
    { name: "description", content: "خمس مشاكل توضيحية توضح قرارات الفرز الذكي في HeyLeader." },
    { property: "og:title", content: "دليل تجربة HeyLeader" },
    { property: "og:description", content: "جرّب قرارات HeyLeader الخمسة بأمثلة توضيحية." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DemoGuide,
});
