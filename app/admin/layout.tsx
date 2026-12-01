import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./_components/app-sidebar";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Layout(props: LayoutProps<"/admin">) {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    return redirect("/auth/admin-login");
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="min-h-[calc(100svh-3.5rem)] w-full bg-muted/30 p-3 sm:p-5">
        <div className="mb-3 inline-flex rounded-md border bg-background">
          <SidebarTrigger />
        </div>
        {props.children}
      </main>
    </SidebarProvider>
  );
}
