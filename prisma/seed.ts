import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Create admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@voting.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123"; // Change this in production!

  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log("✅ Admin user already exists");
  } else {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    const admin = await prisma.user.create({
      data: {
        name: "Admin User",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
      },
    });

    console.log("✅ Admin user created:");
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    console.log(`   ⚠️  Please change the password after first login!`);
  }

  // Create sample voter
  const voterEmail = "voter@voting.com";
  const voterPassword = "voter123";

  const existingVoter = await prisma.user.findUnique({
    where: { email: voterEmail },
  });

  if (existingVoter) {
    console.log("✅ Sample voter already exists");
  } else {
    const hashedPassword = await bcrypt.hash(voterPassword, 10);

    const voter = await prisma.user.create({
      data: {
        name: "Sample Voter",
        email: voterEmail,
        password: hashedPassword,
        role: "voter",
      },
    });

    console.log("✅ Sample voter created:");
    console.log(`   Email: ${voterEmail}`);
    console.log(`   Password: ${voterPassword}`);
  }

  console.log("\n🎉 Database seeding completed!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
