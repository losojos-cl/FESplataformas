(async function () {
    try {
        const [geo, props] = await Promise.all([
            fetch('data/paises-geo.json').then(r => r.json()),
            fetch('data/paises-props.json').then(r => r.json())
        ]);

        if (!geo || !Array.isArray(geo.features)) {
            throw new Error('paises-geo.json no contiene una colección de features válida');
        }

        window.json_FESplataformas_0 = {
            ...geo,
            features: geo.features.map(f => ({
                ...f,
                properties: { ...f.properties, ...props[f.properties.COUNTRY] }
            }))
        };
        window.dispatchEvent(new CustomEvent('paisesLoaded'));
    } catch (error) {
        // El mapa queda vacío pero el error ya no pasa en silencio.
        console.error('Error cargando los datos de países:', error);
        window.dispatchEvent(new CustomEvent('paisesError', { detail: error }));
    }
})();
