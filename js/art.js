// Arte procedural em canvas — sprites desenhados por código, designs originais.
// drawMonster(ctx, x, y, size, {kind, colors, stage, t, mood})
// x,y = centro da base (pés). size = altura aproximada. t = tempo p/ animação.

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}

export function drawMonster(ctx, x, y, size, m) {
  const { kind, colors: c, stage = 0, t = 0, mood = "ok" } = m;
  const s = size / 100;
  const bounce = Math.sin(t * 3) * 3 * s;
  const blink = (t % 3.4) > 3.25;
  ctx.save();
  ctx.translate(x, y);
  // sombra no chão
  ellipse(ctx, 0, 2 * s, 34 * s, 8 * s, "rgba(0,0,0,.35)");
  ctx.translate(0, bounce);

  const grown = 1 + stage * 0.16;
  ctx.scale(grown, grown);

  // caudas / asas atrás do corpo
  if (kind === "fox") {
    const tails = 1 + stage * 4;
    for (let i = 0; i < tails; i++) {
      const a = -0.9 + (tails === 1 ? 0.45 : (i / (tails - 1)) * 0.9);
      const tx = Math.sin(a) * 46 * s, ty = -34 * s - Math.cos(a) * 26 * s;
      ctx.strokeStyle = c.body; ctx.lineWidth = 13 * s; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(18 * s, -26 * s);
      ctx.quadraticCurveTo(40 * s, -30 * s, tx + 26 * s, ty); ctx.stroke();
      ellipse(ctx, tx + 26 * s, ty, 8 * s, 8 * s, c.accent);
    }
  }
  if (kind === "imp" && stage >= 2) { // asas de véu
    for (const dir of [-1, 1]) {
      ctx.fillStyle = c.belly;
      ctx.beginPath();
      ctx.moveTo(dir * 20 * s, -62 * s);
      ctx.quadraticCurveTo(dir * 78 * s, -96 * s, dir * 66 * s, -40 * s);
      ctx.quadraticCurveTo(dir * 52 * s, -58 * s, dir * 44 * s, -34 * s);
      ctx.quadraticCurveTo(dir * 34 * s, -52 * s, dir * 22 * s, -38 * s);
      ctx.closePath(); ctx.fill();
    }
  }
  if (kind === "doll" && stage >= 2) { // halo partido
    ctx.strokeStyle = c.accent; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.ellipse(0, -104 * s, 26 * s, 8 * s, -0.15, 0.3, Math.PI * 1.55); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(4 * s, -100 * s, 26 * s, 8 * s, -0.15, Math.PI * 1.7, Math.PI * 2.15); ctx.stroke();
  }

  // pernas / pés
  const step = Math.sin(t * 6) * 4 * s;
  ellipse(ctx, -15 * s, -4 * s + Math.max(0, step), 11 * s, 7 * s, c.body);
  ellipse(ctx, 15 * s, -4 * s + Math.max(0, -step), 11 * s, 7 * s, c.body);

  // corpo
  ellipse(ctx, 0, -38 * s, 30 * s, 34 * s, c.body);
  ellipse(ctx, 0, -30 * s, 19 * s, 23 * s, c.belly);

  // emblema no peito (coraçãozinho de sombra / botão)
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  const ey = -44 * s, r = 6.5 * s;
  ctx.moveTo(0, ey + r);
  ctx.bezierCurveTo(-r * 1.6, ey - r * 0.4, -r * 0.7, ey - r * 1.5, 0, ey - r * 0.5);
  ctx.bezierCurveTo(r * 0.7, ey - r * 1.5, r * 1.6, ey - r * 0.4, 0, ey + r);
  ctx.fill();

  // braços
  const wave = mood === "happy" ? Math.sin(t * 10) * 10 * s : Math.sin(t * 3) * 4 * s;
  ctx.strokeStyle = c.body; ctx.lineWidth = 10 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-26 * s, -48 * s); ctx.lineTo(-40 * s, -30 * s - (mood === "happy" ? 16 * s + wave : 0)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26 * s, -48 * s); ctx.lineTo(40 * s, -30 * s - (mood === "happy" ? 16 * s - wave : 0)); ctx.stroke();
  // garrinhas
  ctx.strokeStyle = c.accent; ctx.lineWidth = 2.4 * s;
  for (const dir of [-1, 1]) for (let i = -1; i <= 1; i++) {
    const hx = dir * 40 * s, hy = -30 * s - (mood === "happy" ? 16 * s : 0);
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + dir * 5 * s, hy + 6 * s + i * 3 * s); ctx.stroke();
  }

  // cabeça
  const hy = -82 * s;
  if (kind === "fox") {
    tri(ctx, -24 * s, hy - 8 * s, -30 * s, hy - 42 * s, -6 * s, hy - 22 * s, c.body);
    tri(ctx, 24 * s, hy - 8 * s, 30 * s, hy - 42 * s, 6 * s, hy - 22 * s, c.body);
    tri(ctx, -21 * s, hy - 14 * s, -25 * s, hy - 34 * s, -10 * s, hy - 20 * s, c.accent);
    tri(ctx, 21 * s, hy - 14 * s, 25 * s, hy - 34 * s, 10 * s, hy - 20 * s, c.accent);
  } else if (kind === "imp") {
    const horn = (14 + stage * 9) * s;
    tri(ctx, -20 * s, hy - 14 * s, -34 * s, hy - 14 * s - horn, -8 * s, hy - 24 * s, c.accent);
    tri(ctx, 20 * s, hy - 14 * s, 34 * s, hy - 14 * s - horn, 8 * s, hy - 24 * s, c.accent);
  } else if (kind === "doll") {
    // costura no topo + botão
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.4 * s; ctx.setLineDash([5 * s, 4 * s]);
    ctx.beginPath(); ctx.arc(0, hy, 24 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.setLineDash([]);
    ellipse(ctx, 0, hy - 30 * s, 6 * s, 6 * s, c.accent);
  } else if (kind === "eye") {
    ctx.strokeStyle = c.body; ctx.lineWidth = 5 * s;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 11 * s, hy - 20 * s);
      ctx.quadraticCurveTo(i * 14 * s, hy - 40 * s, i * 17 * s, hy - 46 * s); ctx.stroke();
      ellipse(ctx, i * 17 * s, hy - 47 * s, 4 * s, 4 * s, c.accent);
    }
  }
  ellipse(ctx, 0, hy, 27 * s, 25 * s, c.body);
  if (kind === "fox") ellipse(ctx, 0, hy + 12 * s, 15 * s, 11 * s, c.belly); // focinho

  // olhos
  if (kind === "eye") {
    ellipse(ctx, 0, hy, 15 * s, 15 * s, "#fff");
    ellipse(ctx, Math.sin(t * 1.3) * 5 * s, hy, 7 * s, 7 * s, c.eye);
    ellipse(ctx, Math.sin(t * 1.3) * 5 * s, hy, 3.4 * s, 3.4 * s, "#0d0b1a");
  } else if (blink || mood === "sleep") {
    ctx.strokeStyle = c.eye; ctx.lineWidth = 3 * s; ctx.lineCap = "round";
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dir * 15 * s, hy - 2 * s); ctx.lineTo(dir * 5 * s, hy - 2 * s); ctx.stroke();
    }
  } else {
    for (const dir of [-1, 1]) {
      ellipse(ctx, dir * 10 * s, hy - 3 * s, 5.6 * s, 7 * s, c.eye);
      ellipse(ctx, dir * 10 * s, hy - 3 * s, 2.4 * s, 3.4 * s, "#0d0b1a");
      ellipse(ctx, dir * 8.4 * s, hy - 6 * s, 1.6 * s, 1.6 * s, "#fff");
    }
  }

  // boca
  ctx.strokeStyle = kind === "doll" || kind === "fox" ? c.accent : "#0d0b1a";
  ctx.lineWidth = 2.6 * s; ctx.lineCap = "round";
  ctx.beginPath();
  if (mood === "happy") ctx.arc(0, hy + 7 * s, 8 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === "sad") ctx.arc(0, hy + 16 * s, 7 * s, 1.15 * Math.PI, 1.85 * Math.PI);
  else if (mood === "sleep") { ellipse(ctx, 0, hy + 10 * s, 3.4 * s, 4.2 * s, "#0d0b1a"); }
  else ctx.arc(0, hy + 6 * s, 6 * s, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  // presinhas (imp/fox estágio 2+)
  if ((kind === "imp" || kind === "fox") && stage >= 1) {
    tri(ctx, -8 * s, hy + 10 * s, -5 * s, hy + 10 * s, -6.5 * s, hy + 16 * s, "#fff");
    tri(ctx, 8 * s, hy + 10 * s, 5 * s, hy + 10 * s, 6.5 * s, hy + 16 * s, "#fff");
  }
  if (mood === "sleep") {
    ctx.fillStyle = "#b9b0d9"; ctx.font = `700 ${16 * s}px system-ui`;
    ctx.fillText("z", 30 * s, hy - 22 * s + Math.sin(t * 2) * 3 * s);
    ctx.font = `700 ${22 * s}px system-ui`;
    ctx.fillText("Z", 42 * s, hy - 38 * s + Math.sin(t * 2 + 1) * 3 * s);
  }
  ctx.restore();
}

export function drawHomeScene(ctx, w, h, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#241d4d"); sky.addColorStop(0.65, "#17142c"); sky.addColorStop(1, "#100d22");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  // estrelas
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 70; i++) {
    const x = (i * 137.5) % w, y = (i * 89.3) % (h * 0.55);
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.8 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // lua
  ellipse(ctx, w - 82, 66, 30, 30, "#f7ead0");
  ellipse(ctx, w - 96, 58, 26, 26, "#241d4d");
  // colinas e chão
  ctx.fillStyle = "#1e3a34";
  ctx.beginPath(); ctx.ellipse(w * 0.2, h + 40, w * 0.55, 130, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#27503f";
  ctx.beginPath(); ctx.ellipse(w * 0.85, h + 60, w * 0.55, 140, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#2f5f45"; ctx.fillRect(0, h - 58, w, 58);
  // casinha
  const hx = 54, hy = h - 58;
  ctx.fillStyle = "#4a3570"; ctx.fillRect(hx, hy - 86, 108, 86);
  tri(ctx, hx - 14, hy - 86, hx + 54, hy - 142, hx + 122, hy - 86, "#2b2350");
  ctx.fillStyle = "#ffd75e"; ctx.fillRect(hx + 16, hy - 66, 26, 26);
  ctx.fillStyle = "#33265e"; ctx.fillRect(hx + 62, hy - 58, 32, 58);
  ellipse(ctx, hx + 86, hy - 30, 3.4, 3.4, "#f5c451");
  // árvore torta com lanternas
  ctx.strokeStyle = "#2a1f3d"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(w - 92, h - 56); ctx.quadraticCurveTo(w - 104, h - 150, w - 70, h - 196); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(w - 92, h - 140); ctx.quadraticCurveTo(w - 140, h - 170, w - 168, h - 158); ctx.stroke();
  for (const [lx, ly] of [[w - 70, h - 196], [w - 168, h - 158], [w - 120, h - 182]]) {
    const glow = 0.6 + 0.4 * Math.sin(t * 2.4 + lx);
    ellipse(ctx, lx, ly + 14, 15, 15, `rgba(245,196,81,${0.22 * glow})`);
    ellipse(ctx, lx, ly + 14, 7, 9, "#f5c451");
  }
  // vaga-lumes
  ctx.fillStyle = "#ffe9a8";
  for (let i = 0; i < 14; i++) {
    const x = (i * 173 + Math.sin(t * 0.7 + i * 2) * 26 + w) % w;
    const y = h - 90 - ((i * 61) % 130) + Math.cos(t + i) * 8;
    ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.7 + i * 3));
    ellipse(ctx, x, y, 2.4, 2.4, "#ffe9a8");
  }
  ctx.globalAlpha = 1;
}
