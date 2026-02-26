import api from '@/lib/api';

async function getStoreSettings(slug: string) {
    try {
        const response = await api.get(`/store/${slug}`);
        return response.data.store;
    } catch (error) {
        console.error(`Failed to fetch store for empresa page: ${slug}`);
        return null;
    }
}

export default async function EmpresaPage({ params }: { params: Promise<{ storeSlug: string }> }) {
    const { storeSlug } = await params;
    const store = await getStoreSettings(storeSlug);

    const htmlContent = store?.theme_config?.about_us || '<p class="text-gray-500 text-center">La información de la empresa aún no ha sido configurada.</p>';

    return (
        <div className="bg-white min-h-[60vh] py-20 md:py-32">
            <div className="max-w-4xl mx-auto px-6 md:px-12">
                <div className="text-center mb-16">
                    <h1 className="text-3xl md:text-5xl font-extrabold text-black uppercase tracking-[0.1em] mb-6">
                        Nuestra Empresa
                    </h1>
                    <div className="w-24 h-1 bg-black mx-auto"></div>
                </div>

                {/* Renderizado Seguro del HTML del WYSIWYG */}
                {/* 
                  Usamos una clase 'prose' de Tailwind Typography si la tienes, 
                  sino aplicamos estilos genéricos para textos de blogs 
                */}
                <div 
                    className="text-[15px] md:text-base text-gray-700 leading-loose space-y-6 flex flex-col items-center justify-center text-center mx-auto"
                    dangerouslySetInnerHTML={{ __html: htmlContent }}
                />
            </div>
        </div>
    );
}