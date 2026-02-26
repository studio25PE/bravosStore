'use client';

import { createContext, useContext, ReactNode } from 'react';

// Definitions for the Theme Config
export interface ThemeColorConfig {
  primary: string;
  secondary: string;
  background: string;
  text_main: string;
  text_muted: string;
  border: string;
}

export interface ThemeLayoutBlock {
  id: string;
  type: 'hero_banner' | 'product_grid' | 'rich_text' | 'image_with_text';
  settings: any;
}

export interface ThemeConfig {
  theme_name: string;
  version: string;
  settings: {
    colors: ThemeColorConfig;
    typography: { font_family_base: string; };
    ui_elements: { button_radius: string; card_radius: string; };
  };
  layout: {
    header: { style: string; sticky: boolean; };
    home_page: { blocks: ThemeLayoutBlock[]; };
    plp: { show_sidebar: boolean; product_grid_columns_desktop: number; };
    pdp: { gallery_layout: 'thumbnails_left' | 'thumbnails_bottom' | 'stacked'; };
  };
}

// Fallback configuration if API fails
export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  theme_name: "Basic",
  version: "1.0.0",
  settings: {
    colors: {
      primary: "#000000",
      secondary: "#ffffff",
      background: "#ffffff",
      text_main: "#111827",
      text_muted: "#6b7280",
      border: "#e5e7eb",
    },
    typography: { font_family_base: "'Inter', sans-serif" },
    ui_elements: { button_radius: "4px", card_radius: "8px" }
  },
  layout: {
    header: { style: "center_logo", sticky: true },
    home_page: {
      blocks: [
        {
          id: "hero_1",
          type: "hero_banner",
          settings: { show: true, title: "Bienvenidos a nuestra tienda", height: "600px" }
        }
      ]
    },
    plp: { show_sidebar: true, product_grid_columns_desktop: 4 },
    pdp: { gallery_layout: 'thumbnails_left' }
  }
};

interface StoreContextType {
  storeSlug: string;
  storeName: string;
  settings: any; // Raw settings from API
  themeConfig: ThemeConfig;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ 
  children, 
  storeSlug, 
  storeName, 
  settings 
}: { 
  children: ReactNode;
  storeSlug: string;
  storeName: string;
  settings: any;
}) {
  
  // Merge API theme_config with DEFAULT to avoid undefined errors
  const themeConfig: ThemeConfig = {
    ...DEFAULT_THEME_CONFIG,
    ...(settings?.theme_config || {}),
    settings: {
      ...DEFAULT_THEME_CONFIG.settings,
      ...(settings?.theme_config?.settings || {}),
      colors: {
        ...DEFAULT_THEME_CONFIG.settings.colors,
        ...(settings?.theme_config?.settings?.colors || {})
      }
    },
    layout: {
      ...DEFAULT_THEME_CONFIG.layout,
      ...(settings?.theme_config?.layout || {}),
      home_page: {
        ...DEFAULT_THEME_CONFIG.layout.home_page,
        ...(settings?.theme_config?.layout?.home_page || {})
      }
    }
  };

  // Inject CSS Variables dynamically into the root
  const cssVariables = {
    '--color-primary': themeConfig.settings.colors.primary,
    '--color-secondary': themeConfig.settings.colors.secondary,
    '--color-background': themeConfig.settings.colors.background,
    '--color-text-main': themeConfig.settings.colors.text_main,
    '--color-text-muted': themeConfig.settings.colors.text_muted,
    '--color-border': themeConfig.settings.colors.border,
    '--radius-button': themeConfig.settings.ui_elements.button_radius,
    '--radius-card': themeConfig.settings.ui_elements.card_radius,
    '--font-base': themeConfig.settings.typography.font_family_base,
  } as React.CSSProperties;

  return (
    <StoreContext.Provider value={{ storeSlug, storeName, settings, themeConfig }}>
      <div 
        style={{
          ...cssVariables,
          backgroundColor: 'var(--color-background)',
          color: 'var(--color-text-main)',
          fontFamily: 'var(--font-base)',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {children}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
