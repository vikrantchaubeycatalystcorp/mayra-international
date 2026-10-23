/**
 * Create (or reset) a demo ADMIN-role account for testing role permissions.
 *
 * Run: node --env-file=.env scripts/create-demo-admin.mjs <email> <password>
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error("Usage: node --env-file=.env scripts/create-demo-admin.mjs <email> <password (8+ chars)>");
  process.exit(1);
}

const prisma = new PrismaClient();

try {
  const hashed = await bcrypt.hash(password, 12);
  const admin = await prisma.admin.upsert({
    where: { email },
    update: { password: hashed, role: "ADMIN", isActive: true, loginAttempts: 0, lockedUntil: null },
    create: { name: "Demo Admin", email, password: hashed, role: "ADMIN", isActive: true },
  });
  console.log(`✓ Demo admin ready: ${admin.email} (role: ${admin.role})`);
} finally {
  await prisma.$disconnect();
}
