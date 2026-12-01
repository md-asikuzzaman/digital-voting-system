import { NextResponse } from "next/server";
import { parseElectionDateTime } from "@/lib/date";
import { getEffectiveElectionStatus } from "@/lib/election";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const electionSchema = z.object({
  title: z.string().trim().min(3),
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
    return NextResponse.json({
      elections: elections.map((election) => ({
        ...election,
        status: getEffectiveElectionStatus(election.status, election.endDate),
      })),
    });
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
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
