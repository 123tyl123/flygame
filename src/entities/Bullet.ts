export class Bullet {
  public x = 0;
  public y = 0;
  public readonly width = 6;
  public readonly height = 14;
  public speed = 620;
  public active = false;

  public reset(x: number, y: number): void {
    this.x = x - this.width / 2;
    this.y = y;
    this.active = true;
  }

  public update(deltaTime: number): void {
    if (!this.active) return;
    this.y -= this.speed * deltaTime;
    if (this.y + this.height < 0) {
      this.active = false;
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.active) return;
    ctx.fillStyle = '#ffe66d';
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}
