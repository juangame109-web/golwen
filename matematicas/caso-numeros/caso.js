
const formulario = document.getElementById("formulario");
const respuesta = document.getElementById("respuesta");
const mensaje = document.getElementById("mensaje");

const numeroPrueba = document.getElementById("numero-prueba");
const tituloPrueba = document.getElementById("titulo-prueba");
const enunciado = document.getElementById("enunciado");

const listaPistas = document.querySelectorAll("#lista-pistas li");
const seccionSospechosos = document.getElementById("sospechosos");
const resultadoFinal = document.getElementById("resultado-final");

let pruebaActual = 0;
let casoResuelto = false;

const pruebas = [
    {
        titulo: "El código de la caja fuerte",
        pregunta: "Completa la secuencia: 3 → 6 → 12 → 24 → ?",
        respuesta: 48,
        pista: "Pista 1: El registro confirma que la caja fue abierta a las 14:30."
    },
    {
        titulo: "El registro de horarios",
        pregunta: "El laboratorio cerró a las 14:00. La caja se abrió a las 14:30. ¿Cuántos minutos pasaron?",
        respuesta: 30,
        pista: "Pista 2: Bruno registró su salida a las 14:10. Ana permaneció en el laboratorio hasta las 15:00."
    },
    {
        titulo: "La última evidencia",
        pregunta: "Tres tarjetas indican estos minutos de acceso: 10, 20 y 30. ¿Cuál es el promedio?",
        respuesta: 20,
        pista: "Pista 3: El registro de acceso vincula la tarjeta de Ana con la apertura de la caja a las 14:30."
    }
];

function cargarPrueba() {
    const prueba = pruebas[pruebaActual];

    numeroPrueba.textContent =
        `Prueba ${pruebaActual + 1} de ${pruebas.length}`;

    tituloPrueba.textContent = prueba.titulo;
    enunciado.textContent = prueba.pregunta;
    respuesta.value = "";
    mensaje.textContent = "";
    respuesta.focus();
}

formulario.addEventListener("submit", evento => {
    evento.preventDefault();

    if (casoResuelto) return;

    const valor = Number(respuesta.value);
    const prueba = pruebas[pruebaActual];

    if (valor !== prueba.respuesta) {
        mensaje.textContent =
            "La respuesta no es correcta. Analiza la información e inténtalo otra vez.";
        return;
    }

    // Desbloquear la pista de la prueba superada.
    listaPistas[pruebaActual].textContent = prueba.pista;
    listaPistas[pruebaActual].classList.remove("bloqueada");
    listaPistas[pruebaActual].classList.add("desbloqueada");

    pruebaActual++;

    if (pruebaActual < pruebas.length) {
        mensaje.textContent = "¡Correcto! Has desbloqueado una pista.";
        cargarPrueba();
    } else {
        finalizarInvestigacion();
    }
});

function finalizarInvestigacion() {
    formulario.hidden = true;
    numeroPrueba.textContent = "Investigación completada";
    tituloPrueba.textContent = "Todas las evidencias están reunidas";
    enunciado.textContent =
        "Revisa las pistas y decide quién abrió la caja fuerte.";

    mensaje.textContent = "Ya puedes presentar tu conclusión.";
    seccionSospechosos.hidden = false;
}

document.querySelectorAll("[data-sospechoso]").forEach(boton => {
    boton.addEventListener("click", () => {
        if (casoResuelto) return;

        const sospechoso = boton.dataset.sospechoso;

        if (sospechoso === "ana") {
            resultadoFinal.textContent =
                "¡Caso resuelto! Las evidencias señalan a Ana. Has completado la investigación.";
            casoResuelto = true;
        } else {
            resultadoFinal.textContent =
                "La evidencia no coincide con tu conclusión. Revisa las pistas e inténtalo de nuevo.";
        }
    });
});

cargarPrueba();
