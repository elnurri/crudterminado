let tablaCliente = document.querySelector("#table-clientes > tbody");
let nameUser = document.querySelector("#nombre-usuario");
let userLogin = JSON.parse(localStorage.getItem("userLogin"));
let searchInput = document.querySelector("#search-input");
let clientesGlobal = [];

//evento para el navegador
document.addEventListener("DOMContentLoaded", () => {
    getDataClients();
    getUser();

    // Barra de búsqueda
    if (searchInput) {
        searchInput.addEventListener("keyup", () => {
            searchClientesTable();
        });
    }
});

//funcion para poner el nombre del usuario
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.usuario;
};

//Función para obtener los clientes de la BD
let getDataClients = async () => {
    let url = "http://localhost/backend-apicrud/index.php?url=clientes";
    try {
        let respuesta = await fetch(url, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });
        if (respuesta.status == 204) {
            console.log("No hay datos en la BD");
        } else {
            let dataClients = await respuesta.json();
            clientesGlobal = dataClients;
            localStorage.setItem("datosTablaClientes", JSON.stringify(dataClients));
            renderClientesTable(dataClients);
        }
    } catch (error) {
        console.log(error);
    }
}

function renderClientesTable(clientes) {
    tablaCliente.innerHTML = "";
    clientes.forEach((cliente, i) => {
        tablaCliente.innerHTML += `
            <tr>
                <td>${i + 1}</td>
                <td>${cliente.nombre}</td>
                <td>${cliente.apellido}</td>
                <td>${cliente.email}</td>
                <td>${cliente.celular}</td>
                <td>${cliente.direccion}</td>
                <td>
                    <button class="btn btn-sm btn-warning btn-edit" data-id="${cliente.id_cliente}">
                        <i class="fas fa-edit"></i>
                    </button>
                    ${userLogin && userLogin.rol === "administrador" ? `
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${cliente.id_cliente}">
                        <i class="fas fa-trash"></i>
                    </button>` : ""}
                    <button class="btn btn-sm btn-info btn-view" data-id="${cliente.id_cliente}">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    // Botón editar
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', function () {
            const id = this.getAttribute('data-id');
            window.location.href = `crear-cliente.html?id=${id}`;
        });
    });

    // Botón eliminar (solo admin)
    if (userLogin && userLogin.rol === "administrador") {
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', function () {
                const id = this.getAttribute('data-id');
                const cliente = clientesGlobal.find(c => c.id_cliente == id);
                if (cliente && confirm(`¿Está seguro de eliminar el cliente "${cliente.nombre} ${cliente.apellido}"?`)) {
                    fetch("http://localhost/backend-apicrud/index.php?url=clientes", {
                        method: "DELETE",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: cliente.id_cliente })
                    })
                        .then(res => res.json())
                        .then(resp => {
                            alert("Cliente eliminado correctamente");
                            getDataClients();
                        })
                        .catch(err => {
                            alert("Error al eliminar cliente");
                        });
                }
            });
        });
    }

    // Botón ver
    document.querySelectorAll('.btn-view').forEach(btn => {
        btn.addEventListener('click', function () {
            const id = this.getAttribute('data-id');
            verCliente(id);
        });
    });
}

// Barra de búsqueda para clientes
function searchClientesTable() {
    let textSearch = searchInput.value.toLowerCase();
    let filtrados = clientesGlobal.filter(c =>
        (`${c.nombre} ${c.apellido}`.toLowerCase().includes(textSearch) ||
        (c.email && c.email.toLowerCase().includes(textSearch)) ||
        (c.celular && c.celular.toString().includes(textSearch)))
    );
    renderClientesTable(filtrados);
}

// Mostrar información del cliente en un alert
function verCliente(id) {
    fetch(`http://localhost/backend-apicrud/index.php?url=clientes&id=${id}`)
        .then(res => res.json())
        .then(cliente => {
            if (document.getElementById('verClienteModal')) {
                document.getElementById('modal-nombre-completo').textContent = `${cliente.nombre} ${cliente.apellido}`;
                document.getElementById('modal-email').textContent = cliente.email;
                document.getElementById('modal-celular').textContent = cliente.celular;
                document.getElementById('modal-direccion').textContent = cliente.direccion;
                document.getElementById('modal-direccion2').textContent = cliente.direccion2 || 'No especificada';
                document.getElementById('modal-descripcion').textContent = cliente.descripcion || 'Sin descripción';
                window.clienteActual = cliente;
                $('#verClienteModal').modal('show');
            } else {
                let html = `
                    <b>Nombre:</b> ${cliente.nombre} ${cliente.apellido}<br>
                    <b>Email:</b> ${cliente.email}<br>
                    <b>Celular:</b> ${cliente.celular}<br>
                    <b>Dirección Principal:</b> ${cliente.direccion}<br>
                    <b>Dirección Secundaria:</b> ${cliente.direccion2 || ''}<br>
                    <b>Descripción:</b> ${cliente.descripcion || ''}
                `;
                alert(html.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));
            }
        });
}

// Botón editar desde el modal
function editarCliente() {
    if (window.clienteActual) {
        window.location.href = `crear-cliente.html?id=${window.clienteActual.id_cliente}`;
    }
}