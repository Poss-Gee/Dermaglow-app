
"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ProductGrid } from "@/components/features/product-grid";
import { useUserProfile } from "@/hooks/use-user-profile";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";

export default function ProductsPage() {
    const { profile } = useUserProfile();

    return (
        <>
            <PageHeader title="Products" showCart/>
            {profile.isMerchantMode && (
                <div className="p-4 border-b">
                    <Button asChild className="w-full">
                        <Link href="/products/add">
                            <PlusCircle className="mr-2" />
                            Add New Product
                        </Link>
                    </Button>
                </div>
            )}
            <ProductGrid />
        </>
    );
}
