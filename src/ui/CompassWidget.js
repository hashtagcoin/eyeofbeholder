// Authentic Eye of the Beholder Rotating Marbled Obsidian Glass Dome Compass
// Composites our Nano Banana sculpted housing with smooth 3D-projected golden calligraphic N/E/S/W letters

export class CompassWidget {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.img = new Image();
    this.imgLoaded = false;
    this.img.onload = () => {
      this.imgLoaded = true;
    };
    this.img.src = '/assets/ui/compass_dome.png';
  }

  // yaw = Three.js camera yaw where 0=North, -PI/2=East, PI=South, +PI/2=West
  render(yaw) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!this.imgLoaded) return;

    // Draw the Nano Banana obsidian dome & silver-gold bezel fitted cleanly
    const drawH = h * 0.98;
    const aspect = this.img.width / this.img.height;
    const drawW = Math.min(w * 0.96, drawH * aspect);
    const ox = (w - drawW) / 2;
    const oy = h - drawH + 2;

    ctx.drawImage(this.img, ox, oy, drawW, drawH);

    // Clip to the dark marbled glass dome interior so rotating letters live INSIDE the glass sphere!
    const cx = w / 2;
    const cy = oy + drawH * 0.56;
    const rx = drawW * 0.37;
    const ry = drawH * 0.43;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy - drawH * 0.04, rx, ry, 0, Math.PI, 0, false);
    ctx.quadraticCurveTo(cx, cy + drawH * 0.14, cx - rx, cy - drawH * 0.04);
    ctx.closePath();
    ctx.clip();

    // Heading in radians: 0=N, +PI/2=E, PI=S, -PI/2=W
    const heading = -yaw;

    const markers = [
      { label: 'N', angle: 0, major: true },
      { label: 'NE', angle: Math.PI / 4, major: false },
      { label: 'E', angle: Math.PI / 2, major: true },
      { label: 'SE', angle: (3 * Math.PI) / 4, major: false },
      { label: 'S', angle: Math.PI, major: true },
      { label: 'SW', angle: (5 * Math.PI) / 4, major: false },
      { label: 'W', angle: (3 * Math.PI) / 2, major: true },
      { label: 'NW', angle: (7 * Math.PI) / 4, major: false }
    ];

    for (const m of markers) {
      let rel = m.angle - heading;
      while (rel > Math.PI) rel -= Math.PI * 2;
      while (rel < -Math.PI) rel += Math.PI * 2;

      // Only draw front hemisphere of the dome (-95 deg .. +95 deg)
      if (Math.abs(rel) > Math.PI * 0.54) continue;

      const sinA = Math.sin(rel);
      const cosA = Math.cos(rel);
      const x = cx + sinA * (rx * 0.88);
      // Curved latitude arc across dome surface
      const y = cy - drawH * 0.05 + (1 - cosA) * (drawH * 0.14);

      const scaleX = Math.max(0.24, cosA);
      const scaleY = 0.72 + cosA * 0.28;
      const alpha = Math.min(1, Math.max(0, (cosA + 0.1) * 1.15));

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scaleX, scaleY);
      ctx.globalAlpha = alpha;

      if (m.major) {
        // Ornate gleaming gold 16-bit fantasy serif letter (matching Shots 1, 4, 7, 8!)
        ctx.font = '900 44px Georgia, "Times New Roman", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Crisp dark outline + subtle outer glow
        ctx.shadowColor = 'rgba(255, 200, 50, 0.55)';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#1b0f02';
        ctx.strokeText(m.label, 0, 0);

        // Metallic gold vertical gradient fill
        const grad = ctx.createLinearGradient(0, -22, 0, 22);
        grad.addColorStop(0, '#fff9c4');
        grad.addColorStop(0.35, '#ffd748');
        grad.addColorStop(0.65, '#d48d14');
        grad.addColorStop(1, '#fff099');
        ctx.fillStyle = grad;
        ctx.fillText(m.label, 0, 0);
      } else {
        // Golden minor diamond tick mark between cardinals (exact detail from Shots 1, 4, 7!)
        ctx.fillStyle = '#f2c144';
        ctx.strokeStyle = '#1d1002';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 7);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    // Subtle specular glass sheen painted OVER letters so they sit physically inside the glass dome
    const sheen = ctx.createRadialGradient(
      cx - rx * 0.35,
      cy - ry * 0.52,
      6,
      cx - rx * 0.2,
      cy - ry * 0.3,
      rx * 0.72
    );
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    sheen.addColorStop(0.45, 'rgba(210, 225, 255, 0.06)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - rx, cy - ry - 30, rx * 2, ry * 2);

    ctx.restore();
  }
}
