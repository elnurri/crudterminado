let nameUser = document.querySelector("#nombre-usuario");

//funcion para poner el nombre del usuario
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.usuario;
};

document.addEventListener("DOMContentLoaded", async () => {
    getUser();

    const btnCreate = document.querySelector('.btn-create');
    const btnUpdate = document.querySelector('.btn-update');
    const clienteSelect = document.getElementById('cliente-select');
    const metodoPago = document.getElementById('metodo-pago');
    const descuento = document.getElementById('descuento');
    const aumento = document.getElementById('aumento');
    const productoSelect = document.getElementById('producto-select');
    const cantidad = document.getElementById('cantidad');
    const btnAgregarProducto = document.getElementById('btn-agregar-producto');
    const productosPedido = document.getElementById('productos-pedido');
    const totalPedido = document.getElementById('total-pedido');

    // Cargar clientes desde la API
    let productos = [];
    async function cargarClientes() {
        try {
            const res = await fetch("http://localhost/backend-apicrud/index.php?url=clientes");
            const clientes = await res.json();
            clienteSelect.innerHTML = `<option value="">Seleccionar Cliente</option>`;
            clientes.forEach(c => {
                clienteSelect.innerHTML += `<option value="${c.id_cliente}">${c.nombre} ${c.apellido}</option>`;
            });
        } catch (e) {
            clienteSelect.innerHTML = `<option value="">Error cargando clientes</option>`;
        }
    }
    // Cargar productos desde la API
    async function cargarProductos() {
        try {
            const res = await fetch("http://localhost/backend-apicrud/index.php?url=productos");
            const productosApi = await res.json();
            productoSelect.innerHTML = `<option value="">Seleccionar Producto</option>`;
            productosApi.forEach(p => {
                productoSelect.innerHTML += `<option value="${p.id}" data-precio="${p.precio}">${p.nombre} - $${Number(p.precio).toLocaleString()}</option>`;
            });
        } catch (e) {
            productoSelect.innerHTML = `<option value="">Error cargando productos</option>`;
        }
    }

    await cargarClientes();
    await cargarProductos();

    // Agregar producto a la lista
    btnAgregarProducto.addEventListener('click', () => {
        const id_producto = productoSelect.value;
        const nombre = productoSelect.options[productoSelect.selectedIndex].text.split(' - ')[0];
        const precio = Number(productoSelect.options[productoSelect.selectedIndex].getAttribute('data-precio'));
        const cant = Number(cantidad.value);

        if (!id_producto || !cant || cant < 1) {
            alert("Seleccione un producto y cantidad válida");
            return;
        }

        const existente = productos.find(p => p.id_producto == id_producto);
        if (existente) {
            existente.cantidad += cant;
        } else {
            productos.push({ id_producto, nombre, precio, cantidad: cant });
        }
        renderProductos();
    });

    function renderProductos() {
        productosPedido.innerHTML = "";
        let total = 0;
        productos.forEach((p, i) => {
            const subtotal = p.precio * p.cantidad;
            total += subtotal;
            productosPedido.innerHTML += `
                <tr>
                    <td>${p.nombre}</td>
                    <td>$${p.precio.toLocaleString()}</td>
                    <td>${p.cantidad}</td>
                    <td>$${subtotal.toLocaleString()}</td>
                    <td>
                        <button type="button" class="btn btn-danger btn-sm btn-remove" data-index="${i}"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
        totalPedido.textContent = (total - Number(descuento.value || 0) + Number(aumento.value || 0)).toLocaleString();

        // Botón eliminar producto de la lista
        document.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', function () {
                const idx = this.getAttribute('data-index');
                productos.splice(idx, 1);
                renderProductos();
            });
        });
    }

    // Crear pedido
    btnCreate.addEventListener('click', async function () {
        if (!clienteSelect.value || !metodoPago.value || productos.length === 0) {
            alert("Todos los campos y al menos un producto son obligatorios");
            return;
        }
        const data = {
            id_cliente: clienteSelect.value,
            descuento: Number(descuento.value || 0),
            metodo_pago: metodoPago.value,
            aumento: Number(aumento.value || 0),
            productos: productos.map(p => ({
                id_producto: p.id_producto,
                precio: p.precio,
                cantidad: p.cantidad
            }))
        };
        try {
            const res = await fetch("http://localhost/backend-apicrud/index.php?url=pedidos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.ok) {
                alert("Pedido creado correctamente");
                window.location.href = "listado-pedidos.html";
            } else {
                alert(result.message || "Error al crear pedido");
            }
        } catch (e) {
            alert("Error de red");
        }
    });
});


