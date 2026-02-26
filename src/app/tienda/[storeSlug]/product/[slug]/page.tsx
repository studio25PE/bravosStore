import api from '@/lib/api';
import ProductDetailView from '@/components/ProductDetailView';
import { notFound } from 'next/navigation';

async function getProduct(slug: string, storeSlug: string) {
    try {
        const response = await api.get(`/store/${storeSlug}/products/${slug}`);
        return response.data;
    } catch (error) {
        console.error(`Failed to fetch product`, error);
        return null;
    }
}

export async function generateMetadata({ params }: { params: Promise<{ storeSlug: string, slug: string }> }) {
    const resolvedParams = await params;
    const data = await getProduct(resolvedParams.slug, resolvedParams.storeSlug);
    if (!data?.product) return { title: 'Producto no encontrado' };

    return {
        title: data.product.name,
        description: data.product.short_description || data.product.name,
        openGraph: {
            images: data.product.image ? [data.product.image] : [],
        },
    };
}

export default async function ProductPage({ params }: { params: Promise<{ storeSlug: string, slug: string }> }) {
    const resolvedParams = await params;
    const data = await getProduct(resolvedParams.slug, resolvedParams.storeSlug);

    if (!data || !data.product) {
        notFound();
    }

    return (
        <ProductDetailView
            product={data.product}
            relatedProducts={data.related_products || []}
            storeSlug={resolvedParams.storeSlug}
        />
    );
}
