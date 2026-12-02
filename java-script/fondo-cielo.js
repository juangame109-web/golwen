// El cielo se dibuja en baja resolución (1 "pixel de arte" = PIXEL px de pantalla)
// y el navegador lo agranda sin suavizar. Así todo queda pixeleado de verdad.
const PIXEL = 4;
const canvas = document.getElementById("cielo");
const ctx = canvas.getContext("2d");
let W = 0, H = 0, fondo = null;

// ---------- Nubes (recortadas del sprite img/cielo/nubes-sprite.png) ----------
// Cada rectángulo [x, y, ancho, alto] es una nube distinta del sprite.
const RECTS_NUBES = [[0, 0, 77, 34], [78, 0, 56, 25], [135, 0, 33, 12], [169, 0, 9, 5], [179, 0, 72, 32], [252, 0, 22, 13], [0, 35, 33, 16], [34, 35, 57, 25], [92, 35, 57, 27], [150, 35, 9, 4], [160, 35, 63, 23], [224, 35, 55, 17], [0, 63, 29, 10]];
const spriteNubes = new Image();
spriteNubes.src = "img/cielo/nubes-sprite.png";

// Se descartan las motitas muy chicas del sprite: solo nubes de verdad
const FORMAS_NUBE = RECTS_NUBES.filter(r => r[2] >= 20);

// Reglas para que el cielo no se vea cargado:
//  - pocas nubes a la vez (3 a 5 según el alto de la pantalla)
//  - cada nube ocupa su propia franja de altura, así nunca se encimen ni se peguen
//  - una nube nueva entra solo cuando la anterior ya se alejó del borde
const SEPARACION_Y = 6;     // aire mínimo (en pixeles de arte) entre nubes de distinta altura
const SEPARACION_X = 0.12;  // fracción del ancho que debe avanzar una nube antes de que entre otra

let nubes = [];
let espera = 0;             // cuadros que faltan para permitir otra nube
let ultimaForma = -1;
const azar = (min, max) => min + Math.random() * (max - min);
const altoDe = n => Math.round(n.r[3] * n.escala);
const anchoDe = n => Math.round(n.r[2] * n.escala);
const maxNubes = () => Math.max(3, Math.min(5, Math.round(H / 45)));

// Busca una altura libre (que no choque con ninguna nube que siga en pantalla)
function alturaLibre(h) {
  const yMin = 3, yMax = Math.floor(H * 0.6) - h; // el cielo llega hasta antes de las colinas
  if (yMax <= yMin) return null;
  for (let i = 0; i < 40; i++) {
    const y = Math.floor(azar(yMin, yMax));
    const choca = nubes.some(n => y < n.y + altoDe(n) + SEPARACION_Y && y + h + SEPARACION_Y > n.y);
    if (!choca) return y;
  }
  return null;
}

// Crea una nube al azar (forma, tamaño, velocidad, espejo). Devuelve null si no hay lugar libre.
function nuevaNube(x) {
  // forma al azar, sin repetir la anterior ni una que ya esté en pantalla (si se puede)
  let opciones = FORMAS_NUBE.map((r, i) => i).filter(i => i !== ultimaForma && !nubes.some(n => n.forma === i));
  if (!opciones.length) opciones = FORMAS_NUBE.map((r, i) => i).filter(i => i !== ultimaForma);
  const forma = opciones[Math.floor(Math.random() * opciones.length)];
  const r = FORMAS_NUBE[forma];
  const escala = Math.random() < 0.3 ? 0.5 : 1; // algunas más chicas y lejanas
  const h = Math.round(r[3] * escala);
  const y = alturaLibre(h);
  if (y === null) return null;
  ultimaForma = forma;
  const w = Math.round(r[2] * escala);
  return {
    r, forma, escala, y,
    espejo: Math.random() < 0.5,
    x: x === "entrando" ? -w - azar(2, 20) : x,
    // las chicas van más lento (efecto de lejanía)
    velocidad: azar(0.5, 1.0) * (escala < 1 ? 0.6 : 1)
  };
}

// Al cargar (o cambiar el tamaño de la ventana): cielo ya con algunas nubes bien repartidas
function crearNubes() {
  nubes = [];
  const cantidad = maxNubes() - 1;
  const tramos = Array.from({ length: cantidad }, (_, i) => i).sort(() => Math.random() - 0.5);
  tramos.forEach(t => {
    const n = nuevaNube((t + azar(0.1, 0.8)) * (W / cantidad) - 20);
    if (n) nubes.push(n);
  });
  espera = Math.floor(azar(60, 240));
}

function dibujarNube(n) {
  const [sx, sy, sw, sh] = n.r;
  const w = anchoDe(n), h = altoDe(n);
  const x = Math.floor(n.x), y = n.y;
  if (n.espejo) {
    ctx.save();
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(spriteNubes, sx, sy, sw, sh, 0, 0, w, h);
    ctx.restore();
  } else {
    ctx.drawImage(spriteNubes, sx, sy, sw, sh, x, y, w, h);
  }
}

// Decide si entra una nube nueva por la izquierda
function entrarNubes() {
  if (espera > 0) { espera--; return; }
  if (nubes.length >= maxNubes()) return;
  // la última que entró ya tiene que haberse alejado del borde
  if (nubes.some(n => n.x < W * SEPARACION_X)) return;
  const n = nuevaNube("entrando");
  if (n) { nubes.push(n); espera = Math.floor(azar(90, 300)); }
  else espera = 60; // no había altura libre: se intenta de nuevo en un momento
}

// ---------- Fondo estático ----------
function mezcla(a, b, t) {
  const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a), [r2, g2, b2] = p(b);
  const m = (u, v) => Math.round(u + (v - u) * t);
  return `rgb(${m(r1, r2)},${m(g1, g2)},${m(b1, b2)})`;
}
function colorCielo(t) {
  return t < 0.65
    ? mezcla("#1D63F5", "#aadcf4", t / 0.65)
    : mezcla("#aadcf4", "#FF8000", (t - 0.65) / 0.35);
}

function pintarFondo(c) {
  // Cielo por franjas, con una línea de "dithering" entre cada una
  const BANDAS = 16;
  const col = i => colorCielo((i + 0.5) / BANDAS);
  const yB = i => Math.floor((i * H) / BANDAS);
  for (let i = 0; i < BANDAS; i++) {
    c.fillStyle = col(i);
    c.fillRect(0, yB(i), W, yB(i + 1) - yB(i));
  }
  for (let i = 1; i < BANDAS; i++) {
    const y = yB(i);
    for (let x = 0; x < W; x++) {
      c.fillStyle = x % 2 === 0 ? col(i) : col(i - 1);
      c.fillRect(x, x % 2 === 0 ? y - 1 : y, 1, 1);
    }
  }

  // Sol (círculo en pixeles)
  const sx = W - 33, sy = 17, R = 8;
  for (let dy = -R - 1; dy <= R + 1; dy++) {
    for (let dx = -R - 1; dx <= R + 1; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > R + 0.5) continue;
      c.fillStyle = d > R - 0.6 ? "#f0a500" : d > 4.6 ? "#ffe14d" : "#fff6a8";
      c.fillRect(sx + dx, sy + dy, 1, 1);
    }
  }

  // Colinas
  const colina = (base, amp, freq, color, borde, fin) => {
    for (let x = 0; x < W; x++) {
      const y = Math.round(H * base + Math.sin(x * freq) * amp);
      c.fillStyle = color; c.fillRect(x, y, 1, fin - y);
      c.fillStyle = borde; c.fillRect(x, y, 1, 1);
    }
  };
  colina(0.68, 4, 0.048, "#7fae9a", "#9ccbb6", Math.floor(H * 0.88));
  colina(0.77, 2.5, 0.072, "#5f9e58", "#7bbd6e", Math.floor(H * 0.89));

  // Tierra (bloques de 2x2 pixeles de arte)
  const b = 2;
  const ini = Math.floor((H * 0.85) / b) * b;
  for (let y = ini; y < H + b; y += b) {
    for (let x = 0; x < W + b; x += b) {
      const col = x / b, fil = y / b;
      const patron = (col * 7 + fil * 11 + (col % 3) * 5 + (fil % 2) * 3 + (col % 5) * (fil % 3)) % 19;
      const alta = y < H * 0.94;
      const clara = alta ? ["#C8A07A", "#b58c68", "#d3ad87", "#bd956f", "#b58a65", "#8F6B4F"]
                         : ["#8F6B4F", "#79583f", "#a17a5a", "#9a7353", "#C8A07A"];
      const lim = [4, 7, 10, 13, 16];
      let k = lim.findIndex(l => patron < l);
      if (k < 0) k = clara.length - 1;
      c.fillStyle = clara[Math.min(k, clara.length - 1)];
      c.fillRect(x, y, b, b);
      if (patron % 4 === 0) { c.fillStyle = alta ? "#e0b993" : "#6f503a"; c.fillRect(x, y, 1, 1); }
      else if (patron % 6 === 0) { c.fillStyle = alta ? "#8F6B4F" : "#b58c68"; c.fillRect(x + 1, y, 1, 1); }
      else if (patron % 7 === 0) { c.fillStyle = alta ? "#d3ad87" : "#79583f"; c.fillRect(x, y + 1, 1, 1); }
    }
  }
  // Pasto encima de la tierra
  for (let x = 0; x < W + b; x += b) {
    const col = x / b;
    const t = col % 5 === 0 ? 1 : col % 4 === 0 ? -1 : 0;
    const fondoPasto = ini + 2 + (col % 3 === 0 ? 1 : 0);
    c.fillStyle = col % 3 === 0 ? "#5f9e58" : "#4f9a3a";
    c.fillRect(x, ini - 2 + t, b, fondoPasto - (ini - 2 + t));
    c.fillStyle = "#3f8435";
    c.fillRect(x, fondoPasto - 1, b, 1);
  }
  // Piedritas
  for (let x = 3; x < W; x += 8) {
    const col = Math.floor(x / 8);
    const y = ini + 4 + (col % 4) * 2;
    c.fillStyle = col % 2 === 0 ? "#8F6B4F" : "#d3ad87"; c.fillRect(x, y, 2, 1);
    c.fillStyle = col % 3 === 0 ? "#79583f" : "#C8A07A"; c.fillRect(x + 3, y + 1, 1, 1);
  }
}

// ---------- Tamaño y animación ----------
function ajustarCanvas() {
  W = Math.ceil(window.innerWidth / PIXEL);
  H = Math.ceil(window.innerHeight / PIXEL);
  canvas.width = W; canvas.height = H;
  canvas.style.width = W * PIXEL + "px";
  canvas.style.height = H * PIXEL + "px";
  ctx.imageSmoothingEnabled = false;

  fondo = document.createElement("canvas");
  fondo.width = W; fondo.height = H;
  pintarFondo(fondo.getContext("2d"));

  crearNubes();
}

// Si la persona pide menos movimiento, el cielo se queda quieto
const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

function animar() {
  ctx.drawImage(fondo, 0, 0);
  if (sinMovimiento.matches) {
    // cielo estático: se dibujan las nubes una sola vez en su lugar
    if (spriteNubes.complete && spriteNubes.naturalWidth) nubes.forEach(dibujarNube);
    return;
  }
  if (spriteNubes.complete && spriteNubes.naturalWidth) {
    nubes.forEach(n => {
      dibujarNube(n);
      n.x += n.velocidad / PIXEL;
    });
    // las que salieron por la derecha se quitan; luego pueden entrar otras distintas
    nubes = nubes.filter(n => n.x <= W + 4);
    entrarNubes();
  }
  requestAnimationFrame(animar);
}

ajustarCanvas();
requestAnimationFrame(animar);

// En el celular la barra del navegador aparece y desaparece al hacer scroll, y eso
// dispara "resize" muchas veces (cambia solo el alto unos pocos pixeles).
// Solo se redibuja si cambió el ancho, o si el alto cambió de forma notable
// (girar el teléfono, redimensionar la ventana en PC).
let anchoPrevio = window.innerWidth;
let altoPrevio = window.innerHeight;
let temporizador = null;
window.addEventListener("resize", () => {
  const cambioAncho = window.innerWidth !== anchoPrevio;
  const cambioAlto = Math.abs(window.innerHeight - altoPrevio) > 150;
  if (!cambioAncho && !cambioAlto) return;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    anchoPrevio = window.innerWidth;
    altoPrevio = window.innerHeight;
    ajustarCanvas();
    if (sinMovimiento.matches) requestAnimationFrame(animar);
  }, 150);
});

// Al girar el teléfono se recalcula siempre
window.addEventListener("orientationchange", () => {
  setTimeout(() => {
    anchoPrevio = window.innerWidth;
    altoPrevio = window.innerHeight;
    ajustarCanvas();
  }, 250);
});
