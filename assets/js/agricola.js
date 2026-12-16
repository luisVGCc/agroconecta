
document.addEventListener("DOMContentLoaded", async () => {

    const app = document.getElementById("agricola-app");

    if (!app) return;

    const urlDatos = app.dataset.json;

    const contenedor = document.getElementById("lista-cultivos");
    const buscador = document.getElementById("busqueda-cultivo");
    const filtro = document.getElementById("filtro-categoria");
    const contador = document.getElementById("total-cultivos");
    const estado = document.getElementById("estado-carga");

    let cultivos = [];

    try {

        const respuesta = await fetch(urlDatos);

        if (!respuesta.ok) {
            throw new Error("No se pudo obtener el catálogo agrícola.");
        }

        const datos = await respuesta.json();

        cultivos = datos.cultivos;

        cargarCategorias();
        mostrarCultivos(cultivos);

        estado.textContent = "";

    } catch (error) {

        console.error("Error:", error);

        estado.textContent =
            "No fue posible cargar la información agrícola.";

        contador.textContent = "Error";
    }

    function cargarCategorias() {

        const categorias = [
            ...new Set(cultivos.map(cultivo => cultivo.categoria))
        ];

        categorias.sort();

        categorias.forEach(categoria => {

            const opcion = document.createElement("option");

            opcion.value = categoria;
            opcion.textContent = categoria;

            filtro.appendChild(opcion);

        });
    }

    function mostrarCultivos(lista) {

        contenedor.replaceChildren();

        contador.textContent = `${lista.length} cultivos`;

        if (lista.length === 0) {

            const mensaje = document.createElement("p");

            mensaje.textContent = "No se encontraron cultivos.";

            contenedor.appendChild(mensaje);

            return;
        }

        lista.forEach(cultivo => {

            const tarjeta = document.createElement("article");
            tarjeta.className = "crop-card";

            const categoria = document.createElement("span");
            categoria.className = "crop-category";
            categoria.textContent = cultivo.categoria;

            const titulo = document.createElement("h3");
            titulo.textContent = cultivo.nombre;

            const cientifico = document.createElement("p");
            cientifico.className = "scientific-name";
            cientifico.textContent = cultivo.nombre_cientifico;

            const descripcion = document.createElement("p");
            descripcion.textContent = cultivo.descripcion;

            tarjeta.append(
                categoria,
                titulo,
                cientifico,
                descripcion
            );

            contenedor.appendChild(tarjeta);

        });
    }

    function filtrarCultivos() {

        const termino = buscador.value
            .trim()
            .toLowerCase();

        const categoriaSeleccionada = filtro.value;

        const resultados = cultivos.filter(cultivo => {

            const coincideTexto = [
                cultivo.nombre,
                cultivo.nombre_cientifico,
                cultivo.categoria,
                cultivo.descripcion
            ].some(valor =>
                valor.toLowerCase().includes(termino)
            );

            const coincideCategoria =
                !categoriaSeleccionada ||
                cultivo.categoria === categoriaSeleccionada;

            return coincideTexto && coincideCategoria;
        });

        mostrarCultivos(resultados);
    }

    buscador.addEventListener("input", filtrarCultivos);

    filtro.addEventListener("change", filtrarCultivos);

});
