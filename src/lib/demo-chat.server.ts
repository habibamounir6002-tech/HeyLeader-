import { neon } from "@neondatabase/serverless";
import {
  buildDemoOwnerKey,
  planDemoAiReply,
  type DemoAuthorRole,
  type DemoChatThread,
  type DemoMessageRole,
  type DemoThreadStatus,
} from "@/lib/demo-chat";

const databaseUrl = process.env["DATABASE_URL"];
if (!databaseUrl) throw new Error("DATABASE_URL is not set");

const sql = neon(databaseUrl);

type RawMessage = {
  id: string;
  role: DemoMessageRole;
  text: string;
  authorName: string | null;
  createdAt: string | Date;
};

type RawThread = {
  id: string;
  title: string;
  details: string;
  author_name: string;
  author_role: DemoAuthorRole;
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
    authorName: row.author_name,
    authorRole: row.author_role,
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
      authorName: message.authorName ?? null,
      createdAt: toIso(message.createdAt),
    })),
  };
}

async function selectThreads(ownerKey?: string): Promise<DemoChatThread[]> {
  const rows = ownerKey
    ? (await sql`
        select t.id, t.title, t.details, t.author_name, t.author_role,
               t.urgent, t.status,
               t.student_read_at, t.rep_read_at, t.created_at, t.updated_at,
               coalesce((
                 select json_agg(json_build_object(
                   'id', m.id::text,
                   'role', m.role,
                   'text', m.body,
                   'authorName', m.author_name,
                   'createdAt', m.created_at
                 ) order by m.id asc)
                 from demo_messages m
                 where m.thread_id = t.id
               ), '[]'::json) as messages
        from demo_threads t
        where t.owner_key = ${ownerKey}
        order by t.updated_at desc, t.created_at desc
        limit 200
      `) as unknown as RawThread[]
    : (await sql`
        select t.id, t.title, t.details, t.author_name, t.author_role,
               t.urgent, t.status,
               t.student_read_at, t.rep_read_at, t.created_at, t.updated_at,
               coalesce((
                 select json_agg(json_build_object(
                   'id', m.id::text,
                   'role', m.role,
                   'text', m.body,
                   'authorName', m.author_name,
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

export async function listThreads(ownerKey: string): Promise<DemoChatThread[]> {
  return selectThreads(ownerKey);
}

export async function listAllThreads(): Promise<DemoChatThread[]> {
  return selectThreads();
}

async function getThread(id: string): Promise<DemoChatThread> {
  const rows = (await sql`
    select t.id, t.title, t.details, t.author_name, t.author_role,
           t.urgent, t.status,
           t.student_read_at, t.rep_read_at, t.created_at, t.updated_at,
           coalesce((
             select json_agg(json_build_object(
               'id', m.id::text,
               'role', m.role,
               'text', m.body,
               'authorName', m.author_name,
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

export async function createThread(input: {
  text: string;
  urgent: boolean;
  name: string;
  role: DemoAuthorRole;
}): Promise<DemoChatThread> {
  const title = input.text.length > 60 ? `${input.text.slice(0, 57)}…` : input.text;
  const ownerKey = buildDemoOwnerKey(input.role, input.name);
  const { status, reply } = planDemoAiReply(input.text, input.urgent);
  const rows = (await sql`
    insert into demo_threads (owner_key, title, details, author_name, author_role, urgent, status)
    values (${ownerKey}, ${title}, ${input.text}, ${input.name}, ${input.role}, ${input.urgent}, ${status})
    on conflict (owner_key) do update set
      title = excluded.title,
      details = excluded.details,
      author_name = excluded.author_name,
      author_role = excluded.author_role,
      urgent = excluded.urgent,
      status = excluded.status,
      student_read_at = null,
      rep_read_at = null,
      updated_at = now()
    returning id
  `) as unknown as Array<{ id: string }>;
  const created = rows[0];
  if (!created) throw new Error("Thread was not created");
  await sql`
    insert into demo_messages (thread_id, role, body, author_name)
    values (${created.id}, 'student', ${input.text}, ${input.name}),
           (${created.id}, 'ai', ${reply}, null)
  `;
  return getThread(created.id);
}

export async function replyToThread(input: { threadId: string; body: string; name: string }): Promise<DemoChatThread> {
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
      insert into demo_messages (thread_id, role, body, author_name)
      select id, 'rep', ${input.body}, ${input.name} from updated
      returning id
    )
    select (select count(*)::int from inserted) as inserted
  `) as unknown as Array<{ inserted: number }>;
  if (!rows[0] || rows[0].inserted === 0) throw new Error("Thread is not awaiting a reply");
  return getThread(input.threadId);
}

export async function markThreadsRead(role: "student" | "rep", name?: string): Promise<{ updated: number }> {
  if (role === "student") {
    if (!name) throw new Error("Name is required");
    const ownerKey = buildDemoOwnerKey("student", name);
    const rows = (await sql`
      update demo_threads set student_read_at = now()
      where status = 'answered' and student_read_at is null and owner_key = ${ownerKey}
      returning id
    `) as unknown as Array<{ id: string }>;
    return { updated: rows.length };
  }
  const rows = (await sql`
    update demo_threads set rep_read_at = now()
    where status = 'needs_rep' and rep_read_at is null
    returning id
  `) as unknown as Array<{ id: string }>;
  return { updated: rows.length };
}

export async function deleteThread(threadId: string): Promise<{ deleted: boolean }> {
  const rows = (await sql`
    delete from demo_threads
    where id = ${threadId} and status = 'answered'
    returning id
  `) as unknown as Array<{ id: string }>;
  return { deleted: rows.length > 0 };
}

export async function clearHistory(): Promise<{ deleted: number }> {
  const rows = (await sql`
    delete from demo_threads
    where status = 'answered'
    returning id
  `) as unknown as Array<{ id: string }>;
  return { deleted: rows.length };
}
