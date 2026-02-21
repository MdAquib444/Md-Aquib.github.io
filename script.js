/* ============================= */
/* CLEAN COMET + EXPLOSION ONLY */
/* ============================= */

const scene = new THREE.Scene();

const camera = new THREE.OrthographicCamera(
  window.innerWidth / -40,
  window.innerWidth / 40,
  window.innerHeight / 40,
  window.innerHeight / -40,
  1,
  1000
);
camera.position.z = 10;

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById("bg"),
  alpha: true,
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

/* SETTINGS */
const MAX_COMETS = 18;
const MAX_PARTICLES = 1500;
const GRAVITY = -0.02;
const BOUNCE = 0.6;

let FLOOR_Y = -(window.innerHeight / 40);

const comets = [];
const particles = [];

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

/* ================= COMET ================= */

function createComet() {
  if (comets.length >= MAX_COMETS) return;

  const rangeX = window.innerWidth / 40;
  const rangeY = window.innerHeight / 40;

  comets.push({
    x: rand(-rangeX, rangeX),
    y: rand(-rangeY, rangeY),
    vx: rand(-0.18, 0.18),
    vy: rand(-0.18, 0.18),
    hue: rand(0, 360)
  });
}

setInterval(createComet, 700);

/* ================= PARTICLE ================= */

function createParticle(x, y, vx, vy, hue, life, gravity) {
  if (particles.length > MAX_PARTICLES) return;

  const geo = new THREE.SphereGeometry(0.1, 6, 6);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(`hsl(${hue},100%,60%)`),
    transparent: true
  });

  const p = new THREE.Mesh(geo, mat);
  p.position.set(x, y, 0);

  p.userData = { vx, vy, life, gravity };

  scene.add(p);
  particles.push(p);
}

/* ================= EXPLOSION ================= */

function explode(x, y, impactPower) {

  const count = Math.floor(40 + impactPower * 120);

  for (let i = 0; i < count; i++) {

    const angle = Math.random() * Math.PI * 2;
    const speed = rand(0.15, 0.5) * impactPower;

    createParticle(
      x,
      y,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed,
      rand(0, 360),
      120,
      true
    );
  }
}

/* ================= MAIN LOOP ================= */

function animate() {
  requestAnimationFrame(animate);

  const limitX = window.innerWidth / 40;
  const limitY = window.innerHeight / 40;

  /* COMETS */
  for (let i = comets.length - 1; i >= 0; i--) {
    const c = comets[i];

    c.x += c.vx;
    c.y += c.vy;

    if (c.x > limitX || c.x < -limitX) c.vx *= -1;
    if (c.y > limitY || c.y < -limitY) c.vy *= -1;

    createParticle(c.x, c.y, 0, 0, c.hue, 20, false);

    /* COLLISION */
    for (let j = i - 1; j >= 0; j--) {
      const o = comets[j];

      const dx = c.x - o.x;
      const dy = c.y - o.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 0.7) {

        const relativeSpeed = Math.sqrt(
          (c.vx - o.vx) ** 2 +
          (c.vy - o.vy) ** 2
        );

        explode(c.x, c.y, relativeSpeed);

        comets.splice(i, 1);
        comets.splice(j, 1);
        break;
      }
    }
  }

  /* PARTICLES */
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    if (p.userData.gravity) {

      p.userData.vy += GRAVITY;

      if (p.position.y <= FLOOR_Y) {
        p.position.y = FLOOR_Y;
        p.userData.vy *= -BOUNCE;
        p.userData.vx *= 0.85;
      }
    }

    p.position.x += p.userData.vx || 0;
    p.position.y += p.userData.vy || 0;

    p.userData.life--;

    p.material.opacity = p.userData.life / 120;

    if (p.userData.life <= 0) {
      scene.remove(p);
      particles.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}

animate();

/* ================= RESIZE ================= */

window.addEventListener("resize", () => {

  renderer.setSize(window.innerWidth, window.innerHeight);

  camera.left = window.innerWidth / -40;
  camera.right = window.innerWidth / 40;
  camera.top = window.innerHeight / 40;
  camera.bottom = window.innerHeight / -40;

  camera.updateProjectionMatrix();

  FLOOR_Y = -(window.innerHeight / 40);
});