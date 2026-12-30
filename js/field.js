(function () {
  const field = document.getElementById("mycelium");
  const rootCanvas = document.getElementById("root-growth");
  if (!field || !rootCanvas) return;

  const fieldCtx = field.getContext("2d");
  const rootCtx = rootCanvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let height = 0;
  let filaments = [];
  let junctions = [];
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

  function growHypha(rand, x, y, angle, length, widthPx, depth) {
    const points = [{ x: x, y: y }];
    const steps = Math.max(6, Math.round(length / 10));
    let cx = x;
    let cy = y;
    let heading = angle;

    for (let i = 0; i < steps; i += 1) {
      heading += (rand() - 0.5) * 0.85;
      const step = 7 + rand() * 9;
      cx += Math.cos(heading) * step;
      cy += Math.sin(heading) * step;
      points.push({ x: cx, y: cy });

      if (rand() > 0.78 && depth < 3) {
        const branchAngle = heading + (rand() > 0.5 ? 0.7 : -0.7) + (rand() - 0.5) * 0.4;
        growHypha(rand, cx, cy, branchAngle, length * (0.35 + rand() * 0.3), widthPx * 0.72, depth + 1);
      }
    }

    filaments.push({
      points: points,
      width: widthPx,
      neural: rand() > 0.72,
    });

    if (rand() > 0.55) {
      junctions.push({
        x: points[Math.floor(points.length * 0.45)].x,
        y: points[Math.floor(points.length * 0.45)].y,
        r: 0.8 + rand() * 1.3,
      });
    }
  }

  function buildNetwork() {
    const rand = mulberry32(Math.floor(width * 19 + height * 11));
    filaments = [];
    junctions = [];
    const seeds = Math.max(22, Math.round((width * height) / 22000));

    for (let i = 0; i < seeds; i += 1) {
      const x = rand() * width;
      const y = rand() * height;
      const angle = rand() * Math.PI * 2;
      const length = 70 + rand() * 150;
      const hyphaWidth = 0.55 + rand() * 1.35;
      growHypha(rand, x, y, angle, length, hyphaWidth, 0);
    }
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

    filaments.forEach(function (filament) {
      const mid = filament.points[Math.floor(filament.points.length / 2)];
      const boost = glowAt(mid.x, mid.y);
      fieldCtx.beginPath();
      fieldCtx.moveTo(filament.points[0].x, filament.points[0].y);
      for (let i = 1; i < filament.points.length - 1; i += 1) {
        const current = filament.points[i];
        const next = filament.points[i + 1];
        fieldCtx.quadraticCurveTo(current.x, current.y, (current.x + next.x) / 2, (current.y + next.y) / 2);
      }
      const last = filament.points[filament.points.length - 1];
      fieldCtx.lineTo(last.x, last.y);
      fieldCtx.strokeStyle = filament.neural
        ? "rgba(6, 182, 212," + (0.16 + boost * 0.7) + ")"
        : "rgba(16, 185, 129," + (0.2 + boost * 0.75) + ")";
      fieldCtx.lineWidth = filament.width + boost * 1.4;
      fieldCtx.lineCap = "round";
      fieldCtx.lineJoin = "round";
      fieldCtx.stroke();
    });

    junctions.forEach(function (node) {
      const boost = glowAt(node.x, node.y);
      fieldCtx.beginPath();
      fieldCtx.arc(node.x, node.y, node.r + boost, 0, Math.PI * 2);
      fieldCtx.fillStyle = "rgba(132, 204, 22," + (0.28 + boost * 0.5) + ")";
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
