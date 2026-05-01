import { NextResponse } from "next/server";
import { parseElectionDateTime } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import jwt from "jsonwebtoken";

const electionSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  startDate: z
    .string()
    .refine((v) => !isNaN(Date.parse(v)), { message: "Invalid date" }),
  endDate: z
    .string()
    .refine((v) => !isNaN(Date.parse(v)), { message: "Invalid date" }),
});

export async function GET() {
  try {
    const elections = await prisma.election.findMany({
      orderBy: { startDate: "desc" },
      include: { candidates: true },
    });
    return NextResponse.json({ elections });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    // Authorization: only admins can create elections
    const authHeader = req.headers.get("authorization");
    if (!authHeader)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const token = authHeader.split(" ")[1];
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET || "secret") as {
        id: string;
        role: string;
      };
      if (payload.role !== "admin")
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = electionSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const { title, description, startDate, endDate } = parsed.data;

    let startParsed: Date;
    let endParsed: Date;

    try {
      startParsed = parseElectionDateTime(startDate, "Start date");
      endParsed = parseElectionDateTime(endDate, "End date");
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error ? error.message : "Invalid election dates",
        },
        { status: 400 },
      );
    }

    if (endParsed <= startParsed) {
      return NextResponse.json(
        { error: "End date must be after start date" },
        { status: 400 },
      );
    }

    const election = await prisma.election.create({
      data: {
        title,
        description,
        startDate: startParsed,
        endDate: endParsed,
        status: "upcoming",
      },
      include: { candidates: true },
    });

    return NextResponse.json({ election }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
