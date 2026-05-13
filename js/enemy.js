export default class Enemy {
constructor(x, y, type, speed, path = null) {
    this.x      = x;
    this.y      = y;
    this.type   = type;
    this.speed  = speed;
    this.radius = 10;
    this.path   = path;       
    this.pathIdx = 0;
    this.alertLevel = 0;}

  update(dt, player, pings, walls) {
    if (this.type === 'chase') {
      for (const ping of pings) {
        if (ping.brightnessAt(this.x, this.y) > 0.1) {
          this.alert(2.5);
          break;
        }
      }
    }

if (this.type === 'patrol') {
      this._patrol(dt, walls);
    } else if (this.type === 'chase') {
      this._chase(dt, player);}}

  _patrol(dt, walls) {
    if (!this.path || this.path.length < 2) return;
    const target = this.path[this.pathIdx];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const d  = Math.hypot(dx, dy);

    if (d < 4) {
      this.pathIdx = (this.pathIdx + 1) % this.path.length;
    } else {
      this.x += (dx / d) * this.speed * dt;
      this.y += (dy / d) * this.speed * dt;}}

  _chase(dt, player) {
    if (this.alertLevel <= 0) return;
    this.alertLevel -= dt;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const d  = Math.hypot(dx, dy);
    if (d > 0) {
      this.x += (dx / d) * this.speed * dt;
      this.y += (dy / d) * this.speed * dt;}}
  alert(duration = 2.0) {
    this.alertLevel = Math.max(this.alertLevel, duration);
  }

  draw(ctx, pings) {
    let brightness = 0;
    for (const ping of pings) {
      brightness = Math.max(brightness, ping.brightnessAt(this.x, this.y));
    }
    if (brightness <= 0) return;
    ctx.save();
    ctx.globalAlpha = brightness;
    const grd = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius * 2);
    grd.addColorStop(0,   'rgba(255, 80, 60, 0.9)');
    grd.addColorStop(1,   'rgba(255, 30, 0,  0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle   = '#ff4040';
    ctx.shadowColor = '#ff2020';
    ctx.shadowBlur  = 14;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();}}