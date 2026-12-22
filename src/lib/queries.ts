import { queryOptions } from "@tanstack/react-query";
import { getAccount } from "@/lib/auth.functions";
import { listMyTickets, listRepTickets, getTicketDetail } from "@/lib/tickets/tickets.functions";
import { listDirectoryEntries, listKnownIssues } from "@/lib/resources.functions";
import { listNotifications } from "@/lib/notifications.functions";
import { listDemoThreads, listRepDemoThreads } from "@/lib/demo-chat.functions";
import type { DemoAuthorRole } from "@/lib/demo-chat";

export const accountQuery = () => queryOptions({ queryKey: ["account"], queryFn: () => getAccount() });
export const myTicketsQuery = () => queryOptions({ queryKey: ["tickets", "mine"], queryFn: () => listMyTickets() });
export const repTicketsQuery = () => queryOptions({ queryKey: ["tickets", "rep"], queryFn: () => listRepTickets() });
export const notificationsQuery = () => queryOptions({ queryKey: ["notifications"], queryFn: () => listNotifications() });
export const knownIssuesQuery = () => queryOptions({ queryKey: ["known-issues"], queryFn: () => listKnownIssues() });
export const directoryQuery = () => queryOptions({ queryKey: ["directory"], queryFn: () => listDirectoryEntries() });
export const ticketDetailQuery = (ticketId: string) =>
  queryOptions({ queryKey: ["tickets", "detail", ticketId], queryFn: () => getTicketDetail({ data: { ticketId } }) });
export const demoThreadsQuery = (role: DemoAuthorRole, name: string) =>
  queryOptions({
    queryKey: ["demo-threads", "owner", role, name.trim()],
    queryFn: () => listDemoThreads({ data: { role, name } }),
    refetchInterval: 3000,
  });

export const demoRepThreadsQuery = () =>
  queryOptions({
    queryKey: ["demo-threads", "rep"],
    queryFn: () => listRepDemoThreads(),
    refetchInterval: 3000,
  });
