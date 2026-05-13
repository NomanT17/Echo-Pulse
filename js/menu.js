export default class Menu {
  constructor(canvas, ctx, onStart) {
    this.canvas  = canvas;
    this.ctx     = ctx;
    this.onStart = onStart;
    this.screen  = 'main';
    this.rings   = [];
    this.ringTimer = 0;
    this.volume    = 0.7;
    this.pingRadius = 1.0;
    this.buttons = [];
    this.mouse = { x: 0, y: 0 };
    this._onMouseMove  = e => { this.mouse.x = e.clientX; this.mouse.y = e.clientY; };
    this._onMouseClick = e => this._handleClick(e.clientX, e.clientY);
    canvas.addEventListener('mousemove',  this._onMouseMove);
    canvas.addEventListener('click',      this._onMouseClick);
    this._spawnRing();
  }

  update(dt) {
    this.ringTimer += dt;
    if (this.ringTimer > 1.8) {
      this.ringTimer = 0;
      this._spawnRing();
    }
    for (const r of this.rings) {
      r.radius += r.speed * dt;
      r.alpha   = Math.max(0, 1 - r.radius / r.maxRadius);
    }
    this.rings = this.rings.filter(r => r.alpha > 0);
  }

  draw() {
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;
    const cx = W / 2;
    ctx.fillStyle = '#000008';
    ctx.fillRect(0, 0, W, H);
    for (const r of this.rings) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, H * 0.38, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(80, 160, 255, ${r.alpha * 0.35})`;
      ctx.lineWidth   = 1.5;
      ctx.stroke();
      ctx.restore();
    }
    if      (this.screen === 'main')       this._drawMain();
    else if (this.screen === 'howtoplay')  this._drawHowToPlay();
    else if (this.screen === 'settings')   this._drawSettings();
  }

  destroy() {
    this.canvas.removeEventListener('mousemove',  this._onMouseMove);
    this.canvas.removeEventListener('click',      this._onMouseClick);
  }

  _drawMain() {
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;
    const cx = W / 2;

    this.buttons = [];
    ctx.save();
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(100, 180, 255, 0.8)';
    ctx.shadowBlur  = 40;
    ctx.fillStyle   = 'rgba(100, 180, 255, 0.15)';
    ctx.font        = `bold ${Math.floor(H * 0.14)}px monospace`;
    ctx.fillText('ECHO', cx, H * 0.22);
    ctx.fillText('PULSE', cx, H * 0.36);
    ctx.shadowBlur  = 18;
    ctx.shadowColor = '#64b4ff';
    ctx.fillStyle   = '#c8e8ff';
    ctx.font        = `bold ${Math.floor(H * 0.13)}px monospace`;
    ctx.fillText('ECHO',  cx, H * 0.22);
    ctx.fillText('PULSE', cx, H * 0.36);
    ctx.restore();
    ctx.save();
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle    = 'rgba(140, 180, 220, 0.65)';
    ctx.font         = `${Math.floor(H * 0.024)}px monospace`;
    ctx.fillText('navigate the darkness. every ping reveals a secret.', cx, H * 0.47);
    ctx.restore();
    const btnW  = Math.min(280, W * 0.38);
    const btnH  = Math.floor(H * 0.072);
    const gap   = Math.floor(H * 0.022);
    const startY = H * 0.56;

    const defs = [
      { label: 'START',        color: '#64b4ff', action: 'start'      },
      { label: 'HOW TO PLAY',  color: '#90d490', action: 'howtoplay'  },
      { label: 'SETTINGS',     color: '#d4a840', action: 'settings'   },
    ];

    defs.forEach((def, i) => {
      const bx = cx - btnW / 2;
      const by = startY + i * (btnH + gap);
      this._drawButton(bx, by, btnW, btnH, def.label, def.color, def.action);
    });
  }

  _drawHowToPlay() {
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;
    const cx = W / 2;

    this.buttons = [];

    this._drawScreenTitle('HOW TO PLAY', '#90d490');
    const cardW  = Math.min(560, W * 0.72);
    const cardX  = cx - cardW / 2;
    let   cardY  = H * 0.22;
    const lineH  = Math.floor(H * 0.048);

    const sections = [
      {
        heading: 'OBJECTIVE',
        color:   '#90d490',
        lines:   ['Navigate to the glowing EXIT in each zone.', 'Collect gems to boost your score.'],
      },
      {
        heading: 'CONTROLS',
        color:   '#64b4ff',
        lines:   ['W A S D  /  Arrow Keys — Move', 'SPACE — Emit a sonar ping', 'ENTER — Confirm on screens'],
      },
      {
        heading: 'SONAR PING',
        color:   '#d4a840',
        lines:   ['Press SPACE to send out a ring of light.',
                  'It briefly reveals walls, enemies & gems.',
                  'Each ping costs 20 points — use wisely!'],
      },
      {
        heading: 'ENEMIES',
        color:   '#ff6060',
        lines:   ['Red patrol enemies follow fixed paths.',
                  'Chase enemies activate when your ping hits them.',
                  'Being caught loses 500 points.'],
      },
    ];

    sections.forEach(sec => {
      ctx.save();
      ctx.textAlign    = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle    = sec.color;
      ctx.shadowColor  = sec.color;
      ctx.shadowBlur   = 8;
      ctx.font         = `bold ${Math.floor(H * 0.022)}px monospace`;
      ctx.fillText(sec.heading, cardX, cardY);
      cardY += lineH * 0.75;
      ctx.restore();
      ctx.save();
      ctx.textAlign    = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle    = 'rgba(180, 200, 230, 0.82)';
      ctx.font         = `${Math.floor(H * 0.019)}px monospace`;
      sec.lines.forEach(line => {
        ctx.fillText('  ' + line, cardX, cardY);
        cardY += lineH * 0.72;
      });
      cardY += lineH * 0.4;
      ctx.restore();
    });
    const btnW = Math.min(200, W * 0.28);
    const btnH = Math.floor(H * 0.065);
    this._drawButton(cx - btnW / 2, H * 0.88, btnW, btnH, '← BACK', '#888', 'back');
  }

  _drawSettings() {
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;
    const cx = W / 2;

    this.buttons = [];
    this._drawScreenTitle('SETTINGS', '#d4a840');

    const labelX  = cx - Math.min(260, W * 0.34);
    const valX    = cx + Math.min(260, W * 0.34);
    let   rowY    = H * 0.28;
    const rowGap  = H * 0.115;

    const sliderRow = (label, value, min, max, decreaseAction, increaseAction, displayFn) => {
      ctx.save();
      ctx.textAlign    = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle    = 'rgba(160, 200, 240, 0.85)';
      ctx.font         = `${Math.floor(H * 0.024)}px monospace`;
      ctx.fillText(label, labelX, rowY);
      ctx.restore();
      ctx.save();
      ctx.textAlign    = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle    = '#d4a840';
      ctx.font         = `bold ${Math.floor(H * 0.024)}px monospace`;
      ctx.fillText(displayFn(value), valX, rowY);
      ctx.restore();
      const trackW = Math.min(320, W * 0.42);
      const trackH = 4;
      const trackX = cx - trackW / 2;
      const trackY = rowY + H * 0.035;
      const fill   = ((value - min) / (max - min)) * trackW;

      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(trackX, trackY, trackW, trackH);
      ctx.fillStyle = '#d4a840';
      ctx.shadowColor = '#d4a840';
      ctx.shadowBlur  = 6;
      ctx.fillRect(trackX, trackY, fill, trackH);
      ctx.restore();
      const arrowW = Math.floor(H * 0.052);
      const arrowH = Math.floor(H * 0.052);
      this._drawButton(trackX - arrowW - 10, trackY - arrowH / 2, arrowW, arrowH, '◀', '#888', decreaseAction);
      this._drawButton(trackX + trackW + 10,  trackY - arrowH / 2, arrowW, arrowH, '▶', '#888', increaseAction);

      rowY += rowGap;
    };

    sliderRow(
      'PING VOLUME',
      this.volume, 0, 1,
      'vol_down', 'vol_up',
      v => Math.round(v * 100) + '%'
    );

    sliderRow(
      'PING RADIUS',
      this.pingRadius, 0.5, 1.5,
      'rad_down', 'rad_up',
      v => v === 0.5 ? 'SMALL' : v === 1.5 ? 'LARGE' : 'NORMAL'
    );
    ctx.save();
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle    = 'rgba(120,140,160,0.6)';
    ctx.font         = `${Math.floor(H * 0.018)}px monospace`;
    ctx.fillText('Settings are applied immediately', cx, rowY + H * 0.02);
    ctx.restore();
    const btnW = Math.min(200, W * 0.28);
    const btnH = Math.floor(H * 0.065);
    this._drawButton(cx - btnW / 2, H * 0.88, btnW, btnH, '← BACK', '#888', 'back');
  }

  _drawScreenTitle(text, color) {
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;
    ctx.save();
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle    = color;
    ctx.shadowColor  = color;
    ctx.shadowBlur   = 14;
    ctx.font         = `bold ${Math.floor(H * 0.042)}px monospace`;
    ctx.fillText(text, W / 2, H * 0.115);
    ctx.shadowBlur  = 0;
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth   = 1;
    ctx.beginPath();
    const tw = ctx.measureText(text).width;
    ctx.moveTo(W / 2 - tw / 2, H * 0.148);
    ctx.lineTo(W / 2 + tw / 2, H * 0.148);
    ctx.stroke();
    ctx.restore();
  }

  _drawButton(x, y, w, h, label, color, action) {
    const { ctx, mouse } = this;
    const hovered = mouse.x >= x && mouse.x <= x + w &&
                    mouse.y >= y && mouse.y <= y + h;
    this.buttons.push({ x, y, w, h, action });
    ctx.save();
    ctx.fillStyle = hovered
      ? `rgba(${this._hexToRgb(color)}, 0.18)`
      : 'rgba(255,255,255,0.04)';
    ctx.strokeStyle = hovered ? color : `rgba(${this._hexToRgb(color)}, 0.4)`;
    ctx.lineWidth   = hovered ? 1.5 : 1;
    ctx.shadowColor = color;
    ctx.shadowBlur  = hovered ? 18 : 4;
    const r = 4;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur   = hovered ? 10 : 0;
    ctx.fillStyle    = hovered ? color : `rgba(${this._hexToRgb(color)}, 0.75)`;
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.font         = `bold ${Math.floor(h * 0.42)}px monospace`;
    ctx.fillText(label, x + w / 2, y + h / 2);
    ctx.restore();
    this.canvas.style.cursor = hovered ? 'pointer' : 'default';
  }

  _handleClick(mx, my) {
    for (const btn of this.buttons) {
      if (mx >= btn.x && mx <= btn.x + btn.w &&
          my >= btn.y && my <= btn.y + btn.h) {
        this._doAction(btn.action);
        return;
      }
    }
  }

  _doAction(action) {
    switch (action) {
      case 'start':      this.destroy(); this.onStart(); break;
      case 'howtoplay':  this.screen = 'howtoplay'; break;
      case 'settings':   this.screen = 'settings';  break;
      case 'back':       this.screen = 'main';       break;
      case 'vol_down':   this.volume = Math.max(0,   +(this.volume    - 0.1).toFixed(1)); break;
      case 'vol_up':     this.volume = Math.min(1,   +(this.volume    + 0.1).toFixed(1)); break;
      case 'rad_down':   this.pingRadius = Math.max(0.5, +(this.pingRadius - 0.5).toFixed(1)); break;
      case 'rad_up':     this.pingRadius = Math.min(1.5, +(this.pingRadius + 0.5).toFixed(1)); break;
    }
  }

  _spawnRing() {
    this.rings.push({
      radius:    0,
      maxRadius: Math.max(this.canvas.width, this.canvas.height) * 0.9,
      speed:     180,
      alpha:     1,
    });
  }

  _hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  }
}
