'use client';

import { useStore } from '@/context/StoreContext';
import Link from 'next/link';
import { Facebook, Instagram, Twitter, Youtube, Mail, MessageCircle, MapPin } from 'lucide-react';

export default function Footer() {
    const { storeSlug, storeName, settings, themeConfig } = useStore();

    // 1. Datos de Contacto (Vienen del Dashboard)
    const contactEmail = settings?.email || null;
    const contactWhatsapp = settings?.whatsapp || null;

    // 2. Redes Sociales (Vienen del Dashboard en formato plano o theme_config)
    const socials = {
        instagram: settings?.social_links?.instagram || settings?.instagram || null,
        facebook: settings?.social_links?.facebook || settings?.facebook || null,
        twitter: settings?.social_links?.twitter || settings?.twitter || null,
        youtube: settings?.social_links?.youtube || settings?.youtube || null,
        tiktok: settings?.social_links?.tiktok || settings?.tiktok || null,
    };

    // 3. Sedes / Sucursales (Vienen del Dashboard)
    const branches = settings?.branches || [];

    // 4. Categorías (Divididas en dos columnas para el Footer)
    const categories = settings?.categories || [];
    const col1Categories = categories.slice(0, 5); // Primeras 5 categorías (Columna 2)
    const col2Categories = categories.slice(5, 10); // Siguientes 5 categorías (Columna 3)
    const hasMoreCategories = categories.length > 10;

    return (
        <footer className="bg-white border-t border-gray-100 mt-auto pt-24">
            <div className="max-w-[1400px] mx-auto px-6 md:px-12 pb-12">
                
                {/* GRID PRINCIPAL DE 4 COLUMNAS */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
                    
                    {/* Columna 1: Marca y Bio */}
                    <div className="flex flex-col pr-4 lg:pr-8">
                        <span className="font-extrabold text-xl md:text-2xl text-black uppercase tracking-[0.15em] mb-4 block">
                            {storeName}
                        </span>
                        <p className="text-[13px] text-gray-500 leading-relaxed mb-8">
                            {settings?.description || 'Curated fashion and minimalist design for the modern lifestyle. Quality over quantity.'}
                        </p>
                        
                        {/* Direcciones de Sedes/Sucursales */}
                        {branches && branches.length > 0 && (
                            <div className="flex flex-col space-y-4">
                                {branches.map((branch: any) => (
                                    <div key={branch.id} className="flex items-start text-gray-500 group">
                                        <MapPin className="h-[18px] w-[18px] mr-3 mt-0.5 stroke-[1.5] shrink-0 group-hover:text-black transition-colors" />
                                        <div className="flex flex-col">
                                            {branch.name && <span className="text-[11px] font-bold text-black uppercase tracking-[0.1em] mb-0.5">{branch.name}</span>}
                                            <span className="text-[13px] leading-relaxed">{branch.address}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    {/* Columna 2: Categorías Parte 1 */}
                    <div className="flex flex-col">
                        <h3 className="font-bold text-[13px] text-black uppercase tracking-[0.15em] pb-5">Productos</h3>
                        <ul className="space-y-4">
                            {col1Categories.length > 0 ? (
                                col1Categories.map((cat: any) => (
                                    <li key={cat.id}>
                                        <Link href={`/tienda/${storeSlug}/catalog?category=${cat.slug}`} className="text-[13px] text-gray-500 hover:text-black transition-colors">
                                            {cat.name}
                                        </Link>
                                    </li>
                                ))
                            ) : (
                                <li><span className="text-[13px] text-gray-400">Sin categorías</span></li>
                            )}
                        </ul>
                    </div>

                    {/* Columna 3: Categorías Parte 2 */}
                    <div className="flex flex-col">
                        {/* Título vacío para alinear perfectamente con la columna 2 */}
                        <h3 className="font-bold text-[13px] text-transparent uppercase tracking-[0.15em] pb-5 select-none hidden md:block">&nbsp;</h3>
                        <ul className="space-y-4">
                            {col2Categories.map((cat: any) => (
                                <li key={cat.id}>
                                    <Link href={`/tienda/${storeSlug}/catalog?category=${cat.slug}`} className="text-[13px] text-gray-500 hover:text-black transition-colors">
                                        {cat.name}
                                    </Link>
                                </li>
                            ))}
                            {hasMoreCategories && (
                                <li>
                                    <Link href={`/tienda/${storeSlug}/catalog`} className="text-[13px] text-black font-semibold hover:underline underline-offset-4 transition-all">
                                        Ver Todo
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </div>

                    {/* Columna 4: Comunícate con Nosotros y Redes */}
                    {(contactWhatsapp || contactEmail || socials.facebook || socials.instagram || socials.twitter || socials.youtube || socials.tiktok) && (
                        <div className="flex flex-col">
                            <h3 className="font-bold text-[13px] text-black uppercase tracking-[0.15em] pb-5">Comunícate con Nosotros</h3>
                            
                            <div className="flex flex-col space-y-4 pb-6">
                                {contactWhatsapp && (
                                    <a 
                                        href={`https://wa.me/${contactWhatsapp.replace(/\D/g, '')}`} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="flex items-center text-[13px] text-black font-semibold hover:text-gray-500 transition-colors group"
                                    >
                                        <MessageCircle className="h-5 w-5 mr-3 stroke-[1.5] group-hover:scale-110 transition-transform" />
                                        Escríbenos por WhatsApp
                                    </a>
                                )}
                                
                                {contactEmail && (
                                    <a 
                                        href={`mailto:${contactEmail}`} 
                                        className="flex items-center text-[13px] text-black font-semibold hover:text-gray-500 transition-colors group"
                                    >
                                        <Mail className="h-5 w-5 mr-3 stroke-[1.5] group-hover:scale-110 transition-transform" />
                                        {contactEmail}
                                    </a>
                                )}
                            </div>

                            {/* Redes Sociales: Grandes y formato Outline */}
                            {(socials.facebook || socials.instagram || socials.twitter || socials.youtube || socials.tiktok) && (
                                <div className="flex flex-col mt-4">
                                    <h4 className="font-bold text-[11px] text-gray-400 uppercase tracking-[0.2em] pb-4">Síguenos:</h4>
                                    <div className="flex items-center space-x-6">
                                        {socials.instagram && (
                                            <a href={socials.instagram} target="_blank" rel="noopener noreferrer" className="text-black hover:text-gray-500 transition-colors hover:-translate-y-1 transform duration-300">
                                                <Instagram className="h-10 w-10 stroke-[1]" />
                                            </a>
                                        )}
                                        {socials.facebook && (
                                            <a href={socials.facebook} target="_blank" rel="noopener noreferrer" className="text-black hover:text-gray-500 transition-colors hover:-translate-y-1 transform duration-300">
                                                <Facebook className="h-10 w-10 stroke-[1]" />
                                            </a>
                                        )}
                                        {socials.twitter && (
                                            <a href={socials.twitter} target="_blank" rel="noopener noreferrer" className="text-black hover:text-gray-500 transition-colors hover:-translate-y-1 transform duration-300">
                                                <Twitter className="h-10 w-10 stroke-[1]" />
                                            </a>
                                        )}
                                        {socials.youtube && (
                                            <a href={socials.youtube} target="_blank" rel="noopener noreferrer" className="text-black hover:text-gray-500 transition-colors hover:-translate-y-1 transform duration-300">
                                                <Youtube className="h-10 w-10 stroke-[1]" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                
                {/* BARRA INFERIOR: Copyright */}
                <div className="mt-24 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center text-[11px] text-gray-400 uppercase tracking-[0.15em]">
                    <p>&copy; {new Date().getFullYear()} {storeName}. All rights reserved.</p>
                </div>
                
            </div>
        </footer>
    );
}
