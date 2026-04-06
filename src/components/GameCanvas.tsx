import { useEffect, useRef } from 'react';
import { GameEngine } from '../engine/GameEngine';

interface GameCanvasProps {
  width: number;
  height: number;
  onScore: (score: number) => void;
  onGameOver: () => void;
  restartSignal: number;
}

export const GameCanvas = ({ width, height, onScore, onGameOver, restartSignal }: GameCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getTouchPoint = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = width / rect.width;
      const scaleY = height / rect.height;
      return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
      };
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const point = getTouchPoint(event);
      engineRef.current?.setPointer(point.x, point.y);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && (event.buttons & 1) === 0) return;
      const point = getTouchPoint(event);
      engineRef.current?.setPointer(point.x, point.y);
    };

    const onPointerUp = () => {
      engineRef.current?.clearPointer();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerUp);

    engineRef.current = new GameEngine(canvas, { width, height, onScore, onGameOver });
    engineRef.current.start();

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerUp);
      engineRef.current?.stop();
      engineRef.current = null;
    };
  }, [height, onGameOver, onScore, width]);

  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.reset();
    engineRef.current.start();
  }, [restartSignal]);

  return <canvas ref={canvasRef} width={width} height={height} className="game-canvas" />;
};
