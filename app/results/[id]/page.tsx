import { prisma } from "@/lib/prisma";

export default async function ResultsPage({
  params,
}: {
  params: { id: string };
}) {
  const election = await prisma.election.findUnique({
    where: { id: params.id },
    include: { candidates: true },
  });

  if (!election) return <div className="p-6">Election not found</div>;

  if (election.status !== "finished")
    return <div className="p-6">Results are not available yet</div>;

  const total = election.candidates.reduce((acc, c) => acc + c.votesCount, 0);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Results for {election.title}</h1>
      <div className="space-y-3">
        {election.candidates.map((c) => (
          <div key={c.id} className="p-3 border rounded">
            <div className="flex justify-between">
              <div>
                <h3 className="font-semibold">{c.name}</h3>
                <p className="text-sm">{c.description}</p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold">{c.votesCount}</div>
                <div className="text-sm text-muted-foreground">
                  {total > 0
                    ? Math.round((c.votesCount / total) * 10000) / 100
                    : 0}
                  %
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
