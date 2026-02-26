'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/context/StoreContext';
import { useCart } from '@/context/CartContext';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { YapeIcon, PlinIcon } from '@/components/WalletIcons';

export default function CheckoutPage() {
    const { storeSlug, storeName } = useStore();
    const { items, cartTotal, clearCart } = useCart();
    const router = useRouter();

    const [isProcessing, setIsProcessing] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

    const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<any | null>(null);
    const [paymentReceipt, setPaymentReceipt] = useState<File | null>(null);
    const [isPaymentMethodLoading, setIsPaymentMethodLoading] = useState(true);

    const [shippingMethods, setShippingMethods] = useState<any[]>([]);
    const [selectedShippingMethod, setSelectedShippingMethod] = useState<any | null>(null);

    useEffect(() => {
        const fetchPaymentMethods = async () => {
            try {
                const response = await api.get(`/store/${storeSlug}/payment-methods`);
                setPaymentMethods(response.data.payment_methods || []);
            } catch (error) {
                console.error('Error fetching payment methods', error);
            } finally {
                setIsPaymentMethodLoading(false);
            }
        };

        const fetchShippingMethods = async () => {
            try {
                const response = await api.get(`/store/${storeSlug}/shipping-methods`);
                setShippingMethods(response.data.shipping_methods || []);
            } catch (error) {
                console.error('Error fetching shipping methods', error);
            }
        };

        fetchPaymentMethods();
        fetchShippingMethods();
    }, [storeSlug]);

    const [formData, setFormData] = useState({
        email: '',
        firstName: '',
        lastName: '',
        address: '',
        city: '',
        phone: '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmitOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (items.length === 0) return;

        setIsProcessing(true);

        try {
            const formDataPayload = new FormData();
            
            // Build the JSON payload to append
            const payload = {
                customer: {
                    email: formData.email,
                    first_name: formData.firstName,
                    last_name: formData.lastName,
                    phone: formData.phone,
                },
                shipping: {
                    address: formData.address,
                    district_id: '150101', 
                    reference: formData.city,
                },
                shipping_method_id: selectedShippingMethod ? selectedShippingMethod.id : null,
                shipping_method_name: selectedShippingMethod ? selectedShippingMethod.name : null,
                shipping_rate_id: null,
                payment_method: selectedPaymentMethod ? selectedPaymentMethod.type : 'cod',
                payment_method_id: selectedPaymentMethod ? selectedPaymentMethod.id : null,
                items: items.map(item => ({
                    product_id: item.id,
                    variant_id: item.variantId || null,
                    quantity: item.quantity,
                    price: item.price
                }))
            };

            // Append json fields to formData
            Object.keys(payload).forEach(key => {
                if (typeof (payload as any)[key] === 'object' && (payload as any)[key] !== null) {
                    // For arrays/objects
                    Object.keys((payload as any)[key]).forEach(subKey => {
                        const val = (payload as any)[key][subKey];
                        if (Array.isArray((payload as any)[key])) {
                            formDataPayload.append(`${key}[${subKey}]`, JSON.stringify(val));
                        } else {
                            formDataPayload.append(`${key}[${subKey}]`, val !== null ? val : '');
                        }
                    });
                } else {
                    formDataPayload.append(key, (payload as any)[key] !== null ? (payload as any)[key] : '');
                }
            });

            // Re-append items properly as array of objects
            formDataPayload.delete('items');
            payload.items.forEach((item, index) => {
                formDataPayload.append(`items[${index}][product_id]`, item.product_id.toString());
                if (item.variant_id) formDataPayload.append(`items[${index}][variant_id]`, item.variant_id.toString());
                formDataPayload.append(`items[${index}][quantity]`, item.quantity.toString());
            });

            if (paymentReceipt) {
                formDataPayload.append('payment_receipt', paymentReceipt);
            }

            const response = await api.post(`/store/${storeSlug}/checkout`, formDataPayload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            // Si la orden se creó, mostramos mensaje de éxito y vaciamos carrito
            setOrderSuccess(response.data.order?.order_number || 'Confirmado');
            clearCart();
            window.scrollTo(0, 0);

        } catch (error: any) {
            console.error('Error al crear pedido', error);
            alert('Hubo un problema al procesar tu pedido. Intenta nuevamente.');
        } finally {
            setIsProcessing(false);
        }
    };

    if (orderSuccess) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center bg-white px-6">
                <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center mb-6">
                    <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h1 className="text-3xl font-extrabold text-black uppercase tracking-[0.1em] mb-4 text-center">
                    ¡Gracias por tu pedido!
                </h1>
                <p className="text-gray-500 mb-8 text-center">
                    Tu número de orden es <span className="font-bold text-black">#{orderSuccess}</span>. Te enviaremos los detalles al correo.
                </p>
                <Link href={`/tienda/${storeSlug}/catalog`} className="bg-black text-white px-10 py-4 text-[12px] font-extrabold uppercase tracking-[0.2em] hover:bg-gray-800 transition-colors">
                    Seguir Comprando
                </Link>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center bg-white px-6">
                <h1 className="text-2xl font-extrabold text-black uppercase tracking-[0.1em] mb-4 text-center">
                    Tu carrito está vacío
                </h1>
                <Link href={`/tienda/${storeSlug}/catalog`} className="text-[12px] font-bold text-gray-500 border-b border-gray-500 pb-1 hover:text-black hover:border-black transition-colors uppercase tracking-[0.15em]">
                    Ir a la tienda
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Header del Checkout */}
            <div className="border-b border-gray-100 py-8 text-center">
                <Link href={`/tienda/${storeSlug}`} className="text-2xl font-extrabold text-black uppercase tracking-[0.15em]">
                    {storeName}
                </Link>
            </div>

            <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row">
                
                {/* Columna Izquierda: Formulario (60%) */}
                <div className="w-full lg:w-[55%] px-6 lg:px-12 py-12 lg:py-16">
                    
                    <div className="flex items-center text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-10">
                        <Link href={`/tienda/${storeSlug}/catalog`} className="flex items-center hover:text-black transition-colors">
                            <ChevronLeft className="w-3 h-3 mr-1 stroke-[2]" /> Volver al catálogo
                        </Link>
                    </div>

                    <form onSubmit={handleSubmitOrder}>
                        {/* Contacto */}
                        <div className="mb-12">
                            <h2 className="text-[14px] font-extrabold text-black uppercase tracking-[0.15em] mb-6">Información de Contacto</h2>
                            <input 
                                type="email" name="email" required
                                placeholder="Correo electrónico"
                                value={formData.email} onChange={handleInputChange}
                                className="w-full border border-gray-300 px-4 py-3.5 text-[13px] text-black focus:outline-none focus:border-black transition-colors"
                            />
                        </div>

                        {/* Envío */}
                        <div className="mb-12">
                            <h2 className="text-[14px] font-extrabold text-black uppercase tracking-[0.15em] mb-6">Dirección de Envío</h2>
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <input 
                                    type="text" name="firstName" required
                                    placeholder="Nombre"
                                    value={formData.firstName} onChange={handleInputChange}
                                    className="w-full border border-gray-300 px-4 py-3.5 text-[13px] text-black focus:outline-none focus:border-black transition-colors"
                                />
                                <input 
                                    type="text" name="lastName" required
                                    placeholder="Apellidos"
                                    value={formData.lastName} onChange={handleInputChange}
                                    className="w-full border border-gray-300 px-4 py-3.5 text-[13px] text-black focus:outline-none focus:border-black transition-colors"
                                />
                            </div>
                            <input 
                                type="text" name="address" required
                                placeholder="Dirección completa (Calle, Número, Depto)"
                                value={formData.address} onChange={handleInputChange}
                                className="w-full border border-gray-300 px-4 py-3.5 text-[13px] text-black focus:outline-none focus:border-black transition-colors mb-4"
                            />
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <input 
                                    type="text" name="city" required
                                    placeholder="Ciudad / Distrito"
                                    value={formData.city} onChange={handleInputChange}
                                    className="w-full border border-gray-300 px-4 py-3.5 text-[13px] text-black focus:outline-none focus:border-black transition-colors"
                                />
                                <input 
                                    type="tel" name="phone" required
                                    placeholder="Teléfono"
                                    value={formData.phone} onChange={handleInputChange}
                                    className="w-full border border-gray-300 px-4 py-3.5 text-[13px] text-black focus:outline-none focus:border-black transition-colors"
                                />
                            </div>
                        </div>

                        {/* Método de Envío */}
                        <div className="mb-12">
                            <h2 className="text-[14px] font-extrabold text-black uppercase tracking-[0.15em] mb-6">Método de Envío</h2>
                            <div className="space-y-4">
                                {shippingMethods.length === 0 ? (
                                    <p className="text-sm text-gray-500">Cargando métodos de envío...</p>
                                ) : (
                                    shippingMethods.map((method: any) => (
                                        <div 
                                            key={method.id}
                                            onClick={() => setSelectedShippingMethod(method)}
                                            className={`border p-4 cursor-pointer transition-colors flex items-center ${
                                                selectedShippingMethod?.id === method.id 
                                                    ? 'border-black bg-gray-50' 
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <div className={`w-4 h-4 rounded-full border flex-shrink-0 mr-3 ${
                                                selectedShippingMethod?.id === method.id 
                                                    ? 'border-[5px] border-black' 
                                                    : 'border-gray-300'
                                            }`}></div>
                                            <span className="text-[13px] font-bold text-black uppercase tracking-widest flex-1">
                                                {method.name}
                                            </span>
                                            {method.code === 'manual' && (
                                                <span className="text-[10px] text-gray-500 uppercase tracking-widest">Coordinar con vendedor</span>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Pago */}
                        <div className="mb-12">
                            <h2 className="text-[14px] font-extrabold text-black uppercase tracking-[0.15em] mb-6">Método de Pago</h2>
                            
                            {isPaymentMethodLoading ? (
                                <p className="text-sm text-gray-500">Cargando métodos de pago...</p>
                            ) : (
                                <div className="space-y-4">
                                    {paymentMethods.map((method: any) => (
                                        <div 
                                            key={method.id}
                                            onClick={() => setSelectedPaymentMethod(method)}
                                            className={`border p-4 cursor-pointer transition-colors ${
                                                selectedPaymentMethod?.id === method.id 
                                                    ? 'border-black bg-gray-50' 
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                        >
                                            <div className="flex items-center mb-2">
                                                <div className={`w-4 h-4 rounded-full border flex-shrink-0 mr-3 ${
                                                    selectedPaymentMethod?.id === method.id 
                                                        ? 'border-[5px] border-black' 
                                                        : 'border-gray-300'
                                                }`}></div>
                                                {method.type === 'wallet' && method.provider?.toLowerCase() === 'yape' && (
                                                    <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-[#742284] flex items-center justify-center mr-2">
                                                        <YapeIcon className="w-5 h-5" />
                                                    </span>
                                                )}
                                                {method.type === 'wallet' && method.provider?.toLowerCase() === 'plin' && (
                                                    <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-[#00C3CC] flex items-center justify-center mr-2">
                                                        <PlinIcon className="w-5 h-5" />
                                                    </span>
                                                )}
                                                <span className="text-[13px] font-bold text-black uppercase tracking-widest">
                                                    {method.provider} {method.type === 'wallet' ? '(Billetera)' : '(Transferencia)'}
                                                </span>
                                            </div>

                                            {selectedPaymentMethod?.id === method.id && (
                                                <div className="ml-7 mt-4 space-y-3">
                                                    <div className="bg-white p-4 border border-gray-200">
                                                        <p className="text-sm font-bold">{method.account_name}</p>
                                                        <p className="text-sm text-gray-600 font-mono mt-1">{method.account_number}</p>
                                                        {method.cci && <p className="text-xs text-gray-500 mt-1">CCI: {method.cci}</p>}
                                                        {method.instructions && <p className="text-xs text-gray-500 mt-2">{method.instructions}</p>}
                                                        
                                                        {method.qr_url && (
                                                            <div className="mt-4">
                                                                <img src={method.qr_url} alt={`QR ${method.provider}`} className="w-32 h-32 border" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    
                                                    <div>
                                                        <label className="block text-xs font-bold text-black uppercase tracking-wider mb-2">
                                                            Subir comprobante (Opcional)
                                                        </label>
                                                        <input 
                                                            type="file" 
                                                            accept="image/*,.pdf"
                                                            onChange={(e) => setPaymentReceipt(e.target.files?.[0] || null)}
                                                            className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-xs file:font-bold file:bg-gray-100 file:text-black hover:file:bg-gray-200"
                                                        />
                                                        <p className="text-[10px] text-gray-400 mt-1">Si no tienes el comprobante a la mano, puedes subirlo luego desde tu cuenta.</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}

                                    {paymentMethods.length === 0 && (
                                        <div className="border border-gray-300 p-4 flex items-center bg-gray-50">
                                            <div className="w-4 h-4 rounded-full border-[5px] border-black mr-3"></div>
                                            <span className="text-[13px] font-bold text-black uppercase tracking-widest">Pago contra entrega / Coordinar con vendedor</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Submit */}
                        <button 
                            type="submit" 
                            disabled={isProcessing}
                            className="w-full bg-black text-white py-5 text-[13px] font-extrabold uppercase tracking-[0.2em] hover:bg-gray-800 transition-colors flex items-center justify-center gap-3 disabled:opacity-50"
                        >
                            {isProcessing ? 'Procesando...' : 'Completar Pedido'} 
                            {!isProcessing && <Lock className="w-4 h-4" />}
                        </button>
                    </form>
                </div>

                {/* Columna Derecha: Resumen (40%) */}
                <div className="w-full lg:w-[45%] bg-gray-50/50 border-l border-gray-100 px-6 lg:px-12 py-12 lg:py-16">
                    <h2 className="text-[11px] font-extrabold text-gray-500 uppercase tracking-[0.2em] mb-8">Resumen del Pedido</h2>
                    
                    <ul className="space-y-6 mb-10">
                        {items.map((item) => (
                            <li key={`${item.id}-${item.variantId}`} className="flex items-center">
                                <div className="relative w-16 h-20 bg-white border border-gray-200 flex-shrink-0">
                                    {item.image && <Image src={item.image} alt={item.name} fill className="object-cover" />}
                                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-gray-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full z-10">
                                        {item.quantity}
                                    </span>
                                </div>
                                <div className="ml-4 flex-1">
                                    <h3 className="text-[12px] font-bold text-black uppercase tracking-wide leading-snug">{item.name}</h3>
                                    {item.variantId && <p className="text-[10px] text-gray-500 uppercase mt-1">{item.variantId}</p>}
                                </div>
                                <p className="text-[13px] font-bold text-black ml-4">
                                    {new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(item.price * item.quantity)}
                                </p>
                            </li>
                        ))}
                    </ul>

                    <div className="border-t border-gray-200 pt-6 space-y-4">
                        <div className="flex justify-between text-[13px] text-gray-600">
                            <span>Subtotal</span>
                            <span>{new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(cartTotal)}</span>
                        </div>
                        <div className="flex justify-between text-[13px] text-gray-600">
                            <span>Envío</span>
                            <span className="text-[11px] uppercase tracking-widest text-gray-400">Por calcular</span>
                        </div>
                        <div className="flex justify-between text-[16px] font-extrabold text-black uppercase tracking-[0.1em] border-t border-gray-200 pt-6">
                            <span>Total</span>
                            <span>{new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(cartTotal)}</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}