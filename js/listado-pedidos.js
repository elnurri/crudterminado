let nameUser = document.querySelector("#nombre-usuario");
let userLogin = JSON.parse(localStorage.getItem("userLogin"));
let searchInput = document.querySelector("#search-input");

let pedidosGlobal = [];

//funcion para poner el nombre del usuario
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.usuario;
};

document.addEventListener("DOMContentLoaded", () => {
    getUser();
    getPedidos();

    // Barra de búsqueda
    if (searchInput) {
        searchInput.addEventListener("keyup", () => {
            searchPedidosTable();
        });
    }
});

function getPedidos() {
    let tbody = document.querySelector("#table-pedidos tbody");
    fetch("http://localhost/backend-apicrud/index.php?url=pedidos", {
        method: "GET",
        headers: { "Content-Type": "application/json" }
    })
        .then(res => res.json())
        .then(pedidos => {
            pedidosGlobal = pedidos;
            renderPedidosTable(pedidos);
        })
        .catch(error => {
            console.error("Error al obtener pedidos:", error);
        });
}

function renderPedidosTable(pedidos) {
    let tbody = document.querySelector("#table-pedidos tbody");
    tbody.innerHTML = "";
    pedidos.forEach((pedido, i) => {
        tbody.innerHTML += `
            <tr>
                <td>${i + 1}</td>
                <td>${pedido.nombre} ${pedido.apellido}</td>
                <td><span class="badge badge-${getBadgeColor(pedido.metodo_pago)}">${pedido.metodo_pago}</span></td>
                <td>$${Number(pedido.descuento).toLocaleString()}</td>
                <td>$${Number(pedido.aumento).toLocaleString()}</td>
                <td>${pedido.fecha ? new Date(pedido.fecha).toLocaleString() : ''}</td>
                <td><span class="badge badge-success">Completado</span></td>
                <td>
                    <button class="btn btn-sm btn-warning btn-edit" data-id="${pedido.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    ${userLogin && userLogin.rol === "administrador" ? `
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${pedido.id}">
                        <i class="fas fa-trash"></i>
                    </button>` : ""}
                    <button class="btn btn-sm btn-info btn-view" data-id="${pedido.id}">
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
            window.location.href = `crear-pedido.html?id=${id}`;
        });
    });

    // Botón eliminar (solo admin)
    if (userLogin && userLogin.rol === "administrador") {
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', function () {
                const id = this.getAttribute('data-id');
                const pedido = pedidosGlobal.find(p => p.id == id);
                if (pedido && confirm(`¿Está seguro de eliminar el pedido de "${pedido.nombre} ${pedido.apellido}"?`)) {
                    fetch("http://localhost/backend-apicrud/index.php?url=pedidos", {
                        method: "DELETE",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: id })
                    })
                        .then(res => res.json())
                        .then(resp => {
                            alert("Pedido eliminado correctamente");
                            getPedidos();
                        })
                        .catch(err => {
                            alert("Error al eliminar pedido");
                        });
                }
            });
        });
    }
    document.querySelectorAll('.btn-view').forEach(btn => {
        btn.addEventListener('click', function () {
            const id = this.getAttribute('data-id');
            verPedido(id);
        });
    });
}

function getBadgeColor(metodoPago) {
    switch (metodoPago) {
        case 'PSE': return 'info';
        case 'Contraentrega': return 'warning';
        case 'Transferencia': return 'success';
        default: return 'secondary';
    }
}

// Barra de búsqueda para pedidos
function searchPedidosTable() {
    let textSearch = searchInput.value.toLowerCase();
    let filtrados = pedidosGlobal.filter(p =>
        (`${p.nombre} ${p.apellido}`.toLowerCase().includes(textSearch) ||
        (p.metodo_pago && p.metodo_pago.toLowerCase().includes(textSearch)))
    );
    renderPedidosTable(filtrados);
}

// Mostrar información del pedido en un modal
function verPedido(id) {
    fetch(`http://localhost/backend-apicrud/index.php?url=pedidos&id=${id}`)
        .then(res => res.json())
        .then(pedido => {
            let detalles = pedido.detalles || [];
            let productosHtml = detalles.map(det => `
                <tr>
                    <td>${det.producto_nombre}</td>
                    <td>${det.cantidad}</td>
                    <td>$${Number(det.precio).toLocaleString()}</td>
                </tr>
            `).join('');
            let html = `
                <b>Cliente:</b> ${pedido.nombre} ${pedido.apellido}<br>
                <b>Email:</b> ${pedido.email}<br>
                <b>Método de Pago:</b> ${pedido.metodo_pago}<br>
                <b>Descuento:</b> $${Number(pedido.descuento).toLocaleString()}<br>
                <b>Aumento:</b> $${Number(pedido.aumento).toLocaleString()}<br>
                <b>Fecha:</b> ${pedido.fecha ? new Date(pedido.fecha).toLocaleString() : ''}<br>
                <b>Productos:</b>
                <table class="table table-sm"><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th></tr></thead>
                <tbody>${productosHtml}</tbody></table>
            `;
            alert(html.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''));
        });
}