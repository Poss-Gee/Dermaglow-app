import { PageHeader } from "@/components/layout/page-header";
import { ProductGrid } from "@/components/features/product-grid";

export default function ProductsPage() {
    return (
        <>
            <PageHeader title="Products" showCart/>
            <ProductGrid />
        </>
    );
}
