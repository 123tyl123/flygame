interface GameUIProps {
  score: number;
  gameOver: boolean;
  onRestart: () => void;
}

export const GameUI = ({ score, gameOver, onRestart }: GameUIProps) => {
  return (
    <div className="game-ui-layer">
      <div className="score-board">Score: {score}</div>

      {gameOver && (
        <div className="game-over-panel">
          <h2>Game Over</h2>
          <button onClick={onRestart} type="button">
            Restart
          </button>
        </div>
      )}
    </div>
  );
};
