import { clamp } from '../utils/math';
import type { InputController } from '../engine/InputController';

export class Player {
  public x = 0;
  public y = 0;
  public readonly width = 46;
  public readonly height = 40;
  public speed = 320;

  constructor(private readonly screenWidth: number, private readonly screenHeight: number) {
    this.reset();
  }

  public reset(): void {
    this.x = this.screenWidth / 2 - this.width / 2;
    this.y = this.screenHeight - this.height - 20;
  }

  public update(deltaTime: number, input: InputController): void {
    let velocityX = 0;
    let velocityY = 0;

    const pointer = input.getPointer();
    if (pointer) {
      const targetX = pointer.x - this.width / 2;
      const targetY = pointer.y - this.height / 2;
      const diffX = targetX - this.x;
      const diffY = targetY - this.y;
      const distance = Math.hypot(diffX, diffY);

      if (distance > 2) {
        velocityX = diffX / distance;
        velocityY = diffY / distance;
      }
    } else {
      if (input.isPressed('KeyA', 'ArrowLeft')) velocityX -= 1;
      if (input.isPressed('KeyD', 'ArrowRight')) velocityX += 1;
      if (input.isPressed('KeyW', 'ArrowUp')) velocityY -= 1;
      if (input.isPressed('KeyS', 'ArrowDown')) velocityY += 1;

      const length = Math.hypot(velocityX, velocityY) || 1;
      velocityX /= length;
      velocityY /= length;
    }

    this.x += velocityX * this.speed * deltaTime;
    this.y += velocityY * this.speed * deltaTime;

    this.x = clamp(this.x, 0, this.screenWidth - this.width);
    this.y = clamp(this.y, 0, this.screenHeight - this.height);
  }

  public render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = '#4cc9f0';
    ctx.beginPath();
    ctx.moveTo(this.x + this.width / 2, this.y);
    ctx.lineTo(this.x + this.width, this.y + this.height);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height * 0.78);
    ctx.lineTo(this.x, this.y + this.height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#90f1ff';
    ctx.fillRect(this.x + this.width / 2 - 4, this.y + this.height * 0.35, 8, 16);
  }
}
