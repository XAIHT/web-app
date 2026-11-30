// Tlamatini-RC — Angela López Mendoza · XAIHT
//
// Upkeep that runs inside the production web server (boot.ts):
//
//   - prompts, answers and approval requests are kept at most
//     RC_RETENTION_DAYS days, as the Tlamatini-RC terms say. Removing a
//     computer on the Tlamatini-RC page deletes its records at once (store.ts);
//   - a warning at start-up when no account is an administrator: then the
//     invitation list can be changed only in the database itself.
import { count, eq, lt } from "drizzle-orm";
import { RC_RETENTION_DAYS } from "@contracts/rc";
import { rcCommands, rcMessages, users } from "../../db/schema";
import { getDb } from "../queries/connection";

const HOUR_MS = 60 * 60 * 1000;

// A table that has not been created yet (rc_commands appears with the first
// prompt) has nothing to remove.
function missingTable(error: unknown): boolean {
  for (let e: unknown = error; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    const { code, errno } = e as { code?: unknown; errno?: unknown };
    if (code === "ER_NO_SUCH_TABLE" || errno === 1146) return true;
  }
  return false;
}

function affectedRows(result: unknown): number {
  const header = Array.isArray(result) ? result[0] : result;
  const rows = (header as { affectedRows?: unknown } | undefined)?.affectedRows;
  return typeof rows === "number" ? rows : 0;
}

export async function purgeOldRcRecords(now = new Date()): Promise<{ messages: number; commands: number }> {
  const cutoff = new Date(now.getTime() - RC_RETENTION_DAYS * 24 * HOUR_MS);
  const db = getDb();
  const removed = { messages: 0, commands: 0 };
  // The longest lifetime a message can be sent with is 7 days, so nothing
  // older than the cutoff can still be delivered.
  try {
    removed.messages = affectedRows(await db.delete(rcMessages).where(lt(rcMessages.createdAt, cutoff)));
  } catch (error) {
    if (!missingTable(error)) throw error;
  }
  // A request untouched for that long has finished, expired or been abandoned.
  try {
    removed.commands = affectedRows(await db.delete(rcCommands).where(lt(rcCommands.updatedAt, cutoff)));
  } catch (error) {
    if (!missingTable(error)) throw error;
  }
  return removed;
}

export async function warnWithoutAdministrator(): Promise<void> {
  const [row] = await getDb().select({ admins: count() }).from(users).where(eq(users.role, "admin"));
  if (Number(row?.admins ?? 0) > 0) return;
  console.warn(
    "[Tlamatini-RC] No account is an administrator: the invitation list can be changed only in " +
      "the rc_access table, and the computers of accounts without an invitation receive no work. " +
      "Set OWNER_GOOGLE_SUB to the unionId of your users row and sign in again (docs/remote-prompts.md).",
  );
}

let timer: ReturnType<typeof setInterval> | null = null;

export function startRcUpkeep(): void {
  if (timer) return;
  const purge = () => {
    purgeOldRcRecords()
      .then(({ messages, commands }) => {
        if (messages + commands > 0) {
          console.log(`[Tlamatini-RC] Removed records older than ${RC_RETENTION_DAYS} days: ${messages} messages, ${commands} requests.`);
        }
      })
      .catch((error) => console.warn("[Tlamatini-RC] Old records could not be removed this hour", error));
  };
  warnWithoutAdministrator().catch((error) => console.warn("[Tlamatini-RC] Could not check for an administrator", error));
  purge();
  timer = setInterval(purge, HOUR_MS);
  // The hourly check never keeps the process alive on its own.
  timer.unref?.();
}
