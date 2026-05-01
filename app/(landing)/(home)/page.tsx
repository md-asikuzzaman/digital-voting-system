import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/lib/auth";
import {
  CheckCircle2,
  Shield,
  Users,
  Vote,
  ArrowRight,
  Lock,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  // If admin is logged in, redirect to admin dashboard
  // Voters stay on landing page to browse
  if (session?.user?.role === "admin") {
    redirect("/admin");
  }

  // Show landing page for voters and guests
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - Professional Green Gradient */}
      <section className="bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 text-white py-24 px-4 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full -mr-36 -mt-36"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full -ml-48 -mb-48"></div>

        <div className="container mx-auto text-center relative z-10">
          {session?.user ? (
            <>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
                Welcome back, {session.user.name}!
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-emerald-50 max-w-2xl mx-auto">
                Ready to participate in active elections and make your voice
                heard?
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Link href="/elections">
                  <Button
                    size="lg"
                    className="text-lg px-8 bg-white text-emerald-700 hover:bg-emerald-50 font-semibold shadow-lg"
                  >
                    View Elections
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button
                    size="lg"
                    className="text-lg px-8 bg-emerald-500 text-white hover:bg-emerald-400 font-semibold shadow-lg border-0"
                  >
                    Go to Dashboard
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
                Digital Voting System
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-emerald-50 max-w-3xl mx-auto">
                Secure, transparent, and accessible online voting platform that
                empowers every voice
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Link href="/auth/login">
                  <Button
                    size="lg"
                    className="text-lg px-8 bg-white text-emerald-700 hover:bg-emerald-50 font-semibold shadow-lg"
                  >
                    Login to Vote
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button
                    size="lg"
                    className="text-lg px-8 bg-emerald-500 text-white hover:bg-emerald-400 font-semibold shadow-lg border-0"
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
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Built with security, transparency, and accessibility at its core
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <Shield className="h-12 w-12 text-emerald-600 mb-4" />
                <CardTitle className="text-emerald-900">
                  Secure & Safe
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Military-grade encryption and industry-standard security
                  protocols protect every vote
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <Lock className="h-12 w-12 text-green-600 mb-4" />
                <CardTitle className="text-green-900">
                  End-to-End Verified
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Complete vote verification and real-time transparency
                  throughout the process
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <Zap className="h-12 w-12 text-teal-600 mb-4" />
                <CardTitle className="text-teal-900">Fast & Reliable</CardTitle>
                <CardDescription className="text-gray-600">
                  Lightning-fast processing with 99.9% uptime guarantee for
                  uninterrupted voting
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <Users className="h-12 w-12 text-emerald-700 mb-4" />
                <CardTitle className="text-emerald-900">
                  One Vote Per Person
                </CardTitle>
                <CardDescription className="text-gray-600">
                  Guaranteed uniqueness with verified email authentication for
                  fair elections
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              A simple three-step process to make your voice count
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center group">
              <div className="bg-gradient-to-br from-emerald-100 to-green-100 text-emerald-600 rounded-full w-20 h-20 flex items-center justify-center text-3xl font-bold mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                1
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Register/Login
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Create a secure account or log in with your credentials to
                access the voting platform
              </p>
            </div>

            <div className="text-center group">
              <div className="bg-gradient-to-br from-green-100 to-teal-100 text-green-600 rounded-full w-20 h-20 flex items-center justify-center text-3xl font-bold mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                2
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Browse Elections
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Explore active elections, view candidate profiles and detailed
                information about each option
              </p>
            </div>

            <div className="text-center group">
              <div className="bg-gradient-to-br from-teal-100 to-emerald-100 text-teal-600 rounded-full w-20 h-20 flex items-center justify-center text-3xl font-bold mx-auto mb-6 group-hover:shadow-lg transition-shadow">
                3
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Verify & Vote
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Receive a verification code via email, verify your identity, and
                submit your secure vote
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Security Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-emerald-50 to-green-50">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-4xl font-bold text-emerald-700 mb-2">
                100%
              </div>
              <p className="text-gray-700 font-semibold">Secure & Encrypted</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-700 mb-2">24/7</div>
              <p className="text-gray-700 font-semibold">
                Monitoring & Support
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-teal-700 mb-2">∞</div>
              <p className="text-gray-700 font-semibold">
                Scalable Infrastructure
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 text-white py-20 px-4 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>

        <div className="container mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
            Ready to Make Your Voice Heard?
          </h2>
          <p className="text-xl mb-10 text-emerald-50 max-w-2xl mx-auto">
            Join thousands of voters who trust our secure, transparent, and
            accessible platform
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/auth/register">
              <Button
                size="lg"
                className="text-lg px-8 bg-white text-emerald-700 hover:bg-emerald-50 font-semibold shadow-lg"
              >
                Get Started Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button
                size="lg"
                className="text-lg px-8 bg-emerald-500 text-white hover:bg-emerald-400 font-semibold shadow-lg border-0"
              >
                Already Have Account?
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
