import React, { useState, useRef, useEffect } from 'react';

interface SimpleAnimationButtonProps {
  onClick?: () => void;
  className?: string;
}

export const SimpleAnimationButton: React.FC<SimpleAnimationButtonProps> = ({
  onClick,
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<any>(null);

  useEffect(() => {
    if (containerRef.current && !animationRef.current) {
      // Simple CSS animation as fallback
      const animation = containerRef.current;
      if (animation) {
        animation.innerHTML = `
          <style>
            .ai-thinking {
              width: 16px;
              height: 16px;
              display: inline-block;
            }
            .ai-thinking.playing {
              animation: pulse 1.5s ease-in-out infinite;
            }
            @keyframes pulse {
              0% { transform: scale(1); opacity: 1; }
              50% { transform: scale(1.1); opacity: 0.8; }
              100% { transform: scale(1); opacity: 1; }
            }
          </style>
          <div class="ai-thinking ${isPlaying ? 'playing' : ''}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none"/>
              <circle cx="8" cy="8" r="2" fill="currentColor"/>
              <circle cx="16" cy="8" r="2" fill="currentColor"/>
              <circle cx="8" cy="16" r="2" fill="currentColor"/>
              <circle cx="16" cy="16" r="2" fill="currentColor"/>
            </svg>
          </div>
        `;
      }
    }
  }, []);

  const handleClick = () => {
    setIsPlaying(!isPlaying);
    onClick?.();
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors ${className}`}
    >
      <div 
        ref={containerRef}
        className="w-4 h-4"
        style={{ minWidth: '16px', minHeight: '16px' }}
      />
      <span>{isPlaying ? 'Stop AI' : 'AI Thinking'}</span>
    </button>
  );
};

export default SimpleAnimationButton;
