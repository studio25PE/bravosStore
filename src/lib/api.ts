import axios from 'axios';

const isServer = typeof window === 'undefined';

// SSR: el contenedor habla con nginx directamente por nombre de servicio Docker
// Cliente: usa la IP/hostname del browser
const API_URL = isServer
    ? 'http://nginx/api'
    : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api');

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    timeout: 10000,
});

// Solo en cliente: si acceden por IP, ajusta la URL al hostname actual
api.interceptors.request.use((config) => {
    if (!isServer) {
        const { hostname } = window.location;
        if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
            config.baseURL = `http://${hostname}:8080/api`;
        }
    }
    return config;
});

export default api;
