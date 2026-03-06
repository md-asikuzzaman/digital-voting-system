import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function ElectionPage({
  params,
}: {
  params: { id: string };
}) {
  const election = await prisma.election.findUnique({
    where: { id: params.id },
    include: { candidates: true },
  });

  if (!election) return <div className="p-6">Election not found</div>;

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">{election.title}</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        {election.description}
      </p>

      <div className="space-y-3">
        {election.candidates.map((c) => (
          <div
            key={c.id}
            className="p-3 border rounded flex justify-between items-center"
          >
            <div>
              <h3 className="font-semibold">{c.name}</h3>
              <p className="text-sm">{c.description}</p>
            </div>
            <div>
              {election.status === "active" ? (
                <form action="/api/vote" method="post">
                  <input type="hidden" name="voterId" value="" />
                  <input type="hidden" name="candidateId" value={c.id} />
                  <input type="hidden" name="electionId" value={election.id} />
                  <button className="px-3 py-1 bg-blue-600 text-white rounded">
                    Vote
                  </button>
                </form>
              ) : (
                <span className="text-sm text-muted-foreground">
                  Voting not available
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <Link
          href={`/results/${election.id}`}
          className="text-blue-600 hover:underline"
        >
          View Results
        </Link>
      </div>
    </div>
  );
}
