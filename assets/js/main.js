const menuToggle = document.getElementById("nav-toggle");
const menu = document.getElementById("nav-menu");
const sectionLinks = Array.from(menu.querySelectorAll('a[href^="#"]'));

function setMenuOpen(open) {
  menu.classList.toggle("show", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}

function toggleMenu() {
  setMenuOpen(!menu.classList.contains("show"));
}

menuToggle.addEventListener("click", toggleMenu);
menuToggle.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggleMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("show")) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

const sections = sectionLinks.map((link) => document.querySelector(link.hash));
function updateActiveLink() {
  const headerBottom = document.querySelector(".l-header").getBoundingClientRect().bottom;
  const current = sections.findLastIndex((section) => section.getBoundingClientRect().top <= headerBottom + 24);
  sectionLinks.forEach((link, index) => {
    link.classList.toggle("active-link", index === Math.max(0, current));
  });
}

window.addEventListener("scroll", updateActiveLink, { passive: true });
window.addEventListener("resize", updateActiveLink);
updateActiveLink();

const roles = [
  "Full Stack Developer", "MERN Stack Developer", "AI Enthusiast",
  "Java Developer", "React Developer", "Problem Solver"
];
const roleText = document.getElementById("typing-role");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
let roleIndex = 0;
let roleTimer;

function rotateRole() {
  roleText.textContent = roles[roleIndex];
  roleIndex = (roleIndex + 1) % roles.length;
}

function updateRoleAnimation() {
  clearInterval(roleTimer);
  roleIndex = 0;
  rotateRole();
  if (!motionPreference.matches) roleTimer = setInterval(rotateRole, 2800);
}

motionPreference.addEventListener("change", updateRoleAnimation);
updateRoleAnimation();

const connectDialog = document.getElementById("connect-dialog");
const connectTrigger = document.querySelector(".connect-trigger");
connectTrigger.addEventListener("click", () => connectDialog.showModal());

connectDialog.addEventListener("click", (event) => {
  if (event.target === connectDialog) connectDialog.close();
});

connectDialog.querySelector(".connect-contact-link").addEventListener("click", () => {
  connectDialog.close();
});

const form = document.getElementById("contactForm");
const sendButton = document.getElementById("sendBtn");
const formStatus = document.getElementById("success-msg");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("description").value.trim();
  const formData = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    description: subject ? `Subject: ${subject}\n\n${message}` : message
  };

  sendButton.disabled = true;
  sendButton.textContent = "Sending…";
  formStatus.style.display = "block";
  formStatus.removeAttribute("data-error");
  formStatus.textContent = "";

  try {
    const response = await fetch("https://vercel-protfolio-backend.vercel.app/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });

    if (!response.ok) throw new Error(`Contact request failed with status ${response.status}`);
    formStatus.textContent = "Message sent successfully.";
    form.reset();
  } catch {
    formStatus.setAttribute("data-error", "");
    formStatus.textContent = "Your message couldn’t be sent. Please try again or use the email link.";
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "Send Message";
  }
});

// The lanyard pivots as the visitor scrolls through the biography.
const pass = document.querySelector(".pass");
const passColumn = pass.parentElement;
let passFrame = 0;

function positionPass() {
  passFrame = 0;
  const column = passColumn.getBoundingClientRect();
  const progress = (innerHeight - column.top) / (innerHeight + column.height);
  const angle = Math.sin(progress * Math.PI * 2);
  pass.style.setProperty("--swing", (angle * 3.6 - 1.5).toFixed(2) + "deg");
  pass.style.setProperty("--turn", (angle * 11).toFixed(2) + "deg");
}

function requestPassFrame() {
  if (!passFrame) passFrame = requestAnimationFrame(positionPass);
}

function updatePassMotion() {
  if (!motionPreference.matches && pass.classList.contains("in-view")) {
    requestPassFrame();
    window.addEventListener("scroll", requestPassFrame, { passive: true });
    window.addEventListener("resize", requestPassFrame);
  } else {
    window.removeEventListener("scroll", requestPassFrame);
    window.removeEventListener("resize", requestPassFrame);
    cancelAnimationFrame(passFrame);
    passFrame = 0;
  }
}

if ("IntersectionObserver" in window) {
  const passObserver = new IntersectionObserver(([entry]) => {
    pass.classList.toggle("in-view", entry.isIntersecting);
    updatePassMotion();
  });
  passObserver.observe(passColumn);
  motionPreference.addEventListener("change", updatePassMotion);

  const revealObserver = new IntersectionObserver(entries => {
    const stagger = new Map();
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      revealObserver.unobserve(target);
      if (motionPreference.matches) continue;
      const group = target.parentElement;
      const index = stagger.get(group) || 0;
      stagger.set(group, index + 1);
      target.style.setProperty("--reveal-delay", Math.min(index, 3) * 60 + "ms");
      target.classList.add("reveal-in");
    }
  }, { threshold: .08 });

  document.querySelectorAll([
    ".stat-card", ".journey-content", ".about-header", ".about-right", ".section-header",
    ".skill-card", ".section-intro", ".project-card", ".timeline-item", ".experience-card",
    ".contact-card", ".contact-form", ".social-links", ".footer-content"
  ].join(", ")).forEach(element => revealObserver.observe(element));
}

// Positions and velocities are in CSS pixels and seconds, local to one card.
function skillLayout(count, width, height) {
  const limit = count === 3 ? 92 : count === 4 ? 78 : 58;
  let diameter = 0;
  for (let rows = 1; rows <= 3; rows++) {
    const cols = Math.ceil(count / rows);
    const fit = Math.min(limit, width / (cols + .16) - 1, height / (rows + .25) - 1);
    diameter = Math.max(diameter, Math.floor(fit));
    if (diameter >= limit * .84 && count <= 4) break;
  }
  // Avoid a near-perfect fit that can wedge four balls between the walls.
  const nextColumn = Math.ceil(width / (diameter + 1));
  if (nextColumn <= count && width / nextColumn > (diameter + 1) * .94) {
    diameter = Math.min(diameter, Math.floor(width / nextColumn) - 2);
  }
  // A small separation keeps the painted edges distinct at rest.
  const spacing = diameter + 1;
  const cols = Math.min(count, Math.floor(width / spacing));
  const points = [];
  for (let i = 0; i < count; i++) {
    const level = Math.floor(i / cols);
    const columns = Math.min(cols, count - cols * level);
    const col = i % cols;
    const pitch = count <= cols ? width / count : spacing;
    const offset = level % 2 && (cols - columns) % 2 === 0 && columns < cols ? .5 : 0;
    const x = width / 2 + (col + offset - (columns - 1) / 2) * pitch;
    const y = height - spacing / 2 - level * spacing;
    points.push({ x, y, vx: 0, vy: 0 });
  }
  return { points, diameter, radius: spacing / 2, width, height };
}

function stepSkills(world, dt, active, pointer, time) {
  const { points, radius, width, height } = world;
  const floor = height - radius;
  for (const b of points) {
    if (!active) {
      b.vy += 1380 * dt;
      b.vx *= Math.exp(-dt * (b.y >= floor - .25 ? 6.5 : .55));
    } else {
      if (pointer && time < pointer.until) {
        const dx = b.x - pointer.x, dy = b.y - pointer.y;
        const range = radius + 72;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < range) {
          const force = 1850 * (1 - d / range) * Math.min(1, (pointer.until - time) / 140);
          b.vx += dx / d * force * dt;
          b.vy += dy / d * force * dt;
        }
      }
      const speed = Math.hypot(b.vx, b.vy);
      if (speed < 90) {
        const angle = speed < 3 ? b.x + time * .001 : Math.atan2(b.vy, b.vx);
        b.vx += Math.cos(angle) * 275 * dt;
        b.vy += Math.sin(angle) * 275 * dt;
      }
      const friction = Math.min(1, 270 / (speed || 1)) * Math.exp(-.3 * dt);
      b.vx *= friction;
      b.vy *= friction;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  }

  // Resolve contacts repeatedly so the lower balls can support a pile.
  for (let pass = 0; pass < (active ? 7 : 18); pass++) {
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j], dx = b.x - a.x, dy = b.y - a.y;
        if (dx * dx + dy * dy >= 4 * radius * radius) continue;
        const distance = Math.hypot(dx, dy);
        const nx = distance ? dx / distance : 1, ny = distance ? dy / distance : 0;
        const shift = radius - distance / 2;
        a.x -= nx * shift; a.y -= ny * shift;
        b.x += nx * shift; b.y += ny * shift;
        const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (approach <= 0) continue;
        const restitution = active ? .91 : approach < 38 ? 0 : .43;
        const impulse = approach * (1 + restitution) / 2;
        a.vx -= nx * impulse; a.vy -= ny * impulse;
        b.vx += nx * impulse; b.vy += ny * impulse;
      }
    }
    for (const b of points) {
      if (b.x < radius || b.x > width - radius) {
        b.vx = (b.x < radius ? 1 : -1) * Math.abs(b.vx) * (active ? .93 : .46);
        b.x = Math.max(radius, Math.min(width - radius, b.x));
      }
      if (b.y < radius) {
        b.vy = Math.abs(b.vy) * (active ? .93 : .38);
        b.y = radius;
      }
      if (b.y > floor) {
        if (b.vy > 0) {
          b.vy = active ? -b.vy * .93 : b.vy > 42 ? -b.vy * .4 : 0;
        }
        b.y = floor;
      }
    }
  }
}

function createSkillField(card) {
  const field = card.querySelector(".ball-field");
  const trigger = card.querySelector("button");
  const nodes = [...field.children];
  let world, pointer, lastTime, frame = 0, until = 0, quiet = 0;
  let hovering = false;
  let sample = null;

  function paint() {
    const r = world.diameter / 2;
    world.points.forEach((p, i) => {
      nodes[i].style.transform = 'translate(' + (p.x - r).toFixed(2) + 'px, ' + (p.y - r).toFixed(2) + 'px)';
    });
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = until = quiet = 0;
    hovering = false;
    pointer = null;
    card.classList.remove("rolling");
    trigger.disabled = motionPreference.matches;
    const box = field.getBoundingClientRect();
    if (!box.width || !box.height) return;
    world = skillLayout(nodes.length, box.width, box.height);
    // Settle before first paint, including when motion is disabled or the layout changes.
    if (world.points.some(p => p.y < world.height - world.radius)) {
      for (let i = 0; i < 100; i++) stepSkills(world, 1/120, false);
    }
    field.style.setProperty("--diameter", world.diameter + "px");
    field.classList.add("ready");
    paint();
  }
  function tick(now) {
    const active = hovering || now < until;
    const dt = Math.max(0, Math.min((now - lastTime) / 1000, .05));
    lastTime = now;
    const steps = Math.max(1, Math.ceil(dt * 120));
    for (let i = 0; i < steps; i++) stepSkills(world, dt / steps, active, pointer, now);
    paint();
    // A stack can carry small internal impulses even when it is stationary.
    // Sleep only after all centers stay within half a pixel for 150 ms.
    if (active) {
      sample = null;
      quiet = 0;
    } else if (!sample || world.points.some((p,i) => Math.hypot(p.x-sample[i].x, p.y-sample[i].y) > .5)) {
      sample = world.points.map(({x,y}) => ({x,y}));
      quiet = 0;
    } else {
      quiet += dt;
    }
    if (quiet < .15) {
      frame = requestAnimationFrame(tick);
    } else {
      frame = 0;
      card.classList.remove("rolling");
    }
  }
  function toss() {
    if (motionPreference.matches || !world) return;
    quiet = 0;
    sample = null;
    until = performance.now() + 520;
    world.points.forEach((b, i) => {
      b.vx = (70 + Math.random() * 80) * (i % 2 ? -1 : 1);
      b.vy = -(95 + Math.random() * 110);
    });
    if (frame) return;
    lastTime = performance.now();
    card.classList.add("rolling");
    frame = requestAnimationFrame(tick);
  }
  function track(event) {
    if (motionPreference.matches) return;
    const rect = field.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, until: performance.now() + 260 };
    if (!hovering && event.pointerType === "mouse") {
      hovering = true;
      toss();
    }
  }
  function release() {
    hovering = false;
    pointer = null;
    until = 0;
  }
  card.addEventListener("pointerenter", track);
  card.addEventListener("pointermove", track);
  card.addEventListener("pointerdown", event => {
    track(event);
    if (!trigger.contains(event.target)) toss();
  });
  card.addEventListener("pointerleave", release);
  card.addEventListener("pointercancel", release);
  trigger.addEventListener("click", toss);
  window.addEventListener("blur", release);
  document.addEventListener("visibilitychange", release);
  motionPreference.addEventListener("change", reset);
  reset();
  if ("ResizeObserver" in window) new ResizeObserver(reset).observe(field);
  else window.addEventListener("resize", reset);
}
document.querySelectorAll(".skill-card").forEach(createSkillField);
