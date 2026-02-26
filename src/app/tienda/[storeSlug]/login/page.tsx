'use client';

import { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function LoginPage() {
    const { storeSlug } = useStore();
    const router = useRouter();

    const [isLogin, setIsLogin] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    
    // Formularios
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [name, setName] = useState('');
    
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        // Validación en frontend para no hacer la petición si las contraseñas no coinciden en el registro
        if (!isLogin && password !== passwordConfirmation) {
            setError('Las contraseñas no coinciden. Intenta de nuevo.');
            setIsLoading(false);
            return;
        }

        try {
            const endpoint = isLogin 
                ? `/auth/store/login` 
                : `/auth/store/register`;

            const payload = isLogin 
                ? { email, password, store_slug: storeSlug }
                : { name, email, password, password_confirmation: passwordConfirmation, store_slug: storeSlug };

            const response = await api.post(endpoint, payload);
            
            // Guardar token y datos del usuario (Ideal usar Cookies seguras o Zustand)
            localStorage.setItem(`storeToken_${storeSlug}`, response.data.token);
            localStorage.setItem(`storeUser_${storeSlug}`, JSON.stringify(response.data.user));

            router.push(`/tienda/${storeSlug}/account`);
            
        } catch (err: any) {
            setError(err.response?.data?.message || 'Ocurrió un error. Verifica tus datos.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] bg-white flex flex-col items-center justify-center px-6 py-24">
            <div className="w-full max-w-md">
                
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-extrabold text-black uppercase tracking-[0.1em] mb-4">
                        {isLogin ? 'Acceder' : 'Crear Cuenta'}
                    </h1>
                    <p className="text-[13px] text-gray-500">
                        {isLogin ? 'Gestiona tus pedidos y direcciones.' : 'Únete para una experiencia de compra rápida.'}
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-500 text-[12px] p-4 mb-8 text-center border border-red-100">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {!isLogin && (
                        <div>
                            <input 
                                type="text" required placeholder="Nombre completo"
                                value={name} onChange={(e) => setName(e.target.value)}
                                className="w-full border border-gray-300 px-4 py-4 text-[13px] text-black focus:outline-none focus:border-black transition-colors"
                            />
                        </div>
                    )}
                    
                    <div>
                        <input 
                            type="email" required placeholder="Correo electrónico"
                            value={email} onChange={(e) => setEmail(e.target.value)}
                            className="w-full border border-gray-300 px-4 py-4 text-[13px] text-black focus:outline-none focus:border-black transition-colors"
                        />
                    </div>

                    <div>
                        <input 
                            type="password" required placeholder="Contraseña"
                            value={password} onChange={(e) => setPassword(e.target.value)}
                            className="w-full border border-gray-300 px-4 py-4 text-[13px] text-black focus:outline-none focus:border-black transition-colors"
                        />
                    </div>

                    {!isLogin && (
                        <div>
                            <input 
                                type="password" required placeholder="Confirmar contraseña"
                                value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)}
                                className="w-full border border-gray-300 px-4 py-4 text-[13px] text-black focus:outline-none focus:border-black transition-colors"
                            />
                        </div>
                    )}

                    <button 
                        type="submit" disabled={isLoading}
                        className="w-full bg-black text-white py-4 text-[12px] font-extrabold uppercase tracking-[0.2em] hover:bg-gray-800 transition-colors disabled:opacity-50 mt-4"
                    >
                        {isLoading ? 'Procesando...' : (isLogin ? 'Iniciar Sesión' : 'Registrarse')}
                    </button>
                </form>

                <div className="mt-12 text-center border-t border-gray-100 pt-8">
                    <p className="text-[12px] text-gray-500 mb-4">
                        {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes una cuenta?'}
                    </p>
                    <button 
                        onClick={() => { setIsLogin(!isLogin); setError(null); }}
                        className="text-[11px] font-extrabold text-black uppercase tracking-[0.2em] border-b border-black pb-1 hover:text-gray-500 hover:border-gray-500 transition-colors"
                    >
                        {isLogin ? 'Crear una cuenta' : 'Acceder a mi cuenta'}
                    </button>
                </div>

            </div>
        </div>
    );
}