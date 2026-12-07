document.getElementById('loginForm').addEventListener('submit', async (e) => {

    e.preventDefault();

    const mensaje = document.getElementById('mensaje');
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    mensaje.textContent = 'Verificando acceso...';

    try {

        const respuesta = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                password
            })
        });

        const data = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(data.message || 'No se pudo iniciar sesión.');
        }

        window.location.href = 'index.html';

    } catch (error) {

        mensaje.textContent = error.message;

    }

});