import { Suspense } from "react";
import LoginForm from "../_components/LoginForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[calc(100vh-3.5rem)] place-items-center bg-muted/30 text-sm text-muted-foreground">
          Loading sign in…
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
