import type { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { sql } from "drizzle-orm";
import {
  foreignKey,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";

/**
 * Drizzle ORM schema for Todone (SQLite via `bun:sqlite`).
 *
 * Timestamp convention: every `*_at` column is an `INTEGER` storing Unix epoch
 * **seconds** (not milliseconds). The default uses SQLite's built-in
 * `(unixepoch())` so the value is stamped by the database engine — deterministic
 * across timezone and clock-skew scenarios, independent of the JS runtime.
 *
 * IDs are opaque `TEXT` primary keys (nanoid), never auto-increment integers —
 * this keeps URL-stable identifiers and avoids leaking row counts.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Users
// ─────────────────────────────────────────────────────────────────────────────

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique("users_email_unique"),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
});

// ─────────────────────────────────────────────────────────────────────────────
// Sessions — opaque server-side session tokens (JWT alternative). Optional: if
// auth is purely stateless (JWT), this table can be dropped without affecting
// the rest of the schema.
// ─────────────────────────────────────────────────────────────────────────────

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique("sessions_token_unique"),
    expiresAt: integer("expires_at").notNull(),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [index("sessions_user_id_idx").on(table.userId)]
);

// ─────────────────────────────────────────────────────────────────────────────
// Lists — a user-owned collection of todos. Can be shared via list_members.
// ─────────────────────────────────────────────────────────────────────────────

export const lists = sqliteTable(
  "lists",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    color: text("color"),
    position: integer("position").notNull().default(0),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [index("lists_owner_id_idx").on(table.ownerId)]
);

// ─────────────────────────────────────────────────────────────────────────────
// List members — sharing / permissions. A composite primary key on
// (listId, userId) ensures a user appears at most once per list. `role` is
// either `'read'` or `'write'`, enforced at the service layer.
// ─────────────────────────────────────────────────────────────────────────────

export const listMembers = sqliteTable(
  "list_members",
  {
    listId: text("list_id")
      .notNull()
      .references(() => lists.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["read", "write"] })
      .notNull()
      .default("read"),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    primaryKey({ columns: [table.listId, table.userId] }),
    index("list_members_user_id_idx").on(table.userId),
  ]
);

// ─────────────────────────────────────────────────────────────────────────────
// Todos — the core entity. `parentId` is a self-referencing foreign key that
// enables one level of nesting (subtasks). Completing a parent is handled
// sensibly at the service layer (e.g. cascade-complete children). `position`
// drives manual drag-and-drop ordering.
// ─────────────────────────────────────────────────────────────────────────────

export const todos = sqliteTable(
  "todos",
  {
    id: text("id").primaryKey(),
    listId: text("list_id")
      .notNull()
      .references(() => lists.id, { onDelete: "cascade" }),
    parentId: text("parent_id"),
    title: text("title").notNull(),
    notes: text("notes"),
    dueDate: integer("due_date"),
    priority: text("priority", { enum: ["none", "low", "medium", "high"] })
      .notNull()
      .default("none"),
    completed: integer("completed", { mode: "boolean" }).notNull().default(false),
    position: integer("position").notNull().default(0),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    // Self-reference for subtasks. onDelete: cascade removes children with the
    // parent; restrict prevents orphaning if a caller tries to delete only the
    // link. We choose SET NULL so children become top-level todos when their
    // parent is deleted — sensible, no data loss.
    foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
      name: "todos_parent_id_fk",
    }).onDelete("set null"),
    index("todos_list_id_idx").on(table.listId),
    index("todos_parent_id_idx").on(table.parentId),
  ]
);

// ─────────────────────────────────────────────────────────────────────────────
// Tags — per-user named labels. A composite unique constraint on (userId,
// name) prevents duplicate tag names within a user's namespace.
// ─────────────────────────────────────────────────────────────────────────────

export const tags = sqliteTable(
  "tags",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    unique("tags_user_name_unique").on(table.userId, table.name),
    index("tags_user_id_idx").on(table.userId),
  ]
);

// ─────────────────────────────────────────────────────────────────────────────
// Todo-tags — many-to-many junction between todos and tags. Composite PK
// prevents duplicate associations.
// ─────────────────────────────────────────────────────────────────────────────

export const todoTags = sqliteTable(
  "todo_tags",
  {
    todoId: text("todo_id")
      .notNull()
      .references(() => todos.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.todoId, table.tagId] }),
    index("todo_tags_tag_id_idx").on(table.tagId),
  ]
);

// ─────────────────────────────────────────────────────────────────────────────
// Inferred types — the public type surface. `Select*` is the row shape returned
// by queries; `New*` is the insert shape (optional fields become optional).
// ─────────────────────────────────────────────────────────────────────────────

export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;

export type Session = InferSelectModel<typeof sessions>;
export type NewSession = InferInsertModel<typeof sessions>;

export type List = InferSelectModel<typeof lists>;
export type NewList = InferInsertModel<typeof lists>;

export type ListMember = InferSelectModel<typeof listMembers>;
export type NewListMember = InferInsertModel<typeof listMembers>;

export type Todo = InferSelectModel<typeof todos>;
export type NewTodo = InferInsertModel<typeof todos>;

export type Tag = InferSelectModel<typeof tags>;
export type NewTag = InferInsertModel<typeof tags>;

export type TodoTag = InferSelectModel<typeof todoTags>;
export type NewTodoTag = InferInsertModel<typeof todoTags>;
