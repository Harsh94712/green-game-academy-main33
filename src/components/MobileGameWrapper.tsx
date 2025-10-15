import { useEffect, useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';

interface MobileGameWrapperProps {
  children: React.ReactNode;
  enableFullscreen?: boolean;
  preventScroll?: boolean;
}

const MobileGameWrapper = ({ 
  children, 
  enableFullscreen = true, 
  preventScroll = true 
}: MobileGameWrapperProps) => {
  const isMobile = useIsMobile();
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!isMobile) return;

    // Prevent scroll on mobile during games
    if (preventScroll) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.height = '100%';
    }

    // Hide address bar on mobile
    const hideAddressBar = () => {
      setTimeout(() => {
        window.scrollTo(0, 1);
      }, 100);
    };

    hideAddressBar();
    window.addEventListener('orientationchange', hideAddressBar);

    return () => {
      if (preventScroll) {
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
        document.body.style.height = '';
      }
      window.removeEventListener('orientationchange', hideAddressBar);
    };
  }, [isMobile, preventScroll]);

  const toggleFullscreen = async () => {
    if (!enableFullscreen || !isMobile) return;

    try {
      if (!isFullscreen) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.log('Fullscreen not supported or failed:', error);
    }
  };

  return (
    <div className="mobile-game-wrapper relative">
      {children}
      
      {/* Mobile fullscreen toggle */}
      {isMobile && enableFullscreen && (
        <button
          onClick={toggleFullscreen}
          className="fixed top-4 right-4 z-50 bg-black/50 text-white p-2 rounded-full text-sm backdrop-blur-sm"
          aria-label="Toggle fullscreen"
        >
          {isFullscreen ? '🔲' : '⛶'}
        </button>
      )}
    </div>
  );
};

export default MobileGameWrapper;