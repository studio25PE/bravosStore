'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ProductCard } from './ProductCard';
import { Filter, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface CatalogViewProps {
    products: any[];
    categories: any[];
    pagination: {
        current_page: number;
        last_page: number;
        total: number;
        per_page: number;
    };
    storeSlug: string;
}

export default function CatalogView({ products, categories, pagination, storeSlug }: CatalogViewProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const currentCategory = searchParams.get('category');

    const updateParams = (newParams: Record<string, string>) => {
        const params = new URLSearchParams(searchParams.toString());
        Object.entries(newParams).forEach(([key, value]) => {
            if (value) {
                params.set(key, value);
            } else {
                params.delete(key);
            }
        });
        router.push(`/tienda/${storeSlug}/catalog?${params.toString()}`);
    };

    const handleCategoryClick = (categoryId: string) => {
        updateParams({ category: categoryId, page: '1' });
        setShowMobileFilters(false);
    };

    const handlePageChange = (page: number) => {
        if (page < 1 || page > pagination.last_page) return;
        updateParams({ page: String(page) });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const clearFilters = () => {
        router.push(`/tienda/${storeSlug}/catalog`);
        setShowMobileFilters(false);
    };

    return (
        <div className="bg-white min-h-screen">
            {/* Header del Catálogo (Minimalista, Centrado) */}
            <div className="text-center py-16 md:py-24 px-4 border-b border-gray-100">
                <h1 className="text-3xl md:text-5xl font-extrabold text-black uppercase tracking-[0.1em] mb-4">
                    Catálogo
                </h1>
                <p className="text-[13px] text-gray-500 uppercase tracking-widest">
                    {pagination.total} Productos
                </p>
            </div>

            <div className="max-w-[1400px] mx-auto px-6 md:px-12 py-12 flex flex-col lg:flex-row gap-16">
                
                {/* Botón Filtros Móvil */}
                <div className="lg:hidden flex justify-end">
                    <button
                        className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-black border border-black px-6 py-3 hover:bg-black hover:text-white transition-colors"
                        onClick={() => setShowMobileFilters(true)}
                    >
                        <Filter className="w-4 h-4 stroke-[1.5]" /> Filtrar
                    </button>
                </div>

                {/* Sidebar (Desktop) - Estilo Evershop */}
                <aside className="hidden lg:block w-56 flex-shrink-0">
                    <div className="sticky top-32 space-y-12">
                        <div>
                            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-black mb-8">
                                Categorías
                            </h3>

                            <ul className="space-y-5">
                                <li>
                                    <button
                                        onClick={clearFilters}
                                        className={`text-[13px] text-left w-full transition-colors hover:text-black ${!currentCategory ? 'text-black font-bold' : 'text-gray-500'}`}
                                    >
                                        Ver Todo
                                    </button>
                                </li>
                                {categories.map((cat) => (
                                    <li key={cat.id}>
                                        <button
                                            onClick={() => handleCategoryClick(cat.slug || cat.id)}
                                            className={`text-[13px] text-left w-full flex justify-between items-center transition-colors hover:text-black ${currentCategory === String(cat.slug || cat.id) ? 'text-black font-bold' : 'text-gray-500'}`}
                                        >
                                            {cat.name}
                                            <span className="text-[10px] text-gray-400">({cat.products_count})</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </aside>

                {/* Mobile Filter Drawer */}
                {showMobileFilters && (
                    <div className="fixed inset-0 z-[60] lg:hidden">
                        <div className="absolute inset-0 bg-black/50 transition-opacity" onClick={() => setShowMobileFilters(false)} />
                        <div className="absolute right-0 top-0 bottom-0 w-[85%] max-w-[350px] bg-white shadow-2xl p-8 overflow-y-auto transform transition-transform">
                            <div className="flex items-center justify-between mb-12">
                                <h2 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-black">Filtros</h2>
                                <button onClick={() => setShowMobileFilters(false)} className="text-gray-500 hover:text-black">
                                    <X className="w-6 h-6 stroke-[1.5]" />
                                </button>
                            </div>

                            <div className="space-y-8">
                                <div>
                                    <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-black mb-6">Categorías</h3>
                                    <ul className="space-y-6">
                                        <li>
                                            <button onClick={clearFilters} className={`text-[13px] ${!currentCategory ? 'text-black font-bold' : 'text-gray-500'}`}>
                                                Ver Todo
                                            </button>
                                        </li>
                                        {categories.map((cat) => (
                                            <li key={cat.id}>
                                                <button
                                                    onClick={() => handleCategoryClick(cat.slug || cat.id)}
                                                    className={`w-full text-left flex justify-between text-[13px] ${currentCategory === String(cat.slug || cat.id) ? 'text-black font-bold' : 'text-gray-500'}`}
                                                >
                                                    {cat.name}
                                                    <span className="text-[10px] text-gray-400">({cat.products_count})</span>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Product Grid */}
                <div className="flex-1 flex flex-col min-h-[500px]">
                    {products.length === 0 ? (
                        <div className="text-center py-32">
                            <p className="text-[13px] text-gray-500 uppercase tracking-widest mb-6">No se encontraron productos en esta categoría.</p>
                            <button
                                onClick={clearFilters}
                                className="text-[11px] font-extrabold text-black uppercase tracking-[0.2em] border-b border-black pb-1 hover:text-gray-500 hover:border-gray-500 transition-colors"
                            >
                                Volver al catálogo
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Grid Limpio Evershop */}
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-6 md:gap-y-16 mb-20">
                                {products.map((product) => (
                                    <ProductCard key={product.id} product={product} storeSlug={storeSlug} />
                                ))}
                            </div>

                            {/* Paginación Minimalista */}
                            {pagination.last_page > 1 && (
                                <div className="mt-auto pt-16 border-t border-gray-100 flex justify-center items-center space-x-2">
                                    <button
                                        onClick={() => handlePageChange(pagination.current_page - 1)}
                                        disabled={pagination.current_page === 1}
                                        className="p-3 text-black disabled:text-gray-300 transition-colors"
                                    >
                                        <ChevronLeft className="w-5 h-5 stroke-[1.5]" />
                                    </button>

                                    {Array.from({ length: pagination.last_page }).map((_, i) => {
                                        const pageNum = i + 1;
                                        if (
                                            pageNum === 1 ||
                                            pageNum === pagination.last_page ||
                                            (pageNum >= pagination.current_page - 1 && pageNum <= pagination.current_page + 1)
                                        ) {
                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => handlePageChange(pageNum)}
                                                    className={`w-10 h-10 text-[13px] font-bold flex items-center justify-center transition-all ${pageNum === pagination.current_page
                                                        ? 'bg-black text-white'
                                                        : 'text-gray-500 hover:text-black'
                                                        }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        } else if (
                                            pageNum === pagination.current_page - 2 ||
                                            pageNum === pagination.current_page + 2
                                        ) {
                                            return <span key={pageNum} className="flex items-center px-2 text-gray-300">...</span>
                                        }
                                        return null;
                                    })}

                                    <button
                                        onClick={() => handlePageChange(pagination.current_page + 1)}
                                        disabled={pagination.current_page === pagination.last_page}
                                        className="p-3 text-black disabled:text-gray-300 transition-colors"
                                    >
                                        <ChevronRight className="w-5 h-5 stroke-[1.5]" />
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}