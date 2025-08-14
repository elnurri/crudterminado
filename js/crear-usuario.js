let nameUser = document.querySelector("#nombre-usuario");


//funcion para poner el nombre del usuario
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.usuario;
};
//evento para el navegador
document.addEventListener("DOMContentLoaded", ()=> {
    getUser();

    const usuarioEdit = JSON.parse(localStorage.getItem('usuarioEdit'));
    const form = document.getElementById('form-usuario');
    const rolInput = document.getElementById('rol-usuario');
    const usuarioInput = document.getElementById('nombre-usuario-input');
    const contrasenaInput = document.getElementById('contrasena-usuario');
    const confirmarInput = document.getElementById('confirmar-contrasena');
    const btnCreate = document.querySelector('.btn-create');
    const btnUpdate = document.querySelector('.btn-update');

    if (usuarioEdit) {
        rolInput.value = usuarioEdit.rol;
        usuarioInput.value = usuarioEdit.usuario;
        contrasenaInput.value = "";
        confirmarInput.value = "";
        btnCreate.classList.add('d-none');
        btnUpdate.classList.remove('d-none');
    } else {
        rolInput.value = "";
        usuarioInput.value = "";
        contrasenaInput.value = "";
        confirmarInput.value = "";
        btnCreate.classList.remove('d-none');
        btnUpdate.classList.add('d-none');
    }

    // Limpiar usuarioEdit al salir de la página
    window.addEventListener('beforeunload', () => {
        localStorage.removeItem('usuarioEdit');
    });

    // Solo permitir crear usuario si es admin
    const user = JSON.parse(localStorage.getItem("userLogin"));
    if (!user || user.rol !== "administrador") {
        document.getElementById('form-usuario').querySelectorAll('input, select, button').forEach(el => el.disabled = true);
        alert("Solo el administrador puede crear usuarios.");
        return;
    }

    // Botón crear usuario
    btnCreate.addEventListener('click', async function() {
        if (!rolInput.value || !usuarioInput.value || !contrasenaInput.value || !confirmarInput.value) {
            alert("Todos los campos son obligatorios");
            return;
        }
        if (contrasenaInput.value !== confirmarInput.value) {
            alert("Las contraseñas no coinciden");
            return;
        }
        const data = {
            rol: rolInput.value,
            usuario: usuarioInput.value,
            contrasena: contrasenaInput.value
        };
        try {
            const res = await fetch("http://localhost/backend-apicrud/index.php?url=usuarios", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.status === 409) {
                alert(result.message);
            } else if (res.ok) {
                alert("Usuario creado correctamente");
                window.location.href = "listado-usuarios.html";
            } else {
                alert(result.message || "Error al crear usuario");
            }
        } catch (e) {
            alert("Error de red");
        }
    });

    btnUpdate.addEventListener('click', async function() {
        if (!rolInput.value || !usuarioInput.value) {
            alert("Todos los campos son obligatorios");
            return;
        }
        const usuarioEdit = JSON.parse(localStorage.getItem('usuarioEdit'));
        const data = {
            id: usuarioEdit.id,
            rol: rolInput.value,
            usuario: usuarioInput.value
        };
        if (contrasenaInput.value) {
            if (contrasenaInput.value !== confirmarInput.value) {
                alert("Las contraseñas no coinciden");
                return;
            }
            data.contrasena = contrasenaInput.value;
        }
        try {
            const res = await fetch("http://localhost/backend-apicrud/index.php?url=usuarios", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.ok) {
                alert("Usuario actualizado correctamente");
                localStorage.removeItem('usuarioEdit');
                window.location.href = "listado-usuarios.html";
            } else {
                alert(result.message || "Error al actualizar usuario");
            }
        } catch (e) {
            alert("Error de red");
        }
    });
});


let getClient = () => {
    //validar formulario
    let product;   
    if (rolInput.value && usuarioInput.value && stockInput.value && descripcionInput.value && imagen.src) {
        product = {
            nombre: nameInput.value,
            descripcion: descripcionInput.value,
            precio: precioInput.value,
            stock: stockInput.value,
            imagen: imagen.src
        }
        precioInput.value = "";
        descripcionInput.value = "";
        stockInput.value = "";
        imagen.src = "https://m.media-amazon.com/images/I/61XV8PihCwL._SY250_.jpg";
        console.log(product);
    }else{
        alert("todos los campos son obligatorios");
    }

    return product;
};

// Información de roles
        const rolesInfo = {
            'administrador': {
                title: 'Administrador',
                permissions: [
                    'Acceso completo al sistema',
                    'Gestión de usuarios',
                    'Gestión de productos',
                    'Gestión de clientes',
                    'Gestión de pedidos',
                    'Reportes y estadísticas'
                ],
                color: 'danger'
            },
            'vendedor': {
                title: 'Vendedor',
                permissions: [
                    'Gestión de productos',
                    'Gestión de clientes',
                    'Crear y editar pedidos',
                    'Ver reportes básicos'
                ],
                color: 'primary'
            },
            'cajero': {
                title: 'Cajero',
                permissions: [
                    'Procesar pedidos',
                    'Ver productos',
                    'Ver clientes',
                    'Generar facturas'
                ],
                color: 'success'
            }
        };

        // Mostrar información del rol seleccionado
        document.getElementById('rol-usuario').addEventListener('change', function() {
            const selectedRole = this.value;
            const infoDiv = document.getElementById('rol-info');
            
            if (selectedRole && rolesInfo[selectedRole]) {
                const roleData = rolesInfo[selectedRole];
                let permissionsHtml = roleData.permissions.map(permission => 
                    `<li class="text-sm">${permission}</li>`
                ).join('');
                
                infoDiv.innerHTML = `
                    <h5 class="text-${roleData.color}">${roleData.title}</h5>
                    <p><strong>Permisos:</strong></p>
                    <ul class="mb-0">
                        ${permissionsHtml}
                    </ul>
                `;
            } else {
                infoDiv.innerHTML = '<p class="text-muted">Selecciona un rol para ver sus permisos</p>';
            }
        });