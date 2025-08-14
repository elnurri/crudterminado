let nameUser = document.querySelector("#nombre-usuario");

//funcion para poner el nombre del usuario
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.usuario;
};
//evento para el navegador
document.addEventListener("DOMContentLoaded", async () => {
    getUser();

    const urlParams = new URLSearchParams(window.location.search);
    const clienteId = urlParams.get('id');
    const form = document.getElementById('form-cliente');
    const nombreInput = document.getElementById('nombre-cliente');
    const apellidoInput = document.getElementById('apellido-cliente');
    const emailInput = document.getElementById('email-cliente');
    const celularInput = document.getElementById('celular-cliente');
    const direccionInput = document.getElementById('direccion-cliente');
    const direccion2Input = document.getElementById('direccion2-cliente');
    const descripcionInput = document.getElementById('descripcion-cliente');
    const btnCreate = document.querySelector('.btn-create');
    const btnUpdate = document.querySelector('.btn-update');

    let clienteEdit = null;

    if (clienteId) {
        try {
            const res = await fetch(`http://localhost/backend-apicrud/index.php?url=clientes&id=${clienteId}`);
            clienteEdit = await res.json();
        } catch (e) {
            alert("Error al cargar cliente");
        }
    } else {
        clienteEdit = JSON.parse(localStorage.getItem('clienteEdit'));
    }

    if (clienteEdit) {
        nombreInput.value = clienteEdit.nombre;
        apellidoInput.value = clienteEdit.apellido;
        emailInput.value = clienteEdit.email;
        celularInput.value = clienteEdit.celular;
        direccionInput.value = clienteEdit.direccion;
        direccion2Input.value = clienteEdit.direccion2 || '';
        descripcionInput.value = clienteEdit.descripcion || '';
        btnCreate.classList.add('d-none');
        btnUpdate.classList.remove('d-none');
    } else {
        nombreInput.value = "";
        apellidoInput.value = "";
        emailInput.value = "";
        celularInput.value = "";
        direccionInput.value = "";
        direccion2Input.value = "";
        descripcionInput.value = "";
        btnCreate.classList.remove('d-none');
        btnUpdate.classList.add('d-none');
    }

    // Crear cliente
    btnCreate.addEventListener('click', async function () {
        if (!nombreInput.value || !apellidoInput.value || !emailInput.value || !celularInput.value || !direccionInput.value) {
            alert("Todos los campos obligatorios deben estar llenos");
            return;
        }
        const data = {
            nombre: nombreInput.value,
            apellido: apellidoInput.value,
            email: emailInput.value,
            celular: celularInput.value,
            direccion: direccionInput.value,
            direccion2: direccion2Input.value,
            descripcion: descripcionInput.value
        };
        try {
            const res = await fetch("http://localhost/backend-apicrud/index.php?url=clientes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.ok) {
                alert("Cliente creado correctamente");
                window.location.href = "listado-clientes.html";
            } else {
                alert(result.message || "Error al crear cliente");
            }
        } catch (e) {
            alert("Error de red");
        }
    });

    // Actualizar cliente
    btnUpdate.addEventListener('click', async function () {
        if (!nombreInput.value || !apellidoInput.value || !emailInput.value || !celularInput.value || !direccionInput.value) {
            alert("Todos los campos obligatorios deben estar llenos");
            return;
        }
        const data = {
            id: clienteEdit.id_cliente,
            nombre: nombreInput.value,
            apellido: apellidoInput.value,
            email: emailInput.value,
            celular: celularInput.value,
            direccion: direccionInput.value,
            direccion2: direccion2Input.value,
            descripcion: descripcionInput.value
        };
        try {
            const res = await fetch("http://localhost/backend-apicrud/index.php?url=clientes", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.ok) {
                alert("Cliente actualizado correctamente");
                localStorage.removeItem('clienteEdit');
                window.location.href = "listado-clientes.html";
            } else {
                alert(result.message || "Error al actualizar cliente");
            }
        } catch (e) {
            alert("Error de red");
        }
    });

    // Limpiar clienteEdit al salir de la página
    window.addEventListener('beforeunload', () => {
        localStorage.removeItem('clienteEdit');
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

