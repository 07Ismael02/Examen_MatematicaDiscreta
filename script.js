// ============================================
// 1. CONFIGURACIÓN INICIAL Y DATOS
// ============================================

const productos = [
  { id: "A1", nombre: "Coca Cola", precio: 4.5, stock: 5, icono: "🥤" },
  { id: "A2", nombre: "Agua Mineral", precio: 2.2, stock: 4, icono: "💧" },
  { id: "A3", nombre: "Pepsi Zero", precio: 4.0, stock: 6, icono: "🧃" },
  { id: "B1", nombre: "Papas Lays", precio: 3.8, stock: 5, icono: "🥔" },
  { id: "B2", nombre: "Oreo Familiar", precio: 1.5, stock: 8, icono: "🍪" },
  { id: "C1", nombre: "Chocolate XL", precio: 2.5, stock: 7, icono: "🍫" },
  { id: "C2", nombre: "Cuates Picantes", precio: 1.2, stock: 3, icono: "🌶️" },
  { id: "D1", nombre: "Gatorade", precio: 5.0, stock: 4, icono: "⚡" },
];

// ============================================
// 2. ESTADO GLOBAL
// ============================================

let saldoAcumulado = 0.0;
let idProductoSeleccionado = null;
let productosComprados = [];
const PRECIO_MINIMO = 1.0;

// ============================================
// 3. FUNCIONES DE ESTADO
// ============================================

function obtenerEstadoMEF(monto) {
  if (monto >= 1.0) return "S11";
  if (monto === 0) return "S0";
  const index = Math.round(monto / 0.1);
  return `S${index}`;
}

function obtenerEstadoTexto(monto) {
  return `${obtenerEstadoMEF(monto)} (S/. ${monto.toFixed(2)})`;
}

function obtenerSiguienteEstado(monto, moneda) {
  if (monto >= 1.0) {
    let nuevoMonto = parseFloat((monto + moneda).toFixed(2));
    if (nuevoMonto > 10.0) nuevoMonto = 10.0;
    return nuevoMonto;
  }

  const transiciones = {
    0: { 0.1: 0.1, 0.2: 0.2, 0.5: 0.5, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
    0.1: { 0.1: 0.2, 0.2: 0.3, 0.5: 0.6, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
    0.2: { 0.1: 0.3, 0.2: 0.4, 0.5: 0.7, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
    0.3: { 0.1: 0.4, 0.2: 0.5, 0.5: 0.8, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
    0.4: { 0.1: 0.5, 0.2: 0.6, 0.5: 0.9, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
    0.5: { 0.1: 0.6, 0.2: 0.7, 0.5: 1.0, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
    0.6: { 0.1: 0.7, 0.2: 0.8, 0.5: 1.0, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
    0.7: { 0.1: 0.8, 0.2: 0.9, 0.5: 1.0, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
    0.8: { 0.1: 0.9, 0.2: 1.0, 0.5: 1.0, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
    0.9: { 0.1: 1.0, 0.2: 1.0, 0.5: 1.0, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
    1.0: { 0.1: 1.0, 0.2: 1.0, 0.5: 1.0, 1.0: 1.0, 2.0: 1.0, 5.0: 1.0 },
  };

  const redondeado = Math.round(monto * 100) / 100;
  if (
    transiciones[redondeado] &&
    transiciones[redondeado][moneda] !== undefined
  ) {
    let montoCalculado = parseFloat((monto + moneda).toFixed(2));
    if (montoCalculado > 1.0) return montoCalculado;
    return transiciones[redondeado][moneda];
  }

  let nuevoMonto = parseFloat((monto + moneda).toFixed(2));
  if (nuevoMonto > 10.0) nuevoMonto = 10.0;
  return nuevoMonto;
}

function registrarLog(mensaje) {
  const log = document.getElementById("consola-log");
  const hora = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  log.innerHTML += `<div class="log-linea">[${hora}] ${mensaje}</div>`;
  log.scrollTop = log.scrollHeight;
}

// ============================================
// 4. FUNCIONES DE RENDERIZADO
// ============================================

function renderizarVitrina() {
  const contenedor = document.getElementById("contenedor-productos");
  contenedor.innerHTML = "";

  productos.forEach((p) => {
    let claseEstado = p.id === idProductoSeleccionado ? "seleccionado" : "";
    let badge = "";
    let textoFaltante = "";
    let esComprable = true;

    if (p.stock === 0) {
      claseEstado += " sin-stock";
      badge = `<span class="badge-estado" style="background:#ef4444; color:white;">AGOTADO</span>`;
      esComprable = false;
    } else if (saldoAcumulado >= p.precio && saldoAcumulado >= PRECIO_MINIMO) {
      claseEstado += " disponible";
      badge = `<span class="badge-estado badge-disponible">Habilitado</span>`;
    } else {
      claseEstado += " bloqueado";
      badge = `<span class="badge-estado badge-bloqueado">Bloqueado</span>`;
      const faltante = p.precio - saldoAcumulado;
      textoFaltante = `Faltan S/. ${faltante.toFixed(2)}`;
      esComprable = false;
    }

    let accionClick = `seleccionarEInspeccionar('${p.id}')`;
    if (saldoAcumulado > 0 && !esComprable && saldoAcumulado < p.precio) {
      accionClick = `registrarInspeccionBloqueada('${p.id}')`;
    }

    contenedor.innerHTML += `
            <div class="tarjeta-producto ${claseEstado}" onclick="${accionClick}">
                ${badge}
                <div class="producto-icono">${p.icono}</div>
                <div class="producto-nombre">${p.nombre}</div>
                <div class="producto-precio">S/. ${p.precio.toFixed(2)}</div>
                <div class="producto-faltante">${textoFaltante}</div>
                <div class="producto-stock">ID: ${p.id} | Stock: ${p.stock}</div>
            </div>
        `;
  });

  generarGrafosIndividuales();
  generarModuloDinamico();
  generarTablaTransiciones();
  actualizarEstadoEnSVG();
}

// ============================================
// 5. GENERACIÓN DE GRAFOS INDIVIDUALES
// ============================================

function generarGrafosIndividuales() {
  const contenedor = document.getElementById("contenedor-grafos-productos");
  contenedor.innerHTML = "";

  // Si no hay producto seleccionado, mostrar mensaje
  if (!idProductoSeleccionado) {
    contenedor.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; color: #94a3b8; padding: 40px; background: #131622; border-radius: 16px; border: 2px dashed #2d334a;">
                🎯 Selecciona un producto en la vitrina para ver su grafo individual
            </div>
        `;
    return;
  }

  const producto = productos.find((p) => p.id === idProductoSeleccionado);
  if (!producto) return;

  // Generar el grafo individual para el producto seleccionado
  const grafoHTML = generarGrafoIndividual(producto);
  contenedor.innerHTML = grafoHTML;
}

function generarGrafoIndividual(producto) {
  const precio = producto.precio;
  const saldo = saldoAcumulado;
  const estadoActual = obtenerEstadoMEF(saldo);
  const puedeComprar =
    saldo >= precio && saldo >= PRECIO_MINIMO && producto.stock > 0;

  // Encontrar la ruta óptima para llegar al precio
  const ruta = calcularRutaOptima(precio);
  const estadosRuta = ruta.estados;

  // Construir el SVG del grafo individual
  let svgContent = `
        <div class="card-grafo-producto ${idProductoSeleccionado === producto.id ? "seleccionado" : ""}">
            <div class="producto-header">
                <span class="nombre">${producto.icono} ${producto.nombre}</span>
                <span class="precio">S/. ${producto.precio.toFixed(2)}</span>
            </div>
            
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <span class="estado-actual-indicador ${puedeComprar ? "completado" : saldo > 0 ? "" : "bloqueado"}">
                    ${puedeComprar ? "✅ LISTO PARA COMPRAR" : saldo > 0 ? `⏳ ${estadoActual}` : "🔒 BLOQUEADO"}
                </span>
                <span style="font-size: 11px; color: #94a3b8; font-family: monospace;">
                    Saldo: S/. ${saldo.toFixed(2)}
                </span>
            </div>

            <svg viewBox="0 0 800 180">
                <defs>
                    <marker id="arrow-${producto.id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                    </marker>
                    <marker id="arrow-active-${producto.id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                    </marker>
                    <marker id="arrow-success-${producto.id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                    </marker>
                </defs>
    `;

  // Determinar el ancho disponible por estado
  const totalEstados = estadosRuta.length + 2; // + S11 y ☉
  const spacing = 700 / (totalEstados + 1);
  let xPos = 80;

  // Dibujar estados
  estadosRuta.forEach((estado, index) => {
    const esEstadoActual = estado.id === estadoActual;
    const esUmbral = estado.id === "S11";
    const esAceptacion = estado.id === "☉";
    const circleClass = esAceptacion
      ? "state-individual aceptacion"
      : esUmbral
        ? "state-individual umbral"
        : esEstadoActual
          ? "state-individual activo"
          : "state-individual";

    svgContent += `
            <circle cx="${xPos}" cy="90" r="28" class="${circleClass}" />
            <text x="${xPos}" y="86" text-anchor="middle" class="state-text-main" font-size="11">${estado.id}</text>
            <text x="${xPos}" y="102" text-anchor="middle" class="state-text-sub" font-size="8">${estado.monto}</text>
        `;

    // Dibujar flecha de transición
    if (index < estadosRuta.length - 1) {
      const siguiente = estadosRuta[index + 1];
      const esActiva =
        esEstadoActual ||
        (estado.id === estadoActual && siguiente.id !== estadoActual);
      const esExitosa = esUmbral && siguiente.id === "☉";
      const edgeClass = esExitosa
        ? "edge-individual exitoso"
        : esActiva
          ? "edge-individual activo"
          : "edge-individual";
      const arrowId = esExitosa
        ? `arrow-success-${producto.id}`
        : esActiva
          ? `arrow-active-${producto.id}`
          : `arrow-${producto.id}`;

      svgContent += `
                <path d="M ${xPos + 28} 90 L ${xPos + 70} 90" class="${edgeClass}" marker-end="url(#${arrowId})" />
                <text x="${xPos + 49}" y="80" text-anchor="middle" class="label-individual ${esActiva ? "activo" : ""}">
                    ${estado.transicion || "→"}
                </text>
            `;
    }

    xPos += 80;
  });

  // Agregar S11 si no está en la ruta
  if (!estadosRuta.some((e) => e.id === "S11")) {
    const esUmbral = saldo >= PRECIO_MINIMO;
    svgContent += `
            <circle cx="${xPos}" cy="90" r="28" class="state-individual ${esUmbral ? "umbral" : ""}" />
            <text x="${xPos}" y="86" text-anchor="middle" class="state-text-main" font-size="11">S11</text>
            <text x="${xPos}" y="102" text-anchor="middle" class="state-text-sub" font-size="8">S/.1.00+</text>
        `;

    // Flecha al S11
    const ultimoEstado = estadosRuta[estadosRuta.length - 1];
    const esActiva = ultimoEstado.id === estadoActual && saldo < PRECIO_MINIMO;
    svgContent += `
            <path d="M ${xPos - 52} 90 L ${xPos - 10} 90" class="edge-individual ${esActiva ? "activo" : ""}" marker-end="url(#${esActiva ? `arrow-active-${producto.id}` : `arrow-${producto.id}`})" />
            <text x="${xPos - 31}" y="80" text-anchor="middle" class="label-individual ${esActiva ? "activo" : ""}">
                ${saldo < PRECIO_MINIMO ? "⏳" : "→"}
            </text>
        `;
    xPos += 80;
  }

  // Agregar estado de aceptación ☉
  const puedeFinalizar = puedeComprar || saldo > 0;
  svgContent += `
        <circle cx="${xPos}" cy="90" r="28" class="state-individual aceptacion" />
        <circle cx="${xPos}" cy="90" r="22" fill="none" stroke="#10b981" stroke-width="2" />
        <text x="${xPos}" y="86" text-anchor="middle" class="state-text-main" font-size="14" fill="#10b981">☉</text>
        <text x="${xPos}" y="104" text-anchor="middle" class="state-text-sub" font-size="7" fill="#10b981">Aceptación</text>
    `;

  // Flecha al estado de aceptación
  const penultimoEstado = estadosRuta[estadosRuta.length - 1] || { id: "S0" };
  const esCompraExitosa = puedeComprar && producto.stock > 0;
  svgContent += `
        <path d="M ${xPos - 52} 90 L ${xPos - 10} 90" class="edge-individual ${esCompraExitosa ? "exitoso" : ""}" marker-end="url(#${esCompraExitosa ? `arrow-success-${producto.id}` : `arrow-${producto.id}`})" />
        <text x="${xPos - 31}" y="80" text-anchor="middle" class="label-individual ${esCompraExitosa ? "activo" : ""}">
            ${esCompraExitosa ? "COMPRA ✅" : "→"}
        </text>
    `;

  // Flecha de vuelto (☉ → S0)
  if (saldo > 0 || productosComprados.length > 0) {
    svgContent += `
            <path d="M ${xPos} 118 C ${xPos} 160, 80 160, 80 118" class="edge-individual" stroke="#64748b" stroke-width="2" stroke-dasharray="4,4" marker-end="url(#arrow-${producto.id})" />
            <text x="${xPos - 300}" y="155" text-anchor="middle" class="label-individual" fill="#64748b">
                Vuelto → S0
            </text>
        `;
  }

  svgContent += `</svg>`;

  // Barra de progreso
  const progreso = Math.min((saldo / precio) * 100, 100);
  svgContent += `
        <div class="progreso-compra">
            <span style="font-size: 11px; color: #94a3b8;">Progreso:</span>
            <div class="barra-progreso">
                <div class="relleno" style="width: ${progreso}%;"></div>
            </div>
            <span class="texto-progreso">${Math.round(progreso)}%</span>
        </div>
    `;

  // Información adicional
  svgContent += `
        <div style="display: flex; justify-content: space-between; margin-top: 10px; font-size: 10px; color: #64748b; font-family: monospace;">
            <span>💰 Saldo: S/. ${saldo.toFixed(2)}</span>
            <span>🎯 Precio: S/. ${precio.toFixed(2)}</span>
            <span>📦 Stock: ${producto.stock}</span>
            <span>${puedeComprar ? "✅ Compra habilitada" : "🔒 Compra bloqueada"}</span>
        </div>
    `;

  return svgContent;
}

// ============================================
// 6. CÁLCULO DE RUTA ÓPTIMA
// ============================================

function calcularRutaOptima(precio) {
  const monedas = [5.0, 2.0, 1.0, 0.5, 0.2, 0.1];
  let resto = precio;
  const monedasUsadas = [];
  const estados = [];
  let acumulado = 0;

  // Estado inicial
  estados.push({ id: "S0", monto: "S/.0.00", transicion: "Inicio" });

  // Algoritmo greedy para encontrar la ruta
  monedas.forEach((m) => {
    while (resto >= m && resto > 0.01) {
      monedasUsadas.push(m);
      acumulado = parseFloat((acumulado + m).toFixed(2));
      const estadoId = obtenerEstadoMEF(acumulado);
      const transicion =
        m === 5.0
          ? "S/5"
          : m === 2.0
            ? "S/2"
            : m === 1.0
              ? "S/1"
              : m === 0.5
                ? "50c"
                : m === 0.2
                  ? "20c"
                  : "10c";
      estados.push({
        id: estadoId,
        monto: `S/.${acumulado.toFixed(2)}`,
        transicion: transicion,
      });
      resto = parseFloat((resto - m).toFixed(2));
    }
  });

  // Asegurar que llegamos a S11 si el precio >= 1.00
  if (precio >= 1.0 && !estados.some((e) => e.id === "S11")) {
    estados.push({ id: "S11", monto: "S/.1.00+", transicion: "COMPRA" });
  }

  return { estados, monedasUsadas };
}

// ============================================
// 7. FUNCIONES DE ACTUALIZACIÓN
// ============================================

function actualizarEstadoEnSVG() {
  const estadoActual = obtenerEstadoMEF(saldoAcumulado);
  document.getElementById("led-estado-mef").textContent =
    `Estado Actual: ${estadoActual} (S/. ${saldoAcumulado.toFixed(2)})`;
}

// ============================================
// 8. LÓGICA DE NEGOCIO
// ============================================

function depositarMoneda(valor) {
  if (productosComprados.length > 0 && saldoAcumulado === 0) {
    limpiarBandejaSalida();
  }

  const nuevoSaldo = obtenerSiguienteEstado(saldoAcumulado, valor);
  saldoAcumulado = nuevoSaldo;

  const estadoMEF = obtenerEstadoMEF(saldoAcumulado);
  document.getElementById("led-saldo").textContent =
    `S/. ${saldoAcumulado.toFixed(2)}`;
  document.getElementById("led-mensaje").textContent =
    saldoAcumulado >= PRECIO_MINIMO
      ? "ELIJA SU PRODUCTO"
      : "INGRESAR MÁS MONEDAS";

  registrarLog(
    `Moneda ingresada: +S/. ${valor.toFixed(2)} | Saldo: S/. ${saldoAcumulado.toFixed(2)} | Estado: ${estadoMEF}`,
  );
  renderizarVitrina();
}

function procesarCompra(prod) {
  prod.stock--;
  saldoAcumulado = parseFloat((saldoAcumulado - prod.precio).toFixed(2));
  productosComprados.push(`${prod.icono} ${prod.nombre}`);

  const notif = document.getElementById("carrito-notificacion");
  notif.style.display = "block";
  notif.innerHTML = `🛒 Último producto despachado: ${prod.icono} ${prod.nombre} (S/. ${prod.precio.toFixed(2)})`;

  document.getElementById("led-saldo").textContent =
    `S/. ${saldoAcumulado.toFixed(2)}`;

  if (saldoAcumulado >= PRECIO_MINIMO) {
    document.getElementById("led-mensaje").textContent = "ELIJA OTRO PRODUCTO";
    registrarLog(
      `[MULTI-COMPRA] Saldo restante suficiente: S/. ${saldoAcumulado.toFixed(2)}`,
    );
  } else if (saldoAcumulado > 0 && saldoAcumulado < PRECIO_MINIMO) {
    document.getElementById("led-mensaje").textContent = "SALDO INSUFICIENTE";
    registrarLog(
      `[REGRESIÓN] Saldo insuficiente (S/. ${saldoAcumulado.toFixed(2)}).`,
    );
  }

  actualizarBandejaSalida();
  renderizarVitrina();

  if (saldoAcumulado === 0) {
    ejecutarDarVuelto();
  }
}

function ejecutarDarVuelto() {
  if (productosComprados.length === 0 && saldoAcumulado === 0) return;

  const vueltoEntregar = saldoAcumulado;
  const desglose = calcularCambioEfectivo(vueltoEntregar);
  const bandeja = document.getElementById("bandeja-salida");

  let htmlItems = productosComprados
    .map((item) => `<div class="item-entregado">🎁 Recoger: ${item}</div>`)
    .join("");
  if (productosComprados.length === 0) {
    htmlItems = `<div class="item-entregado">💰 Devolución de Dinero</div>`;
  }

  bandeja.innerHTML =
    htmlItems +
    `<div class="cambio-entregado">✔ Vuelto: S/. ${vueltoEntregar.toFixed(2)} <br> [${desglose}]</div>`;
  registrarLog(`[ACEPTACIÓN] Procesando salida y vuelto. Estado: ☉`);

  document.getElementById("carrito-notificacion").style.display = "none";

  setTimeout(() => {
    saldoAcumulado = 0.0;
    productosComprados = [];
    document.getElementById("led-saldo").textContent = `S/. 0.00`;
    document.getElementById("led-mensaje").textContent = "INGRESE MONEDAS";
    document.getElementById("led-estado-mef").textContent =
      "Estado Actual: S0 (S/.0.00)";

    setTimeout(() => {
      renderizarVitrina();
      registrarLog(`[REINICIO] Transición de vuelto: ☉ → S0 (S/.0.00)`);
    }, 600);
  }, 1200);
}

function seleccionarEInspeccionar(id) {
  idProductoSeleccionado = id;
  const prod = productos.find((p) => p.id === id);

  if (
    saldoAcumulado >= prod.precio &&
    prod.stock > 0 &&
    saldoAcumulado >= PRECIO_MINIMO
  ) {
    procesarCompra(prod);
  } else {
    registrarLog(`Inspeccionando producto: ${prod.nombre}`);
    renderizarVitrina();
  }
}

function registrarInspeccionBloqueada(id) {
  idProductoSeleccionado = id;
  const prod = productos.find((p) => p.id === id);
  registrarLog(
    `[BLOQUEADO] Intento de selección inválido: ${prod.nombre}. Saldo insuficiente.`,
  );
  renderizarVitrina();
}

function actualizarBandejaSalida() {
  const bandeja = document.getElementById("bandeja-salida");
  bandeja.classList.add("activo");
  const htmlItems = productosComprados
    .map((item) => `<div class="item-entregado">🎁 Dispensado: ${item}</div>`)
    .join("");
  bandeja.innerHTML = htmlItems;
}

function limpiarBandejaSalida() {
  const bandeja = document.getElementById("bandeja-salida");
  bandeja.classList.remove("activo");
  bandeja.innerHTML = `<span style="color: #475569; font-size: 12px;">Bandeja Vacía</span>`;
}

function calcularCambioEfectivo(monto) {
  let centimos = Math.round(monto * 100);
  const monedas = [500, 200, 100, 50, 20, 10];
  const nombres = {
    500: "S/.5",
    200: "S/.2",
    100: "S/.1",
    50: "0.50c",
    20: "0.20c",
    10: "0.10c",
  };
  const resultado = [];

  monedas.forEach((m) => {
    const cantidad = Math.floor(centimos / m);
    if (cantidad > 0) {
      resultado.push(`${cantidad} de ${nombres[m]}`);
      centimos %= m;
    }
  });
  return resultado.length > 0 ? resultado.join(", ") : "Sin cambio";
}

function generarTablaTransiciones() {
  const tbody = document.getElementById("cuerpo-tabla-transiciones");
  tbody.innerHTML = "";

  const estados = [
    { id: "S0", monto: 0 },
    { id: "S1", monto: 0.1 },
    { id: "S2", monto: 0.2 },
    { id: "S3", monto: 0.3 },
    { id: "S4", monto: 0.4 },
    { id: "S5", monto: 0.5 },
    { id: "S6", monto: 0.6 },
    { id: "S7", monto: 0.7 },
    { id: "S8", monto: 0.8 },
    { id: "S9", monto: 0.9 },
    { id: "S10", monto: 1.0 },
    { id: "S11", monto: 1.0 },
  ];

  const monedas = [0.1, 0.2, 0.5, 1.0, 2.0, 5.0];

  const tabla = {
    S0: { 0.1: "S1", 0.2: "S2", 0.5: "S5", 1.0: "S11", 2.0: "S11", 5.0: "S11" },
    S1: { 0.1: "S2", 0.2: "S3", 0.5: "S6", 1.0: "S11", 2.0: "S11", 5.0: "S11" },
    S2: { 0.1: "S3", 0.2: "S4", 0.5: "S7", 1.0: "S11", 2.0: "S11", 5.0: "S11" },
    S3: { 0.1: "S4", 0.2: "S5", 0.5: "S8", 1.0: "S11", 2.0: "S11", 5.0: "S11" },
    S4: { 0.1: "S5", 0.2: "S6", 0.5: "S9", 1.0: "S11", 2.0: "S11", 5.0: "S11" },
    S5: {
      0.1: "S6",
      0.2: "S7",
      0.5: "S11",
      1.0: "S11",
      2.0: "S11",
      5.0: "S11",
    },
    S6: {
      0.1: "S7",
      0.2: "S8",
      0.5: "S11",
      1.0: "S11",
      2.0: "S11",
      5.0: "S11",
    },
    S7: {
      0.1: "S8",
      0.2: "S9",
      0.5: "S11",
      1.0: "S11",
      2.0: "S11",
      5.0: "S11",
    },
    S8: {
      0.1: "S9",
      0.2: "S11",
      0.5: "S11",
      1.0: "S11",
      2.0: "S11",
      5.0: "S11",
    },
    S9: {
      0.1: "S11",
      0.2: "S11",
      0.5: "S11",
      1.0: "S11",
      2.0: "S11",
      5.0: "S11",
    },
    S10: {
      0.1: "S11",
      0.2: "S11",
      0.5: "S11",
      1.0: "S11",
      2.0: "S11",
      5.0: "S11",
    },
    S11: { 0.1: "-", 0.2: "-", 0.5: "-", 1.0: "-", 2.0: "-", 5.0: "-" },
  };

  estados.forEach((estado) => {
    const fila = document.createElement("tr");
    const tdEstado = document.createElement("td");
    const esInicial = estado.id === "S0";
    const esAceptacion = estado.id === "S11";
    let estadoDisplay = estado.id;
    if (esInicial) estadoDisplay = `→ ${estado.id}`;
    if (esAceptacion) estadoDisplay = `☉ ${estado.id}`;
    tdEstado.innerHTML = estadoDisplay;
    tdEstado.style.fontWeight = "bold";

    const estadoActual = obtenerEstadoMEF(saldoAcumulado);
    if (estadoActual === estado.id) {
      tdEstado.style.background = "rgba(56, 189, 248, 0.3)";
      tdEstado.style.color = "#38bdf8";
    }
    fila.appendChild(tdEstado);

    monedas.forEach((moneda) => {
      const td = document.createElement("td");
      const destino = tabla[estado.id]?.[moneda] || "-";
      td.textContent = destino;
      if (estadoActual === estado.id) {
        td.style.background = "rgba(56, 189, 248, 0.1)";
        td.style.color = "#38bdf8";
      }
      if (estado.id === "S11") {
        td.style.color = "#475569";
        td.style.fontStyle = "italic";
      }
      fila.appendChild(td);
    });

    tbody.appendChild(fila);
  });

  // Leyenda
  const filaLeyenda = document.createElement("tr");
  filaLeyenda.style.background = "#0f111a";
  filaLeyenda.style.borderTop = "2px solid #2d334a";
  const tdLeyenda = document.createElement("td");
  tdLeyenda.setAttribute("colspan", "7");
  tdLeyenda.style.fontSize = "11px";
  tdLeyenda.style.color = "#94a3b8";
  tdLeyenda.style.padding = "8px";
  tdLeyenda.style.textAlign = "center";
  tdLeyenda.innerHTML =
    "📌 <b>→</b> Estado Inicial &nbsp;&nbsp;|&nbsp;&nbsp; <b>☉</b> Estado de Aceptación (Doble círculo)";
  filaLeyenda.appendChild(tdLeyenda);
  tbody.appendChild(filaLeyenda);
}

function generarModuloDinamico() {
  const caja = document.getElementById("caja-analisis-dinamico");
  const prod = productos.find((p) => p.id === idProductoSeleccionado);
  if (!prod) return;

  const estadoActual = obtenerEstadoMEF(saldoAcumulado);
  const puedeComprar =
    saldoAcumulado >= prod.precio &&
    prod.stock > 0 &&
    saldoAcumulado >= PRECIO_MINIMO;

  caja.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #2d334a; padding-bottom:10px;">
            <span style="font-size:16px; font-weight:bold; color:#f59e0b;">
                Análisis Individual: ${prod.icono} ${prod.nombre} (S/. ${prod.precio.toFixed(2)})
            </span>
            <span style="font-size:12px; background:#2d334a; padding:4px 10px; border-radius:8px;">
                Estado: ${estadoActual} (S/. ${saldoAcumulado.toFixed(2)})
            </span>
        </div>

        <table class="tabla-formal">
            <thead>
                <tr>
                    <th>Estado Actual</th>
                    <th>Condición</th>
                    <th>Acción</th>
                    <th>Resultado</th>
                </tr>
            </thead>
            <tbody>
                <tr class="${saldoAcumulado < prod.precio ? "resaltada" : ""}">
                    <td><b>${estadoActual}</b></td>
                    <td>Saldo ${saldoAcumulado < prod.precio ? "<" : "≥"} S/. ${prod.precio.toFixed(2)}</td>
                    <td>${saldoAcumulado < prod.precio ? "❌ No puede comprar" : "✅ Puede comprar"}</td>
                    <td>${
                      saldoAcumulado < prod.precio
                        ? `<span style="color:#ef4444;">Bloqueado - Faltan S/. ${(prod.precio - saldoAcumulado).toFixed(2)}</span>`
                        : `<span style="color:#10b981;">✔ HABILITADO para compra inmediata</span>`
                    }</td>
                </tr>
                <tr>
                    <td><b>☉ Aceptación</b></td>
                    <td>Después de ${puedeComprar ? "compra" : "solicitar vuelto"}</td>
                    <td>${puedeComprar ? "Despachar producto" : "Devolver dinero"}</td>
                    <td><span style="color:#10b981;">Transición de vuelto → S0 (Reinicio)</span></td>
                </tr>
            </tbody>
        </table>
    `;
}

// ============================================
// 9. INICIALIZACIÓN
// ============================================

document.addEventListener("DOMContentLoaded", function () {
  renderizarVitrina();
  generarTablaTransiciones();
  registrarLog("🚀 Sistema iniciado. Estado: S0 (S/.0.00)");
  registrarLog("💡 Selecciona un producto para ver su grafo individual");
});
