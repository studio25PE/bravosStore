'use client';

import { useStore } from '@/context/StoreContext';
import Link from 'next/link';

export default function StorefrontHome({ data }: { data: any }) {
    const { themeConfig, storeSlug } = useStore();
    const blocks = themeConfig.layout.home_page.blocks || [];

    return (
        <div className="flex flex-col w-full bg-white">
            {blocks.map((block) => {
                if (block.type === 'hero_banner' && block.settings.show !== false) {
                    const bannerImg = data?.banners?.[0]?.image_url || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1920';
                    return (
                        <section 
                            key={block.id} 
                            className="relative flex items-center justify-center overflow-hidden w-full h-[75vh] min-h-[500px]"
                        >
                            <img 
                                src={bannerImg} 
                                alt={block.settings.title} 
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                            {/* Overlay sutil para hacer el texto legible */}
                            <div className="absolute inset-0 bg-black/30"></div>
                            
                            <div className="relative z-10 text-center px-4 flex flex-col items-center">
                                <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-10 tracking-[0.05em] uppercase">
                                    {block.settings.title || 'NEW COLLECTION'}
                                </h1>
                                <Link 
                                    href={`/tienda/${storeSlug}/catalog`}
                                    className="inline-flex items-center justify-center bg-black text-white px-12 py-5 uppercase text-[13px] font-bold tracking-[0.2em] hover:bg-gray-800 transition-colors"
                                >
                                    {block.settings.button_text || 'SHOP NOW'}
                                </Link>
                            </div>
                        </section>
                    );
                }

                if (block.type === 'product_grid') {
                    const products = data?.featured_products || [];
                    const cols = block.settings.columns_desktop || 4;
                    const gridClass = `grid grid-cols-2 md:grid-cols-${cols === 5 ? '5' : cols === 4 ? '4' : '3'} gap-x-4 md:gap-x-8 gap-y-12 md:gap-y-16`;

                    return (
                        <section key={block.id} className="max-w-[1400px] mx-auto px-4 md:px-8 py-20 md:py-32 w-full">
                            <h2 className="text-2xl md:text-3xl font-extrabold text-black mb-16 text-center uppercase tracking-[0.1em]">
                                {block.settings.title || 'FEATURED PRODUCTS'}
                            </h2>
                            {products.length > 0 ? (
                                <div className={gridClass}>
                                    {products.slice(0, block.settings.limit || 8).map((product: any) => (
                                        <div key={product.id} className="group relative flex flex-col">
                                            {/* Imagen de producto - SIN BORDES */}
                                            <div className="aspect-[3/4] w-full overflow-hidden bg-gray-50 mb-5 relative">
                                                <img
                                                    src={product.image || 'https://via.placeholder.com/400x500'}
                                                    alt={product.name}
                                                    className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-in-out"
                                                />
                                                {/* Botón rápido "Add to Cart" flotante tipo Evershop (opcional) */}
                                                <div className="absolute bottom-0 left-0 w-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-full group-hover:translate-y-0">
                                                    <button className="w-full bg-black/90 text-white py-3 text-xs uppercase tracking-widest font-bold hover:bg-black">
                                                        Quick Add
                                                    </button>
                                                </div>
                                            </div>
                                            {/* Textos - Alineados a la izquierda */}
                                            <div className="flex flex-col text-left px-1">
                                                <h3 className="text-[13px] md:text-sm font-semibold text-gray-900 mb-1.5 line-clamp-1 hover:underline">
                                                    <Link href={`/tienda/${storeSlug}/product/${product.slug || product.id}`}>
                                                        <span aria-hidden="true" className="absolute inset-0" />
                                                        {product.name}
                                                    </Link>
                                                </h3>
                                                <p className="text-[13px] md:text-sm font-bold text-black tracking-wide">
                                                    ${product.price}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-center text-gray-500 uppercase tracking-widest text-sm">No products found.</p>
                            )}
                        </section>
                    );
                }
                
                if (block.type === 'rich_text') {
                    return (
                        <section key={block.id} className="max-w-3xl mx-auto px-6 py-20 md:py-32 w-full text-center">
                            <h2 className="text-2xl md:text-3xl font-bold text-black mb-8 uppercase tracking-[0.1em]">{block.settings.title}</h2>
                            <p className="text-[15px] md:text-base text-gray-600 leading-relaxed font-light">{block.settings.content}</p>
                        </section>
                    )
                }

                return null;
            })}
        </div>
    );
}
