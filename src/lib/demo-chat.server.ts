import { neon } from "@neondatabase/serverless";
import {
  planDemoAiReply,
  type DemoChatThread,
  type DemoMessageRole,
  type DemoThreadStatus,
} from "@/lib/demo-chat";

const databaseUrl = process.env["DATABASE_URL"];
if (!databaseUrl) throw new Error("DATABASE_URL is not set");

const sql = neon(databaseUrl);

type RawMessage = { id: string; role: DemoMessageRole; text: string; createdAt: string | Date };

type RawThread = {
  id: string;
  title: string;
  details: string;
  urgent: boolean;
  status: DemoThreadStatus;
  student_read_at: string | Date | null;
  rep_read_at: string | Date | null;
  created_at: string | Date;
  updated_at: string | Date;
  messages: RawMessage[] | string | null;
};

function toIso(value: string | Date): string {
  if (value instanceof Date) return value.toISOString();
  return new Date(value.includes("T") ? value : value.replace(" ", "T")).toISOString();
}

function mapThread(row: RawThread): DemoChatThread {
  const rawMessages = typeof row.messages === "string"
    ? (JSON.parse(row.messages) as RawMessage[])
    : row.messages ?? [];
  return {
    id: row.id,
    title: row.title,
    details: row.details,
    urgent: row.urgent,
    status: row.status,
    studentReadAt: row.student_read_at ? toIso(row.student_read_at) : null,
    repReadAt: row.rep_read_at ? toIso(row.rep_read_at) : null,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
    messages: rawMessages.map((message) => ({
      id: String(message.id),
      role: message.role,
      text: message.text,
      createdAt: toIso(message.createdAt),
    })),
  };
}

export async function listThreads(): Promise<DemoChatThread[]> {
  const rows = (await sql`
    select t.id, t.title, t.details, t.urgent, t.status,
           t.student_read_at, t.rep_read_at, t.created_at, t.updated_at,
           coalesce((
             select json_agg(json_build_object(
               'id', m.id::text,
               'role', m.role,
               'text', m.body,
               'createdAt', m.created_at
             ) order by m.id asc)
             from demo_messages m
             where m.thread_id = t.id
           ), '[]'::json) as messages
    from demo_threads t
    order by t.updated_at desc, t.created_at desc
    limit 200
  `) as unknown as RawThread[];
  return rows.map(mapThread);
}

async function getThread(id: string): Promise<DemoChatThread> {
  const rows = (await sql`
    select t.id, t.title, t.details, t.urgent, t.status,
           t.student_read_at, t.rep_read_at, t.created_at, t.updated_at,
           coalesce((
             select json_agg(json_build_object(
               'id', m.id::text,
               'role', m.role,
               'text', m.body,
               'createdAt', m.created_at
             ) order by m.id asc)
             from demo_messages m
             where m.thread_id = t.id
           ), '[]'::json) as messages
    from demo_threads t
    where t.id = ${id}
  `) as unknown as RawThread[];
  const row = rows[0];
  if (!row) throw new Error("Thread not found");
  return mapThread(row);
}

export async function createThread(input: { text: string; urgent: boolean }): Promise<DemoChatThread> {
  const title = input.text.length > 60 ? `${input.text.slice(0, 57)}…` : input.text;
  const { status, reply } = planDemoAiReply(input.text, input.urgent);
  const rows = (await sql`
    insert into demo_threads (title, details, urgent, status)
    values (${title}, ${input.text}, ${input.urgent}, ${status})
    returning id
  `) as unknown as Array<{ id: string }>;
  const created = rows[0];
  if (!created) throw new Error("Thread was not created");
  await sql`
    insert into demo_messages (thread_id, role, body)
    values (${created.id}, 'student', ${input.text}), (${created.id}, 'ai', ${reply})
  `;
  return getThread(created.id);
}

export async function replyToThread(input: { threadId: string; body: string }): Promise<DemoChatThread> {
  const rows = (await sql`
    with target as (
      select id from demo_threads where id = ${input.threadId} and status = 'needs_rep'
    ), updated as (
      update demo_threads t
      set status = 'answered', updated_at = now(), student_read_at = null
      from target
      where t.id = target.id
      returning t.id
    ), inserted as (
      insert into demo_messages (thread_id, role, body)
      select id, 'rep', ${input.body} from updated
      returning id
    )
    select (select count(*)::int from inserted) as inserted
  `) as unknown as Array<{ inserted: number }>;
  if (!rows[0] || rows[0].inserted === 0) throw new Error("Thread is not awaiting a reply");
  return getThread(input.threadId);
}

export async function markThreadsRead(role: "student" | "rep"): Promise<{ updated: number }> {
  const rows = role === "student"
    ? (await sql`
        update demo_threads set student_read_at = now()
        where status = 'answered' and student_read_at is null
        returning id
      `) as unknown as Array<{ id: string }>
    : (await sql`
        update demo_threads set rep_read_at = now()
        where status = 'needs_rep' and rep_read_at is null
        returning id
      `) as unknown as Array<{ id: string }>;
  return { updated: rows.length };
}
