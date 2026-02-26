'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '../context/CartContext';
import { ShoppingBag } from 'lucide-react';

interface ProductCardProps {
    product: {
        id: string;
        slug: string;
        name: string;
        price: number;
        compare_at_price?: number;
        image?: string;
        images?: string[];
        brand?: {
            name: string;
        };
    };
    storeSlug: string;
}

export function ProductCard({ product, storeSlug }: ProductCardProps) {
    const { addItem, toggleCart } = useCart();
    const imageUrl = product.image || (product.images && product.images[0]);

    const handleQuickAdd = (e: React.MouseEvent) => {
        e.preventDefault(); // Evita que navegue a la página del producto
        addItem({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            image: product.image,
            slug: product.slug,
            quantity: 1
        });
        
        // Abre el carrito para mostrar que se agregó
        toggleCart();
    };

    return (
        <div className="group relative flex flex-col w-full h-full bg-white">
            {/* Imagen de producto - SIN BORDES */}
            <div className="aspect-[3/4] w-full overflow-hidden bg-gray-50 mb-4 relative">
                {imageUrl ? (
                    <Image
                        src={imageUrl}
                        alt={product.name}
                        fill
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-in-out"
                        sizes="(max-width: 768px) 50vw, 33vw"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                        <span className="text-gray-400 text-[10px] uppercase tracking-widest">Sin Imagen</span>
                    </div>
                )}

                {/* Sale Badge */}
                {product.compare_at_price && Number(product.compare_at_price) > Number(product.price) && (
                    <span className="absolute top-0 left-0 bg-black text-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest z-10 m-3">
                        Sale
                    </span>
                )}

                {/* Botones rápidos tipo hover Evershop */}
                <div className="absolute bottom-0 left-0 w-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-full group-hover:translate-y-0 z-20 flex flex-col">
                    <button 
                        onClick={handleQuickAdd}
                        className="w-full bg-white text-black text-center py-3 text-[11px] uppercase tracking-widest font-bold hover:bg-gray-100 transition-colors border-t border-gray-100 flex items-center justify-center gap-2"
                    >
                        <ShoppingBag className="w-3.5 h-3.5" /> Quick Add
                    </button>
                    <Link href={`/tienda/${storeSlug}/product/${product.slug}`} className="block w-full bg-black/90 text-white text-center py-3 text-[11px] uppercase tracking-widest font-bold hover:bg-black transition-colors">
                        Ver Detalles
                    </Link>
                </div>
            </div>

            {/* Textos - Alineados a la izquierda y limpios */}
            <div className="flex flex-col text-left px-1 flex-1">
                {product.brand?.name && (
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">
                        {product.brand.name}
                    </p>
                )}
                
                <h3 className="text-[13px] md:text-sm font-semibold text-gray-900 mb-1.5 line-clamp-1 group-hover:underline decoration-1 underline-offset-4">
                    <Link href={`/tienda/${storeSlug}/product/${product.slug}`}>
                        {/* Span para expandir el area de clic principal si el cliente toca el texto */}
                        <span aria-hidden="true" className="absolute inset-0 z-0" />
                        {product.name}
                    </Link>
                </h3>
                
                <div className="flex items-center gap-3 mt-auto pt-1">
                    <span className="text-[13px] md:text-sm font-bold text-black tracking-wide">
                        {new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(product.price))}
                    </span>
                    {product.compare_at_price && Number(product.compare_at_price) > Number(product.price) && (
                        <span className="text-[12px] line-through text-gray-400">
                            {new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(product.compare_at_price))}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
