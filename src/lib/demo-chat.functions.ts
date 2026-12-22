import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { DemoChatThread } from "@/lib/demo-chat";

const authorName = z.string().trim().min(1).max(120);
const sessionId = z.string().uuid();

export const listDemoThreads = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ sessionId }).parse(data))
  .handler(async ({ data }): Promise<DemoChatThread[]> => {
    const { listThreads } = await import("@/lib/demo-chat.server");
    return listThreads(data.sessionId);
  });

export const listRepDemoThreads = createServerFn({ method: "GET" }).handler(async (): Promise<DemoChatThread[]> => {
  const { listAllThreads } = await import("@/lib/demo-chat.server");
  return listAllThreads();
});

export const createDemoThread = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({
    text: z.string().trim().min(1).max(4000),
    urgent: z.boolean(),
    name: authorName,
    role: z.enum(["student", "rep"]),
    sessionId,
  }).parse(data))
  .handler(async ({ data }): Promise<DemoChatThread> => {
    const { createThread } = await import("@/lib/demo-chat.server");
    return createThread({
      text: data.text,
      urgent: data.urgent,
      name: data.name,
      role: data.role,
      sessionId: data.sessionId,
    });
  });

export const replyToDemoThread = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({
    threadId: z.string().uuid(),
    body: z.string().trim().min(1).max(4000),
    name: authorName,
  }).parse(data))
  .handler(async ({ data }): Promise<DemoChatThread> => {
    const { replyToThread } = await import("@/lib/demo-chat.server");
    return replyToThread({ threadId: data.threadId, body: data.body, name: data.name });
  });

export const markDemoThreadsRead = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({
    role: z.enum(["student", "rep"]),
    sessionId: sessionId.optional(),
  }).parse(data))
  .handler(async ({ data }) => {
    const { markThreadsRead } = await import("@/lib/demo-chat.server");
    return markThreadsRead(data.role, data.sessionId);
  });

export const deleteDemoThread = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ threadId: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { deleteThread } = await import("@/lib/demo-chat.server");
    return deleteThread(data.threadId);
  });

export const clearDemoHistory = createServerFn({ method: "POST" }).handler(async () => {
  const { clearHistory } = await import("@/lib/demo-chat.server");
  return clearHistory();
});
