import api from '@/lib/api';
import StorefrontHome from '@/components/StorefrontHome';

async function getHomepageData(slug: string) {
    try {
        const response = await api.get(`/store/${slug}/homepage`);
        return response.data;
    } catch (error) {
        console.error(`Failed to fetch homepage data for slug: ${slug}, using fallback data.`);
        return {
            banners: [
                {
                    image_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1920'
                }
            ],
            featured_products: [
                { id: 1, name: "Premium T-Shirt", price: "29.99", category: { name: "Men" }, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&q=80" },
                { id: 2, name: "Classic Jeans", price: "59.99", category: { name: "Women" }, image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=400&q=80" },
                { id: 3, name: "Urban Sneakers", price: "89.99", category: { name: "Shoes" }, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80" },
                { id: 4, name: "Leather Jacket", price: "199.99", category: { name: "Outerwear" }, image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80" }
            ]
        };
    }
}

export default async function Page({ params }: { params: Promise<{ storeSlug: string }> }) {
    const { storeSlug } = await params;
    const data = await getHomepageData(storeSlug);

    return <StorefrontHome data={data} />;
}
