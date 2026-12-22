import { queryOptions } from "@tanstack/react-query";
import { getAccount } from "@/lib/auth.functions";
import { listMyTickets, listRepTickets, getTicketDetail } from "@/lib/tickets/tickets.functions";
import { listDirectoryEntries, listKnownIssues } from "@/lib/resources.functions";
import { listNotifications } from "@/lib/notifications.functions";
import { listDemoThreads } from "@/lib/demo-chat.functions";

export const accountQuery = () => queryOptions({ queryKey: ["account"], queryFn: () => getAccount() });
export const myTicketsQuery = () => queryOptions({ queryKey: ["tickets", "mine"], queryFn: () => listMyTickets() });
export const repTicketsQuery = () => queryOptions({ queryKey: ["tickets", "rep"], queryFn: () => listRepTickets() });
export const notificationsQuery = () => queryOptions({ queryKey: ["notifications"], queryFn: () => listNotifications() });
export const knownIssuesQuery = () => queryOptions({ queryKey: ["known-issues"], queryFn: () => listKnownIssues() });
export const directoryQuery = () => queryOptions({ queryKey: ["directory"], queryFn: () => listDirectoryEntries() });
export const ticketDetailQuery = (ticketId: string) =>
  queryOptions({ queryKey: ["tickets", "detail", ticketId], queryFn: () => getTicketDetail({ data: { ticketId } }) });
export const demoThreadsQuery = () =>
  queryOptions({
    queryKey: ["demo-threads"],
    queryFn: () => listDemoThreads(),
    refetchInterval: 3000,
  });
