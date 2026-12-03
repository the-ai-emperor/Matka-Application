import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { relations } from "../../relation";
import { authTable, type AuthInsert } from "../../schema/auth/auth/auth.table";

const FIRST_NAMES = [
  "Aarav",
  "Vivaan",
  "Aditya",
  "Vihaan",
  "Arjun",
  "Sai",
  "Reyansh",
  "Ayaan",
  "Krishna",
  "Ishaan",
  "Rohan",
  "Karan",
  "Rahul",
  "Vikram",
  "Ankit",
  "Deepak",
  "Suresh",
  "Ramesh",
  "Mahesh",
  "Nitin",
  "Priya",
  "Ananya",
  "Diya",
  "Kavya",
  "Neha",
];

const LAST_NAMES = [
  "Sharma",
  "Verma",
  "Patel",
  "Gupta",
  "Singh",
  "Yadav",
  "Joshi",
  "Mehta",
  "Desai",
  "Kulkarni",
  "Nair",
  "Reddy",
  "Chauhan",
  "Mishra",
  "Tiwari",
  "Pandey",
  "Rathore",
  "Bansal",
  "Agarwal",
  "Malhotra",
];

const PHONE_PREFIXES = [
  "98",
  "97",
  "96",
  "95",
  "94",
  "88",
  "87",
  "79",
  "70",
  "63",
];

function buildDummyUsers(): AuthInsert[] {
  const now = Date.now();
  const rows: AuthInsert[] = [];

  for (let i = 0; i < 100; i += 1) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length] ?? "Player";
    const last = LAST_NAMES[Math.floor(i / 5) % LAST_NAMES.length] ?? "Kumar";
    const prefix = PHONE_PREFIXES[i % PHONE_PREFIXES.length] ?? "98";
    const suffix = String(10000001 + i).padStart(8, "0");
    const phone = `${prefix}${suffix}`;

    const userType: AuthInsert["user_type"] =
      i < 5 ? "admin" : i < 20 ? "demo" : "user";
    const isVerified = i < 5 ? true : i % 4 !== 0;
    const isActive = i < 5 ? true : i % 5 !== 0;

    // First 12 users created today; remaining spread across last 30 days.
    const hoursAgo = i < 12 ? (i % 8) + 1 : 24 * ((i % 30) + 1) + (i % 12);
    const createdAt = new Date(now - hoursAgo * 60 * 60 * 1000);
    const updatedHoursAfter = i % 3 === 0 ? Math.min(hoursAgo - 0.5, 4) : 0;
    const updatedAt = new Date(
      createdAt.getTime() + Math.max(0, updatedHoursAfter) * 60 * 60 * 1000,
    );

    const pin = String(100000 + ((i * 7919 + 12345) % 900000));

    rows.push({
      name: `${first} ${last}`,
      phone,
      pin,
      user_type: userType,
      is_active: isActive,
      is_verified: isVerified,
      created_at: createdAt,
      updated_at: updatedAt,
    });
  }

  return rows;
}

export async function seed(
  db: NodePgDatabase<typeof relations>,
): Promise<void> {
  const users = buildDummyUsers();

  await db
    .insert(authTable)
    .values(users)
    .onConflictDoNothing({ target: authTable.phone });
}
