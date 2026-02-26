import { create } from 'zustand';
import api from '../lib/api';

interface StoreSettings {
    id: number;
    name: string;
    description?: string;
    logo_url?: string;
    favicon_url?: string;
    theme?: {
        id: number;
        code: string;
        slug?: string;
        name: string;
        default_colors?: any;
    };
    theme_config?: any;
    social_links?: any;
    shipping_config?: any;
}

interface StoreState {
    settings: StoreSettings | null;
    loading: boolean;
    error: string | null;
    fetchStore: (slug: string, queryString?: string) => Promise<void>;
    setSettings: (settings: StoreSettings) => void;
}

export const useStore = create<StoreState>((set) => ({
    settings: null,
    loading: true,
    error: null,

    fetchStore: async (slug: string, queryString?: string) => {
        try {
            set({ loading: true, error: null });
            // In Next.js, window might not be available during SSR, so queryString is important
            let query = queryString || '';
            if (typeof window !== 'undefined' && !query) {
                query = window.location.search;
            }

            const url = `/store/${slug}${query}`;

            const response = await api.get(url);
            set({ settings: response.data.store, loading: false });
        } catch (error: any) {
            console.error('Failed to load store:', error);
            set({
                error: error.response?.data?.message || 'Tienda no encontrada',
                loading: false
            });
        }
    },

    setSettings: (settings: StoreSettings) => set({ settings, loading: false, error: null })
}));
