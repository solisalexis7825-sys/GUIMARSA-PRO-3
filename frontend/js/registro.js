document.getElementById('registroForm').addEventListener('submit', async (e) => {

    e.preventDefault();

    const mensaje = document.getElementById('mensaje');

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const confirmar = document.getElementById('confirmar').value;

    if (password !== confirmar) {
        mensaje.textContent = 'Las contraseñas no coinciden.';
        return;
    }

    mensaje.textContent = 'Registrando usuario...';

    try {

        const respuesta = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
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
            throw new Error(data.message || 'No se pudo registrar.');
        }

        mensaje.textContent = 'Cuenta creada correctamente.';

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1400);

    } catch (error) {

        mensaje.textContent = error.message;

    }

});