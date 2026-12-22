import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { DemoChatThread } from "@/lib/demo-chat";

export const listDemoThreads = createServerFn({ method: "GET" }).handler(async (): Promise<DemoChatThread[]> => {
  const { listThreads } = await import("@/lib/demo-chat.server");
  return listThreads();
});

export const createDemoThread = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({
    text: z.string().trim().min(1).max(4000),
    urgent: z.boolean(),
  }).parse(data))
  .handler(async ({ data }): Promise<DemoChatThread> => {
    const { createThread } = await import("@/lib/demo-chat.server");
    return createThread({ text: data.text, urgent: data.urgent });
  });

export const replyToDemoThread = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({
    threadId: z.string().uuid(),
    body: z.string().trim().min(1).max(4000),
  }).parse(data))
  .handler(async ({ data }): Promise<DemoChatThread> => {
    const { replyToThread } = await import("@/lib/demo-chat.server");
    return replyToThread({ threadId: data.threadId, body: data.body });
  });

export const markDemoThreadsRead = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ role: z.enum(["student", "rep"]) }).parse(data))
  .handler(async ({ data }) => {
    const { markThreadsRead } = await import("@/lib/demo-chat.server");
    return markThreadsRead(data.role);
  });
