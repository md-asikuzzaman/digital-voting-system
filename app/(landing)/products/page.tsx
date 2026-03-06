import Container from "@/components/shared/Container";
import Heading from "@/components/shared/Heading";
import { ProductCard } from "@/components/shared/ProductCard";

export const revalidate = 60;

// Products page removed for voting app. Keep placeholder route to avoid 404s.

export default function ProductsPage() {
  return (
    <section className="mt-12 px-4">
      <div className="max-w-4xl mx-auto p-6 bg-white rounded shadow">
        <h2 className="text-lg font-semibold">Products removed</h2>
        <p className="text-sm text-muted-foreground">
          This section was removed as it's not part of the voting system.
        </p>
      </div>
    </section>
  );
}
