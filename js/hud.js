export default class HUD {
  constructor(ctx, canvas) {
    this.ctx    = ctx;
    this.canvas = canvas;
  }
 
  draw(state) {
    const ctx  = this.ctx;
    const W    = this.canvas.width;
    const zone = state.zone;
 
    const zoneNames = [
      'The Cave', 'Ocean Trench', 'Mine Shaft', 'Haunted Library',
      'Space Station', 'Lava Tunnels', 'The Final Void',
    ];
    ctx.save();
    ctx.textBaseline = 'top';
    ctx.font      = '14px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(100, 200, 255, 0.7)';
    ctx.fillText(`ZONE ${zone + 1} / 7  ·  ${zoneNames[zone] ?? ''}`, 20, 20);
    ctx.font      = '14px monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd700';
    ctx.fillText(`SCORE  ${String(state.score).padStart(7, '0')}`, W - 20, 20);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(100, 200, 255, 0.5)';
    ctx.fillText(`PINGS: ${state.pingsUsed}`, 20, 44);
    const total     = state.collectibles?.length ?? 0;
    const collected = state.collectibles?.filter(c => c.collected).length ?? 0;
    ctx.fillStyle   = (collected === total && total > 0) ? '#ffd700' : 'rgba(100,200,255,0.5)';
    ctx.fillText(`GEMS: ${collected} / ${total}`, 160, 44);
    this._drawCooldownBar(ctx, state, W);
    this._drawLives(ctx, state);
    ctx.restore();
}
  _drawCooldownBar(ctx, state, W) {
    const cooldown    = state.pingCooldown    ?? 0;
    const maxCooldown = state.pingMaxCooldown ?? 0.6;
    const progress    = cooldown / maxCooldown;
    const ready       = progress === 0;
    const barW = 200, barH = 6, barX = 20, barY = 66;
    const fillW = ready ? barW : barW * (1 - progress);
 
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 3);
    ctx.fill();
    if (fillW > 0) {
      ctx.shadowColor = ready ? '#64b4ff' : 'transparent';
      ctx.shadowBlur  = ready ? 10 : 0;
      ctx.fillStyle   = ready ? '#64b4ff' : '#4a9edd';
      ctx.beginPath();
      ctx.roundRect(barX, barY, fillW, barH, 3);
      ctx.fill();
    }
    ctx.shadowBlur   = 0;
    ctx.font         = '11px monospace';
    ctx.textAlign    = 'left';
    ctx.textBaseline = 'top';
    if (ready) {
      ctx.fillStyle = 'rgba(100, 200, 255, 0.9)';
      ctx.fillText('PING READY', barX + barW + 10, barY - 1);
    } else {
      ctx.fillStyle = 'rgba(100, 200, 255, 0.4)';
      ctx.fillText(`RECHARGING ${Math.round((1 - progress) * 100)}%`, barX + barW + 10, barY - 1);}
    ctx.restore();}
  _drawLives(ctx, state) {
    const lives   = state.lives ?? 3;
    const maxLives = 3;
    const size    = 18; 
    const startX  = 20;
    const y       = 82;  
    ctx.save();
    ctx.font         = `${size}px Arial`;
    ctx.textBaseline = 'top';
    ctx.textAlign    = 'left';
    for (let i = 0; i < maxLives; i++) {
      const filled = i < lives;
      ctx.shadowColor = filled ? '#ff4060' : 'transparent';
      ctx.shadowBlur  = filled ? 10 : 0;
      ctx.fillStyle   = filled ? '#ff4060' : 'rgba(255,255,255,0.15)';
      ctx.fillText(filled ? '♥' : '♡', startX + i * (size + 8), y);
    }
    ctx.shadowBlur  = 0;
    ctx.font        = '11px monospace';
    ctx.fillStyle   = 'rgba(255, 100, 120, 0.5)';
    ctx.fillText('LIVES', startX + maxLives * (size + 8) + 4, y + 3);
    ctx.restore();}}
 