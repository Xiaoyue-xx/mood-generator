/* Mood text and particle behavior live together here for easy editing. */
const MOODS = {
  calm: {
    number: "01",
    title: "CALM",
    overline: "AN EXERCISE IN STILLNESS",
    descriptors: "slow down\ntake your time",
    phrase: "“nothing needs to happen right now.”",
    orbit: "inhale",
    count: 32, speed: 0.22, size: [1, 3], opacity: 0.34, direction: "drift",
    interaction: 0.018, shape: "circle", color: [91, 128, 101]
  },
  happy: {
    number: "02",
    title: "HAPPY",
    overline: "A LITTLE MORE LIGHT",
    descriptors: "light\nwarm\nopen",
    phrase: "“let the good feeling stay a little longer.”",
    orbit: "good things",
    count: 67, speed: 0.68, size: [1.5, 4.5], opacity: 0.57, direction: "bounce",
    interaction: 0.065, shape: "circle", color: [226, 116, 74]
  },
  dreamy: {
    number: "03",
    title: "DREAMY",
    overline: "SOMEWHERE BETWEEN",
    descriptors: "somewhere\nbetween here and somewhere else",
    phrase: "“stay a little longer.”",
    orbit: "elsewhere",
    count: 52, speed: 0.3, size: [2, 8], opacity: 0.4, direction: "float",
    interaction: 0.012, shape: "glow", color: [142, 119, 181]
  },
  energetic: {
    number: "04",
    title: "ENERGETIC",
    overline: "NO WAITING AROUND",
    descriptors: "LOUD\nFAST\nALIVE",
    phrase: "“move before you overthink it.”",
    orbit: "go",
    count: 122, speed: 2.15, size: [1, 3.5], opacity: 0.62, direction: "burst",
    interaction: 0.19, shape: "streak", color: [81, 35, 25]
  },
  melancholy: {
    number: "05",
    title: "MELANCHOLY",
    overline: "ROOM FOR THE QUIETER THINGS",
    descriptors: "quiet\ndistant\nalone",
    phrase: "“some feelings do not need to be fixed.”",
    orbit: "still here",
    count: 43, speed: 0.48, size: [1, 2.6], opacity: 0.24, direction: "rain",
    interaction: 0.003, shape: "line", color: [162, 181, 207]
  }
};

const canvas = document.querySelector(".particle-field");
const context = canvas.getContext("2d", { alpha: true });
const landing = document.querySelector(".landing");
const moodView = document.querySelector(".mood-view");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const pointer = { x: -1000, y: -1000, active: false };
let particles = [];
let currentMood = "calm";
let frameId;
let lastFrame = 0;
let width = 0;
let height = 0;
let pixelRatio = 1;
let particleTransitionTimer;
let particleTransitionId = 0;

function resizeCanvas() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  seedParticles(MOODS[currentMood]);
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function seedParticles(config) {
  particles = Array.from({ length: config.count }, () => {
    const angle = randomBetween(0, Math.PI * 2);
    const velocity = randomBetween(config.speed * 0.35, config.speed);
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      size: randomBetween(config.size[0], config.size[1]),
      opacity: randomBetween(config.opacity * 0.35, config.opacity),
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      phase: randomBetween(0, Math.PI * 2)
    };
  });
}

function chooseMood(moodName) {
  if (!MOODS[moodName]) return;
  currentMood = moodName;
  document.body.dataset.mood = moodName;

  const mood = MOODS[moodName];
  document.querySelector("[data-mood-number]").textContent = mood.number;
  document.querySelector("[data-mood-title]").textContent = mood.title;
  document.querySelector("[data-mood-overline]").textContent = mood.overline;
  document.querySelector("[data-mood-descriptors]").innerHTML = mood.descriptors.split("\n").map(escapeHTML).join("<br>");
  document.querySelector("[data-mood-phrase]").textContent = mood.phrase;
  document.querySelector("[data-orbit-word]").textContent = mood.orbit;
  document.querySelector("[data-canvas-number]").textContent = mood.number;

  landing.classList.remove("is-active");
  landing.setAttribute("aria-hidden", "true");
  moodView.classList.add("is-active");
  moodView.setAttribute("aria-hidden", "false");
  transitionParticles(mood);
  document.title = `${mood.title} — Mood Generator`;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.body).backgroundColor;
  document.querySelector("[data-change-mood]").focus({ preventScroll: true });
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function showLanding() {
  moodView.classList.remove("is-active");
  moodView.setAttribute("aria-hidden", "true");
  landing.classList.add("is-active");
  landing.setAttribute("aria-hidden", "false");
  document.body.dataset.mood = "calm";
  currentMood = "calm";
  document.title = "Mood Generator — Interactive Emotion Experience";
  document.querySelector('meta[name="theme-color"]').content = "#e9eee4";
  document.querySelector("[data-canvas-number]").textContent = MOODS.calm.number;
  transitionParticles(MOODS.calm);
  document.querySelector("[data-select-mood]").focus({ preventScroll: true });
}

function transitionParticles(config) {
  const transitionId = ++particleTransitionId;
  canvas.classList.add("is-transitioning");
  clearTimeout(particleTransitionTimer);
  particleTransitionTimer = window.setTimeout(() => {
    if (transitionId !== particleTransitionId) return;
    seedParticles(config);
    startAnimation();
    requestAnimationFrame(() => canvas.classList.remove("is-transitioning"));
  }, 320);
}

document.querySelectorAll("[data-select-mood]").forEach((button) => {
  button.addEventListener("click", () => chooseMood(button.dataset.selectMood));
});
document.querySelector("[data-change-mood]").addEventListener("click", showLanding);
document.querySelector("[data-home]").addEventListener("click", (event) => {
  event.preventDefault();
  showLanding();
});

window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.active = true;
}, { passive: true });
window.addEventListener("pointerleave", () => { pointer.active = false; });
window.addEventListener("resize", resizeCanvas, { passive: true });

function wrapParticle(particle, margin = 12) {
  if (particle.x < -margin) particle.x = width + margin;
  if (particle.x > width + margin) particle.x = -margin;
  if (particle.y < -margin) particle.y = height + margin;
  if (particle.y > height + margin) particle.y = -margin;
}

function drawParticle(particle, config, time) {
  const [red, green, blue] = config.color;
  const alpha = particle.opacity;
  context.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  context.strokeStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;
  context.lineWidth = Math.max(0.7, particle.size * 0.55);

  if (config.shape === "glow") {
    const pulse = .8 + Math.sin(time / 900 + particle.phase) * .2;
    const radius = particle.size * pulse;
    const gradient = context.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, radius * 2.8);
    gradient.addColorStop(0, `rgba(${red}, ${green}, ${blue}, ${alpha})`);
    gradient.addColorStop(1, `rgba(${red}, ${green}, ${blue}, 0)`);
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(particle.x, particle.y, radius * 2.8, 0, Math.PI * 2);
    context.fill();
    return;
  }

  context.beginPath();
  if (config.shape === "streak") {
    context.moveTo(particle.x, particle.y);
    context.lineTo(particle.x - particle.vx * 3, particle.y - particle.vy * 3);
    context.stroke();
  } else if (config.shape === "line") {
    context.moveTo(particle.x, particle.y);
    context.lineTo(particle.x, particle.y + particle.size * 5);
    context.stroke();
  } else {
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  }
}

function updateParticle(particle, config, time, delta) {
  const step = Math.min(delta / 16.67, 2.5);
  const mood = config.direction;

  if (mood === "drift") {
    particle.vx += Math.sin(time / 3500 + particle.phase) * .001;
    particle.vy -= .0006;
  } else if (mood === "bounce") {
    particle.vx += Math.sin(time / 420 + particle.phase) * .018;
    particle.vy += Math.cos(time / 570 + particle.phase) * .012;
  } else if (mood === "float") {
    particle.vx += Math.sin(time / 2400 + particle.phase) * .003;
    particle.vy += Math.cos(time / 3000 + particle.phase) * .003 - .0015;
  } else if (mood === "burst") {
    particle.vx += Math.sin(particle.phase) * .0012;
    particle.vy += Math.cos(particle.phase) * .0012;
  } else if (mood === "rain") {
    particle.vy = Math.max(particle.vy, config.speed * .72);
    particle.vx *= .998;
  }

  if (pointer.active && config.interaction > 0) {
    const dx = particle.x - pointer.x;
    const dy = particle.y - pointer.y;
    const distance = Math.max(22, Math.hypot(dx, dy));
    const radius = currentMood === "energetic" ? 170 : 115;
    if (distance < radius) {
      const force = (1 - distance / radius) * config.interaction * step;
      if (currentMood === "calm") {
        particle.vx += (dx / distance) * force;
        particle.vy += (dy / distance) * force;
      } else if (currentMood === "happy") {
        particle.vx += (-dx / distance) * force;
        particle.vy += (-dy / distance) * force - force * .45;
      } else if (currentMood === "dreamy") {
        particle.vx += (-dx / distance) * force * .35;
        particle.vy += (-dy / distance) * force * .35;
      } else if (currentMood === "energetic") {
        particle.vx += (-dy / distance) * force;
        particle.vy += (dx / distance) * force;
      }
    }
  }

  const maxSpeed = config.speed * (mood === "burst" ? 2.6 : 1.8) + .12;
  const speed = Math.hypot(particle.vx, particle.vy);
  if (speed > maxSpeed) {
    particle.vx = (particle.vx / speed) * maxSpeed;
    particle.vy = (particle.vy / speed) * maxSpeed;
  }
  if (mood !== "rain") {
    particle.vx *= .999;
    particle.vy *= .999;
  }

  particle.x += particle.vx * step;
  particle.y += particle.vy * step;
  wrapParticle(particle);
}

function animate(time) {
  const delta = lastFrame ? Math.min(time - lastFrame, 50) : 16.67;
  lastFrame = time;
  context.clearRect(0, 0, width, height);

  const config = MOODS[currentMood];
  for (const particle of particles) {
    updateParticle(particle, config, time, delta);
    drawParticle(particle, config, time);
  }

  if (!reducedMotion.matches) frameId = requestAnimationFrame(animate);
}

function startAnimation() {
  if (frameId) cancelAnimationFrame(frameId);
  lastFrame = 0;
  if (reducedMotion.matches) {
    context.clearRect(0, 0, width, height);
    for (const particle of particles) drawParticle(particle, MOODS[currentMood], 0);
    return;
  }
  frameId = requestAnimationFrame(animate);
}

reducedMotion.addEventListener?.("change", startAnimation);
resizeCanvas();
startAnimation();
