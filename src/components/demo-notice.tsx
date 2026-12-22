import { FlaskConical } from "lucide-react";
import { useLocale } from "@/lib/i18n";

export function DemoNotice({ compact = false }: { compact?: boolean }) {
  const { pick } = useLocale();
  return (
    <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-xs leading-relaxed text-foreground">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
      <p>
        <strong>{pick("نسخة تجريبية — ", "Demo — ")}</strong>
        {pick(
          compact ? "الدخول بالاسم والدور فقط بدون كلمة سر." : "الدخول بالاسم والدور فقط بدون كلمة سر. الرسايل بتتحفظ في قاعدة البيانات وتظهر على كل الأجهزة. متحطش بيانات حساسة.",
          compact ? "Sign in with a name and role only, no password." : "Sign in with a name and role only, no password. Messages are saved to the database and synced across devices. Do not enter sensitive data.",
        )}
      </p>
    </div>
  );
}
