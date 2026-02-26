# 🛍️ Bravos Storefront

E-commerce público para tiendas virtuales - Interfaz de cliente para compras online del sistema Bravos.

## 🚀 Stack

- Next.js 16 + React 19 + TypeScript
- Tailwind CSS v4
- Framer Motion (animaciones)
- Zustand (state management)
- React Hook Form + Zod

## 📋 Instalación

```bash
# Instalar dependencias
npm install

# Configurar environment
cp .env.example .env.local

# Iniciar desarrollo
npm run dev
```

## 🔧 Variables de Entorno

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_APP_NAME=Bravos Store
NEXT_PUBLIC_STORE_ID=
```

## 📁 Estructura

```
src/
├── app/tienda/          # Rutas públicas del storefront
│   ├── [storeSlug]/     # Tienda dinámica por slug
│   │   ├── page.tsx     # Página principal
│   │   ├── cart/        # Carrito de compras
│   │   ├── checkout/    # Proceso de checkout
│   │   └── productos/   # Catálogo de productos
├── components/          # Componentes reutilizables
├── context/             # React Context providers
├── hooks/               # Custom hooks
└── lib/                 # Utilidades y configuración
```

## 🎯 Funcionalidades

- Catálogo de productos responsive
- Carrito de compras persistente
- Proceso de checkout completo
- Métodos de pago (Mercado Pago, Culqi, Yape, Plin)
- Cálculo de envío por zona
- Tracking de órdenes
- Temas personalizables por tienda

## 🚀 Deploy

```bash
# Build producción
npm run build

# Deploy Vercel
vercel --prod
```

## 📄 Licencia

Propietario - Bravos © 2025

---

**Repositorios relacionados:**
- Backend API: [bravos_back](https://github.com/tu-usuario/bravos_back)
- Dashboard: [bravos_front](https://github.com/tu-usuario/bravos_front)
