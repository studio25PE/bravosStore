'use client';

import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Minus, Plus, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
    product: any;
    relatedProducts: any[];
    storeSlug: string;
}

export default function ProductDetailView({ product, relatedProducts, storeSlug }: ProductDetailViewProps) {
    const [quantity, setQuantity] = useState(1);
    const { addItem, setIsCartOpen } = useCart();
    const [selectedImage, setSelectedImage] = useState<string>(product.image || '');

    const images = product.images && product.images.length > 0 ? product.images : (product.image ? [product.image] : []);

    const handleAddToCart = () => {
        if (!product) return;

        addItem({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            slug: product.slug,
            quantity: quantity
        });
        
        setIsCartOpen(true); // Abrimos el carrito para mostrar feedback instantáneo
    };

    return (
        <div className="bg-white min-h-screen">
            {/* Breadcrumbs minimalistas */}
            <div className="max-w-[1400px] mx-auto px-6 md:px-12 pt-12 pb-6">
                <nav className="flex items-center space-x-2 text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                    <Link href={`/tienda/${storeSlug}`} className="hover:text-black transition-colors">
                        Inicio
                    </Link>
                    <ChevronRight className="w-3 h-3 stroke-[2]" />
                    <Link href={`/tienda/${storeSlug}/catalog`} className="hover:text-black transition-colors">
                        Productos
                    </Link>
                    {product.category && (
                        <>
                            <ChevronRight className="w-3 h-3 stroke-[2]" />
                            <Link href={`/tienda/${storeSlug}/catalog?category=${product.category.slug || product.category.id}`} className="hover:text-black transition-colors">
                                {product.category.name}
                            </Link>
                        </>
                    )}
                </nav>
            </div>

            {/* PRODUCT GRID: Imagen 60% - Info 40% */}
            <div className="max-w-[1400px] mx-auto px-6 md:px-12 pb-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
                    
                    {/* GALERÍA DE IMÁGENES (7 de 12 columnas) */}
                    <div className="lg:col-span-7 flex flex-col-reverse lg:flex-row gap-4">
                        
                        {/* Thumbnails */}
                        {images.length > 1 && (
                            <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto lg:w-20 flex-shrink-0 scrollbar-hide">
                                {images.map((img: string, idx: number) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImage(img)}
                                        className={`w-20 aspect-[3/4] overflow-hidden relative flex-shrink-0 border transition-colors ${selectedImage === img ? 'border-black' : 'border-transparent hover:border-gray-300'}`}
                                    >
                                        <Image src={img} alt={`${product.name} ${idx}`} fill className="object-cover object-center" sizes="80px" />
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Imagen Principal sin bordes, muy grande */}
                        <div className="w-full aspect-[3/4] bg-gray-50 relative">
                            {selectedImage ? (
                                <Image
                                    src={selectedImage}
                                    alt={product.name}
                                    fill
                                    className="object-cover object-center"
                                    sizes="(max-width: 1024px) 100vw, 60vw"
                                    priority
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm uppercase tracking-widest">
                                    Sin Imagen
                                </div>
                            )}
                        </div>
                    </div>

                    {/* INFORMACIÓN Y COMPRA (5 de 12 columnas) */}
                    <div className="lg:col-span-5 flex flex-col">
                        <div className="sticky top-32">
                            {product.brand?.name && (
                                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-gray-500 mb-4">
                                    {product.brand.name}
                                </p>
                            )}
                            
                            <h1 className="text-3xl lg:text-4xl font-extrabold text-black tracking-tight mb-6">
                                {product.name}
                            </h1>
                            
                            <div className="flex items-end gap-4 mb-10">
                                <span className="text-2xl font-bold text-black">
                                    {new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(product.price))}
                                </span>
                                {product.compare_at_price && Number(product.compare_at_price) > Number(product.price) && (
                                    <span className="text-lg line-through text-gray-400 mb-0.5">
                                        {new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(product.compare_at_price))}
                                    </span>
                                )}
                            </div>

                            <div className="mb-10 border-t border-b border-gray-100 py-8 space-y-6">
                                {/* CANTIDAD */}
                                <div>
                                    <p className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-black mb-4">Cantidad</p>
                                    <div className="flex items-center w-32 border border-gray-300">
                                        <button 
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="w-10 h-12 flex items-center justify-center text-black hover:bg-gray-50 transition-colors"
                                        >
                                            <Minus className="w-4 h-4" />
                                        </button>
                                        <div className="flex-1 h-12 flex items-center justify-center text-[13px] font-bold text-black border-l border-r border-gray-300">
                                            {quantity}
                                        </div>
                                        <button 
                                            onClick={() => setQuantity(quantity + 1)}
                                            className="w-10 h-12 flex items-center justify-center text-black hover:bg-gray-50 transition-colors"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* BOTÓN ADD TO CART (Evershop Style) */}
                            <button
                                onClick={handleAddToCart}
                                className="w-full bg-black text-white py-5 text-[12px] font-extrabold uppercase tracking-[0.2em] hover:bg-gray-800 transition-colors mb-12"
                            >
                                Añadir al Carrito
                            </button>

                            {/* ACORDEÓN DE DESCRIPCIÓN */}
                            <div className="prose prose-sm text-gray-600 max-w-none text-[14px] leading-relaxed">
                                {product.description ? (
                                    <div dangerouslySetInnerHTML={{ __html: product.description }} />
                                ) : (
                                    <p>{product.short_description || 'Este producto no tiene una descripción detallada por el momento.'}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* PRODUCTOS RELACIONADOS */}
            {relatedProducts.length > 0 && (
                <div className="border-t border-gray-100 pt-24 pb-32">
                    <div className="max-w-[1400px] mx-auto px-6 md:px-12">
                        <h2 className="text-xl md:text-2xl font-extrabold text-black uppercase tracking-[0.1em] text-center mb-16">
                            También te puede interesar
                        </h2>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-6 md:gap-y-16">
                            {relatedProducts.map((p) => (
                                <ProductCard key={p.id} product={p} storeSlug={storeSlug} />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
