import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

interface MobileGameControlsProps {
  onJump?: () => void;
  onPause?: () => void;
  onRestart?: () => void;
  showJump?: boolean;
  showPause?: boolean;
  showRestart?: boolean;
  gameState?: 'playing' | 'paused' | 'gameOver' | 'waiting';
}

const MobileGameControls = ({
  onJump,
  onPause,
  onRestart,
  showJump = true,
  showPause = false,
  showRestart = false,
  gameState = 'playing'
}: MobileGameControlsProps) => {
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  return (
    <div className="mobile-game-controls">
      <div className="flex items-center gap-3 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
        {showJump && gameState === 'playing' && (
          <Button
            onClick={onJump}
            size="lg"
            className="rounded-full w-16 h-16 text-2xl bg-green-500 hover:bg-green-600 shadow-lg active:scale-95 transition-all"
          >
            ⬆️
          </Button>
        )}
        
        {showPause && gameState === 'playing' && (
          <Button
            onClick={onPause}
            variant="outline"
            size="sm"
            className="rounded-full mobile-touch-target"
          >
            ⏸️
          </Button>
        )}
        
        {showRestart && (gameState === 'gameOver' || gameState === 'paused') && (
          <Button
            onClick={onRestart}
            size="sm"
            className="rounded-full mobile-touch-target bg-blue-500 hover:bg-blue-600"
          >
            🔄
          </Button>
        )}
      </div>
    </div>
  );
};

export default MobileGameControls;