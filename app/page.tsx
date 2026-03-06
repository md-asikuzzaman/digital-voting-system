import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  const elections = await prisma.election.findMany({
    include: { candidates: true },
  });

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Digital Voting System</h1>
      <div className="space-y-4">
        {elections.map((e) => (
          <div key={e.id} className="p-4 border rounded">
            <h2 className="text-xl font-semibold">{e.title}</h2>
            <p className="text-sm text-muted-foreground">{e.description}</p>
            <div className="mt-2">
              <Link
                href={`/elections/${e.id}`}
                className="text-blue-600 hover:underline"
              >
                View
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
