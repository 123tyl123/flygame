import { useCallback, useMemo, useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { GameUI } from './components/GameUI';
import './styles/game.css';

const GAME_WIDTH = 420;
const GAME_HEIGHT = 720;

const App = () => {
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [restartSignal, setRestartSignal] = useState(0);

  const onScore = useCallback((nextScore: number) => {
    setScore(nextScore);
  }, []);

  const onGameOver = useCallback(() => {
    setGameOver(true);
  }, []);

  const onRestart = useCallback(() => {
    setScore(0);
    setGameOver(false);
    setRestartSignal((prev) => prev + 1);
  }, []);

  const canvasKey = useMemo(() => `game-${restartSignal}`, [restartSignal]);

  return (
    <main className="app">
      <section className="game-shell">
        <GameCanvas
          key={canvasKey}
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          onScore={onScore}
          onGameOver={onGameOver}
          restartSignal={restartSignal}
        />
        <GameUI score={score} gameOver={gameOver} onRestart={onRestart} />
      </section>
    </main>
  );
};

export default App;
