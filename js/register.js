document.getElementById('registerForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const usuario = document.getElementById('usuario').value.trim();
        const rol = document.getElementById('rol').value;
        const contrasena = document.getElementById('contrasena').value;
        const confirmar = document.getElementById('confirmar').value;

        if (!usuario || !rol || !contrasena || !confirmar) {
            alert('Todos los campos son obligatorios');
            return;
        }
        if (contrasena !== confirmar) {
            alert('Las contraseñas no coinciden');
            return;
        }

        const data = {
            usuario,
            rol,
            contrasena
        };
        try {
            const res = await fetch('http://localhost/backend-apicrud/index.php?url=usuarios', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.ok) {
                alert('Usuario registrado correctamente. Ahora puedes iniciar sesión.');
                window.location.href = 'login.html';
            } else {
                alert(result.message || 'Error al registrar usuario');
            }
        } catch (err) {
            alert('Error de red');
        }
    });
