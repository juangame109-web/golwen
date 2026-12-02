// Escape Room Matemático 8-Bits — Motor principal, sonido retro, partículas y cámara
const SPEED = 0.5;
const MIN_PLAYER_X = 2.5;
const MAX_PLAYER_X = 97.5;

const world = document.getElementById('world');
const game = document.getElementById('game');
const player = document.getElementById('player');
const doors = [...document.querySelectorAll('.door')];
const interactText = document.getElementById('interactText');
const panel = document.getElementById('panel');
const panelTitle = document.getElementById('panelTitle');
const question = document.getElementById('question');
const answers = document.getElementById('answers');
const message = document.getElementById('message');
const roomName = document.getElementById('roomName');
const progress = document.getElementById('progress');
const hintText = document.getElementById('hintText');
const winScreen = document.getElementById('winScreen');
const minimapDots = document.getElementById('minimapDots');
const minimapPlayer = document.getElementById('minimapPlayer');
const streakDisplay = document.getElementById('streakDisplay');
const finalStats = document.getElementById('finalStats');
const fxLayer = document.getElementById('fxLayer');

const TOTAL_DOORS = doors.length;

let playerX = 4;
let movingLeft = false;
let facingRight = true; // el sprite original mira a la izquierda, así que se voltea cuando mira a la derecha
let movingRight = false;
let lastTime = 0;
let solved = Array(TOTAL_DOORS).fill(false);
let streak = 0;
let bestStreak = 0;
let mistakes = 0;
let startTime = Date.now();

// =========================================
// SINTETIZADOR DE SONIDO 8-BITS (Web Audio)
// =========================================
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playTone(freq, duration, type = 'square', volume = 0.08, delay = 0) {
  try {
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);

    gain.gain.setValueAtTime(volume, audioCtx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime + delay);
    osc.stop(audioCtx.currentTime + delay + duration);
  } catch (e) {
    // Ignorar si el navegador bloquea audio antes de interacción
  }
}

function sfxOpen() {
  playTone(523.25, 0.09, 'square', 0.08, 0);
  playTone(659.25, 0.09, 'square', 0.08, 0.08);
  playTone(783.99, 0.14, 'square', 0.09, 0.16);
  playTone(1046.5, 0.22, 'square', 0.10, 0.25);
}

function sfxError() {
  playTone(220, 0.12, 'sawtooth', 0.09, 0);
  playTone(164.81, 0.22, 'sawtooth', 0.09, 0.11);
}

function sfxInteract() {
  playTone(440, 0.07, 'square', 0.06, 0);
  playTone(587.33, 0.09, 'square', 0.06, 0.06);
}

function sfxWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  notes.forEach((n, idx) => playTone(n, 0.14, 'square', 0.1, idx * 0.11));
}

// =========================================
// PARTÍCULAS PIXELADAS DE CELEBRACIÓN
// =========================================
function spawnParticles(xPercent) {
  const colors = ['#ffd15c', '#7ee6bb', '#ff7b54', '#5ec7f2', '#ffffff'];
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'pixel-particle';
    p.style.left = xPercent + '%';
    p.style.bottom = '46%';
    p.style.background = colors[i % colors.length];
    const dx = (Math.random() - 0.5) * 180;
    const dy = -40 - Math.random() * 140;
    p.style.setProperty('--dx', `${dx}px`);
    p.style.setProperty('--dy', `${dy}px`);
    fxLayer.appendChild(p);
    setTimeout(() => p.remove(), 750);
  }
}

// =========================================
// MINIMAPA DE LAS 10 PUERTAS
// =========================================
function initMinimap() {
  minimapDots.innerHTML = '';
  doors.forEach((door, i) => {
    const dot = document.createElement('span');
    dot.className = 'map-dot' + (i === TOTAL_DOORS - 1 ? ' exit-dot' : '');
    dot.style.left = door.style.left;
    dot.title = i === TOTAL_DOORS - 1 ? 'Salida' : `Puerta ${i + 1}`;
    minimapDots.appendChild(dot);
  });
}

function updateMinimap() {
  minimapPlayer.style.left = playerX + '%';
  const dots = [...minimapDots.querySelectorAll('.map-dot')];
  const nextDoor = solved.findIndex(v => !v);
  dots.forEach((dot, i) => {
    dot.classList.toggle('done', solved[i]);
    dot.classList.toggle('active', i === nextDoor);
  });
}

// =========================================
// RENDER Y CÁMARA FLUIDA
// =========================================
function isPanelOpen() {
  return panel.style.display === 'block';
}

function isWinOpen() {
  return winScreen.style.display === 'flex';
}

function renderPlayer() {
  player.style.left = playerX + '%';
  if (movingRight && !movingLeft) facingRight = true;
  else if (movingLeft && !movingRight) facingRight = false;
  player.classList.toggle('facing-right', facingRight);

  const playerPosition = (playerX / 100) * world.offsetWidth;
  let cameraX = playerPosition - game.clientWidth / 2;
  const maxCameraX = Math.max(0, world.offsetWidth - game.clientWidth);

  cameraX = Math.max(0, Math.min(cameraX, maxCameraX));
  world.style.transform = `translate3d(${-cameraX}px, 0, 0)`;

  updateMinimap();
}

function nearestDoor() {
  let best = -1;
  let bestDistance = Infinity;

  doors.forEach((door, i) => {
    const x = parseFloat(door.style.left);
    const distance = Math.abs(playerX - x);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = i;
    }
  });

  return bestDistance <= 3.6 ? best : -1;
}

function updateHUD() {
  const count = solved.filter(Boolean).length;
  progress.textContent = `Puertas: ${count}/${TOTAL_DOORS}`;
  streakDisplay.textContent = `Racha: ${streak} 🔥`;

  const nextDoor = solved.findIndex(value => !value);
  doors.forEach((d, idx) => d.classList.toggle('target-door', idx === nextDoor));

  if (nextDoor === -1) {
    roomName.textContent = '¡LIBRE!';
    hintText.textContent = '¡Completaste el escape room!';
  } else {
    const label = nextDoor === TOTAL_DOORS - 1 ? 'SALIDA FINAL' : `PUERTA ${nextDoor + 1}`;
    roomName.textContent = label;
    hintText.textContent = `Avanza hacia ${nextDoor === TOTAL_DOORS - 1 ? 'la Salida' : `la Puerta ${nextDoor + 1}`} y presiona E o USAR.`;
  }
  updateMinimap();
}

function updateInteraction() {
  const doorIndex = nearestDoor();

  if (doorIndex !== -1 && !isPanelOpen() && !isWinOpen()) {
    interactText.style.display = 'block';
    const nextDoor = solved.findIndex(v => !v);
    if (solved[doorIndex]) {
      interactText.textContent = '✓ Puerta abierta · Sigue avanzando';
    } else if (doorIndex !== nextDoor) {
      interactText.textContent = `🔒 Bloqueada · Resuelve primero la Puerta ${nextDoor + 1}`;
    } else {
      const nombre = doorIndex === TOTAL_DOORS - 1 ? 'SALIDA' : `Puerta ${doorIndex + 1}`;
      interactText.textContent = `[E] o USAR para abrir ${nombre}`;
    }
  } else {
    interactText.style.display = 'none';
  }
}

function openChallenge() {
  const doorIndex = nearestDoor();
  if (doorIndex === -1 || isPanelOpen() || isWinOpen()) return;

  if (solved[doorIndex]) {
    sfxInteract();
    panelTitle.textContent = 'Puerta abierta';
    question.textContent = 'Esta puerta ya fue desbloqueada. ¡Continúa hacia la derecha!';
    answers.innerHTML = '';
    message.textContent = '';
    panel.style.display = 'block';
    return;
  }

  const nextDoor = solved.findIndex(value => !value);
  if (doorIndex !== nextDoor) {
    sfxError();
    interactText.style.display = 'block';
    interactText.textContent = `🔒 Primero debes abrir la Puerta ${nextDoor + 1}`;
    return;
  }

  sfxInteract();
  const challenge = RETOS[doorIndex];
  if (!challenge) return;

  panelTitle.textContent = challenge.title;
  question.textContent = challenge.question;
  message.textContent = '';
  answers.innerHTML = '';

  challenge.options.forEach(option => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option;

    button.addEventListener('click', () => {
      if (option === challenge.correct) {
        sfxOpen();
        solved[doorIndex] = true;
        streak++;
        if (streak > bestStreak) bestStreak = streak;

        doors[doorIndex].classList.add('open');
        spawnParticles(parseFloat(doors[doorIndex].style.left));

        message.style.color = '#7ee6bb';
        message.textContent = streak >= 2
          ? `¡Correcto! Racha de ${streak} seguidas 🔥`
          : '¡Correcto! La puerta se abrió.';
        updateHUD();

        [...answers.querySelectorAll('button')].forEach(answerButton => {
          answerButton.disabled = true;
          if (answerButton.textContent === challenge.correct) {
            answerButton.classList.add('correct-btn');
          }
        });

        setTimeout(() => {
          panel.style.display = 'none';
          if (solved.every(Boolean)) {
            sfxWin();
            const seconds = Math.floor((Date.now() - startTime) / 1000);
            finalStats.textContent = `Tiempo: ${seconds}s · Mejor racha: ${bestStreak} · Errores: ${mistakes}`;
            winScreen.style.display = 'flex';
          }
        }, 750);
      } else {
        sfxError();
        streak = 0;
        mistakes++;
        updateHUD();
        button.classList.add('wrong-btn');
        button.disabled = true;
        panel.classList.remove('shake');
        void panel.offsetWidth;
        panel.classList.add('shake');
        message.style.color = '#ffbe76';
        message.textContent = `Incorrecto. Pista: ${challenge.hint}`;
      }
    });

    answers.appendChild(button);
  });

  panel.style.display = 'block';
  interactText.style.display = 'none';
}

function moveLoop(time) {
  const delta = lastTime ? Math.min(time - lastTime, 32) : 16;
  lastTime = time;

  if (!isPanelOpen() && !isWinOpen()) {
    const amount = SPEED * (delta / 16) * 0.42;

    if (movingLeft) playerX = Math.max(MIN_PLAYER_X, playerX - amount);
    if (movingRight) playerX = Math.min(MAX_PLAYER_X, playerX + amount);

    player.classList.toggle('walking', movingLeft || movingRight);
    renderPlayer();
    updateInteraction();
  } else {
    player.classList.remove('walking');
  }

  requestAnimationFrame(moveLoop);
}

function setDirection(direction, value) {
  if (direction === 'left') movingLeft = value;
  if (direction === 'right') movingRight = value;
}

document.addEventListener('keydown', event => {
  if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
    event.preventDefault();
  }

  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') setDirection('left', true);
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') setDirection('right', true);
  if (event.key.toLowerCase() === 'e' || event.key === 'Enter') {
    if (!isPanelOpen() && !isWinOpen()) openChallenge();
  }
  if (event.key === 'Escape') panel.style.display = 'none';
});

document.addEventListener('keyup', event => {
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') setDirection('left', false);
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') setDirection('right', false);
});

function soltarMovimiento() {
  movingLeft = false;
  movingRight = false;
}

window.addEventListener('blur', soltarMovimiento);

// Si el celular cambia de app o se bloquea con un botón presionado, el personaje no debe seguir caminando
document.addEventListener('visibilitychange', () => {
  if (document.hidden) soltarMovimiento();
});
window.addEventListener('orientationchange', () => {
  soltarMovimiento();
  setTimeout(renderPlayer, 250);
});

window.addEventListener('resize', renderPlayer);

function bindHold(button, direction) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    setDirection(direction, true);
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointerup', () => setDirection(direction, false));
  button.addEventListener('pointercancel', () => setDirection(direction, false));
  button.addEventListener('lostpointercapture', () => setDirection(direction, false));
}

bindHold(document.getElementById('leftButton'), 'left');
bindHold(document.getElementById('rightButton'), 'right');

// Evita el menú contextual (mantener presionado) sobre los controles táctiles
document.getElementById('controls').addEventListener('contextmenu', event => event.preventDefault());

document.getElementById('useButton').addEventListener('click', openChallenge);
document.getElementById('closePanel').addEventListener('click', () => {
  panel.style.display = 'none';
});

document.getElementById('restart').addEventListener('click', () => {
  solved = Array(TOTAL_DOORS).fill(false);
  doors.forEach(door => door.classList.remove('open'));
  playerX = 4;
  streak = 0;
  bestStreak = 0;
  mistakes = 0;
  startTime = Date.now();
  winScreen.style.display = 'none';
  panel.style.display = 'none';
  updateHUD();
  renderPlayer();
});

initMinimap();
updateHUD();
renderPlayer();
requestAnimationFrame(moveLoop);
