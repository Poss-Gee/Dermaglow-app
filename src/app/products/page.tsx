import { Header } from "@/components/layout/header";
import { ProductGrid } from "@/components/features/product-grid";

export default function ProductsPage() {
    return (
        <div className="bg-background">
            <Header />
            <ProductGrid />
        </div>
    );
}
