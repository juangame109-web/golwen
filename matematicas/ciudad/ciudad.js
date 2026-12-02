
const plano = document.getElementById("plano");
const ctx = plano.getContext("2d");

const coordenadaTexto = document.getElementById("coordenada");
const mensaje = document.getElementById("mensaje");
const botonConstruir = document.getElementById("construir");

const objetivos = [
    { x: 20, y: -10 },
    { x: -30, y: 25 },
    { x: 40, y: 10 }
];

const recursos = {
    madera: 150,
    piedra: 80,
    creditos: 50
};

const costos = {
    casa: 10,
    taller: 15,
    granja: 20
};

let edificioSeleccionado = "casa";
let seleccion = null;
let casasConstruidas = [];
let puntos = 0;

// El plano abarca de -50 a 50 en ambos ejes.
const limite = 50;
const paso = 5;

function prepararPlano() {
    const escala = window.devicePixelRatio || 1;
    const ancho = plano.clientWidth;

    plano.width = ancho * escala;
    plano.height = ancho * escala;

    ctx.setTransform(escala, 0, 0, escala, 0, 0);

    dibujarPlano();
}

function convertirAPantalla(x, y) {
    const ancho = plano.clientWidth;

    return {
        x: ((x + limite) / (limite * 2)) * ancho,
        y: ((limite - y) / (limite * 2)) * ancho
    };
}

function dibujarPlano() {
    const ancho = plano.clientWidth;

    ctx.clearRect(0, 0, ancho, ancho);
    ctx.fillStyle = "#d8c29d";
    ctx.fillRect(0, 0, ancho, ancho);

    // Dibujar cuadrícula.
    for (let i = -limite; i <= limite; i += paso) {
        const posicion = convertirAPantalla(i, 0).x;

        ctx.beginPath();
        ctx.strokeStyle = i % 10 === 0
            ? "#b19c7c"
            : "#c8b28e";
        ctx.lineWidth = i % 10 === 0 ? 1.2 : 0.6;

        ctx.moveTo(posicion, 0);
        ctx.lineTo(posicion, ancho);
        ctx.stroke();

        const posicionY = convertirAPantalla(0, i).y;

        ctx.beginPath();
        ctx.moveTo(0, posicionY);
        ctx.lineTo(ancho, posicionY);
        ctx.stroke();
    }

    // Dibujar los ejes principales.
    const origen = convertirAPantalla(0, 0);

    ctx.strokeStyle = "#171717";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(0, origen.y);
    ctx.lineTo(ancho, origen.y);
    ctx.moveTo(origen.x, 0);
    ctx.lineTo(origen.x, ancho);
    ctx.stroke();

    // Números de los ejes cada 10 unidades.
    ctx.fillStyle = "#171717";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (let i = -limite; i <= limite; i += 10) {
        const puntoX = convertirAPantalla(i, 0);
        const puntoY = convertirAPantalla(0, i);

        if (i !== 0) {
            // Las etiquetas de los extremos (-50 y 50) se mantienen dentro del plano para que no se corten
            const etiquetaX = Math.max(14, Math.min(ancho - 14, puntoX.x));
            const etiquetaY = Math.max(0, Math.min(ancho - 12, puntoY.y - 6));
            ctx.fillText(i, etiquetaX, origen.y + 5);
            ctx.fillText(i, origen.x - 14, etiquetaY);
        }
    }

    ctx.fillText("X", ancho - 12, origen.y - 18);

    ctx.textAlign = "left";
    ctx.fillText("Y", origen.x + 6, 5);

    // Dibujar construcciones provisionales.
    casasConstruidas.forEach(casa => {
        const punto = convertirAPantalla(casa.x, casa.y);

        ctx.fillStyle = casa.tipo === "casa"
            ? "#9a5d3b"
            : casa.tipo === "taller"
                ? "#527c9e"
                : "#548451";

        ctx.fillRect(
            punto.x - 7,
            punto.y - 7,
            14,
            14
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
            casa.tipo === "casa" ? "C"
                : casa.tipo === "taller" ? "T" : "G",
            punto.x,
            punto.y
        );
    });

    // Mostrar la selección actual.
    if (seleccion) {
        const punto = convertirAPantalla(
            seleccion.x,
            seleccion.y
        );

        ctx.strokeStyle = "#1459d9";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(punto.x, punto.y, 7, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// Seleccionar coordenadas haciendo clic en el plano.
plano.addEventListener("click", evento => {
    const rectangulo = plano.getBoundingClientRect();

    const xPantalla = evento.clientX - rectangulo.left;
    const yPantalla = evento.clientY - rectangulo.top;

    const xReal = (xPantalla / rectangulo.width) * 100 - 50;
    const yReal = 50 - (yPantalla / rectangulo.height) * 100;

    // Redondear a intervalos de 5 unidades.
    const x = Math.max(
        -limite,
        Math.min(limite, Math.round(xReal / paso) * paso)
    );

    const y = Math.max(
        -limite,
        Math.min(limite, Math.round(yReal / paso) * paso)
    );

    seleccion = { x, y };

    coordenadaTexto.textContent = `(${x}, ${y})`;
    mensaje.textContent = "Coordenada seleccionada.";

    dibujarPlano();
});

// Seleccionar el tipo de construcción.
document.querySelectorAll(".edificio").forEach(boton => {
    boton.addEventListener("click", () => {
        edificioSeleccionado = boton.dataset.tipo;

        document.querySelectorAll(".edificio")
            .forEach(elemento =>
                elemento.classList.remove("seleccionado")
            );

        boton.classList.add("seleccionado");

        document.getElementById("edificio-elegido")
            .textContent = boton.firstChild.textContent.trim();

        document.getElementById("costo-elegido")
            .textContent = `Costo: ${costos[edificioSeleccionado]} créditos`;

        mensaje.textContent = "Construcción seleccionada.";
    });
});

// Construir en la coordenada elegida.
botonConstruir.addEventListener("click", () => {
    if (!seleccion) {
        mensaje.textContent = "Primero selecciona una coordenada.";
        return;
    }

    if (casasConstruidas.some(casa =>
        casa.x === seleccion.x && casa.y === seleccion.y
    )) {
        mensaje.textContent = "Ya existe una construcción en ese punto.";
        return;
    }

    const costo = costos[edificioSeleccionado];

    if (recursos.creditos < costo) {
        mensaje.textContent = "No tienes suficientes créditos.";
        return;
    }

    // El objetivo actual requiere casas.
    if (edificioSeleccionado !== "casa") {
        mensaje.textContent =
            "El objetivo actual requiere construir una casa.";
        return;
    }

    const objetivo = objetivos[casasConstruidas.length];

    if (
        seleccion.x !== objetivo.x ||
        seleccion.y !== objetivo.y
    ) {
        mensaje.textContent =
            `Coordenada incorrecta. Busca (${objetivo.x}, ${objetivo.y}).`;
        return;
    }

    recursos.creditos -= costo;

    casasConstruidas.push({
        x: seleccion.x,
        y: seleccion.y,
        tipo: edificioSeleccionado
    });

    puntos += 10;

    document.getElementById("creditos").textContent =
        recursos.creditos;

    document.getElementById("casas").textContent =
        `${casasConstruidas.length}/3`;

    document.getElementById("puntos").textContent = puntos;

    seleccion = null;
    coordenadaTexto.textContent = "(—, —)";

    if (casasConstruidas.length === objetivos.length) {
        mensaje.textContent =
            "¡Ciudad completada! Has construido las tres casas.";
        botonConstruir.disabled = true;
    } else {
        const siguiente = objetivos[casasConstruidas.length];

        mensaje.textContent =
            `¡Casa construida! Ahora busca (${siguiente.x}, ${siguiente.y}).`;

        document.getElementById("objetivo").textContent =
            `Siguiente casa: (${siguiente.x}, ${siguiente.y}).`;
    }

    dibujarPlano();
});

// Solo se redibuja si cambió el ancho real del plano. En el celular, "resize" se dispara
// al hacer scroll (la barra del navegador sube y baja) y no hace falta recalcular nada.
let anchoPlano = 0;
function ajustarSiCambio() {
    const ancho = plano.clientWidth;
    if (ancho === anchoPlano) return;
    anchoPlano = ancho;
    prepararPlano();
}

window.addEventListener("resize", ajustarSiCambio);
window.addEventListener("orientationchange", () => setTimeout(ajustarSiCambio, 250));
if ("ResizeObserver" in window) {
    new ResizeObserver(ajustarSiCambio).observe(plano);
}

// El tamaño del plano depende del CSS (que usa la fuente cargada): se vuelve a ajustar al terminar de cargar
window.addEventListener("load", ajustarSiCambio);

anchoPlano = plano.clientWidth;
prepararPlano();
