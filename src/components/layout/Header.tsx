'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, Search, User, Menu, X, ChevronDown } from 'lucide-react';

export default function Header() {
    const { storeSlug, storeName, settings, themeConfig } = useStore();
    const { cartCount, toggleCart } = useCart();
    const { sticky, categories_order } = themeConfig.layout.header;
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // 1. Obtenemos las categorías reales del usuario desde la BD (Laravel)
    const storeCategories = settings?.categories || [];

    // 2. Ordenamos si hay configuración en el dashboard
    let orderedCategories = storeCategories;
    if (categories_order && categories_order.length > 0) {
        orderedCategories = categories_order
            .map((slug: string) => storeCategories.find((c: any) => c.slug === slug))
            .filter(Boolean);
    }

    return (
        <>
            <header 
                className={`w-full bg-white ${sticky ? 'sticky top-0 z-50' : ''}`}
                style={{ borderBottom: '1px solid #eaeaea' }}
            >
                <div className="w-full px-6 md:px-12">
                    <div className="flex items-center justify-between h-20 md:h-24">
                        
                        {/* Menu Navigation (Left) */}
                        <div className="flex-1 flex items-center justify-start">
                            {/* Mobile Menu Icon */}
                            <button 
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="p-2 md:hidden text-black hover:text-gray-500 transition-colors -ml-2"
                            >
                                <Menu className="h-6 w-6 stroke-[1.5]" />
                            </button>
                            
                            {/* Desktop Links (NUEVA ESTRUCTURA) */}
                            <nav className="hidden md:flex items-center space-x-8 lg:space-x-10">
                                <Link href={`/tienda/${storeSlug}`} className="text-[13px] font-bold text-black hover:text-gray-500 uppercase tracking-[0.15em] transition-colors relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-[1px] after:bg-black after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-left">
                                    Inicio
                                </Link>
                                <Link href={`/tienda/${storeSlug}/empresa`} className="text-[13px] font-bold text-black hover:text-gray-500 uppercase tracking-[0.15em] transition-colors relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-[1px] after:bg-black after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-left">
                                    Empresa
                                </Link>
                                
                                {/* Dropdown "Productos" (Categorías) */}
                                <div className="relative group py-6 cursor-pointer">
                                    <div className="flex items-center text-[13px] font-bold text-black group-hover:text-gray-500 uppercase tracking-[0.15em] transition-colors">
                                        Productos <ChevronDown className="ml-1 w-4 h-4 stroke-[2]" />
                                    </div>
                                    {/* Dropdown Menu (Categorías completas) */}
                                    <div className="absolute top-[80%] left-0 w-56 bg-white border border-gray-100 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 flex flex-col py-3 translate-y-2 group-hover:translate-y-0">
                                        <Link href={`/tienda/${storeSlug}/catalog`} className="px-6 py-3 text-[12px] font-extrabold text-black hover:bg-gray-50 uppercase tracking-[0.15em] transition-colors border-b border-gray-100">
                                            Ver Todo
                                        </Link>
                                        {orderedCategories.map((cat: any) => (
                                            <Link key={cat.id} href={`/tienda/${storeSlug}/catalog?category=${cat.slug}`} className="px-6 py-3 text-[12px] font-bold text-gray-700 hover:text-black hover:bg-gray-50 uppercase tracking-[0.15em] transition-colors">
                                                {cat.name}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </nav>
                        </div>

                        {/* Logo (Center) - Reducido 50% */}
                        <div className="flex-1 flex items-center justify-center">
                            <Link href={`/tienda/${storeSlug}`} className="flex items-center">
                                {settings?.logo_url ? (
                                    <img
                                        src={settings.logo_url}
                                        alt={storeName}
                                        className="h-8 md:h-10 w-auto object-contain"
                                    />
                                ) : (
                                    <span className="font-extrabold text-sm md:text-base tracking-[0.15em] text-black uppercase text-center">
                                        {storeName}
                                    </span>
                                )}
                            </Link>
                        </div>

                        {/* Icons (Right) */}
                        <div className="flex-1 flex items-center justify-end space-x-4 md:space-x-6">
                            <button className="p-2 text-black hover:text-gray-500 transition-colors hidden md:block group">
                                <Search className="h-[20px] w-[20px] stroke-[1.5] group-hover:scale-110 transition-transform" />
                            </button>
                            <Link href={`/tienda/${storeSlug}/login`} className="p-2 text-black hover:text-gray-500 transition-colors group">
                                <User className="h-[20px] w-[20px] stroke-[1.5] group-hover:scale-110 transition-transform" />
                            </Link>
                            <button 
                                onClick={toggleCart}
                                className="p-2 text-black hover:text-gray-500 transition-colors relative flex items-center group"
                            >
                                <ShoppingBag className="h-[20px] w-[20px] stroke-[1.5] group-hover:scale-110 transition-transform" />
                                {cartCount > 0 && (
                                    <span className="absolute top-1 -right-1 flex items-center justify-center h-[16px] w-[16px] rounded-full bg-black text-white text-[9px] font-bold border-2 border-white">
                                        {cartCount}
                                    </span>
                                )}
                            </button>
                        </div>

                    </div>
                </div>
            </header>

            {/* OVERLAY Y MENÚ MÓVIL (DRAWER) */}
            {/* Fondo oscuro transparente */}
            <div 
                className={`fixed inset-0 bg-black/50 z-[60] transition-opacity duration-300 md:hidden ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
                onClick={() => setIsMobileMenuOpen(false)}
            />
            
            {/* Panel lateral deslizable */}
            <div className={`fixed top-0 left-0 h-full w-[85%] max-w-[350px] bg-white z-[70] transform transition-transform duration-300 ease-in-out md:hidden flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <span className="font-extrabold text-sm tracking-[0.15em] text-black uppercase">
                        Menu
                    </span>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-gray-500 hover:text-black">
                        <X className="h-6 w-6 stroke-[1.5]" />
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto py-4">
                    <ul className="flex flex-col">
                        {orderedCategories.map((cat: any) => (
                            <li key={cat.id}>
                                <Link 
                                    href={`/tienda/${storeSlug}/catalog?category=${cat.slug}`}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="block px-6 py-4 text-[13px] font-bold text-black uppercase tracking-[0.15em] border-b border-gray-50 hover:bg-gray-50 transition-colors"
                                >
                                    {cat.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
                
                <div className="p-6 border-t border-gray-100 bg-gray-50">
                    <Link href={`/tienda/${storeSlug}/login`} onClick={() => setIsMobileMenuOpen(false)} className="flex items-center text-[13px] font-bold text-black uppercase tracking-[0.1em]">
                        <User className="h-5 w-5 mr-3 stroke-[1.5]" /> My Account
                    </Link>
                </div>
            </div>
        </>
    );
}
