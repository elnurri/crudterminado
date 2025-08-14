// Variables globales
let nameUser = document.querySelector("#nombre-usuario");
let tableUsers= document.querySelector("#table-usuarios> tbody");
let searchInput = document.querySelector("#search-input");
let btnLogout = document.querySelector("#btnLogout");
let userLogin = JSON.parse(localStorage.getItem("userLogin")); // Obtener usuario logueado
let usuariosGlobal = []; // Variable global para almacenar usuarios


//evento para el navegador
document.addEventListener("DOMContentLoaded", () => {
    getUsuarios();
    getUser();
});

//funcion para poner el nombre del usuario
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.usuario;
};

//evento para el boton del logout
btnLogout.addEventListener("click", () =>{
    localStorage.removeItem("userLogin");
    location.href = "../login.html";
});

//evento para probar el campo de buscar
searchInput.addEventListener("keyup", ()=>{
    searchUsersTable();
});

function getUsuarios() {
    fetch("http://localhost/backend-apicrud/index.php?url=usuarios", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    })
    .then(res => res.json())
    .then(usuarios => {
        usuariosGlobal = usuarios;
        renderUsuariosTable(usuarios);
    })
    .catch(error => {
        console.error("Error al obtener usuarios:", error);
    });
}

function renderUsuariosTable(usuarios) {
    const tbody = document.querySelector("#table-usuarios tbody");
    tbody.innerHTML = "";
    usuarios.forEach((usuario, i) => {
        tbody.innerHTML += `
            <tr>
                <td>${i + 1}</td>
                <td><span class="badge badge-${usuario.rol === "administrador" ? "danger" : usuario.rol === "vendedor" ? "primary" : "success"}">${usuario.rol.charAt(0).toUpperCase() + usuario.rol.slice(1)}</span></td>
                <td>${usuario.usuario}</td>
                <td><span class="badge badge-success">Activo</span></td>
                <td>
                    <button class="btn btn-sm btn-warning btn-edit" data-id="${usuario.id}"><i class="fas fa-edit"></i></button>
                    ${userLogin && userLogin.rol === "administrador" ? `<button class="btn btn-sm btn-danger btn-delete" data-id="${usuario.id}"><i class="fas fa-trash"></i></button>` : ""}
                    <button class="btn btn-sm btn-info btn-view" data-id="${usuario.id}"><i class="fas fa-eye"></i></button>
                </td>
            </tr>
        `;
    });
    // Botón editar
    const btnsEdit = document.querySelectorAll('.btn-edit');
    btnsEdit.forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            const usuarioSeleccionado = usuarios.find(u => u.id == id);
            if (usuarioSeleccionado) {
                localStorage.setItem('usuarioEdit', JSON.stringify(usuarioSeleccionado));
                window.location.href = "crear-usuario.html";
            }
        });
    });
    // Botón eliminar (solo si es admin)
    if (userLogin && userLogin.rol === "administrador") {
        const btnsDelete = document.querySelectorAll('.btn-delete');
        btnsDelete.forEach(btn => {
            btn.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                const usuarioSeleccionado = usuarios.find(u => u.id == id);
                if (usuarioSeleccionado) {
                    if (confirm(`¿Está seguro de eliminar el usuario "${usuarioSeleccionado.usuario}"?`)) {
                        fetch("http://localhost/backend-apicrud/index.php?url=usuarios", {
                            method: "DELETE",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({ id: usuarioSeleccionado.id })
                        })
                        .then(res => res.json())
                        .then(resp => {
                            alert("Usuario eliminado correctamente");
                            getUsuarios();
                        })
                        .catch(err => {
                            alert("Error al eliminar usuario");
                        });
                    }
                }
            });
        });
    }
    // Botón ver usuario
    const btnsView = document.querySelectorAll('.btn-view');
    btnsView.forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            verUsuario(id);
        });
    });
}

// Barra de búsqueda para usuarios
function searchUsersTable() {
    let textSearch = searchInput.value.toLowerCase();
    let filtrados = usuariosGlobal.filter(u =>
        (u.usuario && u.usuario.toLowerCase().includes(textSearch)) ||
        (u.rol && u.rol.toLowerCase().includes(textSearch))
    );
    renderUsuariosTable(filtrados);
}

// Mostrar información del usuario en un modal/alert
function verUsuario(id) {
    fetch(`http://localhost/backend-apicrud/index.php?url=usuarios&id=${id}`)
        .then(res => res.json())
        .then(usuario => {
            if (document.getElementById('verUsuarioModal')) {
                document.getElementById('modal-usuario-id').textContent = usuario.id;
                document.getElementById('modal-usuario-nombre').textContent = usuario.usuario;
                // Badge y permisos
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
                const rolInfo = rolesInfo[usuario.rol];
                const rolElement = document.getElementById('modal-usuario-rol');
                rolElement.innerHTML = rolInfo
                    ? `<span class="badge badge-${rolInfo.color}">${rolInfo.title}</span>`
                    : usuario.rol;

                document.getElementById('modal-usuario-estado').innerHTML = `<span class="badge badge-success">Activo</span>`;

                // Permisos
                const permisosLista = document.getElementById('modal-permisos-lista');
                permisosLista.innerHTML = '';
                if (rolInfo && rolInfo.permissions) {
                    const ul = document.createElement('ul');
                    ul.className = 'list-unstyled mb-0';
                    rolInfo.permissions.forEach(permiso => {
                        const li = document.createElement('li');
                        li.innerHTML = `<i class="fas fa-check text-success mr-2"></i>${permiso}`;
                        li.className = 'mb-1 text-sm';
                        ul.appendChild(li);
                    });
                    permisosLista.appendChild(ul);
                }

                document.getElementById('modal-ultimo-acceso').textContent = 'No disponible';
                document.getElementById('modal-fecha-creacion').textContent = 'No disponible';

                // Guarda el usuarioActual para el botón de editar
                window.usuarioActual = usuario;
                $('#verUsuarioModal').modal('show');
            } else {
                let html = `
                    <b>ID:</b> ${usuario.id}<br>
                    <b>Usuario:</b> ${usuario.usuario}<br>
                    <b>Rol:</b> ${usuario.rol}
                `;
                alert(html.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));
            }
        });
}

// Botón editar desde el modal
function editarUsuario() {
    if (window.usuarioActual) {
        localStorage.setItem('usuarioEdit', JSON.stringify(window.usuarioActual));
        window.location.href = "crear-usuario.html";
    }
}

let usuarioActual = null;

// Información de roles y permisos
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

// Función para mostrar el modal con información del usuario
function verUsuario(id) {
    const usuariosEjemplo = {
        1: {
            id: 1,
            rol: "administrador",
            usuario: "admin",
            estado: "Activo",
            ultimo_acceso: "2024-01-08 10:30:00",
            fecha_creacion: "2024-01-01 08:00:00"
        },
        2: {
            id: 2,
            rol: "vendedor",
            usuario: "vendedor",
            estado: "Activo",
            ultimo_acceso: "2024-01-07 16:45:00",
            fecha_creacion: "2024-01-02 09:15:00"
        }
    };

    const usuario = usuariosEjemplo[id];
    if (usuario) {
        usuarioActual = usuario;
        
        // mostrar información básica
        document.getElementById('modal-usuario-id').textContent = usuario.id;
        document.getElementById('modal-usuario-nombre').textContent = usuario.usuario;
        
        // Rol 
        const rolInfo = rolesInfo[usuario.rol];
        const rolElement = document.getElementById('modal-usuario-rol');
        rolElement.innerHTML = `<span class="badge badge-${rolInfo.color}">${rolInfo.title}</span>`;
        
        // Estado
        const estadoElement = document.getElementById('modal-usuario-estado');
        const estadoColor = usuario.estado === 'Activo' ? 'success' : 'danger';
        estadoElement.innerHTML = `<span class="badge badge-${estadoColor}">${usuario.estado}</span>`;
        
        // Permisos
        const permisosLista = document.getElementById('modal-permisos-lista');
        permisosLista.innerHTML = '';
        if (rolInfo && rolInfo.permissions) {
            const ul = document.createElement('ul');
            ul.className = 'list-unstyled mb-0';
            rolInfo.permissions.forEach(permiso => {
                const li = document.createElement('li');
                li.innerHTML = `<i class="fas fa-check text-success mr-2"></i>${permiso}`;
                li.className = 'mb-1 text-sm';
                ul.appendChild(li);
            });
            permisosLista.appendChild(ul);
        }
        
        // Ocultar información
        document.getElementById('modal-ultimo-acceso').textContent = 
            usuario.ultimo_acceso ? new Date(usuario.ultimo_acceso).toLocaleString() : 'No disponible';
        document.getElementById('modal-fecha-creacion').textContent = 
            usuario.fecha_creacion ? new Date(usuario.fecha_creacion).toLocaleString() : 'No disponible';
        
        // Mostrar el modal
        $('#verUsuarioModal').modal('show');
    }
}


function resetearPassword() {
    if (usuarioActual) {
        if (confirm(`¿Está seguro de que desea resetear la contraseña del usuario "${usuarioActual.usuario}"?`)) {
            alert('Contraseña reseteada exitosamente. Nueva contraseña: 123456');
        }
    }
}

// Agregar event listeners a los botones de ver
document.addEventListener('DOMContentLoaded', function() {
    const botonesVer = document.querySelectorAll('.btn-view');
    botonesVer.forEach(boton => {
        boton.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            verUsuario(id);
        });
    });
});
