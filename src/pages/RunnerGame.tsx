import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import MobileGameWrapper from '@/components/MobileGameWrapper';
import MobileGameControls from '@/components/MobileGameControls';

const RunnerGame = () => {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'gameOver'>('waiting');
  const [score, setScore] = useState(0);
  const [playerY, setPlayerY] = useState(0);
  const [isJumping, setIsJumping] = useState(false);
  const [trees, setTrees] = useState<Array<{ x: number; id: number }>>([]);
  const [gameSpeed, setGameSpeed] = useState(6);

  // Responsive game dimensions
  const isMobile = window.innerWidth < 768;
  const GROUND_HEIGHT = isMobile ? 40 : 50;
  const PLAYER_HEIGHT = isMobile ? 35 : 40;
  const TREE_WIDTH = isMobile ? 25 : 30;
  const TREE_HEIGHT = isMobile ? 50 : 60;
  const JUMP_HEIGHT = isMobile ? 70 : 80;
  const GAME_WIDTH = isMobile ? Math.min(window.innerWidth - 32, 400) : 800;
  const GAME_HEIGHT = isMobile ? 250 : 300;

  const jump = useCallback(() => {
    if (gameState === 'playing' && !isJumping) {
      setIsJumping(true);
      setPlayerY(JUMP_HEIGHT);
      setTimeout(() => {
        setPlayerY(0);
        setIsJumping(false);
      }, 350);
    }
  }, [gameState, isJumping]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setTrees([]);
    setGameSpeed(6);
    setPlayerY(0);
    setIsJumping(false);
  };

  const gameOver = () => {
    setGameState('gameOver');
  };

  // Handle keyboard and touch input
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (gameState === 'waiting' || gameState === 'gameOver') {
          startGame();
        } else {
          jump();
        }
      }
    };

    const handleTouch = (e: TouchEvent) => {
      e.preventDefault();
      if (gameState === 'waiting' || gameState === 'gameOver') {
        startGame();
      } else {
        jump();
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (gameState === 'playing') {
        jump();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    window.addEventListener('touchstart', handleTouch, { passive: false });
    window.addEventListener('click', handleClick);
    
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      window.removeEventListener('touchstart', handleTouch);
      window.removeEventListener('click', handleClick);
    };
  }, [gameState, jump]);

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const gameLoop = setInterval(() => {
      // Move trees
      setTrees(prevTrees => {
        const newTrees = prevTrees
          .map(tree => ({ ...tree, x: tree.x - gameSpeed }))
          .filter(tree => tree.x > -TREE_WIDTH);

        // Add new tree
        if (newTrees.length === 0 || newTrees[newTrees.length - 1].x < GAME_WIDTH - 200) {
          newTrees.push({
            x: GAME_WIDTH,
            id: Date.now()
          });
        }

        return newTrees;
      });

      // Increase score and speed
      setScore(prevScore => {
        const newScore = prevScore + 1;
        if (newScore % 30 === 0) {
          setGameSpeed(prevSpeed => Math.min(prevSpeed + 1, 12));
        }
        return newScore;
      });
    }, 20);

    return () => clearInterval(gameLoop);
  }, [gameState, gameSpeed]);

  // Collision detection
  useEffect(() => {
    if (gameState !== 'playing') return;

    const playerX = 100;
    const playerBottom = GROUND_HEIGHT + playerY;
    const playerTop = playerBottom + PLAYER_HEIGHT;

    trees.forEach(tree => {
      const treeLeft = tree.x;
      const treeRight = tree.x + TREE_WIDTH;
      const treeTop = GROUND_HEIGHT + TREE_HEIGHT;

      // Check collision
      if (
        playerX + 30 > treeLeft &&
        playerX < treeRight &&
        playerTop > GROUND_HEIGHT &&
        playerBottom < treeTop
      ) {
        gameOver();
      }
    });
  }, [trees, playerY, gameState]);

  return (
    <MobileGameWrapper enableFullscreen={true} preventScroll={true}>
      <div className="min-h-screen bg-gradient-to-b from-sky-200 to-green-100 mobile-game-container">
        <div className="max-w-4xl mx-auto p-2 sm:p-4">
        {/* Mobile-optimized Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6 bg-white/80 backdrop-blur-sm rounded-lg p-3 shadow-sm">
          <Button
            onClick={() => navigate('/dashboard')}
            variant="outline"
            className="flex items-center gap-1 sm:gap-2 mobile-touch-target"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back</span>
          </Button>
          <h1 className="text-lg sm:text-2xl font-bold text-green-700">🌲 Eco Runner</h1>
          <div className="text-sm sm:text-lg font-semibold bg-green-100 px-2 py-1 rounded-lg">
            Score: {score}
          </div>
        </div>

        {/* Mobile-optimized Game Area */}
        <Card className="mx-auto shadow-xl" style={{ width: GAME_WIDTH, maxWidth: '100%' }}>
          <CardContent className="p-0 relative overflow-hidden" style={{ height: GAME_HEIGHT }}>
            {/* Sky background */}
            <div className="absolute inset-0 bg-gradient-to-b from-blue-200 to-green-200" />
            
            {/* Ground */}
            <div 
              className="absolute bottom-0 w-full bg-green-400"
              style={{ height: GROUND_HEIGHT }}
            />

            {/* Player */}
            <div
              className="absolute transition-all duration-200 ease-out flex items-center justify-center text-3xl"
              style={{
                left: 100,
                bottom: GROUND_HEIGHT + playerY,
                width: 40,
                height: PLAYER_HEIGHT,
                transform: isJumping ? 'scale(1.2)' : 'scale(1)'
              }}
            >
              👨🪓
            </div>

            {/* Trees */}
            {trees.map(tree => (
              <div
                key={tree.id}
                className="absolute flex items-center justify-center text-4xl"
                style={{
                  left: tree.x,
                  bottom: GROUND_HEIGHT,
                  width: TREE_WIDTH,
                  height: TREE_HEIGHT
                }}
              >
                🌲
              </div>
            ))}

            {/* Mobile-optimized Game Over Overlay */}
            {gameState === 'gameOver' && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                <div className="bg-white p-4 sm:p-6 rounded-xl text-center max-w-sm w-full shadow-2xl">
                  <div className="text-4xl sm:text-6xl mb-3">😢</div>
                  <h2 className="text-xl sm:text-2xl font-bold text-red-600 mb-2">Game Over!</h2>
                  <p className="text-base sm:text-lg mb-2">You hit a tree! 🌲</p>
                  <p className="text-lg sm:text-xl mb-4 font-semibold text-green-600">Final Score: {score}</p>
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                    <Button onClick={startGame} className="mobile-touch-target flex-1">
                      🔄 Play Again
                    </Button>
                    <Button onClick={() => navigate('/dashboard')} variant="outline" className="mobile-touch-target flex-1">
                      🏠 Dashboard
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Mobile-optimized Start Screen */}
            {gameState === 'waiting' && (
              <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center p-4">
                <div className="bg-white p-4 sm:p-6 rounded-xl text-center max-w-sm w-full shadow-2xl">
                  <div className="text-4xl sm:text-6xl mb-3">🌲</div>
                  <h2 className="text-xl sm:text-2xl font-bold text-green-600 mb-4">Eco Runner</h2>
                  <p className="mb-2 text-sm sm:text-base">Jump over trees to protect them!</p>
                  <p className="mb-4 text-xs sm:text-sm text-gray-600">
                    <span className="hidden sm:inline">Press SPACE or ↑ to jump</span>
                    <span className="sm:hidden">Tap anywhere to jump</span>
                  </p>
                  <Button onClick={startGame} className="mobile-touch-target w-full">
                    🏁 Start Game
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>How to Play</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl mb-2">👨🪓</div>
                <p><strong>Character:</strong> Man with axe</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">🌲</div>
                <p><strong>Obstacle:</strong> Trees to jump over</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">⌨️</div>
                <p><strong>Controls:</strong> SPACE or ↑ to jump</p>
              </div>
            </div>
            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <p className="text-center text-green-700">
                <strong>Goal:</strong> Jump over trees to protect them! Each successful jump earns you 1 point. 
                Avoid hitting trees - we must preserve nature! 🌱
              </p>
            </div>
          </CardContent>
        </Card>
        
        {/* Mobile Game Controls */}
        <MobileGameControls
          onJump={jump}
          showJump={true}
          gameState={gameState}
        />
      </div>
    </div>
    </MobileGameWrapper>
  );
};

export default RunnerGame;