import { useState } from "react";
import { AlertTriangle, ArrowDownLeft, Check, Clock3, MessageCircleQuestion, Route, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";
import type { Decision } from "@/lib/domain";
import { DecisionBadge } from "@/components/ticket-badges";

const examples: Array<{ decision: Decision; ar: string; en: string; replyAr: string; replyEn: string }> = [
  { decision: "already_in_progress", ar: "نتيجة قواعد البيانات لسه مظهرتش", en: "Database grades have not appeared yet", replyAr: "شغالين على حلها وهنبلغكم في أقرب وقت", replyEn: "We're working on it and will notify you as soon as possible" },
  { decision: "route_to", ar: "عايز أعمل تظلم على درجة", en: "I want to appeal a grade", replyAr: "التظلم في الكنترول، الدور الثاني، مكتب ٢٠٤. املأ النموذج واحتفظ بإثبات الاستلام.", replyEn: "Go to the Examination Office, second floor, room 204. Complete the form and keep proof of submission." },
  { decision: "escalate_urgent", ar: "فيه زميلة تعبانة جدًا ومحتاجة مساعدة", en: "A classmate is very unwell and needs help", replyAr: "تم إبلاغ المناديب فورًا. اتجه للوحدة الطبية ولا تنتظر رد المندوب.", replyEn: "Representatives have been alerted. Go to the medical unit; do not wait for a reply." },
  { decision: "needs_rep", ar: "عايز أغير مجموعتي بسبب ظرف خاص", en: "I need to change my group for a personal reason", replyAr: "المشكلة محتاجة مندوب الدفعة يراجعها معاك. وصلت للمناديب وهنرد هنا.", replyEn: "A cohort representative needs to review this. It is in their inbox and they will reply here." },
  { decision: "needs_info", ar: "عندي مشكلة في مادة", en: "I have a problem with a course", replyAr: "ما اسم المادة؟ وهل ظهرت لك رسالة خطأ أو تواصلت مع جهة قبل كده؟", replyEn: "Which course is it? Did you see an error or contact any office already?" },
];

export function LiveDemo() {
  const { pick } = useLocale();
  const [selected, setSelected] = useState(0);
  const example = examples[selected] ?? examples[0]!;
  const icons = [Clock3, Route, AlertTriangle, Send, MessageCircleQuestion];
  return (
    <section id="demo" className="bg-navy py-24 text-navy-foreground sm:py-32">
      <div className="container-sanad">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-sm text-lime"><Sparkles className="size-4" />{pick("تجربة حيّة", "Live preview")}</span>
            <h2 className="mt-5 text-balance-ar text-4xl font-semibold leading-tight sm:text-5xl">
              {pick("مش مجرد رد ذكي. قرار واضح.", "Not just a smart reply. A clear decision.")}
            </h2>
            <p className="mt-5 max-w-md text-navy-foreground/65">
              {pick("جرّب خمس مشاكل مختلفة وشوف كيف يتصرف HeyLeader بدون اختلاق معلومات.", "Try five different problems and see how HeyLeader responds without inventing information.")}
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {examples.map((item, index) => {
                const Icon = icons[index] ?? ArrowDownLeft;
                return (
                  <button
                    key={item.decision}
                    type="button"
                    onClick={() => setSelected(index)}
                    className={`grid size-11 place-items-center rounded-full border transition-colors ${selected === index ? "border-lime bg-lime text-lime-foreground" : "border-white/15 hover:border-lime"}`}
                    aria-label={pick(item.ar, item.en)}
                    aria-pressed={selected === index}
                  ><Icon className="size-4" /></button>
                );
              })}
            </div>
          </div>
          <div className="rounded-3xl bg-background p-4 text-foreground shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-lime font-bold text-lime-foreground">H</span>
                <div><p className="text-sm font-semibold">{pick("مساعد HeyLeader", "HeyLeader assistant")}</p><p className="text-xs text-muted-foreground">{pick("يرد فورًا", "Answers instantly")}</p></div>
              </div>
              <span className="flex items-center gap-1 text-xs text-success"><Check className="size-3" />{pick("متصل", "Online")}</span>
            </div>
            <div className="min-h-72 space-y-5 py-6" aria-live="polite">
              <div className="ms-auto max-w-[85%] rounded-2xl rounded-ee-sm bg-primary px-4 py-3 text-sm text-primary-foreground">{pick(example.ar, example.en)}</div>
              <div className="max-w-[90%] rounded-2xl rounded-es-sm bg-secondary px-4 py-4">
                <DecisionBadge decision={example.decision} />
                <p className="mt-3 text-sm leading-7">{pick(example.replyAr, example.replyEn)}</p>
              </div>
            </div>
            <Button type="button" variant="outline" className="w-full rounded-xl" onClick={() => setSelected((selected + 1) % examples.length)}>
              {pick("جرّب مثالًا آخر", "Try another example")}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
