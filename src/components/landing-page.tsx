import { lazy, Suspense, useEffect, useState } from "react";
import { ClientOnly, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpLeft, CircleAlert, MessageCircleMore, MousePointer2 } from "lucide-react";
import { Brand } from "@/components/brand";
import { LandingSections } from "@/components/landing-sections";
import { LanguageToggle } from "@/components/locale-controls";
import { DemoNotice } from "@/components/demo-notice";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";

const HeroNetwork = lazy(() => import("@/components/hero-network"));

function SessionLink() {
  const { pick } = useLocale();
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
  }, []);
  return <Button asChild variant={signedIn ? "default" : "outline"} className="rounded-full"><Link to={signedIn ? "/app" : "/auth"}>{signedIn ? pick("مساحتي", "My workspace") : pick("دخول", "Sign in")}<ArrowUpLeft className="rtl-flip" /></Link></Button>;
}

export function LandingPage() {
  const { pick, locale } = useLocale();
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    void import("@/lib/gsap").then(({ gsap, ensureGsapPlugins }) => {
      ensureGsapPlugins();
      const context = gsap.context(() => {
        const media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.from(".hero-copy > *", {
            y: 32,
            stagger: 0.09,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform",
          });
          gsap.utils.toArray<HTMLElement>(".landing-reveal").forEach((element) => {
            gsap.from(element, {
              y: 36,
              duration: 0.75,
              scrollTrigger: { trigger: element, start: "top 88%", once: true },
            });
          });
          gsap.to(".story-dot", {
            x: locale === "ar" ? -110 : 110,
            scrollTrigger: { trigger: "#problem", start: "top 60%", end: "bottom 70%", scrub: 0.5 },
          });
        });
        cleanup = () => media.revert();
      });
      const previousCleanup = cleanup;
      cleanup = () => { previousCleanup?.(); context.revert(); };
    });
    return () => cleanup?.();
  }, [locale]);

  return (
    <div className="overflow-clip">
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="container-sanad flex h-20 items-center justify-between">
          <Brand />
          <nav className="hidden items-center gap-7 text-sm md:flex" aria-label={pick("التنقل الرئيسي", "Main navigation")}>
            <a href="#problem" className="hover:text-muted-foreground">{pick("لماذا HeyLeader", "Why HeyLeader")}</a>
            <a href="#how" className="hover:text-muted-foreground">{pick("كيف يعمل", "How it works")}</a>
            <a href="#reps" className="hover:text-muted-foreground">{pick("للمناديب", "For reps")}</a>
            <a href="#faq" className="hover:text-muted-foreground">{pick("الأسئلة", "FAQ")}</a>
          </nav>
          <div className="flex items-center gap-1"><LanguageToggle /><SessionLink /></div>
        </div>
      </header>
      <main>
        <section className="relative flex min-h-[92vh] items-center pb-16 pt-32">
          <div className="absolute inset-y-20 end-0 hidden w-1/2 md:block">
            <ClientOnly fallback={<div className="absolute inset-0 surface-noise opacity-50" />}>
              <Suspense fallback={<div className="absolute inset-0 surface-noise opacity-50" />}><HeroNetwork /></Suspense>
            </ClientOnly>
          </div>
          <div className="absolute inset-y-20 end-0 -z-10 w-1/2 bg-lime/20 blur-3xl md:hidden" />
          <div className="container-sanad relative">
            <div className="hero-copy max-w-4xl">
              <div className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1.5 text-xs backdrop-blur"><span className="size-2 rounded-full bg-success animate-pulse-soft" />{pick("لكل دفعة، HeyLeader واحد", "One HeyLeader for every cohort")}</div>
              <h1 className="mt-7 text-balance-ar text-[clamp(3.4rem,8.5vw,7.7rem)] font-semibold leading-[0.98] tracking-[-0.04em]">
                {pick("مشكلتك مش محتاجة", "Your problem should not")}<br />
                <span className="text-muted-foreground">{pick("لف ودوران.", "need the runaround.")}</span>
              </h1>
              <p className="mt-8 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">
                {pick("اكتبها مرة. HeyLeader يجيب لك إجابة فورية، يدلك على المكان الصح، أو يوصلها لمندوب دفعتك.", "Write it once. HeyLeader gives an instant answer, points you to the right place, or sends it to your cohort rep.")}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Button asChild size="lg" className="h-13 rounded-full px-7"><Link to="/auth">{pick("احكي مشكلتك", "Tell us your problem")}<ArrowUpLeft className="rtl-flip" /></Link></Button>
                <Button asChild size="lg" variant="ghost" className="h-13 rounded-full"><a href="#demo">{pick("شوف التجربة", "See the demo")}<ArrowDown /></a></Button>
              </div>
              <div className="mt-10 max-w-md"><DemoNotice compact /></div>
            </div>
          </div>
          <div className="absolute bottom-6 end-6 hidden items-center gap-2 text-xs text-muted-foreground md:flex"><MousePointer2 className="size-3" />{pick("مرّر لترى النقاط تتصل", "Scroll to see the dots connect")}</div>
        </section>
        <section className="border-y bg-card py-5"><div className="container-sanad flex flex-wrap justify-between gap-4 text-sm font-medium text-muted-foreground"><span>{pick("إجابة فورية", "Instant answer")}</span><span>{pick("دليل موثّق", "Verified directory")}</span><span>{pick("تصعيد عاجل", "Urgent escalation")}</span><span>{pick("عربي وإنجليزي", "Arabic & English")}</span></div></section>
        <section id="problem" className="py-24 sm:py-36">
          <div className="container-sanad grid gap-16 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="text-sm font-semibold text-muted-foreground">{pick("المشكلة", "The problem")}</p>
              <h2 className="mt-4 text-balance-ar text-4xl font-semibold leading-tight sm:text-6xl">{pick("السؤال بسيط. الرحلة مش كده.", "The question is simple. The journey is not.")}</h2>
              <p className="mt-6 text-lg text-muted-foreground">{pick("بين جروب مليان رسائل، ومكتب مش متأكد منه، ومندوب مشغول… السؤال بيضيع.", "Between a noisy group chat, an uncertain office, and a busy rep, the question gets lost.")}</p>
            </div>
            <div className="space-y-5">
              {[
                ["٠١", pick("تسأل في الجروب", "You ask in the group"), pick("خمس إجابات مختلفة، ونصها قديم.", "Five different answers, half of them outdated."), MessageCircleMore],
                ["٠٢", pick("تروح لمكتب غلط", "You visit the wrong office"), pick("تكتشف بعد طابور طويل أن المكان آخر.", "After a long queue, you learn it is somewhere else."), CircleAlert],
                ["٠٣", pick("المندوب يعيد نفس الرد", "The rep repeats the same reply"), pick("والأسئلة العاجلة تختفي وسط التكرار.", "Urgent questions disappear among repeated ones."), CircleAlert],
              ].map(([number, title, body, Icon]) => {
                const ProblemIcon = Icon as typeof MessageCircleMore;
                return <article key={number as string} className="landing-reveal rounded-3xl border bg-card p-8 sm:p-10"><div className="flex items-start justify-between"><span className="font-mono text-sm text-muted-foreground">{number as string}</span><ProblemIcon className="size-6" /></div><h3 className="mt-14 text-2xl font-semibold">{title as string}</h3><p className="mt-3 text-muted-foreground">{body as string}</p></article>;
              })}
              <div className="relative h-2 overflow-hidden rounded-full bg-secondary"><span className="story-dot absolute inset-y-0 start-1/2 w-16 rounded-full bg-lime" /></div>
            </div>
          </div>
        </section>
        <LandingSections />
      </main>
    </div>
  );
}
