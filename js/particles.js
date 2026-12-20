/**
 * 克制的冬日氛围粒子引擎（适配暖白美术馆画廊，告别廉价满屏白点）
 * 默认静谧状态不干扰视觉；拆封火漆 / 翻开贺卡 / 手动触发时绽放细腻金箔碎屑或轻雪
 */

export class ParticleEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.mode = "snow-gold";
    this.ambientEnabled = false; // 画廊视图默认克制关闭，拆卡视图再开启极轻飘雪
    this.particles = [];
    this.bursts = [];
    this.width = 0;
    this.height = 0;
    this.running = false;
    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.initParticles();
    this.start();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setMode(mode) {
    this.mode = mode;
    this.initParticles();
  }

  setAmbient(enabled) {
    this.ambientEnabled = enabled;
  }

  initParticles() {
    const count = this.width < 720 ? 22 : 34;
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle(true));
    }
  }

  createParticle(randomY = false) {
    const isWarm = this.mode === "warm-lights" || this.mode === "rose-gold";
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : (isWarm ? this.height + 10 : -10),
      r: 1.2 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.45,
      vy: isWarm ? -(0.2 + Math.random() * 0.45) : (0.35 + Math.random() * 0.8),
      alpha: 0.22 + Math.random() * 0.38,
      phase: Math.random() * Math.PI * 2,
      color: this.pickSubtleColor()
    };
  }

  pickSubtleColor() {
    // 适配暖白画廊的高级低饱和金属色，不再用刺眼荧光色
    if (this.mode === "aurora-snow") return Math.random() > 0.4 ? "#8ca5c2" : "#c6a96c";
    if (this.mode === "fireworks") return Math.random() > 0.35 ? "#c59843" : "#8f6d34";
    if (this.mode === "rose-gold") return Math.random() > 0.45 ? "#b87a6b" : "#c8a263";
    return Math.random() > 0.45 ? "#c9a55c" : "#ffffff";
  }

  /** 拆火漆 / 翻页 / 手动点击时的克制金箔/烟花绽放 */
  triggerBurst() {
    const cx = this.width * 0.5;
    const cy = this.height * 0.44;
    const count = this.mode === "fireworks" ? 54 : 34;
    const palette = this.mode === "fireworks"
      ? ["#c89b3c", "#e4be6c", "#9c742d", "#5c4a38"]
      : ["#cfa85b", "#e8cc8c", "#b88c42", "#ffffff"];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const speed = 1.4 + Math.random() * 3.8;
      this.bursts.push({
        x: cx + (Math.random() - 0.5) * 24,
        y: cy + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        life: 1,
        decay: 0.015 + Math.random() * 0.012,
        r: 1.5 + Math.random() * 2.2,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    const tick = () => {
      if (!this.running) return;
      this.updateAndDraw();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  updateAndDraw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    if (this.ambientEnabled) {
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.phase += 0.018;
        p.x += p.vx + Math.sin(p.phase) * 0.25;
        p.y += p.vy;

        const outBottom = p.vy > 0 && p.y > this.height + 12;
        const outTop = p.vy < 0 && p.y < -12;
        if (outBottom || outTop || p.x < -16 || p.x > this.width + 16) {
          this.particles[i] = this.createParticle(false);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha * (0.7 + 0.3 * Math.sin(p.phase));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const f = this.bursts[i];
      f.x += f.vx;
      f.y += f.vy;
      f.vx *= 0.98;
      f.vy = f.vy * 0.98 + 0.04;
      f.life -= f.decay;
      if (f.life <= 0) {
        this.bursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life * 0.85);
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * f.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
