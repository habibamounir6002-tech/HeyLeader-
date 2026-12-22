import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouterState, Link } from "@tanstack/react-router";
import { Bell, FileText, Inbox, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Brand } from "@/components/brand";
import { DemoNotice } from "@/components/demo-notice";
import { LanguageToggle, ThemeToggle } from "@/components/locale-controls";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { demoRepThreadsQuery, demoThreadsQuery, notificationsQuery } from "@/lib/queries";
import { markNotificationRead } from "@/lib/notifications.functions";
import { markDemoThreadsRead } from "@/lib/demo-chat.functions";
import { clearDemoIdentity, DEMO_ROLE_KEY, readDemoSession } from "@/lib/demo-identity";
import { useLocale } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import type { Account } from "@/lib/domain";
import { cn } from "@/lib/utils";

type DashboardShellProps = { account: Account; children: ReactNode };

type DemoNotification = {
  id: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
};

export function DashboardShell({ account, children }: DashboardShellProps) {
  const { pick } = useLocale();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isDemo = typeof window !== "undefined" && Boolean(localStorage.getItem(DEMO_ROLE_KEY));
  const demoRole = account.role === "student" || account.role === "rep" ? account.role : null;
  const demoSessionId = typeof window !== "undefined" ? readDemoSession() : "";
  const notifications = useQuery({ ...notificationsQuery(), enabled: !isDemo });
  const demoThreadsOptions = demoRole === "rep" ? demoRepThreadsQuery() : demoThreadsQuery(demoSessionId);
  const demoThreadsQueryResult = useQuery({
    ...demoThreadsOptions,
    enabled: isDemo && demoRole !== null && (demoRole === "rep" || Boolean(demoSessionId)),
  });
  const [pinnedDemo, setPinnedDemo] = useState<DemoNotification[] | null>(null);
  const demoNotifications: DemoNotification[] = !isDemo || !demoRole
    ? []
    : (demoThreadsQueryResult.data ?? [])
        .filter((thread) => demoRole === "student"
          ? thread.status === "answered" && !thread.studentReadAt
          : thread.status === "needs_rep" && !thread.repReadAt)
        .map((thread) => demoRole === "student"
          ? {
              id: thread.id,
              titleAr: "رد الليدر وصل",
              titleEn: "The cohort leader replied",
              bodyAr: thread.title,
              bodyEn: thread.title,
            }
          : {
              id: thread.id,
              titleAr: thread.urgent ? "طلب عاجل" : "طلب جديد يحتاج ردك",
              titleEn: thread.urgent ? "Urgent request" : "New request needs your reply",
              bodyAr: `${thread.authorName} — ${thread.title}`,
              bodyEn: `${thread.authorName} — ${thread.title}`,
            });
  const visibleDemoNotifications = pinnedDemo ?? demoNotifications;
  const markDemoReadFn = useServerFn(markDemoThreadsRead);
  const markDemoRead = useMutation({
    mutationFn: markDemoReadFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["demo-threads"] }),
  });
  const markReadFn = useServerFn(markNotificationRead);
  const markRead = useMutation({
    mutationFn: markReadFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
  const unread = isDemo
    ? demoNotifications.length
    : notifications.data?.filter((item) => !item.readAt).length ?? 0;
  const nav = [
    ...(account.role === "student" || account.role === "rep" ? [{
      to: "/app" as const,
      label: account.role === "rep" ? pick("طلباتي", "My requests") : pick("مشاكلي", "My tickets"),
      icon: FileText,
    }] : []),
    ...(account.role !== "student" ? [{ to: "/rep" as const, label: pick("صندوق الدفعة", "Cohort inbox"), icon: Inbox }] : []),
    ...(account.role === "admin" ? [{ to: "/admin" as const, label: pick("الإدارة", "Administration"), icon: ShieldCheck }] : []),
  ];

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    clearDemoIdentity();
    if (!isDemo) await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="hidden min-h-screen flex-col bg-navy p-5 text-navy-foreground lg:flex">
        <Brand inverse />
        <div className="mt-8 rounded-2xl bg-white/5 p-4">
          <p className="truncate text-sm font-semibold">{account.fullName}</p>
          <p className="mt-1 text-xs text-navy-foreground/60">
            {account.cohortName ?? (account.role === "rep"
              ? pick("ليدر الدفعة", "Cohort leader")
              : account.role === "student"
                ? pick("طالب", "Student")
                : pick("مسؤول", "Admin"))}
          </p>
        </div>
        <nav className="mt-8 space-y-2" aria-label={pick("التنقل الرئيسي", "Main navigation")}>
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-full px-4 py-3 text-sm transition-colors",
                pathname === item.to ? "bg-lime font-semibold text-lime-foreground" : "text-navy-foreground/70 hover:bg-white/5",
              )}
            >
              <item.icon className="size-4" />{item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-4">
          <DemoNotice compact />
          <button type="button" onClick={() => void signOut()} className="flex items-center gap-2 text-sm text-navy-foreground/60 hover:text-white">
            <LogOut className="size-4 rtl-flip" />{pick("تسجيل الخروج", "Sign out")}
          </button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center gap-2 px-4 sm:px-6 lg:px-8">
            <div className="lg:hidden"><Brand /></div>
            <nav className="hidden gap-1 sm:flex lg:hidden" aria-label={pick("التنقل الرئيسي", "Main navigation")}>
              {nav.map((item) => <Link key={item.to} to={item.to} className="rounded-full px-3 py-2 text-sm hover:bg-secondary">{item.label}</Link>)}
            </nav>
            <div className="ms-auto flex items-center gap-1">
              <LanguageToggle />
              <ThemeToggle />
              <DropdownMenu onOpenChange={(open) => {
                if (!isDemo) return;
                if (open) {
                  if (demoRole && demoNotifications.length) {
                    setPinnedDemo(demoNotifications);
                    if (demoRole === "rep" || demoSessionId) {
                      void markDemoRead.mutateAsync({
                        data: { role: demoRole, sessionId: demoRole === "student" ? demoSessionId : undefined },
                      }).catch(() => {});
                    }
                  }
                } else {
                  setPinnedDemo(null);
                }
              }}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative" aria-label={pick("التنبيهات", "Notifications")}>
                    <Bell />
                    {unread > 0 && <span className="absolute end-1 top-1 grid size-4 place-items-center rounded-full bg-danger text-[9px] text-white">{unread}</span>}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 p-2">
                  <p className="px-2 py-2 text-sm font-semibold">{pick("التنبيهات", "Notifications")}</p>
                  {isDemo && visibleDemoNotifications.length === 0 && <p className="p-4 text-sm text-muted-foreground">{pick("لا توجد تنبيهات بعد.", "No notifications yet.")}</p>}
                  {isDemo && visibleDemoNotifications.map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      className="flex cursor-pointer flex-col items-start gap-1 rounded-xl p-3"
                      onSelect={() => void navigate({ to: account.role === "student" ? "/app" : "/rep" })}
                    >
                      <span className="font-medium">{pick(item.titleAr, item.titleEn)}</span>
                      <span className="line-clamp-2 text-xs text-muted-foreground">{pick(item.bodyAr, item.bodyEn)}</span>
                    </DropdownMenuItem>
                  ))}
                  {notifications.isLoading && <p className="p-4 text-sm text-muted-foreground">{pick("جارٍ التحميل…", "Loading…")}</p>}
                  {notifications.data?.length === 0 && <p className="p-4 text-sm text-muted-foreground">{pick("لا توجد تنبيهات بعد.", "No notifications yet.")}</p>}
                  {notifications.data?.slice(0, 8).map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      className={cn("flex cursor-pointer flex-col items-start gap-1 rounded-xl p-3", !item.readAt && "bg-accent/50")}
                      onSelect={() => {
                        void markRead.mutateAsync({ data: { notificationId: item.id } });
                        if (item.ticketId) {
                          void navigate({ to: account.role === "student" ? "/app" : "/rep", search: { ticket: item.ticketId } });
                        }
                      }}
                    >
                      <span className="font-medium">{pick(item.titleAr, item.titleEn)}</span>
                      <span className="line-clamp-2 text-xs text-muted-foreground">{pick(item.bodyAr, item.bodyEn)}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => void signOut()} aria-label={pick("تسجيل الخروج", "Sign out")}><LogOut /></Button>
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
