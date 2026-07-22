import { and, eq } from "drizzle-orm";
import { db } from "./index";
import { lists, tags, todos, todoTags, users } from "./schema";

/**
 * Idempotent demo-data seed. Safe to run any number of times: every row uses a
 * fixed UUID and is only inserted when missing, so re-runs never duplicate or
 * overwrite existing data.
 */

const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
const DEMO_LIST_ID = "00000000-0000-4000-8000-000000000002";
const DEMO_TAG_HOME_ID = "00000000-0000-4000-8000-000000000003";
const DEMO_TAG_ERRANDS_ID = "00000000-0000-4000-8000-000000000004";
const DEMO_TODO_BUY_MILK_ID = "00000000-0000-4000-8000-000000000005";
const DEMO_TODO_PLANTS_ID = "00000000-0000-4000-8000-000000000006";
const DEMO_TODO_READ_ID = "00000000-0000-4000-8000-000000000007";

const DEMO_EMAIL = "demo@todone.local";
const DEMO_PASSWORD = "password";

let inserted = 0;
let skipped = 0;

async function ensureUser(): Promise<void> {
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.id, DEMO_USER_ID));
  if (existing.length > 0) {
    skipped += 1;
    return;
  }
  const passwordHash = await Bun.password.hash(DEMO_PASSWORD, { algorithm: "bcrypt", cost: 10 });
  await db.insert(users).values({
    id: DEMO_USER_ID,
    email: DEMO_EMAIL,
    passwordHash,
    name: "Demo User",
  });
  inserted += 1;
}

async function ensureList(): Promise<void> {
  const existing = await db.select({ id: lists.id }).from(lists).where(eq(lists.id, DEMO_LIST_ID));
  if (existing.length > 0) {
    skipped += 1;
    return;
  }
  await db.insert(lists).values({
    id: DEMO_LIST_ID,
    ownerId: DEMO_USER_ID,
    title: "Inbox",
  });
  inserted += 1;
}

async function ensureTags(): Promise<void> {
  const seedTags = [
    { id: DEMO_TAG_HOME_ID, name: "home", color: "#4ade80" },
    { id: DEMO_TAG_ERRANDS_ID, name: "errands", color: "#facc15" },
  ];
  for (const tag of seedTags) {
    const existing = await db.select({ id: tags.id }).from(tags).where(eq(tags.id, tag.id));
    if (existing.length > 0) {
      skipped += 1;
      continue;
    }
    await db.insert(tags).values({ ...tag, userId: DEMO_USER_ID });
    inserted += 1;
  }
}

function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

async function ensureTodos(): Promise<void> {
  const seedTodos = [
    {
      id: DEMO_TODO_BUY_MILK_ID,
      title: "Buy milk",
      notesMd: "Oat milk if they have it.",
      dueAt: daysFromNow(1),
      priority: "high" as const,
      completedAt: null,
      position: 1.0,
      recurrence: null,
    },
    {
      id: DEMO_TODO_PLANTS_ID,
      title: "Water the plants",
      notesMd: null,
      dueAt: daysFromNow(7),
      priority: "low" as const,
      completedAt: null,
      position: 2.0,
      recurrence: "weekly" as const,
    },
    {
      id: DEMO_TODO_READ_ID,
      title: "Read the Todone README",
      notesMd: "See `bin/setup` for the one-command bootstrap.",
      dueAt: null,
      priority: "none" as const,
      completedAt: new Date().toISOString(),
      position: 3.0,
      recurrence: null,
    },
  ];
  for (const todo of seedTodos) {
    const existing = await db.select({ id: todos.id }).from(todos).where(eq(todos.id, todo.id));
    if (existing.length > 0) {
      skipped += 1;
      continue;
    }
    await db.insert(todos).values({
      ...todo,
      listId: DEMO_LIST_ID,
      parentId: null,
    });
    inserted += 1;
  }
}

async function ensureTodoTags(): Promise<void> {
  const links = [
    { todoId: DEMO_TODO_BUY_MILK_ID, tagId: DEMO_TAG_ERRANDS_ID },
    { todoId: DEMO_TODO_PLANTS_ID, tagId: DEMO_TAG_HOME_ID },
  ];
  for (const link of links) {
    const existing = await db
      .select({ todoId: todoTags.todoId })
      .from(todoTags)
      .where(and(eq(todoTags.todoId, link.todoId), eq(todoTags.tagId, link.tagId)));
    if (existing.length > 0) {
      skipped += 1;
      continue;
    }
    await db.insert(todoTags).values(link);
    inserted += 1;
  }
}

async function main(): Promise<void> {
  await ensureUser();
  await ensureList();
  await ensureTags();
  await ensureTodos();
  await ensureTodoTags();
  console.log(
    `Seed complete: ${inserted} row(s) inserted, ${skipped} already present (idempotent).`
  );
  console.log(`Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main().catch((error: unknown) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
