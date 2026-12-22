import { useEffect, useState } from "react";
import { Send, Trash2 } from "lucide-react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { DashboardShell } from "@/components/dashboard-shell";
import { useLocale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { demoRepThreadsQuery } from "@/lib/queries";
import { clearDemoHistory, deleteDemoThread, replyToDemoThread } from "@/lib/demo-chat.functions";
import type { DemoChatThread } from "@/lib/demo-chat";
import { DEMO_ROLE_KEY, readDemoName, readDemoSession, saveDemoName } from "@/lib/demo-identity";

type RepView = "inbox" | "history";

function RepresentativeApp() {
  const { pick } = useLocale();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<RepView>("inbox");
  const [name, setName] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);

  useEffect(() => {
    if (localStorage.getItem(DEMO_ROLE_KEY) !== "rep" || !readDemoSession()) {
      void navigate({ to: "/auth", replace: true });
      return;
    }
    setName(readDemoName());
    setReady(true);
  }, [navigate]);

  const threadsQuery = useQuery({ ...demoRepThreadsQuery(), enabled: ready });
  const threads = threadsQuery.data ?? [];
  const authorName = name.trim();

  const replyFn = useServerFn(replyToDemoThread);
  const sendReplyMutation = useMutation({
    mutationFn: replyFn,
    onSuccess: (thread) => {
      queryClient.setQueryData<DemoChatThread[]>(["demo-threads", "rep"], (current) =>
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

  const deleteThreadFn = useServerFn(deleteDemoThread);
  const deleteThreadMutation = useMutation({
    mutationFn: deleteThreadFn,
    onSuccess: () => {
      setHistoryError(null);
      setSelectedId(null);
      void queryClient.invalidateQueries({ queryKey: ["demo-threads"] });
    },
    onError: (error) => {
      setHistoryError(error instanceof Error ? error.message : pick("تعذر حذف المحادثة. حاول مرة أخرى.", "Could not delete the conversation. Please try again."));
    },
  });

  const clearHistoryFn = useServerFn(clearDemoHistory);
  const clearHistoryMutation = useMutation({
    mutationFn: () => clearHistoryFn(),
    onSuccess: () => {
      setHistoryError(null);
      setSelectedId(null);
      void queryClient.invalidateQueries({ queryKey: ["demo-threads"] });
    },
    onError: (error) => {
      setHistoryError(error instanceof Error ? error.message : pick("تعذر مسح الـ History. حاول مرة أخرى.", "Could not clear History. Please try again."));
    },
  });

  if (!ready) return null;
  const account = {
    id: "demo-rep",
    fullName: authorName || pick("ليدر الدفعة", "Cohort leader"),
    cohortId: "demo-cohort",
    cohortName: null,
    role: "rep" as const,
    isDemo: true,
    preferredLanguage: "ar" as const,
  };
  const inboxThreads = threads.filter((thread) => thread.status === "needs_rep");
  const historyThreads = threads.filter((thread) => thread.status !== "needs_rep");
  const listedThreads = view === "inbox" ? inboxThreads : historyThreads;
  const selected = listedThreads.find((thread) => thread.id === selectedId) ?? listedThreads[0] ?? null;
  const statusLabel = (thread: DemoChatThread) => thread.status === "answered"
    ? pick("تم الرد", "Answered")
    : thread.status === "ai_answered"
      ? pick("إجابة فورية", "Instant answer")
      : pick("بانتظار الرد", "Waiting");

  function sendReply() {
    const text = reply.trim();
    if (!selected || !text || sendReplyMutation.isPending) return;
    if (!authorName) {
      setReplyError(pick("اكتب اسمك الأول قبل إرسال الرد.", "Enter your name before sending the reply."));
      return;
    }
    saveDemoName(authorName);
    setReplyError(null);
    sendReplyMutation.mutate({ data: { threadId: selected.id, body: text, name: authorName } });
  }

  function removeHistoryThread(thread: DemoChatThread) {
    if (deleteThreadMutation.isPending) return;
    const confirmed = window.confirm(pick(`حذف «${thread.title}» من الـ History؟`, `Delete "${thread.title}" from History?`));
    if (!confirmed) return;
    deleteThreadMutation.mutate({ data: { threadId: thread.id } });
  }

  function removeAllHistory() {
    if (clearHistoryMutation.isPending || historyThreads.length === 0) return;
    const confirmed = window.confirm(pick("مسح كل محادثات الـ History؟", "Clear all History conversations?"));
    if (!confirmed) return;
    clearHistoryMutation.mutate();
  }

  return (
    <DashboardShell account={account}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">{pick("صندوق الدفعة", "Cohort inbox")}</p>
          <h1 className="mt-2 text-3xl font-semibold">
            {view === "inbox" ? pick("المشكلات الواردة", "Incoming tickets") : pick("History", "History")}
          </h1>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {view === "history" && historyThreads.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full text-danger hover:text-danger"
              onClick={removeAllHistory}
              disabled={clearHistoryMutation.isPending}
            >
              <Trash2 className="size-4" />
              {pick("مسح الكل", "Clear all")}
            </Button>
          )}
          <div className="flex gap-1 rounded-full border bg-card p-1" role="tablist" aria-label={pick("نوع القائمة", "List view")}>
            <button
              type="button"
              role="tab"
              aria-selected={view === "inbox"}
              onClick={() => {
                setView("inbox");
                setSelectedId(null);
              }}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${view === "inbox" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}
            >
              {pick("الواردة", "Inbox")} ({inboxThreads.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "history"}
              onClick={() => {
                setView("history");
                setSelectedId(null);
              }}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${view === "history" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}
            >
              History ({historyThreads.length})
            </button>
          </div>
        </div>
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-3">
          {historyError && (
            <p className="rounded-xl bg-danger/10 px-3 py-2 text-xs text-danger" role="alert">{historyError}</p>
          )}
          {listedThreads.map((thread) => (
            <div
              key={thread.id}
              className={`flex items-start gap-2 rounded-2xl border p-3 ${selected?.id === thread.id ? "border-primary bg-card shadow-sm" : "bg-card/60 hover:bg-card"}`}
            >
              <button
                type="button"
                onClick={() => setSelectedId(thread.id)}
                className="min-w-0 flex-1 rounded-xl p-1 text-start"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="line-clamp-2 text-sm font-semibold">{thread.title}</p>
                  {thread.urgent && view === "inbox" && (
                    <span className="rounded-full bg-danger/10 px-2 py-1 text-xs text-danger">{pick("عاجل", "Urgent")}</span>
                  )}
                  {view === "history" && (
                    <span className="shrink-0 rounded-full bg-secondary px-2 py-1 text-xs text-muted-foreground">{statusLabel(thread)}</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {thread.authorRole === "rep" ? pick("ليدر الدفعة", "Cohort leader") : pick("طالب", "Student")} · {thread.authorName}
                </p>
                <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{thread.details}</p>
              </button>
              {view === "history" && (
                <button
                  type="button"
                  onClick={() => removeHistoryThread(thread)}
                  disabled={deleteThreadMutation.isPending}
                  className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-danger/10 hover:text-danger disabled:opacity-50"
                  aria-label={pick(`حذف ${thread.title} من الـ History`, `Delete ${thread.title} from History`)}
                  title={pick("حذف من الـ History", "Delete from History")}
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          ))}
          {threadsQuery.isLoading && <p className="px-1 py-2 text-xs text-muted-foreground">{pick("جارٍ التحميل…", "Loading…")}</p>}
        </aside>
        <section className="flex min-h-[560px] flex-col rounded-3xl border bg-card">
          {selected ? (
            <>
              <header className="border-b px-5 py-4">
                <p className="text-xs text-muted-foreground">
                  {selected.authorRole === "rep" ? pick("طلب من ليدر الدفعة", "Cohort leader request") : pick("طلب الطالب", "Student request")} · {selected.authorName}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{selected.title}</h2>
                  <span className="rounded-full bg-secondary px-2 py-1 text-xs text-muted-foreground">{statusLabel(selected)}</span>
                </div>
              </header>
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                {selected.messages.map((message) => (
                  <div key={message.id} className={message.role === "student" ? "ms-auto max-w-[85%]" : "me-auto max-w-[85%]"}>
                    <p className="mb-1 text-xs text-muted-foreground">
                      {message.role === "student"
                        ? message.authorName || selected.authorName || pick("الطالب", "Student")
                        : message.role === "rep"
                          ? message.authorName
                            ? pick(`ليدر الدفعة — ${message.authorName}`, `Cohort leader — ${message.authorName}`)
                            : pick("ليدر الدفعة", "Cohort leader")
                          : pick("HeyLeader", "HeyLeader")}
                    </p>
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
              {view === "inbox" ? (
                <div className="border-t p-4">
                  {replyError && <p className="mb-2 text-xs text-danger">{replyError}</p>}
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <label htmlFor="rep-reply-name" className="text-xs font-medium text-muted-foreground">{pick("اسمك", "Your name")}</label>
                    <Input
                      id="rep-reply-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      onBlur={() => saveDemoName(name)}
                      placeholder={pick("اكتب اسمك…", "Enter your name…")}
                      autoComplete="name"
                      maxLength={120}
                      className="h-9 max-w-xs rounded-xl bg-background text-sm"
                    />
                  </div>
                  <div className="rounded-2xl border bg-background p-2">
                    <Textarea
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      placeholder={pick("اكتب ردًا للطالب…", "Write a reply to the student…")}
                      className="min-h-20 resize-none border-0 shadow-none focus-visible:ring-0"
                      maxLength={4000}
                      aria-label={pick("رد الليدر", "Leader reply")}
                    />
                    <Button type="button" size="sm" className="ms-auto mt-2 rounded-full" onClick={sendReply} disabled={!reply.trim() || !authorName || sendReplyMutation.isPending}>
                      {pick("إرسال للطالب", "Send to student")}<Send className="size-4 rtl-flip" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="border-t px-5 py-4 text-xs text-muted-foreground">
                  {pick("محادثة في الـ History — للعرض فقط. استخدم أيقونة السلة لحذفها.", "History conversation — view only. Use the trash icon to delete it.")}
                </div>
              )}
            </>
          ) : (
            <div className="grid flex-1 place-items-center p-8 text-center text-muted-foreground">
              {view === "inbox"
                ? pick("لا توجد طلبات تحتاج ردًا الآن.", "No requests need a reply right now.")
                : pick("لا يوجد History لسه.", "No history yet.")}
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
