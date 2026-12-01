import Footer from "@/components/layout/Footer";

export default function Layout(props: LayoutProps<"/">) {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">{props.children}</main>
      <Footer />
    </div>
  );
}
