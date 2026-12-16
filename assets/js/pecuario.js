
document.addEventListener("DOMContentLoaded", () => {

    const aplicacion = document.getElementById("pecuario-app");

    if (!aplicacion) return;

    const urlDatos = aplicacion.dataset.json;

    const buscador = document.getElementById("busqueda-especie");
    const filtro = document.getElementById("filtro-especie");
    const lista = document.getElementById("lista-especies");
    const contador = document.getElementById("total-especies");
    const estado = document.getElementById("estado-carga");

    let especies = [];

    function mostrarEspecies(datos) {

        lista.replaceChildren();

        contador.textContent =
            `${datos.length} especies encontradas`;

        if (datos.length === 0) {
            estado.textContent = "No se encontraron especies.";
            return;
        }

        estado.textContent = "";

        datos.forEach(especie => {

            const tarjeta = document.createElement("article");
            tarjeta.className = "pecuario-card";

            const imagen = document.createElement("div");
            imagen.className = "pecuario-imagen";

            if (especie.imagen) {
                const foto = document.createElement("img");
                foto.src = especie.imagen.startsWith("/")
                    ? `${document.querySelector("#pecuario-app").dataset.json
                        .replace("/datos/pecuario/especies.json", "")}${especie.imagen}`
                    : especie.imagen;
                foto.alt = especie.nombre;
                foto.loading = "lazy";
                imagen.appendChild(foto);
            } else {
                imagen.textContent = especie.icono || "🐄";
            }

            const contenido = document.createElement("div");
            contenido.className = "pecuario-card-contenido";

            const categoria = document.createElement("span");
            categoria.className = "pecuario-categoria";
            categoria.textContent = especie.categoria;

            const titulo = document.createElement("h2");
            titulo.textContent = especie.nombre;

            const cientifico = document.createElement("p");
            cientifico.className = "pecuario-cientifico";
            cientifico.textContent = especie.nombre_cientifico;

            const descripcion = document.createElement("p");
            descripcion.textContent = especie.descripcion;

            const produccion = document.createElement("p");
            produccion.innerHTML = "<strong>Producción:</strong> ";
            produccion.append(
                document.createTextNode(especie.produccion.join(", "))
            );

            const razas = document.createElement("p");
            razas.innerHTML = "<strong>Razas:</strong> ";
            razas.append(
                document.createTextNode(especie.razas.join(", "))
            );

            contenido.append(
                categoria,
                titulo,
                cientifico,
                descripcion,
                produccion,
                razas
            );

            tarjeta.append(imagen, contenido);
            lista.appendChild(tarjeta);

        });
    }

    function filtrarEspecies() {

        const texto = buscador.value.toLowerCase().trim();
        const categoriaSeleccionada = filtro.value;

        const resultados = especies.filter(especie => {

            const coincideTexto = [
                especie.nombre,
                especie.nombre_cientifico,
                especie.descripcion,
                ...especie.razas,
                ...especie.produccion
            ].join(" ").toLowerCase().includes(texto);

            const coincideCategoria =
                !categoriaSeleccionada ||
                especie.categoria === categoriaSeleccionada;

            return coincideTexto && coincideCategoria;
        });

        mostrarEspecies(resultados);
    }

    fetch(urlDatos)
        .then(respuesta => {
            if (!respuesta.ok) {
                throw new Error("No se pudo cargar el catálogo pecuario.");
            }
            return respuesta.json();
        })
        .then(datos => {

            especies = datos.especies;

            const categorias = [
                ...new Set(especies.map(especie => especie.categoria))
            ];

            categorias.sort().forEach(categoria => {

                const opcion = document.createElement("option");
                opcion.value = categoria;
                opcion.textContent = categoria;

                filtro.appendChild(opcion);

            });

            mostrarEspecies(especies);

            buscador.addEventListener("input", filtrarEspecies);
            filtro.addEventListener("change", filtrarEspecies);

        })
        .catch(error => {
            console.error(error);
            estado.textContent = "Error al cargar la información pecuaria.";
        });

});
