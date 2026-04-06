import { randomRange } from '../utils/random';

export class Enemy {
  public x = 0;
  public y = 0;
  public width = 42;
  public height = 34;
  public speed = 120;
  public active = false;
  public spawnScale = 0;

  public reset(spawnX: number, spawnY: number): void {
    this.x = spawnX;
    this.y = spawnY;
    this.speed = randomRange(90, 170);
    this.active = true;
    this.spawnScale = 0;
  }

  public update(deltaTime: number, screenHeight: number): void {
    if (!this.active) return;
    this.y += this.speed * deltaTime;
    this.spawnScale = Math.min(1, this.spawnScale + deltaTime * 8);

    if (this.y > screenHeight + this.height) {
      this.active = false;
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;

    const scale = this.spawnScale;
    const centerX = this.x + this.width / 2;
    const centerY = this.y + this.height / 2;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(scale, scale);
    ctx.translate(-this.width / 2, -this.height / 2);

    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath();
    ctx.moveTo(this.width / 2, 0);
    ctx.lineTo(this.width, this.height);
    ctx.lineTo(this.width / 2, this.height * 0.75);
    ctx.lineTo(0, this.height);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
