'use client';

import { useCart } from '@/context/CartContext';
import { X, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function CartDrawer({ storeSlug }: { storeSlug: string }) {
    const { isOpen, toggleCart, items, removeItem, updateQuantity, cartTotal } = useCart();

    if (!isOpen) return null;

    return (
        <div className="relative z-[100]" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
            {/* Background backdrop */}
            <div 
                className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
                onClick={toggleCart}
            />

            <div className="fixed inset-0 overflow-hidden">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                        {/* Drawer Panel */}
                        <div className="pointer-events-auto w-screen max-w-md transform transition-transform duration-500 ease-in-out">
                            <div className="flex h-full flex-col bg-white shadow-2xl">
                                
                                {/* Header del Carrito */}
                                <div className="flex items-center justify-between px-6 py-6 border-b border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <ShoppingBag className="h-5 w-5 stroke-[1.5]" />
                                        <h2 className="text-[13px] font-extrabold uppercase tracking-[0.15em] text-black" id="slide-over-title">
                                            Tu Carrito ({items.length})
                                        </h2>
                                    </div>
                                    <button
                                        type="button"
                                        className="relative -m-2 p-2 text-gray-400 hover:text-black transition-colors"
                                        onClick={toggleCart}
                                    >
                                        <span className="absolute -inset-0.5" />
                                        <span className="sr-only">Cerrar panel</span>
                                        <X className="h-5 w-5 stroke-[1.5]" aria-hidden="true" />
                                    </button>
                                </div>

                                {/* Contenido (Lista de productos) */}
                                <div className="flex-1 overflow-y-auto px-6 py-8">
                                    {items.length === 0 ? (
                                        <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                                <ShoppingBag className="h-8 w-8 text-gray-300 stroke-[1.5]" />
                                            </div>
                                            <p className="text-[13px] text-gray-500 uppercase tracking-widest leading-relaxed">Tu carrito está vacío</p>
                                            <button 
                                                onClick={toggleCart}
                                                className="text-[11px] font-extrabold text-black uppercase tracking-[0.2em] border-b border-black pb-1 hover:text-gray-500 hover:border-gray-500 transition-colors"
                                            >
                                                Continuar Comprando
                                            </button>
                                        </div>
                                    ) : (
                                        <ul role="list" className="-my-6 divide-y divide-gray-100">
                                            {items.map((item) => (
                                                <li key={`${item.id}-${item.variantId || 'base'}`} className="flex py-6">
                                                    <div className="h-28 w-20 flex-shrink-0 overflow-hidden bg-gray-50 border border-gray-100">
                                                        {item.image ? (
                                                            <Image
                                                                src={item.image}
                                                                alt={item.name}
                                                                width={80}
                                                                height={112}
                                                                className="h-full w-full object-cover object-center"
                                                            />
                                                        ) : (
                                                            <div className="h-full w-full flex items-center justify-center bg-gray-100 text-[10px] text-gray-400 uppercase">Sin img</div>
                                                        )}
                                                    </div>

                                                    <div className="ml-4 flex flex-1 flex-col">
                                                        <div>
                                                            <div className="flex justify-between text-[13px] font-bold text-gray-900 mb-1">
                                                                <h3 className="line-clamp-2 pr-4">
                                                                    <Link href={`/tienda/${storeSlug}/product/${item.slug}`} onClick={toggleCart}>
                                                                        {item.name}
                                                                    </Link>
                                                                </h3>
                                                                <p className="ml-4">
                                                                    {new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(item.price * item.quantity)}
                                                                </p>
                                                            </div>
                                                            {item.variantId && (
                                                                <p className="mt-1 text-[11px] text-gray-500 uppercase tracking-wider">{item.variantId}</p>
                                                            )}
                                                        </div>
                                                        
                                                        <div className="flex flex-1 items-end justify-between text-sm mt-4">
                                                            {/* Control de Cantidad minimalista */}
                                                            <div className="flex items-center border border-gray-200">
                                                                <button 
                                                                    onClick={() => updateQuantity(item.id, item.variantId, Math.max(1, item.quantity - 1))}
                                                                    className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors"
                                                                >
                                                                    <Minus className="w-3 h-3" />
                                                                </button>
                                                                <span className="w-8 text-center text-[12px] font-bold text-black">
                                                                    {item.quantity}
                                                                </span>
                                                                <button 
                                                                    onClick={() => updateQuantity(item.id, item.variantId, item.quantity + 1)}
                                                                    className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors"
                                                                >
                                                                    <Plus className="w-3 h-3" />
                                                                </button>
                                                            </div>

                                                            <div className="flex">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeItem(item.id, item.variantId)}
                                                                    className="text-[11px] font-bold text-gray-400 hover:text-red-500 uppercase tracking-widest transition-colors"
                                                                >
                                                                    Remover
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                {/* Footer del Carrito (Subtotal y Checkout) */}
                                {items.length > 0 && (
                                    <div className="border-t border-gray-100 px-6 py-6 sm:px-6 bg-gray-50/50">
                                        <div className="flex justify-between text-[14px] font-extrabold text-black uppercase tracking-[0.1em] mb-2">
                                            <p>Subtotal</p>
                                            <p>{new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(cartTotal)}</p>
                                        </div>
                                        <p className="mt-0.5 text-[11px] text-gray-500 uppercase tracking-widest mb-6">
                                            El costo de envío y los impuestos se calculan en el checkout.
                                        </p>
                                        <div className="mt-6">
                                            <Link
                                                href={`/tienda/${storeSlug}/checkout`}
                                                onClick={toggleCart}
                                                className="flex items-center justify-center w-full bg-black text-white px-6 py-5 text-[12px] font-extrabold uppercase tracking-[0.2em] hover:bg-gray-800 transition-colors"
                                            >
                                                Ir a Pagar <ArrowRight className="ml-3 w-4 h-4" />
                                            </Link>
                                        </div>
                                    </div>
                                )}
                                
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}