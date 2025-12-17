import "../config/load-env.js";
import { db } from "../config/database.js";
import { usersTable } from "./schema.js";

async function testDb() {
  // insert
  await db.insert(usersTable).values({
    clerkId: "test_user_123",
    email: "test@example.com",
  });

  // select
  const rows = await db.select().from(usersTable);
  console.log("Users:", rows);
}

testDb().catch(console.error);
