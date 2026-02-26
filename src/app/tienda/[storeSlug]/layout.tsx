import { StoreProvider } from '@/context/StoreContext';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/layout/CartDrawer';
import api from '@/lib/api';
import { notFound } from 'next/navigation';

async function getStoreSettings(slug: string) {
    try {
        const [storeRes, categoriesRes] = await Promise.all([
            api.get(`/store/${slug}`),
            api.get(`/store/${slug}/categories`).catch(() => ({ data: [] })) // Si falla, que no rompa la tienda
        ]);
        
        const storeData = storeRes.data.store;
        
        // Extraemos las categorías
        const categoriesData = categoriesRes.data;
        let categories = Array.isArray(categoriesData) ? categoriesData : (categoriesData?.data || []);
        
        // MOCK DE SEGURIDAD: Si el array de la BD viene vacío (ej. tienda sin categorías creadas o Error 404 en Laravel),
        // Inyectamos categorías de muestra para poder ver el diseño Evershop completo en el Frontend
        if (!Array.isArray(categories) || categories.length === 0) {
            categories = [
                { id: 'cat-1', slug: 'new-arrivals', name: 'New Arrivals' },
                { id: 'cat-2', slug: 'women', name: 'Women' },
                { id: 'cat-3', slug: 'men', name: 'Men' },
                { id: 'cat-4', slug: 'kids', name: 'Kids' },
                { id: 'cat-5', slug: 'shoes', name: 'Shoes' },
                { id: 'cat-6', slug: 'accessories', name: 'Accessories' }
            ];
        }

        storeData.categories = categories;
        
        // Mapeamos los campos que guardamos dentro de theme_config en el Dashboard
        // para que sean fácilmente accesibles en el frontend
        if (storeData.theme_config) {
            if (storeData.theme_config.branches) {
                storeData.branches = storeData.theme_config.branches;
            }
            if (storeData.theme_config.twitter || storeData.theme_config.youtube) {
                storeData.social_links = {
                    ...storeData.social_links,
                    twitter: storeData.theme_config.twitter || null,
                    youtube: storeData.theme_config.youtube || null,
                    instagram: storeData.instagram || null, // Aseguramos que tome los nativos de Laravel
                    facebook: storeData.facebook || null,
                    tiktok: storeData.tiktok || null
                };
            }
        } else {
             // Si theme_config no existe, mapeamos las redes nativas como respaldo
             storeData.social_links = {
                instagram: storeData.instagram || null,
                facebook: storeData.facebook || null,
                tiktok: storeData.tiktok || null
             }
        }

        return storeData;
    } catch (error) {
        console.error(`Failed to fetch store settings for slug: ${slug}, using fallback data.`);
        // FALLBACK: Para no romper el frontend si el backend no responde
        return {
            name: "Comercial Bravos SAC",
            description: "Tienda Oficial - Modo Desarrollo",
            favicon_url: null,
            logo_url: null,
            categories: [
                { id: 'cat-1', slug: 'polos', name: 'Polos' },
                { id: 'cat-2', slug: 'jeans', name: 'Jeans' },
                { id: 'cat-3', slug: 'zapatillas', name: 'Zapatillas' },
                { id: 'cat-4', slug: 'accesorios', name: 'Accesorios' },
                { id: 'cat-5', slug: 'ofertas', name: 'Ofertas' },
                { id: 'cat-6', slug: 'invierno', name: 'Colección Invierno' }
            ]
        };
    }
}

export async function generateMetadata({ params }: { params: Promise<{ storeSlug: string }> }) {
    const { storeSlug } = await params;
    const store = await getStoreSettings(storeSlug);
    if (!store) return { title: 'Tienda no encontrada' };

    return {
        title: store.name,
        description: store.description || `Bienvenido a ${store.name}`,
        icons: {
            icon: store.favicon_url || '/favicon.ico',
        }
    };
}

export default async function StoreLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ storeSlug: string }>;
}) {
    const { storeSlug } = await params;
    let settings = await getStoreSettings(storeSlug);

    if (!settings) {
        // Fallback redundante por si acaso
        settings = { name: "Comercial Bravos SAC" };
    }

    return (
        <StoreProvider storeSlug={storeSlug} storeName={settings.name} settings={settings}>
            <CartProvider>
                <Header />
                <main className="flex-grow w-full">
                    {children}
                </main>
                <CartDrawer storeSlug={storeSlug} />
                <Footer />
            </CartProvider>
        </StoreProvider>
    );
}
