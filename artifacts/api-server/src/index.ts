import app from "./app";
import { logger } from "./lib/logger";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function seedAdmin() {
  try {
    const [existing] = await db
      .select({ id: usersTable.id, isAdmin: usersTable.isAdmin })
      .from(usersTable)
      .where(eq(usersTable.email, "admin@univelpay.com"))
      .limit(1);

    if (existing) {
      if (!existing.isAdmin) {
        await db
          .update(usersTable)
          .set({ isAdmin: true })
          .where(eq(usersTable.id, existing.id));
        logger.info("Admin user promoted to admin");
      } else {
        logger.info("Admin user already exists");
      }
      return;
    }

    const passwordHash = await bcrypt.hash("admin123", 10);
    await db.insert(usersTable).values({
      name: "Administrador",
      email: "admin@univelpay.com",
      passwordHash,
      balance: "0.00",
      isAdmin: true,
    });
    logger.info("Admin user created");
  } catch (err) {
    logger.error({ err }, "Failed to seed admin user");
  }
}

seedAdmin().then(() => {
  app.listen(port, (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }
    logger.info({ port }, "Server listening");
  });
});
