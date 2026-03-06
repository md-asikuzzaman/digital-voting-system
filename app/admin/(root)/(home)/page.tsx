// Admin home simplified for voting app

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <>
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mb-4">
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
              📊 Elections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">—</p>
            <p className="text-sm text-muted-foreground">
              Manage elections and results
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
              🧾 Votes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-blue-600">—</p>
            <p className="text-sm text-muted-foreground">
              Total votes & summary
            </p>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
