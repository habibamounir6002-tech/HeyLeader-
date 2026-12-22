import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { DashboardShell } from "@/components/dashboard-shell";
import { useLocale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { demoThreadsQuery } from "@/lib/queries";
import { replyToDemoThread } from "@/lib/demo-chat.functions";
import type { DemoChatThread } from "@/lib/demo-chat";

function RepresentativeApp() {
  const { pick } = useLocale();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);

  useEffect(() => {
    if (localStorage.getItem("sanad_demo_role") !== "rep") {
      void navigate({ to: "/auth", replace: true });
      return;
    }
    setReady(true);
  }, [navigate]);

  const threadsQuery = useQuery({ ...demoThreadsQuery(), enabled: ready });
  const threads = threadsQuery.data ?? [];

  const replyFn = useServerFn(replyToDemoThread);
  const sendReplyMutation = useMutation({
    mutationFn: replyFn,
    onSuccess: (thread) => {
      queryClient.setQueryData<DemoChatThread[]>(["demo-threads"], (current) =>
        (current ?? []).map((item) => (item.id === thread.id ? thread : item)),
      );
      void queryClient.invalidateQueries({ queryKey: ["demo-threads"] });
      setReply("");
      setReplyError(null);
    },
    onError: (error) => {
      setReplyError(error instanceof Error ? error.message : pick("تعذر إرسال الرد. حاول مرة أخرى.", "Could not send the reply. Please try again."));
    },
  });

  if (!ready) return null;
  const account = {
    id: "demo-rep",
    fullName: pick("ندى محمود", "Nada Mahmoud"),
    cohortId: "demo-cohort",
    cohortName: pick("دفعة تجريبية", "Demo cohort"),
    role: "rep" as const,
    isDemo: true,
    preferredLanguage: "ar" as const,
  };
  const tickets = [
    { id: "1", title: pick("مشكلة تسجيل هندسة البرمجيات", "Software engineering registration issue"), details: pick("النظام يظهر تعارضًا رغم عدم وجود تعارض.", "The system shows a conflict even though no conflict exists."), status: "in_progress" as const },
    { id: "2", title: pick("تعديل مجموعة مادة", "Change course group"), details: pick("أريد تغيير المجموعة بسبب ظرف دراسي.", "I want to change my group for an academic reason."), status: "open" as const },
  ];

  const needsRepThreads = threads.filter((thread) => thread.status === "needs_rep");
  const selected = needsRepThreads.find((thread) => thread.id === selectedId) ?? needsRepThreads[0] ?? null;

  function sendReply() {
    const text = reply.trim();
    if (!selected || !text || sendReplyMutation.isPending) return;
    setReplyError(null);
    sendReplyMutation.mutate({ data: { threadId: selected.id, body: text } });
  }

  return (
    <DashboardShell account={account}>
      <p className="text-sm font-semibold text-muted-foreground">{pick("صندوق الدفعة", "Cohort inbox")}</p>
      <h1 className="mt-2 text-3xl font-semibold">{pick("المشكلات الواردة", "Incoming tickets")}</h1>
      <div className="mt-8 grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-3">
          {needsRepThreads.map((thread) => (
            <button
              key={thread.id}
              type="button"
              onClick={() => setSelectedId(thread.id)}
              className={`w-full rounded-2xl border p-4 text-start ${selected?.id === thread.id ? "border-primary bg-card shadow-sm" : "bg-card/60 hover:bg-card"}`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="line-clamp-2 text-sm font-semibold">{thread.title}</p>
                {thread.urgent && <span className="rounded-full bg-danger/10 px-2 py-1 text-xs text-danger">{pick("عاجل", "Urgent")}</span>}
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{thread.details}</p>
            </button>
          ))}
          {threadsQuery.isLoading && <p className="px-1 py-2 text-xs text-muted-foreground">{pick("جارٍ التحميل…", "Loading…")}</p>}
          {tickets.map((ticket) => (
            <div key={ticket.id} className="w-full rounded-2xl border bg-card/60 p-4 text-start">
              <p className="line-clamp-2 text-sm font-semibold">{ticket.title}</p>
              <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{ticket.details}</p>
            </div>
          ))}
        </aside>
        <section className="flex min-h-[560px] flex-col rounded-3xl border bg-card">
          {selected ? (
            <>
              <header className="border-b px-5 py-4">
                <p className="text-xs text-muted-foreground">{pick("طلب الطالب", "Student request")}</p>
                <h2 className="mt-1 font-semibold">{selected.title}</h2>
              </header>
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                {selected.messages.map((message) => (
                  <div key={message.id} className={message.role === "student" ? "ms-auto max-w-[85%]" : "me-auto max-w-[85%]"}>
                    <p className="mb-1 text-xs text-muted-foreground">{message.role === "student" ? pick("الطالب", "Student") : message.role === "rep" ? pick("أنت", "You") : pick("HeyLeader", "HeyLeader")}</p>
                    <div className={
                      message.role === "student"
                        ? "rounded-2xl bg-primary px-4 py-3 text-sm text-primary-foreground"
                        : message.role === "rep"
                          ? "rounded-2xl bg-lime px-4 py-3 text-sm text-lime-foreground"
                          : "rounded-2xl bg-secondary px-4 py-3 text-sm"
                    }>{message.text}</div>
                  </div>
                ))}
              </div>
              <div className="border-t p-4">
                {replyError && <p className="mb-2 text-xs text-danger">{replyError}</p>}
                <div className="rounded-2xl border bg-background p-2">
                  <Textarea
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    placeholder={pick("اكتب ردًا للطالب…", "Write a reply to the student…")}
                    className="min-h-20 resize-none border-0 shadow-none focus-visible:ring-0"
                    maxLength={4000}
                    aria-label={pick("رد المندوب", "Representative reply")}
                  />
                  <Button type="button" size="sm" className="ms-auto mt-2 rounded-full" onClick={sendReply} disabled={!reply.trim() || sendReplyMutation.isPending}>
                    {pick("إرسال للطالب", "Send to student")}<Send className="size-4 rtl-flip" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="grid flex-1 place-items-center p-8 text-center text-muted-foreground">
              {pick("لا توجد طلبات تحتاج رد مندوبًا الآن.", "No requests need a representative reply right now.")}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}

export const Route = createFileRoute("/rep")({
  ssr: false,
  component: RepresentativeApp,
});
