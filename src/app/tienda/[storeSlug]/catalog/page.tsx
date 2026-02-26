import api from '@/lib/api';
import CatalogView from '@/components/CatalogView';

// Fetch categories on server
async function getCategories(slug: string) {
    try {
        const response = await api.get(`/store/${slug}/categories`);
        return Array.isArray(response.data) ? response.data : (response.data?.data || []);
    } catch (error) {
        console.error(`Failed to fetch categories`, error);
        return [];
    }
}

// Fetch products based on search params
async function getProducts(slug: string, searchParams: Record<string, string | string[] | undefined>) {
    try {
        // Construct query parameters
        const params = new URLSearchParams();
        Object.entries(searchParams).forEach(([key, value]) => {
            if (typeof value === 'string') {
                params.append(key, value);
            }
        });

        const response = await api.get(`/store/${slug}/products`, { params });
        return response.data;
    } catch (error) {
        console.error(`Failed to fetch products`, error);
        return { data: [], current_page: 1, last_page: 1, total: 0, per_page: 12 };
    }
}

export default async function CatalogPage({
    params,
    searchParams
}: {
    params: Promise<{ storeSlug: string }>,
    searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
    const resolvedParams = await params;
    const resolvedSearchParams = await searchParams;

    const categories = await getCategories(resolvedParams.storeSlug);
    const productsData = await getProducts(resolvedParams.storeSlug, resolvedSearchParams);

    // Normalize pagination data (Backend returns pagination at root)
    const pagination = {
        current_page: productsData.current_page || 1,
        last_page: productsData.last_page || 1,
        total: productsData.total || 0,
        per_page: productsData.per_page || 12
    };

    return (
        <CatalogView
            products={productsData.data || []}
            categories={categories}
            pagination={pagination}
            storeSlug={resolvedParams.storeSlug}
        />
    );
}
