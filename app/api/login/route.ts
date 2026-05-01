import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import jwt from "jsonwebtoken";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Simple JWT-based login for API endpoints (NextAuth is also present for session management)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const configuredAdminPassword = process.env.ADMIN_PASSWORD;

    if (
      configuredAdminEmail &&
      configuredAdminPassword &&
      email.trim().toLowerCase() === configuredAdminEmail
    ) {
      if (password !== configuredAdminPassword) {
        return NextResponse.json(
          { error: "Invalid credentials" },
          { status: 401 },
        );
      }

      const hashedPassword = await bcrypt.hash(configuredAdminPassword, 10);

      const adminUser = await prisma.user.upsert({
        where: { email: configuredAdminEmail },
        update: {
          name: "Admin User",
          password: hashedPassword,
          role: "admin",
        },
        create: {
          name: "Admin User",
          email: configuredAdminEmail,
          password: hashedPassword,
          role: "admin",
        },
      });

      const token = jwt.sign(
        { id: adminUser.id, role: adminUser.role },
        process.env.JWT_SECRET || "secret",
        {
          expiresIn: "7d",
        },
      );

      return NextResponse.json({
        token,
        user: {
          id: adminUser.id,
          name: adminUser.name,
          email: adminUser.email,
          role: adminUser.role,
        },
      });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.password) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || "secret",
      {
        expiresIn: "7d",
      },
    );

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
