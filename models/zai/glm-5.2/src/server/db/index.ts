/**
 * Barrel for the data-access layer. Callers import from `../db`:
 *
 * ```ts
 * import { db, users, type User } from "../db";
 * ```
 *
 * Only the public surface is re-exported — the connection singleton, schema
 * tables, and inferred row types. Internal helpers stay private to this module.
 */

export { createDb, db, resolveDbPath, type AppDatabase } from "./client";

export {
  listMembers,
  lists,
  sessions,
  tags,
  todoTags,
  todos,
  users,
} from "./schema";

export type {
  List,
  ListMember,
  NewList,
  NewListMember,
  NewSession,
  NewTag,
  NewTodo,
  NewTodoTag,
  NewUser,
  Session,
  Tag,
  Todo,
  TodoTag,
  User,
} from "./schema";
