// Table dressing: drifting embers on a canvas behind the cards, floating
// damage numbers, and the shake when a hero takes a hit.

export function startEmberField(canvas) {
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const motes = Array.from({ length: 90 }, () => ({
    x: Math.random(), y: Math.random(),
    r: 0.8 + Math.random() * 2.2,
    drift: 0.008 + Math.random() * 0.03,
    sway: Math.random() * Math.PI * 2,
    warm: Math.random(),
  }));
  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);
  let frame = 0;
  function tick() {
    frame += 1;
    ctx.clearRect(0, 0, width, height);
    for (const mote of motes) {
      mote.y -= mote.drift / 100;
      if (mote.y < -0.02) { mote.y = 1.02; mote.x = Math.random(); }
      const x = (mote.x + Math.sin(frame / 60 + mote.sway) * 0.006) * width;
      const y = mote.y * height;
      const alpha = 0.25 + 0.55 * Math.abs(Math.sin(frame / 40 + mote.sway));
      ctx.beginPath();
      ctx.arc(x, y, mote.r, 0, Math.PI * 2);
      ctx.fillStyle = mote.warm > 0.35
        ? `rgba(255, ${140 + Math.floor(mote.warm * 80)}, 60, ${alpha})`
        : `rgba(150, 200, 255, ${alpha * 0.7})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

export function floatNumber(host, text, kind = "damage") {
  const node = document.createElement("div");
  node.className = `float-number ${kind}`;
  node.textContent = text;
  node.style.left = `${42 + Math.random() * 16}%`;
  node.style.top = kind === "hero" ? "16%" : "44%";
  host.appendChild(node);
  setTimeout(() => node.remove(), 1150);
}

export function shakeTable(app) {
  app.classList.remove("shake");
  void app.offsetWidth;
  app.classList.add("shake");
  setTimeout(() => app.classList.remove("shake"), 450);
}

export function burstConfetti(host) {
  const colours = ["#ff7a2f", "#2fb9ff", "#43d66b", "#b07bff", "#ffd23f"];
  for (let i = 0; i < 70; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colours[i % colours.length];
    piece.style.animationDelay = `${Math.random() * 0.5}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    host.appendChild(piece);
    setTimeout(() => piece.remove(), 3400);
  }
}
