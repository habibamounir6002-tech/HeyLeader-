import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, GraduationCap, ShieldCheck, UserRoundCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { DemoNotice } from "@/components/demo-notice";
import { LanguageToggle } from "@/components/locale-controls";
import { Button } from "@/components/ui/button";
import type { Role } from "@/lib/domain";
import { useLocale } from "@/lib/i18n";

const demoRoles: Array<{
  role: Role;
  icon: typeof GraduationCap;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
}> = [
  {
    role: "student",
    icon: GraduationCap,
    titleAr: "دخول كطالب",
    titleEn: "Enter as a student",
    bodyAr: "جرّب إرسال مشكلة ومتابعة الرد",
    bodyEn: "Try submitting and following a problem",
  },
  {
    role: "rep",
    icon: UserRoundCheck,
    titleAr: "دخول كمندوب دفعة",
    titleEn: "Enter as a cohort rep",
    bodyAr: "راجع الصندوق وحدّث حالات الشكاوى",
    bodyEn: "Review the inbox and update ticket states",
  },
  {
    role: "admin",
    icon: ShieldCheck,
    titleAr: "دخول كمسؤول",
    titleEn: "Enter as an admin",
    bodyAr: "اطّلع على الإدارة وإدارة صلاحيات المندوبين",
    bodyEn: "Open administration and representative roles",
  },
];

function AuthPage() {
  const { pick } = useLocale();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const signIn = useMutation({
    mutationFn: async (role: Role) => {
      localStorage.setItem("sanad_demo_role", role);
      return role;
    },
    onSuccess: async (role) => {
      await queryClient.invalidateQueries();
      await navigate({
        to: role === "student" ? "/app" : role === "rep" ? "/rep" : "/admin",
        replace: true,
      });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container-sanad flex h-20 items-center justify-between">
          <Brand />
          <LanguageToggle />
        </div>
      </header>
      <main className="container-sanad grid min-h-[calc(100vh-5rem)] place-items-center py-12">
        <section className="w-full max-w-3xl text-center">
          <p className="text-sm font-semibold text-muted-foreground">{pick("نسخة تجريبية", "Demo workspace")}</p>
          <h1 className="mt-3 text-balance-ar text-4xl font-semibold sm:text-5xl">
            {pick("اختر الدور الذي تريد تجربته", "Choose the role you want to try")}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            {pick("بيانات تجريبية فقط. لا تحتاج حسابًا حقيقيًا.", "Demo data only. No real account required.")}
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {demoRoles.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.role}
                  type="button"
                  disabled={signIn.isPending}
                  onClick={() => signIn.mutate(item.role)}
                  className="group rounded-3xl border bg-card p-6 text-start shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="grid size-12 place-items-center rounded-2xl bg-lime text-lime-foreground">
                    <Icon className="size-5" />
                  </span>
                  <h2 className="mt-6 text-lg font-semibold">{pick(item.titleAr, item.titleEn)}</h2>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">
                    {pick(item.bodyAr, item.bodyEn)}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">
                    {signIn.isPending ? pick("جارٍ الدخول…", "Signing in…") : pick("ادخل الآن", "Enter now")}
                    <ArrowLeft className="size-4 rtl-flip transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              );
            })}
          </div>
          {signIn.isError && (
            <p className="mt-5 rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
              {pick("تعذر تسجيل الدخول التجريبي. حاول مرة أخرى.", "Demo sign-in failed. Please try again.")}
            </p>
          )}
          <div className="mx-auto mt-8 max-w-md"><DemoNotice compact /></div>
          <Button asChild variant="ghost" className="mt-6 rounded-full"><Link to="/">{pick("العودة للرئيسية", "Back to home")}</Link></Button>
        </section>
      </main>
    </div>
  );
}

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول — HeyLeader" },
      { name: "description", content: "اختر دورًا تجريبيًا للدخول إلى HeyLeader." },
    ],
  }),
  component: AuthPage,
});
