//variables globales de admin
let btnLogout = document.querySelector("#btnLogout");
let nameUser = document.querySelector("#nombre-usuario");

//funcion para poner el nombre del usuario
let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.usuario;
};

// Permisos por rol
function permisosPorRol() {
    const user = JSON.parse(localStorage.getItem("userLogin"));
    if (!user) return;

    // Ocultar menú Usuarios si no es admin
    if (user.rol !== "administrador") {
        const menuUsuarios = document.querySelector('a[href="listado-usuarios.html"]')?.closest('.nav-item');
        if (menuUsuarios) menuUsuarios.style.display = "none";
        const crearUsuarioMenu = document.querySelector('a[href="crear-usuario.html"]')?.closest('.nav-item');
        if (crearUsuarioMenu) crearUsuarioMenu.style.display = "none";
    }

    // Ocultar botón "Crear Usuario" si no es admin
    const btnCrearUsuario = document.querySelector('a[href="crear-usuario.html"]');
    if (btnCrearUsuario && user.rol !== "administrador") {
        btnCrearUsuario.style.display = "none";
    }

    // Ocultar botón "Crear Producto" si es cajero
    const btnCrearProducto = document.querySelector('a[href="crear-pro.html"]');
    if (btnCrearProducto && user.rol === "cajero") {
        btnCrearProducto.style.display = "none";
    }

}

//evento para el navegador
document.addEventListener("DOMContentLoaded", ()=>{
    getUser();
    permisosPorRol();
});



//evento para el boton del logout
btnLogout.addEventListener("click", () =>{
    localStorage.removeItem("userLogin");
    location.href = "../login.html";
});
