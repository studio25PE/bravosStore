'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/context/StoreContext';
import { useRouter } from 'next/navigation';
import { LogOut, Package, User, UploadCloud } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';

export default function AccountPage() {
    const { storeSlug } = useStore();
    const router = useRouter();
    
    const [user, setUser] = useState<any>(null);
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'orders'
    const [uploadingOrderId, setUploadingOrderId] = useState<number | null>(null);

    useEffect(() => {
        const token = localStorage.getItem(`storeToken_${storeSlug}`);
        const savedUser = localStorage.getItem(`storeUser_${storeSlug}`);

        if (!token || !savedUser) {
            router.push(`/tienda/${storeSlug}/login`);
            return;
        }

        try {
            setUser(JSON.parse(savedUser));
            fetchOrders();
        } catch (e) {
            router.push(`/tienda/${storeSlug}/login`);
        } finally {
            setIsLoading(false);
        }
    }, [storeSlug, router]);

    const fetchOrders = async () => {
        try {
            const response = await api.get(`/auth/store/${storeSlug}/orders`);
            setOrders(response.data.orders || []);
        } catch (error) {
            console.error('Error fetching orders:', error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem(`storeToken_${storeSlug}`);
        localStorage.removeItem(`storeUser_${storeSlug}`);
        router.push(`/tienda/${storeSlug}/login`);
    };

    const handleUploadReceipt = async (e: React.ChangeEvent<HTMLInputElement>, orderNumber: string, orderId: number) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingOrderId(orderId);
        
        const formData = new FormData();
        formData.append('payment_receipt', file);

        try {
            await api.post(`/store/${storeSlug}/orders/${orderNumber}/payment-proof`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('Comprobante subido correctamente. Pronto será revisado.');
            fetchOrders();
        } catch (error) {
            console.error('Error al subir comprobante', error);
            alert('Hubo un error al subir el comprobante.');
        } finally {
            setUploadingOrderId(null);
        }
    };

    if (isLoading) return <div className="min-h-screen bg-white" />;

    return (
        <div className="bg-white min-h-screen py-16 md:py-24">
            <div className="max-w-[1200px] mx-auto px-6 md:px-12">
                
                <div className="text-center mb-16">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-black uppercase tracking-[0.1em] mb-4">
                        Mi Cuenta
                    </h1>
                    <p className="text-[13px] text-gray-500">
                        Bienvenido de vuelta, {user?.name || user?.first_name}
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-16">
                    
                    {/* Sidebar Mi Cuenta */}
                    <div className="w-full lg:w-64 flex-shrink-0">
                        <nav className="flex flex-col space-y-2">
                            <button 
                                onClick={() => setActiveTab('profile')}
                                className={`flex items-center text-[12px] font-extrabold uppercase tracking-[0.15em] px-6 py-4 border border-gray-100 transition-colors ${activeTab === 'profile' ? 'bg-black text-white border-black' : 'bg-white text-gray-500 hover:text-black hover:border-gray-300'}`}
                            >
                                <User className="w-4 h-4 mr-3" /> Mis Datos
                            </button>
                            <button 
                                onClick={() => setActiveTab('orders')}
                                className={`flex items-center text-[12px] font-extrabold uppercase tracking-[0.15em] px-6 py-4 border border-gray-100 transition-colors ${activeTab === 'orders' ? 'bg-black text-white border-black' : 'bg-white text-gray-500 hover:text-black hover:border-gray-300'}`}
                            >
                                <Package className="w-4 h-4 mr-3" /> Mis Pedidos
                            </button>
                            <button 
                                onClick={handleLogout}
                                className="flex items-center text-[12px] font-extrabold uppercase tracking-[0.15em] px-6 py-4 border border-transparent text-gray-400 hover:text-black transition-colors mt-4"
                            >
                                <LogOut className="w-4 h-4 mr-3" /> Cerrar Sesión
                            </button>
                        </nav>
                    </div>

                    {/* Contenido Dinámico */}
                    <div className="flex-1">
                        
                        {activeTab === 'profile' && (
                            <div className="bg-gray-50/50 border border-gray-100 p-8 md:p-12">
                                <h2 className="text-[13px] font-extrabold text-black uppercase tracking-[0.15em] mb-8 border-b border-gray-200 pb-4">
                                    Información Personal
                                </h2>
                                
                                <div className="space-y-6">
                                    <div>
                                        <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-1">Nombre</p>
                                        <p className="text-[14px] text-black">{user?.name || `${user?.first_name} ${user?.last_name}`}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-1">Correo Electrónico</p>
                                        <p className="text-[14px] text-black">{user?.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest mb-1">Teléfono</p>
                                        <p className="text-[14px] text-black">{user?.phone || 'No registrado'}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'orders' && (
                            <div>
                                <h2 className="text-[13px] font-extrabold text-black uppercase tracking-[0.15em] mb-8 border-b border-gray-100 pb-4">
                                    Historial de Pedidos
                                </h2>
                                
                                {orders.length === 0 ? (
                                    <div className="text-center py-20 border border-dashed border-gray-200">
                                        <Package className="w-8 h-8 mx-auto text-gray-300 mb-4" />
                                        <p className="text-[13px] text-gray-500 uppercase tracking-widest mb-6">Aún no has realizado ninguna compra.</p>
                                        <Link href={`/tienda/${storeSlug}/catalog`} className="text-[11px] font-extrabold text-black uppercase tracking-[0.2em] border-b border-black pb-1 hover:text-gray-500 hover:border-gray-500 transition-colors">
                                            Explorar Catálogo
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {orders.map((order) => (
                                            <div key={order.id} className="bg-white border border-gray-200 p-6 flex flex-col md:flex-row justify-between gap-6">
                                                <div>
                                                    <p className="text-xs text-gray-500 mb-1">{new Date(order.created_at).toLocaleDateString()}</p>
                                                    <h3 className="text-sm font-bold text-black uppercase tracking-widest">Pedido {order.order_number}</h3>
                                                    <p className="text-sm text-gray-600 mt-2">
                                                        Estado: <span className="font-semibold text-black uppercase text-[11px] tracking-wider ml-1">{order.status === 'pending' ? 'Pendiente' : order.status}</span>
                                                    </p>
                                                    <p className="text-sm text-gray-600 mt-1">
                                                        Pago: 
                                                        <span className={`font-semibold uppercase text-[11px] tracking-wider ml-1 ${
                                                            order.payment_status === 'paid' ? 'text-green-600' : 
                                                            order.payment_status === 'verifying' ? 'text-blue-600' : 
                                                            order.payment_status === 'rejected' ? 'text-red-600' : 
                                                            'text-yellow-600'
                                                        }`}>
                                                            {order.payment_status === 'pending' ? 'Pendiente' : 
                                                             order.payment_status === 'verifying' ? 'En Revisión' :
                                                             order.payment_status === 'paid' ? 'Pagado' :
                                                             order.payment_status === 'rejected' ? 'Rechazado' : order.payment_status}
                                                        </span>
                                                    </p>
                                                    <p className="text-sm font-bold mt-3">Total: S/ {Number(order.total).toFixed(2)}</p>
                                                    
                                                    {order.payment_rejection_reason && (
                                                        <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 border border-red-100">
                                                            <span className="font-bold uppercase">Motivo rechazo:</span> {order.payment_rejection_reason}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex flex-col justify-end gap-3 min-w-[200px]">
                                                    {/* Mostrar opción de subir comprobante si está pendiente o rechazado */}
                                                    {(order.payment_status === 'pending' || order.payment_status === 'rejected') && (
                                                        <div className="relative">
                                                            <input 
                                                                type="file" 
                                                                id={`upload-${order.id}`}
                                                                className="hidden" 
                                                                accept="image/*,.pdf"
                                                                onChange={(e) => handleUploadReceipt(e, order.order_number, order.id)}
                                                                disabled={uploadingOrderId === order.id}
                                                            />
                                                            <label 
                                                                htmlFor={`upload-${order.id}`}
                                                                className={`flex items-center justify-center gap-2 w-full px-4 py-3 text-[11px] font-extrabold uppercase tracking-[0.15em] border transition-colors cursor-pointer text-center ${
                                                                    uploadingOrderId === order.id 
                                                                    ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                                                    : 'bg-black text-white border-black hover:bg-gray-800'
                                                                }`}
                                                            >
                                                                <UploadCloud className="w-4 h-4" />
                                                                {uploadingOrderId === order.id ? 'Subiendo...' : 'Adjuntar Comprobante'}
                                                            </label>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                    </div>
                </div>

            </div>
        </div>
    );
}