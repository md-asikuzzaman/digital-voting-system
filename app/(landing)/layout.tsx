import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";

export default function Layout(props: LayoutProps<"/">) {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">{props.children}</main>
      <Footer />
    </div>
  );
}
