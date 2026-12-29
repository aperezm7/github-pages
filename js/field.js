(function () {
  const field = document.getElementById("mycelium");
  const rootCanvas = document.getElementById("root-growth");
  if (!field || !rootCanvas) return;

  const fieldCtx = field.getContext("2d");
  const rootCtx = rootCanvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let height = 0;
  let nodes = [];
  let edges = [];
  let pointer = { x: -9999, y: -9999, active: false };
  let raf = 0;

  function mulberry32(seed) {
    return function () {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function resizeCanvas(canvas, ctx, cssWidth, cssHeight) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(cssWidth * dpr);
    canvas.height = Math.floor(cssHeight * dpr);
    canvas.style.width = cssWidth + "px";
    canvas.style.height = cssHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildNetwork() {
    const rand = mulberry32(Math.floor(width * 13 + height * 7));
    const count = Math.max(28, Math.round((width * height) / 28000));
    nodes = [];
    edges = [];

    for (let i = 0; i < count; i += 1) {
      nodes.push({
        x: rand() * width,
        y: rand() * height,
        r: 1.1 + rand() * 1.8,
        neural: rand() > 0.55,
      });
    }

    nodes.forEach(function (node, i) {
      const nearest = nodes
        .map(function (other, j) {
          const dx = other.x - node.x;
          const dy = other.y - node.y;
          return { j: j, d: Math.hypot(dx, dy) };
        })
        .filter(function (item) {
          return item.j !== i;
        })
        .sort(function (a, b) {
          return a.d - b.d;
        })
        .slice(0, 3);

      nearest.forEach(function (item) {
        if (item.j < i) return;
        if (item.d > Math.min(width, height) * 0.28) return;
        const mx = (node.x + nodes[item.j].x) / 2;
        const my = (node.y + nodes[item.j].y) / 2;
        const bend = (rand() - 0.5) * item.d * 0.45;
        edges.push({
          a: i,
          b: item.j,
          cx: mx + bend,
          cy: my - bend * 0.6,
          mycelium: rand() > 0.35,
        });
      });
    });
  }

  function glowAt(x, y) {
    if (!pointer.active || reduceMotion.matches) return 0;
    const d = Math.hypot(pointer.x - x, pointer.y - y);
    return Math.max(0, 1 - d / 280);
  }

  function drawField() {
    fieldCtx.clearRect(0, 0, width, height);
    fieldCtx.fillStyle = "#07090e";
    fieldCtx.fillRect(0, 0, width, height);

    if (pointer.active && !reduceMotion.matches) {
      const glow = fieldCtx.createRadialGradient(pointer.x, pointer.y, 8, pointer.x, pointer.y, 300);
      glow.addColorStop(0, "rgba(16, 185, 129, 0.34)");
      glow.addColorStop(0.4, "rgba(6, 182, 212, 0.16)");
      glow.addColorStop(1, "rgba(7, 9, 14, 0)");
      fieldCtx.fillStyle = glow;
      fieldCtx.fillRect(0, 0, width, height);
    }

    edges.forEach(function (edge) {
      const a = nodes[edge.a];
      const b = nodes[edge.b];
      const boost = Math.max(glowAt(a.x, a.y), glowAt(b.x, b.y), glowAt(edge.cx, edge.cy));
      fieldCtx.beginPath();
      fieldCtx.moveTo(a.x, a.y);
      if (edge.mycelium) fieldCtx.quadraticCurveTo(edge.cx, edge.cy, b.x, b.y);
      else fieldCtx.lineTo(b.x, b.y);
      fieldCtx.strokeStyle = edge.mycelium
        ? "rgba(16, 185, 129," + (0.2 + boost * 0.75) + ")"
        : "rgba(6, 182, 212," + (0.18 + boost * 0.7) + ")";
      fieldCtx.lineWidth = edge.mycelium ? 1.2 + boost * 1.8 : 0.95 + boost * 1.4;
      fieldCtx.stroke();
    });

    nodes.forEach(function (node) {
      const boost = glowAt(node.x, node.y);
      fieldCtx.beginPath();
      fieldCtx.arc(node.x, node.y, node.r + boost * 1.4, 0, Math.PI * 2);
      fieldCtx.fillStyle = node.neural
        ? "rgba(6, 182, 212," + (0.42 + boost * 0.55) + ")"
        : "rgba(132, 204, 22," + (0.4 + boost * 0.55) + ")";
      fieldCtx.fill();
    });
  }

  function scrollProgress() {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, window.scrollY / max));
  }

  function drawRoot() {
    const cssWidth = rootCanvas.clientWidth || 72;
    const cssHeight = rootCanvas.clientHeight || window.innerHeight;
    resizeCanvas(rootCanvas, rootCtx, cssWidth, cssHeight);
    rootCtx.clearRect(0, 0, cssWidth, cssHeight);

    const progress = scrollProgress();
    const tip = Math.max(10, progress * (cssHeight - 18));
    const originX = cssWidth * 0.48;

    rootCtx.lineCap = "round";
    rootCtx.lineJoin = "round";

    rootCtx.beginPath();
    rootCtx.moveTo(originX, 0);
    const steps = 28;
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const y = tip * t;
      const sway = Math.sin(t * Math.PI * 2.2) * (cssWidth * 0.16);
      rootCtx.lineTo(originX + sway, y);
    }
    rootCtx.strokeStyle = "rgba(16, 185, 129, 0.78)";
    rootCtx.lineWidth = 2.4;
    rootCtx.stroke();

    const laterals = 7;
    for (let i = 1; i <= laterals; i += 1) {
      const attach = i / (laterals + 1);
      if (progress < attach * 0.92) continue;
      const y = tip * attach;
      const dir = i % 2 === 0 ? 1 : -1;
      const reach = cssWidth * (0.22 + (i % 3) * 0.08) * Math.min(1, (progress - attach * 0.92) / 0.12);
      rootCtx.beginPath();
      rootCtx.moveTo(originX + Math.sin(attach * Math.PI * 2.2) * (cssWidth * 0.16), y);
      rootCtx.quadraticCurveTo(
        originX + dir * reach * 0.6,
        y + 10,
        originX + dir * reach,
        y + 18 + reach * 0.2
      );
      rootCtx.strokeStyle = "rgba(132, 204, 22, 0.7)";
      rootCtx.lineWidth = 1.3;
      rootCtx.stroke();
    }

    rootCtx.beginPath();
    rootCtx.arc(originX + Math.sin(Math.PI * 2.2) * (cssWidth * 0.16), tip, 3.2, 0, Math.PI * 2);
    rootCtx.fillStyle = "rgba(6, 182, 212, 0.9)";
    rootCtx.fill();
  }

  function layout() {
    width = window.innerWidth;
    height = window.innerHeight;
    resizeCanvas(field, fieldCtx, width, height);
    buildNetwork();
    drawField();
    drawRoot();
  }

  function requestDraw() {
    if (raf) return;
    raf = window.requestAnimationFrame(function () {
      raf = 0;
      drawField();
      drawRoot();
    });
  }

  window.addEventListener("resize", layout);
  window.addEventListener("scroll", requestDraw, { passive: true });
  window.addEventListener(
    "pointermove",
    function (event) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      requestDraw();
    },
    { passive: true }
  );
  window.addEventListener("pointerleave", function () {
    pointer.active = false;
    requestDraw();
  });

  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", requestDraw);
  }

  layout();
})();
