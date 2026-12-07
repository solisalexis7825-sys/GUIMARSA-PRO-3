async function apiTramos(url, options = {}) {

    const respuesta = await fetch(`${API_URL}${url}`, {

        ...options,

        credentials: 'include',

        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }

    });

    const data = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(
            data.message || 'Ocurrió un error en la solicitud.'
        );
    }

    return data;
}


// Obtener todos los tramos.
async function obtenerTramos() {

    return apiTramos('/api/tramos');

}


// Guardar o actualizar un tramo.
async function guardarTramo(datos, id) {

    return apiTramos(
        id
            ? `/api/tramos/${encodeURIComponent(id)}`
            : '/api/tramos',

        {
            method: id ? 'PUT' : 'POST',

            body: JSON.stringify(datos)
        }
    );

}


// Eliminar un tramo.
async function borrarTramo(id) {

    return apiTramos(
        `/api/tramos/${encodeURIComponent(id)}`,
        {
            method: 'DELETE'
        }
    );

}


// Leer fotografía.
function leerFoto(file) {

    return new Promise((resolve, reject) => {

        if (!file) {
            return resolve('');
        }

        if (!file.type.startsWith('image/')) {
            return reject(
                new Error('Selecciona un archivo de imagen.')
            );
        }

        if (file.size > 1.5 * 1024 * 1024) {
            return reject(
                new Error('La fotografía supera 1.5 MB.')
            );
        }

        const lector = new FileReader();

        lector.onload = () => resolve(lector.result);

        lector.onerror = () => reject(
            new Error('No se pudo leer la fotografía.')
        );

        lector.readAsDataURL(file);

    });

}