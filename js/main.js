/* ============================================================
   Shared JS — neural canvas, typing effect, reveals, nav
   ============================================================ */

/* ---------- Neural network background ---------- */
(function () {
  const canvas = document.getElementById("neural-bg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let W, H, nodes = [], mouse = { x: -9999, y: -9999 };

  const COPPER = "201,141,79";
  const AMBER = "232,184,119";

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor((W * H) / 16000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
    }));
  }

  function step() {
    ctx.clearRect(0, 0, W, H);

    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    }

    // links
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 130 * 130) {
          const alpha = 0.14 * (1 - Math.sqrt(d2) / 130);
          ctx.strokeStyle = `rgba(${COPPER},${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      // mouse links
      const a = nodes[i];
      const dx = a.x - mouse.x, dy = a.y - mouse.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 180 * 180) {
        const alpha = 0.3 * (1 - Math.sqrt(d2) / 180);
        ctx.strokeStyle = `rgba(${AMBER},${alpha})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }

    // nodes
    for (const n of nodes) {
      ctx.fillStyle = `rgba(${COPPER},.6)`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(step);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener("mouseout", () => { mouse.x = -9999; mouse.y = -9999; });
  resize();
  step();
})();

/* ---------- Typing effect ---------- */
(function () {
  const el = document.getElementById("typed");
  if (!el) return;
  const phrases = JSON.parse(el.dataset.phrases || "[]");
  if (!phrases.length) return;
  let pi = 0, ci = 0, deleting = false;

  function tick() {
    const phrase = phrases[pi];
    el.textContent = phrase.slice(0, ci);
    let delay = deleting ? 32 : 62;

    if (!deleting && ci === phrase.length) { deleting = true; delay = 1900; }
    else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 350; }
    else ci += deleting ? -1 : 1;

    setTimeout(tick, delay);
  }
  tick();
})();

/* ---------- Scroll reveal ---------- */
(function () {
  const els = document.querySelectorAll(".reveal");
  if (!els.length) return;
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }),
    { threshold: 0.12 }
  );
  els.forEach((el) => io.observe(el));
})();

/* ---------- Counter animation ---------- */
(function () {
  const els = document.querySelectorAll("[data-count]");
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || "";
      const dur = 1400, t0 = performance.now();
      (function frame(t) {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(frame);
      })(t0);
    });
  }, { threshold: 0.5 });
  els.forEach((el) => io.observe(el));
})();

/* ---------- Terminal boot sequence ---------- */
(function () {
  const body = document.getElementById("term-lines");
  if (!body) return;
  const lines = JSON.parse(body.dataset.lines || "[]");
  let i = 0;

  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    (function next() {
      if (i >= lines.length) return;
      const div = document.createElement("div");
      div.className = "ln";
      div.innerHTML = lines[i].html;
      body.appendChild(div);
      i++;
      setTimeout(next, lines[i - 1].delay || 420);
    })();
  }, { threshold: 0.3 });
  io.observe(body);
})();

/* ---------- Back to top ---------- */
(function () {
  const btn = document.createElement("button");
  btn.className = "to-top";
  btn.setAttribute("aria-label", "Back to top");
  btn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(btn);

  function toggle() {
    btn.classList.toggle("show", window.scrollY > 120);
  }
  window.addEventListener("scroll", toggle, { passive: true });
  toggle();

  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();

/* ---------- Mobile nav ---------- */
(function () {
  const btn = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (!btn || !links) return;
  btn.addEventListener("click", () => links.classList.toggle("open"));
})();
