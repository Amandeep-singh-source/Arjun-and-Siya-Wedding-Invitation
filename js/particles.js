/**
 * Ambient Botanical Petals & Champagne-Gold Shimmer Particles
 * Renders soft falling rose/lavender petals and delicate golden dust.
 */
(function () {
  'use strict';

  class PetalParticleEngine {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.petals = [];
      this.sparkles = [];
      this.rafId = null;
      this.active = true;
      this.mode = 'envelope'; // 'envelope' | 'invitation'
      this.width = 0;
      this.height = 0;

      this.petalColors = [
        'rgba(222, 162, 173, 0.55)', // Muted rose
        'rgba(235, 193, 200, 0.50)', // Soft blush
        'rgba(184, 165, 210, 0.52)', // Pastel lavender
        'rgba(213, 198, 232, 0.48)', // Light lilac
        'rgba(245, 234, 214, 0.55)'  // Ivory petal
      ];

      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.seed();
      this.loop();
    }

    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    seed() {
      const isMobile = this.width < 640;
      const petalCount = isMobile ? 16 : 26;
      const sparkleCount = isMobile ? 22 : 38;

      this.petals = Array.from({ length: petalCount }, () => this.createPetal(true));
      this.sparkles = Array.from({ length: sparkleCount }, () => this.createSparkle(true));
    }

    createPetal(randomY = false) {
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : -20 - Math.random() * 60,
        size: 5 + Math.random() * 7,
        speedY: 0.35 + Math.random() * 0.65,
        speedX: (Math.random() - 0.5) * 0.45,
        swayAmp: 0.4 + Math.random() * 0.7,
        swayFreq: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        tilt: Math.random() * Math.PI,
        tiltSpeed: 0.015 + Math.random() * 0.02,
        color: this.petalColors[Math.floor(Math.random() * this.petalColors.length)]
      };
    }

    createSparkle(randomY = false) {
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : this.height + 10,
        r: 0.9 + Math.random() * 2.1,
        speedY: -(0.12 + Math.random() * 0.35),
        speedX: (Math.random() - 0.5) * 0.2,
        alphaBase: 0.2 + Math.random() * 0.45,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.02 + Math.random() * 0.04,
        isLavender: Math.random() > 0.68
      };
    }

    burstCelebration() {
      for (let i = 0; i < 18; i++) {
        const p = this.createPetal(false);
        p.x = this.width * (0.2 + Math.random() * 0.6);
        p.y = this.height * (0.2 + Math.random() * 0.35);
        p.speedY = 0.6 + Math.random() * 1.1;
        p.speedX = (Math.random() - 0.5) * 1.8;
        this.petals.push(p);
        if (this.petals.length > 44) this.petals.shift();
      }
    }

    setMode(mode) {
      this.mode = mode;
    }

    drawPetal(p) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.max(0.32, Math.abs(Math.cos(p.tilt))));

      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(
        p.size * 0.95, -p.size * 0.55,
        p.size * 0.85, p.size * 0.75,
        0, p.size
      );
      ctx.bezierCurveTo(
        -p.size * 0.85, p.size * 0.75,
        -p.size * 0.95, -p.size * 0.55,
        0, -p.size
      );
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    }

    drawSparkle(s) {
      const ctx = this.ctx;
      const alpha = s.alphaBase * (0.45 + 0.55 * Math.sin(s.twinklePhase));
      if (alpha <= 0.03) return;

      ctx.save();
      const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 2.6);
      if (s.isLavender) {
        grad.addColorStop(0, `rgba(218, 198, 244, ${alpha})`);
        grad.addColorStop(0.5, `rgba(176, 152, 212, ${alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(176, 152, 212, 0)');
      } else {
        grad.addColorStop(0, `rgba(255, 244, 210, ${alpha})`);
        grad.addColorStop(0.5, `rgba(212, 175, 106, ${alpha * 0.5})`);
        grad.addColorStop(1, 'rgba(212, 175, 106, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    loop() {
      if (!this.active) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Draw sparkles
      for (const s of this.sparkles) {
        s.y += s.speedY;
        s.x += s.speedX;
        s.twinklePhase += s.twinkleSpeed;
        if (s.y < -15) {
          s.y = this.height + 15;
          s.x = Math.random() * this.width;
        }
        this.drawSparkle(s);
      }

      // Draw falling petals (fewer during closed envelope, fuller after opening)
      const activePetals = this.mode === 'envelope'
        ? this.petals.slice(0, Math.floor(this.petals.length * 0.45))
        : this.petals;

      for (const p of activePetals) {
        p.phase += p.swayFreq;
        p.x += p.speedX + Math.sin(p.phase) * p.swayAmp;
        p.y += p.speedY;
        p.rot += p.rotSpeed;
        p.tilt += p.tiltSpeed;

        if (p.y > this.height + 25 || p.x < -35 || p.x > this.width + 35) {
          Object.assign(p, this.createPetal(false));
        }
        this.drawPetal(p);
      }

      this.rafId = requestAnimationFrame(() => this.loop());
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.WeddingParticles = new PetalParticleEngine('ambient-canvas');
  });
})();
