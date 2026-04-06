export class InputController {
  private readonly keysPressed = new Set<string>();
  private pointerX: number | null = null;
  private pointerY: number | null = null;

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    this.keysPressed.add(event.code);
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    this.keysPressed.delete(event.code);
  };

  public setPointer(x: number, y: number): void {
    this.pointerX = x;
    this.pointerY = y;
  }

  public clearPointer(): void {
    this.pointerX = null;
    this.pointerY = null;
  }

  public getPointer(): { x: number; y: number } | null {
    if (this.pointerX === null || this.pointerY === null) return null;
    return { x: this.pointerX, y: this.pointerY };
  }

  public isPressed(...keys: string[]): boolean {
    return keys.some((key) => {
      if (key === 'Space' && this.getPointer()) return true;
      return this.keysPressed.has(key);
    });
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.keysPressed.clear();
    this.clearPointer();
  }
}
