import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Vote, CheckCircle2, Shield, Users } from "lucide-react";

export default async function Home() {
  const session = await auth();

  // If admin is logged in, redirect to admin dashboard
  // Voters stay on landing page to browse
  if (session?.user?.role === "admin") {
    redirect("/admin");
  }

  // Show landing page for voters and guests
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-800 text-white py-20 px-4">
        <div className="container mx-auto text-center">
          {session?.user ? (
            <>
              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                Welcome back, {session.user.name}!
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-blue-100">
                Ready to participate in active elections?
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Link href="/elections">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="text-lg px-8"
                  >
                    View Elections
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-lg px-8 bg-white/10 border-white/30 text-white hover:bg-white/20"
                  >
                    Go to Dashboard
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                Digital Voting System
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-blue-100">
                Secure, transparent, and accessible online voting platform
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Link href="/auth/login">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="text-lg px-8"
                  >
                    Login to Vote
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-lg px-8 bg-white/10 border-white/30 text-white hover:bg-white/20"
                  >
                    Register Now
                  </Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Why Choose Our Platform?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <Shield className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>Secure & Safe</CardTitle>
                <CardDescription>
                  Your vote is encrypted and protected with industry-standard
                  security measures
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CheckCircle2 className="h-12 w-12 text-green-600 mb-4" />
                <CardTitle>Transparent</CardTitle>
                <CardDescription>
                  Real-time results and complete transparency in the voting
                  process
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Vote className="h-12 w-12 text-purple-600 mb-4" />
                <CardTitle>Easy to Use</CardTitle>
                <CardDescription>
                  Simple and intuitive interface that makes voting accessible to
                  everyone
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-12 w-12 text-orange-600 mb-4" />
                <CardTitle>One Vote Per Person</CardTitle>
                <CardDescription>
                  Guaranteed uniqueness - each voter can vote only once per
                  election
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="bg-blue-100 text-blue-600 rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="text-xl font-semibold mb-2">Register/Login</h3>
              <p className="text-muted-foreground">
                Create an account or log in to access the voting platform
              </p>
            </div>

            <div className="text-center">
              <div className="bg-green-100 text-green-600 rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="text-xl font-semibold mb-2">Browse Elections</h3>
              <p className="text-muted-foreground">
                View active elections and candidate information
              </p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 text-purple-600 rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="text-xl font-semibold mb-2">Cast Your Vote</h3>
              <p className="text-muted-foreground">
                Select your candidate and submit your secure vote
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-700 text-white py-16 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Make Your Voice Heard?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of voters who trust our secure platform
          </p>
          <Link href="/auth/register">
            <Button size="lg" variant="secondary" className="text-lg px-8">
              Get Started Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
