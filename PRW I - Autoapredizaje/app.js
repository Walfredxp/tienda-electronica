let endpointProductos = "https://6af79a8d9bdd097c326e28b0.mockapi.io/Productos";
let fotoRespaldo = "https://placehold.co/400x250/1e293b/f8fafc?text=Imagen+No+Disponible";
let catalogo = [];
let modoTabla = false;

let vistaGrid = document.getElementById("vista-grid");
let vistaTabla = document.getElementById("vista-tabla");
let tablaBody = document.getElementById("tabla-body");
let btnVista = document.getElementById("btn-vista");

let buscador = document.getElementById("buscador");
let filtroCategoria = document.getElementById("filtro-categoria");
let btnLimpiarFiltros = document.getElementById("btn-limpiar-filtros");
let estadoCarga = document.getElementById("estado-carga");
let mensajeAlerta = document.getElementById("mensaje-alerta");

let metricProductos = document.getElementById("metric-productos");
let metricStock = document.getElementById("metric-stock");
let metricValor = document.getElementById("metric-valor");

let modal = document.getElementById("modal-producto");
let modalTitulo = document.getElementById("modal-titulo");
let formProducto = document.getElementById("form-producto");
let btnNuevo = document.getElementById("btn-nuevo");
let btnCerrar = document.getElementById("btn-cerrar");
let btnCancelar = document.getElementById("btn-cancelar");
let btnGuardar = document.getElementById("btn-guardar");

let inputId = document.getElementById("producto-id");
let inputNombre = document.getElementById("nombre");
let inputCategoria = document.getElementById("categoria");
let inputImagen = document.getElementById("imagen");
let previewImg = document.getElementById("preview-img");
let inputPrecio = document.getElementById("precio");
let inputStock = document.getElementById("stock");

let modalDetalle = document.getElementById("modal-detalle");
let detalleTitulo = document.getElementById("detalle-titulo");
let detalleImg = document.getElementById("detalle-img");
let detalleId = document.getElementById("detalle-id");
let detalleCategoria = document.getElementById("detalle-categoria");
let detallePrecio = document.getElementById("detalle-precio");
let detalleStock = document.getElementById("detalle-stock");
let btnCerrarDetalle = document.getElementById("btn-cerrar-detalle");
let btnCerrarDetallePie = document.getElementById("btn-cerrar-detalle-pie");

let temporizadorAlerta = null;

function notificar(mensaje, esExito = false) {
  if (temporizadorAlerta) {
    clearTimeout(temporizadorAlerta);
  }
  mensajeAlerta.textContent = mensaje;
  mensajeAlerta.classList.remove("hidden", "is-success");
  if (esExito) {
    mensajeAlerta.classList.add("is-success");
  }
  temporizadorAlerta = setTimeout(() => {
    mensajeAlerta.classList.add("hidden");
  }, 3500);
}

function alternarCargando(activo) {
  estadoCarga.classList.toggle("hidden", !activo);
}

function refrescarMetricas(lista) {
  let totalItems = lista.length;
  let totalUnidades = lista.reduce((suma, prod) => suma + Number(prod.stock || 0), 0);
  let totalDinero = lista.reduce(
    (suma, prod) => suma + Number(prod.precio || 0) * Number(prod.stock || 0),
    0
  );

  metricProductos.textContent = totalItems;
  metricStock.textContent = totalUnidades;
  metricValor.textContent = `Bs. ${totalDinero.toFixed(2)}`;
}

async function cargarCatalogo() {
  alternarCargando(true);
  try {
    let res = await fetch(endpointProductos);
    if (!res.ok) {
      throw new Error("Error al cargar los productos desde MockAPI.");
    }
    catalogo = await res.json();
    renderizarCatalogo();
  } catch (err) {
    notificar(err.message);
  } finally {
    alternarCargando(false);
  }
}

async function crearRegistro(datos) {
  let res = await fetch(endpointProductos, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos)
  });
  if (!res.ok) {
    throw new Error("No se pudo crear el producto en MockAPI.");
  }
  return await res.json();
}

async function actualizarRegistro(id, datos) {
  let res = await fetch(`${endpointProductos}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos)
  });
  if (!res.ok) {
    throw new Error("No se pudo actualizar el producto en MockAPI.");
  }
  return await res.json();
}

async function eliminarRegistro(id) {
  let confirmado = window.confirm("¿Deseas eliminar este producto?");
  if (!confirmado) return;

  try {
    let res = await fetch(`${endpointProductos}/${id}`, {
      method: "DELETE"
    });
    if (!res.ok) {
      throw new Error("No se pudo eliminar el producto en MockAPI.");
    }
    catalogo = catalogo.filter((item) => String(item.id) !== String(id));
    renderizarCatalogo();
    notificar("Producto eliminado correctamente.", true);
  } catch (err) {
    notificar(err.message);
  }
}

function obtenerFiltrados() {
  let termino = buscador.value.trim().toLowerCase();
  let categoriaElegida = filtroCategoria.value;

  return catalogo.filter((item) => {
    let coincideBusqueda =
      String(item.nombre || "").toLowerCase().includes(termino) ||
      String(item.categoria || "").toLowerCase().includes(termino);
    let coincideCat = categoriaElegida === "" || item.categoria === categoriaElegida;
    return coincideBusqueda && coincideCat;
  });
}

function renderizarTarjetas(lista) {
  if (lista.length === 0) {
    vistaGrid.innerHTML = `<div class="metric-card">No hay productos que coincidan con el filtro.</div>`;
    return;
  }

  vistaGrid.innerHTML = lista
    .map((item) => {
      let srcFoto = item.imagen || fotoRespaldo;
      return `
        <article class="card">
          <div class="card-media" data-accion="detalle" data-id="${item.id}">
            <img
              src="${srcFoto}"
              alt="${item.nombre}"
              onerror="this.onerror=null;this.src='${fotoRespaldo}';"
            />
            <span class="pill">${item.categoria}</span>
          </div>
          <div class="card-content">
            <div class="card-title-row">
              <h3 class="card-title" data-accion="detalle" data-id="${item.id}">${item.nombre}</h3>
              <span class="card-id">#${item.id}</span>
            </div>
            <div class="card-price-row">
              <span class="price-tag">Bs. ${Number(item.precio).toFixed(2)}</span>
              <span class="stock-tag">Stock: ${item.stock}</span>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-accion="editar" data-id="${item.id}">Editar</button>
              <button type="button" class="btn btn-danger btn-sm" data-accion="eliminar" data-id="${item.id}">Eliminar</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderizarTabla(lista) {
  if (lista.length === 0) {
    tablaBody.innerHTML = `<tr><td colspan="7">No hay productos que coincidan con el filtro.</td></tr>`;
    return;
  }

  tablaBody.innerHTML = lista
    .map((item) => {
      let srcFoto = item.imagen || fotoRespaldo;
      return `
        <tr>
          <td>
            <img
              src="${srcFoto}"
              alt="${item.nombre}"
              class="table-thumb"
              data-accion="detalle"
              data-id="${item.id}"
              onerror="this.onerror=null;this.src='${fotoRespaldo}';"
            />
          </td>
          <td>#${item.id}</td>
          <td><strong>${item.nombre}</strong></td>
          <td>${item.categoria}</td>
          <td>Bs. ${Number(item.precio).toFixed(2)}</td>
          <td>${item.stock}</td>
          <td class="row-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-accion="editar" data-id="${item.id}">Editar</button>
            <button type="button" class="btn btn-danger btn-sm" data-accion="eliminar" data-id="${item.id}">Eliminar</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderizarCatalogo() {
  let listaFiltrada = obtenerFiltrados();
  refrescarMetricas(listaFiltrada);
  renderizarTarjetas(listaFiltrada);
  renderizarTabla(listaFiltrada);
}

function actualizarVistaModo() {
  vistaGrid.classList.toggle("hidden", modoTabla);
  vistaTabla.classList.toggle("hidden", !modoTabla);
  btnVista.textContent = modoTabla ? "Vista Cuadrícula" : "Vista Tabla";
}

function sincronizarPreview() {
  let url = inputImagen.value.trim();
  previewImg.src = url || fotoRespaldo;
}

previewImg.addEventListener("error", () => {
  previewImg.src = fotoRespaldo;
});

inputImagen.addEventListener("input", sincronizarPreview);

function abrirCrear() {
  formProducto.reset();
  inputId.value = "";
  previewImg.src = fotoRespaldo;
  modalTitulo.textContent = "Nuevo Producto";
  modal.showModal();
}

function abrirEditar(id) {
  let encontrado = catalogo.find((item) => String(item.id) === String(id));
  if (!encontrado) return;

  inputId.value = encontrado.id;
  inputNombre.value = encontrado.nombre;
  inputCategoria.value = encontrado.categoria;
  inputImagen.value = encontrado.imagen || "";
  inputPrecio.value = encontrado.precio;
  inputStock.value = encontrado.stock;
  sincronizarPreview();
  modalTitulo.textContent = "Editar Producto";
  modal.showModal();
}

function abrirDetalle(id) {
  let encontrado = catalogo.find((item) => String(item.id) === String(id));
  if (!encontrado) return;

  detalleTitulo.textContent = encontrado.nombre;
  detalleImg.src = encontrado.imagen || fotoRespaldo;
  detalleImg.alt = encontrado.nombre;
  detalleImg.onerror = () => {
    detalleImg.onerror = null;
    detalleImg.src = fotoRespaldo;
  };
  detalleId.textContent = `#${encontrado.id}`;
  detalleCategoria.textContent = encontrado.categoria;
  detallePrecio.textContent = `Bs. ${Number(encontrado.precio).toFixed(2)}`;
  detalleStock.textContent = `${encontrado.stock} unidades`;
  modalDetalle.showModal();
}

formProducto.addEventListener("submit", async (e) => {
  e.preventDefault();

  let payload = {
    nombre: inputNombre.value.trim(),
    categoria: inputCategoria.value,
    imagen: inputImagen.value.trim() || fotoRespaldo,
    precio: Number(inputPrecio.value),
    stock: Number(inputStock.value)
  };

  if (payload.nombre.length < 2 || Number.isNaN(payload.precio) || Number.isNaN(payload.stock)) {
    notificar("Verifica que los campos tengan valores válidos.");
    return;
  }

  btnGuardar.disabled = true;

  try {
    if (inputId.value) {
      let editado = await actualizarRegistro(inputId.value, payload);
      catalogo = catalogo.map((item) =>
        String(item.id) === String(inputId.value) ? editado : item
      );
      notificar("Producto actualizado con éxito.", true);
    } else {
      let creado = await crearRegistro(payload);
      catalogo.push(creado);
      notificar("Producto agregado con éxito.", true);
    }
    renderizarCatalogo();
    modal.close();
  } catch (err) {
    notificar(err.message);
  } finally {
    btnGuardar.disabled = false;
  }
});

function gestionarClickAccion(e) {
  let elemento = e.target.closest("[data-accion]");
  if (!elemento) return;

  let accion = elemento.dataset.accion;
  let id = elemento.dataset.id;

  if (accion === "editar") {
    abrirEditar(id);
  } else if (accion === "eliminar") {
    eliminarRegistro(id);
  } else if (accion === "detalle") {
    abrirDetalle(id);
  }
}

btnLimpiarFiltros.addEventListener("click", () => {
  buscador.value = "";
  filtroCategoria.value = "";
  renderizarCatalogo();
});

btnVista.addEventListener("click", () => {
  modoTabla = !modoTabla;
  actualizarVistaModo();
});

btnNuevo.addEventListener("click", abrirCrear);
btnCerrar.addEventListener("click", () => modal.close());
btnCancelar.addEventListener("click", () => modal.close());
btnCerrarDetalle.addEventListener("click", () => modalDetalle.close());
btnCerrarDetallePie.addEventListener("click", () => modalDetalle.close());
buscador.addEventListener("input", renderizarCatalogo);
filtroCategoria.addEventListener("change", renderizarCatalogo);
vistaGrid.addEventListener("click", gestionarClickAccion);
tablaBody.addEventListener("click", gestionarClickAccion);

actualizarVistaModo();
cargarCatalogo();