async function verificarSesion() {

    try {

        const respuesta = await fetch(`${API_URL}/api/auth/me`, {
            credentials: 'include'
        });

        const data = await respuesta.json();

        if (!data.user) {

            window.location.href = 'login.html';

            return null;
        }

        window.USUARIO_ACTUAL = data.user;

        return data.user;

    } catch (error) {

        alert(
            'No se pudo conectar con el servidor. Comprueba API_URL y que el backend esté encendido.'
        );

        return null;
    }
}


async function cerrarSesion() {

    try {

        await fetch(`${API_URL}/api/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        });

    } finally {

        window.location.href = 'login.html';

    }
}