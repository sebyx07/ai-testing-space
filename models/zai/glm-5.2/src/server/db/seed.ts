import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "./client";
import { users } from "./schema";

/**
 * Deterministic seed — creates a demo user so `bin/setup` is reproducible and
 * later integration tests can rely on fixed credentials.
 *
 * Runnable directly: `bun run src/server/db/seed.ts` (the `db:seed` script).
 *
 * Idempotent: if the demo user already exists (matched by email) we refresh its
 * password hash and name instead of inserting a duplicate. Re-running the seed
 * therefore never leaves stale or conflicting data — safe to call on every
 * `bin/setup`.
 *
 * The connection comes from the `db` singleton in `./client`, which reads
 * `DATABASE_URL` directly (see that module's docs for why we avoid the `env`
 * singleton here). No `JWT_SECRET` is required to seed.
 */

/** Fixed demo credentials — integration tests depend on these exact values. */
export const DEMO_EMAIL = "demo@todone.app";
export const DEMO_PASSWORD = "demo1234";
export const DEMO_NAME = "Demo User";

/**
 * Inserts or refreshes the demo user. Exported so tests can call it against an
 * isolated database instance if needed.
 */
export async function seedDemoUser(): Promise<void> {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const [existing] = db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, DEMO_EMAIL))
    .limit(1)
    .all();

  if (existing) {
    db.update(users).set({ passwordHash, name: DEMO_NAME }).where(eq(users.id, existing.id)).run();
    console.log(`[seed] ✓ refreshed demo user <${DEMO_EMAIL}>`);
    return;
  }

  db.insert(users)
    .values({
      id: nanoid(),
      email: DEMO_EMAIL,
      passwordHash,
      name: DEMO_NAME,
    })
    .run();

  console.log(`[seed] ✓ created demo user <${DEMO_EMAIL}>`);
}

seedDemoUser().catch((error) => {
  console.error("[seed] ✗ seed failed:", error);
  process.exit(1);
});
