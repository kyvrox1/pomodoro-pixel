/**
 * Procedural Background Generators
 * All backgrounds are generated via Canvas/WebGL - zero external images
 */

export type BackgroundId =
  | 'gradient-1' | 'gradient-2' | 'gradient-3' | 'gradient-4'
  | 'grid' | 'dots' | 'waves' | 'particles' | 'noise'
  | 'pixel-gradient' | 'pixel-grid' | 'pixel-stars' | 'pixel-terrain'
  | 'holiday-snow' | 'holiday-lights' | 'holiday-tree' | 'holiday-fireplace';

export interface BackgroundConfig {
  id: BackgroundId;
  name: { pl: string; en: string };
  pixelOnly?: boolean;
  holidayOnly?: boolean;
  init: (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, pixelMode: boolean, holidayMode: boolean) => void;
  animate?: (ctx: CanvasRenderingContext2D, time: number, pixelMode: boolean, holidayMode: boolean) => void;
  resize?: (canvas: HTMLCanvasElement) => void;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function resizeCanvas(canvas: HTMLCanvasElement): void {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(c1: string, c2: string, t: number): string {
  // Simple hex lerp
  const r1 = parseInt(c1.slice(1, 3), 16);
  const g1 = parseInt(c1.slice(3, 5), 16);
  const b1 = parseInt(c1.slice(5, 7), 16);
  const r2 = parseInt(c2.slice(1, 3), 16);
  const g2 = parseInt(c2.slice(3, 5), 16);
  const b2 = parseInt(c2.slice(5, 7), 16);
  const r = Math.round(lerp(r1, r2, t));
  const g = Math.round(lerp(g1, g2, t));
  const b = Math.round(lerp(b1, b2, t));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(2, '0')}`;
}

// ============================================
// GRADIENT BACKGROUNDS (NORMAL MODE)
// ============================================

const gradient1: BackgroundConfig = {
  id: 'gradient-1',
  name: { pl: 'Ocean Depths', en: 'Ocean Depths' },
  init(canvas, ctx) {
    resizeCanvas(canvas);
    drawGradient(ctx, canvas, ['#0f172a', '#1e3a5f', '#0c4a6e', '#06b6d4']);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (holidayMode) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (Math.sin(time * 0.0003) + 1) / 2;
    drawGradient(ctx, canvas, [
      lerpColor('#0f172a', '#1e1b4b', t),
      lerpColor('#1e3a5f', '#312e81', t),
      lerpColor('#0c4a6e', '#1e40af', t),
      lerpColor('#06b6d4', '#818cf8', t),
    ]);
  },
  resize(canvas) { resizeCanvas(canvas); },
};

const gradient2: BackgroundConfig = {
  id: 'gradient-2',
  name: { pl: 'Forest Dawn', en: 'Forest Dawn' },
  init(canvas, ctx) {
    resizeCanvas(canvas);
    drawGradient(ctx, canvas, ['#0f172a', '#14532d', '#166534', '#22c55e']);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (holidayMode) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (Math.sin(time * 0.0002) + 1) / 2;
    drawGradient(ctx, canvas, [
      lerpColor('#0f172a', '#1a2e1a', t),
      lerpColor('#14532d', '#166534', t),
      lerpColor('#166534', '#15803d', t),
      lerpColor('#22c55e', '#4ade80', t),
    ]);
  },
  resize(canvas) { resizeCanvas(canvas); },
};

const gradient3: BackgroundConfig = {
  id: 'gradient-3',
  name: { pl: 'Sunset Ember', en: 'Sunset Ember' },
  init(canvas, ctx) {
    resizeCanvas(canvas);
    drawGradient(ctx, canvas, ['#1c1917', '#7c2d12', '#9a3412', '#ea580c']);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (holidayMode) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (Math.sin(time * 0.00025) + 1) / 2;
    drawGradient(ctx, canvas, [
      lerpColor('#1c1917', '#3d1a1a', t),
      lerpColor('#7c2d12', '#991b1b', t),
      lerpColor('#9a3412', '#dc2626', t),
      lerpColor('#ea580c', '#f97316', t),
    ]);
  },
  resize(canvas) { resizeCanvas(canvas); },
};

const gradient4: BackgroundConfig = {
  id: 'gradient-4',
  name: { pl: 'Midnight Purple', en: 'Midnight Purple' },
  init(canvas, ctx) {
    resizeCanvas(canvas);
    drawGradient(ctx, canvas, ['#0f172a', '#312e81', '#581c87', '#a855f7']);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (holidayMode) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = (Math.sin(time * 0.00015) + 1) / 2;
    drawGradient(ctx, canvas, [
      lerpColor('#0f172a', '#1e1b4b', t),
      lerpColor('#312e81', '#4c1d95', t),
      lerpColor('#581c87', '#7e22ce', t),
      lerpColor('#a855f7', '#c084fc', t),
    ]);
  },
  resize(canvas) { resizeCanvas(canvas); },
};

function drawGradient(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, colors: string[]): void {
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  colors.forEach((color, i) => {
    gradient.addColorStop(i / (colors.length - 1), color);
  });
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// ============================================
// GRID BACKGROUND
// ============================================

const gridBg: BackgroundConfig = {
  id: 'grid',
  name: { pl: 'Siatka', en: 'Grid' },
  init(canvas, ctx) {
    resizeCanvas(canvas);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    // Draw base gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Grid lines
    const spacing = pixelMode ? 32 : 40;
    const offsetX = (time * 0.01) % spacing;
    const offsetY = (time * 0.005) % spacing;

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
    ctx.lineWidth = pixelMode ? 2 : 1;

    for (let x = -spacing + offsetX; x < w + spacing; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = -spacing + offsetY; y < h + spacing; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Accent lines
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.15)';
    ctx.lineWidth = pixelMode ? 3 : 1.5;
    const accentX = (Math.sin(time * 0.0002) * w * 0.3) + w / 2;
    ctx.beginPath();
    ctx.moveTo(accentX, 0);
    ctx.lineTo(accentX, h);
    ctx.stroke();
  },
  resize(canvas) { resizeCanvas(canvas); },
};

// ============================================
// DOTS BACKGROUND
// ============================================

const dotsBg: BackgroundConfig = {
  id: 'dots',
  name: { pl: 'Kropki', en: 'Dots' },
  init(canvas, ctx) {
    resizeCanvas(canvas);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h));
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const spacing = pixelMode ? 24 : 30;
    const radius = pixelMode ? 2 : 1.5;

    for (let x = 0; x < w; x += spacing) {
      for (let y = 0; y < h; y += spacing) {
        const dx = x - w / 2;
        const dy = y - h / 2;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const wave = Math.sin(dist * 0.02 - time * 0.001) * 0.5 + 0.5;
        const alpha = 0.05 + wave * 0.1;

        ctx.fillStyle = `rgba(34, 211, 238, ${alpha})`;
        ctx.beginPath();
        if (pixelMode) {
          ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        } else {
          ctx.arc(x, y, radius * wave, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  },
  resize(canvas) { resizeCanvas(canvas); },
};

// ============================================
// WAVES BACKGROUND
// ============================================

const wavesBg: BackgroundConfig = {
  id: 'waves',
  name: { pl: 'Fale', en: 'Waves' },
  init(canvas, ctx) {
    resizeCanvas(canvas);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#111827');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const waveCount = 5;
    const baseAmplitude = h * 0.08;

    for (let i = 0; i < waveCount; i++) {
      const phase = time * 0.0003 + i * 1.2;
      const amplitude = baseAmplitude * (0.5 + i * 0.15);
      const frequency = 0.008 + i * 0.002;
      const yOffset = h * (0.3 + i * 0.12);
      const alpha = 0.03 + i * 0.015;

      ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
      ctx.lineWidth = pixelMode ? 3 : 2;
      ctx.lineCap = 'round';

      ctx.beginPath();
      for (let x = 0; x <= w; x += pixelMode ? 4 : 2) {
        const y = yOffset + Math.sin(x * frequency + phase) * amplitude;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  },
  resize(canvas) { resizeCanvas(canvas); },
};

// ============================================
// PARTICLES BACKGROUND
// ============================================

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

const particlesBg: BackgroundConfig = {
  id: 'particles',
  name: { pl: 'Cząsteczki', en: 'Particles' },
  init(canvas, ctx) {
    resizeCanvas(canvas);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Initialize particles on first frame
    if (!this.particles) {
      this.particles = Array.from({ length: pixelMode ? 30 : 60 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: pixelMode ? Math.random() * 3 + 2 : Math.random() * 2 + 1,
        alpha: Math.random() * 0.3 + 0.1,
        color: Math.random() > 0.5 ? '#22d3ee' : '#a855f7',
      }));
    }

    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      // Wrap around
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      // Mouse attraction would go here

      ctx.fillStyle = p.color.replace(')', `, ${p.alpha})`).replace('rgb', 'rgba');
      if (pixelMode) {
        ctx.fillRect(p.x, p.y, p.size, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Draw connections
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(this.particles[i].x, this.particles[i].y);
          ctx.lineTo(this.particles[j].x, this.particles[j].y);
          ctx.stroke();
        }
      }
    }
  },
  resize(canvas) { resizeCanvas(canvas); this.particles = undefined; },
} as BackgroundConfig & { particles?: Particle[] };

// ============================================
// NOISE BACKGROUND
// ============================================

const noiseBg: BackgroundConfig = {
  id: 'noise',
  name: { pl: 'Ziarno', en: 'Film Grain' },
  init(canvas, ctx) {
    resizeCanvas(canvas);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#111827');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Generate noise
    const imageData = ctx.createImageData(w, h);
    const data = imageData.data;
    const seed = Math.floor(time * 0.01);

    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.sin((i + seed) * 12.9898) * 43758.5453) % 1;
      const val = Math.floor(noise * 30);
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
      data[i + 3] = 15;
    }

    ctx.putImageData(imageData, 0, 0);
  },
  resize(canvas) { resizeCanvas(canvas); },
};

// ============================================
// PIXEL MODE BACKGROUNDS
// ============================================

const pixelGradient: BackgroundConfig = {
  id: 'pixel-gradient',
  name: { pl: 'Pikselowy Gradient', en: 'Pixel Gradient' },
  pixelOnly: true,
  init(canvas, ctx) {
    resizeCanvas(canvas);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (!pixelMode || holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    const blockSize = 8;
    const colors = [
      '#1a1a2e', '#16213e', '#0f3460', '#533483',
      '#e94560', '#ff6b6b', '#00ff88', '#00cc6a',
    ];

    for (let y = 0; y < h; y += blockSize) {
      for (let x = 0; x < w; x += blockSize) {
        const noise = Math.sin(x * 0.01 + time * 0.0005) * Math.cos(y * 0.01 + time * 0.0003);
        const idx = Math.floor((noise + 1) * 0.5 * (colors.length - 1));
        ctx.fillStyle = colors[Math.max(0, Math.min(colors.length - 1, idx))];
        ctx.fillRect(x, y, blockSize, blockSize);
      }
    }
  },
  resize(canvas) { resizeCanvas(canvas); },
};

const pixelGrid: BackgroundConfig = {
  id: 'pixel-grid',
  name: { pl: 'Pikselowa Siatka', en: 'Pixel Grid' },
  pixelOnly: true,
  init(canvas, ctx) {
    resizeCanvas(canvas);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (!pixelMode || holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, w, h);

    const gridSize = 16;
    const lineColor = '#00ff88';

    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1;

    const offset = Math.floor(time * 0.02) % gridSize;

    for (let x = -gridSize + offset; x < w + gridSize; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = -gridSize + offset; y < h + gridSize; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Scanlines
    ctx.fillStyle = 'rgba(0, 255, 136, 0.02)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 2);
    }
  },
  resize(canvas) { resizeCanvas(canvas); },
};

const pixelStars: BackgroundConfig = {
  id: 'pixel-stars',
  name: { pl: 'Pikselowe Gwiazdy', en: 'Pixel Stars' },
  pixelOnly: true,
  init(canvas, ctx) {
    resizeCanvas(canvas);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (!pixelMode || holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, w, h);

    if (!this.stars) {
      this.stars = Array.from({ length: 200 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 3 + 1,
        speed: Math.random() * 0.5 + 0.1,
        twinkle: Math.random() * Math.PI * 2,
        color: Math.random() > 0.7 ? '#00ff88' : '#ffffff',
      }));
    }

    this.stars.forEach(s => {
      s.y += s.speed;
      if (s.y > h) s.y = 0;

      const alpha = 0.3 + Math.sin(time * 0.005 + s.twinkle) * 0.7;
      ctx.fillStyle = s.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
      ctx.fillRect(s.x, s.y, s.size, s.size);
    });
  },
  resize(canvas) { resizeCanvas(canvas); this.stars = undefined; },
} as BackgroundConfig & { stars?: any[] };

const pixelTerrain: BackgroundConfig = {
  id: 'pixel-terrain',
  name: { pl: 'Pikselowy Terren', en: 'Pixel Terrain' },
  pixelOnly: true,
  init(canvas, ctx) {
    resizeCanvas(canvas);
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (!pixelMode || holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.6);
    skyGrad.addColorStop(0, '#0a0a2e');
    skyGrad.addColorStop(1, '#1a1a4e');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Stars
    if (!this.stars) {
      this.stars = Array.from({ length: 100 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.6,
        size: Math.random() * 2 + 1,
      }));
    }
    ctx.fillStyle = '#ffffff';
    this.stars.forEach(s => ctx.fillRect(s.x, s.y, s.size, s.size));

    // Mountains (layers)
    const layers = [
      { color: '#1a1a3e', height: h * 0.4, speed: 0.02, detail: 0.005 },
      { color: '#16213e', height: h * 0.35, speed: 0.04, detail: 0.008 },
      { color: '#0f3460', height: h * 0.3, speed: 0.06, detail: 0.012 },
      { color: '#533483', height: h * 0.25, speed: 0.08, detail: 0.015 },
    ];

    layers.forEach(layer => {
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) {
        const noise = Math.sin((x + time * layer.speed) * layer.detail) * layer.height * 0.3;
        const y = h - layer.height + noise;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    });

    // Ground
    ctx.fillStyle = '#0a0a1e';
    ctx.fillRect(0, h * 0.75, w, h * 0.25);

    // Pixel grass tufts
    ctx.fillStyle = '#00ff88';
    for (let x = 0; x < w; x += 8) {
      const h2 = Math.sin(x * 0.1 + time * 0.001) * 4 + 4;
      ctx.fillRect(x, h * 0.75 - h2, 4, h2);
    }
  },
  resize(canvas) { resizeCanvas(canvas); this.stars = undefined; },
} as BackgroundConfig & { stars?: any[] };

// ============================================
// HOLIDAY BACKGROUNDS
// ============================================

const holidaySnow: BackgroundConfig = {
  id: 'holiday-snow',
  name: { pl: 'Świąteczny Śnieg', en: 'Holiday Snow' },
  holidayOnly: true,
  init(canvas, ctx) {
    resizeCanvas(canvas);
    this.snowflakes = Array.from({ length: 150 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1,
      speed: Math.random() * 1 + 0.5,
      sway: Math.random() * 0.5 + 0.2,
      angle: Math.random() * Math.PI * 2,
    }));
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (!holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    // Night sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0d1b0d');
    grad.addColorStop(0.5, '#1a2e1a');
    grad.addColorStop(1, '#0d1b0d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Snowflakes
    ctx.fillStyle = '#fff8e7';
    this.snowflakes!.forEach(flake => {
      flake.y += flake.speed;
      flake.x += Math.sin(flake.angle + time * 0.001) * flake.sway;
      flake.angle += 0.01;

      if (flake.y > h) {
        flake.y = -10;
        flake.x = Math.random() * w;
      }
      if (flake.x < 0) flake.x = w;
      if (flake.x > w) flake.x = 0;

      const size = pixelMode ? Math.max(2, flake.size) : flake.size;
      if (pixelMode) {
        ctx.fillRect(flake.x, flake.y, size, size);
      } else {
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  },
  resize(canvas) { resizeCanvas(canvas); this.snowflakes = undefined; },
} as BackgroundConfig & { snowflakes?: any[] };

const holidayLights: BackgroundConfig = {
  id: 'holiday-lights',
  name: { pl: 'Świąteczne Światełka', en: 'Holiday Lights' },
  holidayOnly: true,
  init(canvas, ctx) {
    resizeCanvas(canvas);
    this.lights = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.7,
      color: ['#dc2626', '#16a34a', '#ea580c', '#ffd700', '#ffffff'][Math.floor(Math.random() * 5)],
      phase: Math.random() * Math.PI * 2,
      size: Math.random() * 4 + 3,
    }));
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (!holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    // Dark cozy background
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h));
    grad.addColorStop(0, '#1a2e1a');
    grad.addColorStop(1, '#081808');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Pine tree silhouette
    ctx.fillStyle = '#061806';
    const treeX = w / 2;
    const treeY = h * 0.7;
    ctx.beginPath();
    ctx.moveTo(treeX, treeY * 0.2);
    ctx.lineTo(treeX - 80, treeY);
    ctx.lineTo(treeX + 80, treeY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(treeX, treeY * 0.35);
    ctx.lineTo(treeX - 100, treeY + 40);
    ctx.lineTo(treeX + 100, treeY + 40);
    ctx.closePath();
    ctx.fill();

    // Lights
    this.lights!.forEach(light => {
      const alpha = 0.5 + Math.sin(time * 0.003 + light.phase) * 0.5;
      ctx.fillStyle = light.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
      if (pixelMode) {
        ctx.fillRect(light.x, light.y, light.size, light.size);
      } else {
        ctx.beginPath();
        ctx.arc(light.x, light.y, light.size, 0, Math.PI * 2);
        ctx.fill();
        // Glow
        const glow = ctx.createRadialGradient(light.x, light.y, 0, light.x, light.y, light.size * 3);
        glow.addColorStop(0, light.color.replace(')', `, ${alpha * 0.3})`).replace('rgb', 'rgba'));
        glow.addColorStop(1, light.color.replace(')', ', 0)').replace('rgb', 'rgba'));
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(light.x, light.y, light.size * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  },
  resize(canvas) { resizeCanvas(canvas); this.lights = undefined; },
} as BackgroundConfig & { lights?: any[] };

const holidayTree: BackgroundConfig = {
  id: 'holiday-tree',
  name: { pl: 'Choinka', en: 'Christmas Tree' },
  holidayOnly: true,
  init(canvas, ctx) {
    resizeCanvas(canvas);
    this.ornaments = Array.from({ length: 30 }, () => ({
      x: 0, y: 0,
      color: ['#dc2626', '#ffd700', '#16a34a', '#ea580c', '#ffffff', '#a855f7'][Math.floor(Math.random() * 6)],
      size: Math.random() * 6 + 4,
      angle: Math.random() * Math.PI * 2,
    }));
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (!holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    // Gradient background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#1a0a0a');
    grad.addColorStop(0.5, '#2d0f0f');
    grad.addColorStop(1, '#1a0a0a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Draw tree
    const cx = w / 2;
    const baseY = h * 0.85;
    const treeHeight = h * 0.6;
    const layers = 6;

    for (let i = 0; i < layers; i++) {
      const layerY = baseY - (i / layers) * treeHeight;
      const layerWidth = (treeHeight * 0.6) * (1 - i * 0.12);
      const color = pixelMode ? '#166534' : '#0d2e0d';

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(cx, layerY);
      ctx.lineTo(cx - layerWidth, baseY - (i - 1) * (treeHeight / layers) + 10);
      ctx.lineTo(cx + layerWidth, baseY - (i - 1) * (treeHeight / layers) + 10);
      ctx.closePath();
      ctx.fill();
    }

    // Trunk
    ctx.fillStyle = '#431a0a';
    ctx.fillRect(cx - 12, baseY, 24, 30);

    // Ornaments
    this.ornaments!.forEach((ornament, i) => {
      const layer = Math.floor(i / 5);
      const posInLayer = i % 5;
      const layerY = baseY - (layer / layers) * treeHeight;
      const layerWidth = (treeHeight * 0.6) * (1 - layer * 0.12);
      ornament.x = cx + (posInLayer - 2) * (layerWidth * 0.3);
      ornament.y = layerY + Math.sin(time * 0.002 + ornament.angle) * 10;

      const alpha = 0.7 + Math.sin(time * 0.005 + ornament.angle) * 0.3;
      ctx.fillStyle = ornament.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');

      if (pixelMode) {
        ctx.fillRect(ornament.x, ornament.y, ornament.size, ornament.size);
      } else {
        ctx.beginPath();
        ctx.arc(ornament.x, ornament.y, ornament.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Star on top
    const starY = baseY - treeHeight + 10;
    ctx.fillStyle = '#ffd700';
    drawStar(ctx, cx, starY, 15, pixelMode);
  },
  resize(canvas) { resizeCanvas(canvas); },
} as BackgroundConfig & { ornaments?: any[] };

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, pixelMode: boolean): void {
  if (pixelMode) {
    ctx.fillRect(cx - size/2, cy - size/2, size, size);
    return;
  }
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
    const x = cx + Math.cos(angle) * size;
    const y = cy + Math.sin(angle) * size;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    const innerAngle = ((i + 0.5) * 4 * Math.PI / 5) - Math.PI / 2;
    ctx.lineTo(cx + Math.cos(innerAngle) * size * 0.4, cy + Math.sin(innerAngle) * size * 0.4);
  }
  ctx.closePath();
  ctx.fill();
}

const holidayFireplace: BackgroundConfig = {
  id: 'holiday-fireplace',
  name: { pl: 'Kominek', en: 'Fireplace' },
  holidayOnly: true,
  init(canvas, ctx) {
    resizeCanvas(canvas);
    this.embers = Array.from({ length: 40 }, () => ({
      x: 0, y: 0,
      vx: (Math.random() - 0.5) * 0.5,
      vy: -Math.random() * 2 - 1,
      life: Math.random() * 100 + 50,
      maxLife: 150,
      size: Math.random() * 4 + 2,
      color: ['#ff6b00', '#ff9900', '#ffcc00', '#ff3300'][Math.floor(Math.random() * 4)],
    }));
  },
  animate(ctx, time, pixelMode, holidayMode) {
    if (!holidayMode) return;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    // Room gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1a0a0a');
    grad.addColorStop(0.4, '#2d0f0f');
    grad.addColorStop(1, '#1a0a0a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fireplace structure
    const fw = w * 0.4;
    const fx = (w - fw) / 2;
    const fy = h * 0.4;
    const fh = h * 0.5;

    // Mantel
    ctx.fillStyle = '#3d1a0a';
    ctx.fillRect(fx - 20, fy - 10, fw + 40, 15);

    // Firebox
    ctx.fillStyle = '#0a0300';
    ctx.fillRect(fx, fy, fw, fh);

    // Fire
    const fireCx = w / 2;
    const fireCy = fy + fh - 20;

    // Fire base
    const fireGrad = ctx.createRadialGradient(fireCx, fireCy, 0, fireCx, fireCy, fw * 0.4);
    fireGrad.addColorStop(0, '#fff8e7');
    fireGrad.addColorStop(0.2, '#ffcc00');
    fireGrad.addColorStop(0.5, '#ff6600');
    fireGrad.addColorStop(0.8, '#cc2200');
    fireGrad.addColorStop(1, '#0a0300');

    ctx.fillStyle = fireGrad;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const x = fx + (i / 10) * fw;
      const wave = Math.sin(time * 0.01 + i) * 15;
      const y = fy + fh - 20 + wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(fx + fw, fy + fh);
    ctx.lineTo(fx, fy + fh);
    ctx.closePath();
    ctx.fill();

    // Embers
    this.embers!.forEach(e => {
      e.x += e.vx;
      e.y += e.vy;
      e.life--;
      e.vy -= 0.02; // gravity

      if (e.life <= 0 || e.y < fy) {
        e.x = fireCx + (Math.random() - 0.5) * fw * 0.5;
        e.y = fireCy;
        e.vx = (Math.random() - 0.5) * 0.5;
        e.vy = -Math.random() * 2 - 1;
        e.life = e.maxLife;
      }

      const alpha = e.life / e.maxLife;
      ctx.fillStyle = e.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
      if (pixelMode) {
        ctx.fillRect(e.x, e.y, e.size, e.size);
      } else {
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Stockings
    const stockingY = fy - 15;
    ['#dc2626', '#16a34a', '#ffd700'].forEach((color, i) => {
      const sx = fx + (i + 0.5) * (fw / 3) - 15;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(sx, stockingY);
      ctx.lineTo(sx + 30, stockingY);
      ctx.lineTo(sx + 30, stockingY + 40);
      ctx.quadraticCurveTo(sx + 30, stockingY + 50, sx + 15, stockingY + 50);
      ctx.quadraticCurveTo(sx, stockingY + 50, sx, stockingY + 40);
      ctx.closePath();
      ctx.fill();
    });
  },
  resize(canvas) { resizeCanvas(canvas); },
} as BackgroundConfig & { embers?: any[] };

// ============================================
// EXPORT ALL BACKGROUNDS
// ============================================

export const backgrounds: BackgroundConfig[] = [
  gradient1, gradient2, gradient3, gradient4,
  gridBg, dotsBg, wavesBg, particlesBg, noiseBg,
  pixelGradient, pixelGrid, pixelStars, pixelTerrain,
  holidaySnow, holidayLights, holidayTree, holidayFireplace,
];

export function getBackground(id: BackgroundId): BackgroundConfig | undefined {
  return backgrounds.find(b => b.id === id);
}

export function getBackgroundsForMode(pixelMode: boolean, holidayMode: boolean): BackgroundConfig[] {
  return backgrounds.filter(b => {
    if (b.pixelOnly && !pixelMode) return false;
    if (b.holidayOnly && !holidayMode) return false;
    if (b.pixelOnly && holidayMode) return false; // Pixel holiday handled separately
    if (b.holidayOnly && pixelMode) return false;
    return true;
  });
}