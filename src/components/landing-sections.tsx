import { ArrowUpLeft, BellRing, CheckCircle2, FileCheck2, FolderKanban, MessageSquareText, ShieldCheck, Users } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { LiveDemo } from "@/components/live-demo";
import { useLocale } from "@/lib/i18n";
import { Brand } from "@/components/brand";

export function LandingSections() {
  const { pick } = useLocale();
  const steps = [
    { icon: MessageSquareText, number: "01", title: pick("اكتب المشكلة", "Describe the problem"), body: pick("بكلامك الطبيعي، بالعربي أو الإنجليزي، وحدد لو الموضوع مستعجل.", "In your own words, Arabic or English, and mark it urgent when needed.") },
    { icon: FileCheck2, number: "02", title: pick("HeyLeader يختار القرار", "HeyLeader chooses a decision"), body: pick("يطابق فقط مع مشاكل معروفة وجهات موثّقة من نفس دفعتك.", "It matches only known issues and verified places from your cohort.") },
    { icon: BellRing, number: "03", title: pick("تتابع لحد الحل", "Follow it through"), body: pick("الردود والتنبيهات وكل تغيير في الحالة في مكان واحد.", "Replies, notifications, and every status change in one place.") },
  ];
  return (
    <>
      <section id="how" className="py-24 sm:py-32">
        <div className="container-sanad">
          <p className="text-sm font-semibold text-muted-foreground">{pick("كيف يعمل", "How it works")}</p>
          <h2 className="mt-4 max-w-3xl text-balance-ar text-4xl font-semibold sm:text-5xl">{pick("من السؤال للإجابة، بدون لف ودوران.", "From question to answer, without the runaround.")}</h2>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border bg-border md:grid-cols-3">
            {steps.map((step) => (
              <article key={step.number} className="landing-reveal bg-card p-8 sm:p-10">
                <div className="flex items-center justify-between"><step.icon className="size-6" /><span className="font-mono text-sm text-muted-foreground">{step.number}</span></div>
                <h3 className="mt-16 text-2xl font-semibold">{step.title}</h3>
                <p className="mt-3 text-muted-foreground">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <LiveDemo />
      <section id="reps" className="py-24 sm:py-32">
        <div className="container-sanad grid gap-14 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">{pick("لمناديب الدفعة", "For cohort reps")}</p>
            <h2 className="mt-4 text-balance-ar text-4xl font-semibold sm:text-5xl">{pick("وقتك للمشاكل التي تحتاجك فعلًا.", "Your time for the problems that truly need you.")}</h2>
            <p className="mt-6 max-w-lg text-lg text-muted-foreground">{pick("صندوق واحد يرتب العاجل أولًا، ويجمع التكرار، ويحفظ الإجراءات التي راجعتها بنفسك.", "One inbox prioritizes urgency, groups repetition, and keeps the procedures you verified yourself.")}</p>
            <Button asChild size="lg" className="mt-8 rounded-full"><Link to="/auth">{pick("ادخل كليدر الدفعة", "Enter as cohort leader")}<ArrowUpLeft className="rtl-flip" /></Link></Button>
          </div>
          <div className="rounded-3xl bg-secondary p-5 sm:p-8">
            <div className="rounded-2xl bg-card p-5 shadow-lg">
              <div className="flex items-center justify-between"><span className="font-semibold">{pick("صندوق اليوم", "Today's inbox")}</span><span className="rounded-full bg-danger/10 px-2 py-1 text-xs text-danger">3 {pick("عاجل", "urgent")}</span></div>
              {[
                [pick("مشكلة تسجيل مادة", "Course registration issue"), pick("قيد الحل", "In progress"), ClockIcon()],
                [pick("استفسار تظلم درجة", "Grade appeal question"), pick("إرشاد موثّق", "Verified route"), FileCheck2],
                [pick("حالة تحتاج مساعدة", "Someone needs help"), pick("عاجل", "Urgent"), BellRing],
              ].map(([title, status, Icon], index) => {
                const RowIcon = Icon as typeof FolderKanban;
                return <div key={index} className="mt-4 flex items-center gap-3 rounded-xl border p-4"><span className="grid size-9 place-items-center rounded-full bg-secondary"><RowIcon className="size-4" /></span><div className="min-w-0"><p className="truncate text-sm font-medium">{title as string}</p><p className="text-xs text-muted-foreground">{status as string}</p></div></div>;
              })}
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              {[[Users, "٤٥٪", pick("أسئلة أقل", "fewer questions")], [FolderKanban, "١٢", pick("مشكلة معروفة", "known issues")], [ShieldCheck, "١٠٠٪", pick("إجراء موثّق", "verified steps")]].map(([Icon, value, label]) => {
                const StatIcon = Icon as typeof Users;
                return <div key={label as string} className="rounded-2xl bg-card p-4"><StatIcon className="mx-auto size-4" /><p className="mt-2 text-xl font-bold">{value as string}</p><p className="text-xs text-muted-foreground">{label as string}</p></div>;
              })}
            </div>
          </div>
        </div>
      </section>
      <section id="faq" className="border-t bg-secondary/50 py-24">
        <div className="container-sanad grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <h2 className="text-4xl font-semibold">{pick("أسئلة مهمة.", "Good questions.")}</h2>
          <Accordion type="single" collapsible className="w-full">
            {[
              [pick("هل HeyLeader يخترع الإجابات؟", "Does HeyLeader invent answers?"), pick("لا. الإرشاد يأتي من دليل راجعه المندوب، والمشاكل قيد الحل تأتي من قائمة معروفة. أي حالة أخرى تذهب للمندوب.", "No. Guidance comes from a rep-verified directory and known issues. Everything else goes to a rep.")],
              [pick("هل البيانات هنا حقيقية؟", "Is the data real?"), pick("الدخول تجريبي بالاسم والدور فقط بدون كلمة سر، والرسايل بتتحفظ في قاعدة البيانات. متحطش بيانات حساسة.", "Sign-in is demo-only with a name and role, no password, and messages are stored in the database. Do not enter sensitive data.")],
              [pick("هل ترسلون واتساب أو رسائل نصية؟", "Do you send WhatsApp or SMS?"), pick("لا. كل التنبيهات داخل الموقع فقط في هذه النسخة.", "No. All notifications are in-app only in this demo.")],
              [pick("هل يدعم العربي والإنجليزي؟", "Does it support Arabic and English?"), pick("نعم، الواجهة والردود تدعم اللغتين مع اتجاه كامل من اليمين لليسار.", "Yes. Both interface and replies support Arabic and English with full RTL/LTR layouts.")],
            ].map(([question, answer], index) => (
              <AccordionItem key={question} value={`item-${index}`} className="border-b"><AccordionTrigger className="py-6 text-start text-lg font-medium">{question}</AccordionTrigger><AccordionContent className="pb-6 leading-7 text-muted-foreground">{answer}</AccordionContent></AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
      <section className="bg-lime py-20 text-lime-foreground">
        <div className="container-sanad flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
          <div><p className="text-sm font-semibold">{pick("سؤالك يستحق إجابة.", "Your question deserves an answer.")}</p><h2 className="mt-3 max-w-3xl text-balance-ar text-4xl font-semibold sm:text-6xl">{pick("خلّي مشكلتك توصل من أول مرة.", "Let your problem reach the right place first time.")}</h2></div>
          <Button asChild size="lg" className="rounded-full"><Link to="/auth">{pick("ابدأ الآن", "Start now")}<ArrowUpLeft className="rtl-flip" /></Link></Button>
        </div>
      </section>
      <footer className="bg-navy py-10 text-navy-foreground"><div className="container-sanad flex flex-wrap items-center justify-between gap-5"><Brand inverse /><p className="text-sm text-navy-foreground/50">{pick("صُمم ليخفف الرحلة بين الطالب والمندوب.", "Made to shorten the journey between student and rep.")}</p><div className="flex gap-4 text-sm"><Link to="/demo-script" className="hover:text-lime">{pick("دليل التجربة", "Demo guide")}</Link><Link to="/auth" className="hover:text-lime">{pick("دخول", "Sign in")}</Link></div></div></footer>
    </>
  );
}

function ClockIcon() { return CheckCircle2; }
