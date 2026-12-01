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
      <main className="w-full p-4">
        <div className="bg-white shadow-md rounded-lg mb-4 inline-block">
          <SidebarTrigger />
        </div>
        {props.children}
      </main>
    </SidebarProvider>
  );
}
