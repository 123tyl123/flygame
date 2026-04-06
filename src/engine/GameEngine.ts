import { InputController } from './InputController';
import { checkRectCollision } from './Collision';
import { Player } from '../entities/Player';
import { Bullet } from '../entities/Bullet';
import { Enemy } from '../entities/Enemy';
import { randomRange } from '../utils/random';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  active: boolean;
}

interface EngineOptions {
  width: number;
  height: number;
  onScore: (score: number) => void;
  onGameOver: () => void;
}

export class GameEngine {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly input = new InputController();
  private readonly player: Player;
  private readonly bullets: Bullet[] = [];
  private readonly enemies: Enemy[] = [];
  private readonly particles: Particle[] = [];
  private readonly maxBullets = 40;
  private readonly maxEnemies = 18;
  private readonly maxParticles = 120;

  private score = 0;
  private lastTime = 0;
  private running = false;
  private spawnTimer = 0;
  private shootTimer = 0;
  private backgroundOffset = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly options: EngineOptions) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas context not available');
    this.ctx = context;

    this.player = new Player(options.width, options.height);
    this.initPools();
  }

  private initPools(): void {
    for (let i = 0; i < this.maxBullets; i += 1) {
      this.bullets.push(new Bullet());
    }
    for (let i = 0; i < this.maxEnemies; i += 1) {
      this.enemies.push(new Enemy());
    }
    for (let i = 0; i < this.maxParticles; i += 1) {
      this.particles.push({ x: 0, y: 0, vx: 0, vy: 0, life: 0, size: 0, active: false });
    }
  }

  public start(): void {
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  public stop(): void {
    this.running = false;
    this.input.destroy();
  }

  public reset(): void {
    this.score = 0;
    this.spawnTimer = 0;
    this.shootTimer = 0;
    this.backgroundOffset = 0;
    this.player.reset();

    this.bullets.forEach((bullet) => (bullet.active = false));
    this.enemies.forEach((enemy) => (enemy.active = false));
    this.particles.forEach((particle) => (particle.active = false));

    this.options.onScore(this.score);
  }

  public setPointer(x: number, y: number): void {
    this.input.setPointer(x, y);
  }

  public clearPointer(): void {
    this.input.clearPointer();
  }

  private loop = (time: number): void => {
    if (!this.running) return;
    const deltaTime = Math.min(0.033, (time - this.lastTime) / 1000);
    this.lastTime = time;

    this.update(deltaTime);
    this.render();

    requestAnimationFrame(this.loop);
  };

  private update(deltaTime: number): void {
    this.backgroundOffset += deltaTime * 120;

    this.player.update(deltaTime, this.input);
    this.handleShooting(deltaTime);
    this.spawnTimer += deltaTime;

    if (this.spawnTimer >= 1) {
      this.spawnTimer = 0;
      this.spawnEnemy();
    }

    this.bullets.forEach((bullet) => bullet.update(deltaTime));
    this.enemies.forEach((enemy) => enemy.update(deltaTime, this.options.height));
    this.updateParticles(deltaTime);

    this.checkCollision();
  }

  private handleShooting(deltaTime: number): void {
    this.shootTimer += deltaTime;
    if (!this.input.isPressed('Space') || this.shootTimer < 0.15) return;
    this.shootTimer = 0;

    const bullet = this.bullets.find((item) => !item.active);
    if (!bullet) return;

    bullet.reset(this.player.x + this.player.width / 2, this.player.y - 6);
  }

  private spawnEnemy(): void {
    const enemy = this.enemies.find((item) => !item.active);
    if (!enemy) return;

    const spawnX = randomRange(20, this.options.width - enemy.width - 20);
    enemy.reset(spawnX, -enemy.height - 10);
  }

  private checkCollision(): void {
    for (const enemy of this.enemies) {
      if (!enemy.active) continue;

      if (checkRectCollision(this.player, enemy)) {
        this.handleGameOver();
        return;
      }

      for (const bullet of this.bullets) {
        if (!bullet.active) continue;
        if (checkRectCollision(bullet, enemy)) {
          bullet.active = false;
          enemy.active = false;
          this.spawnExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
          this.score += 1;
          this.options.onScore(this.score);
          break;
        }
      }
    }
  }

  private spawnExplosion(x: number, y: number): void {
    let spawned = 0;
    for (const particle of this.particles) {
      if (spawned >= 18) break;
      if (particle.active) continue;

      particle.active = true;
      particle.x = x;
      particle.y = y;
      particle.vx = randomRange(-120, 120);
      particle.vy = randomRange(-120, 120);
      particle.life = randomRange(0.4, 0.7);
      particle.size = randomRange(2, 4);
      spawned += 1;
    }
  }

  private updateParticles(deltaTime: number): void {
    for (const particle of this.particles) {
      if (!particle.active) continue;
      particle.life -= deltaTime;
      if (particle.life <= 0) {
        particle.active = false;
        continue;
      }
      particle.x += particle.vx * deltaTime;
      particle.y += particle.vy * deltaTime;
      particle.vy += 80 * deltaTime;
    }
  }

  private handleGameOver(): void {
    this.running = false;
    this.options.onGameOver();
  }

  private renderBackground(): void {
    const { width, height } = this.options;
    const ctx = this.ctx;

    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, 0, width, height);

    const stripeHeight = 40;
    const offset = this.backgroundOffset % stripeHeight;

    ctx.fillStyle = '#121a33';
    for (let y = -stripeHeight; y < height + stripeHeight; y += stripeHeight) {
      ctx.fillRect(0, y + offset, width, stripeHeight / 2);
    }
  }

  private render(): void {
    this.renderBackground();

    this.player.render(this.ctx);
    this.bullets.forEach((bullet) => bullet.render(this.ctx));
    this.enemies.forEach((enemy) => enemy.render(this.ctx));

    this.renderParticles();
  }

  private renderParticles(): void {
    const ctx = this.ctx;
    for (const particle of this.particles) {
      if (!particle.active) continue;
      const alpha = Math.max(0, particle.life / 0.7);
      ctx.fillStyle = `rgba(255, 188, 92, ${alpha})`;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
