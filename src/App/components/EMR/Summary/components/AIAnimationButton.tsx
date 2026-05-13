import React, { useRef } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

interface AIAnimationButtonProps {
  onClick?: () => void;
  className?: string;
}

export const AIAnimationButton: React.FC<AIAnimationButtonProps> = ({
  onClick,
  className = '',
}) => {
  const dotLottieRef = useRef<any>(null);

  const handleClick = () => {
    // Trigger Lottie animation when button is clicked
    if (dotLottieRef.current) {
      dotLottieRef.current.play();
    }
    onClick?.();
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors ${className}`}
    >
      <div style={{ width: '16px', height: '16px', minWidth: '16px', minHeight: '16px' }}>
        <DotLottieReact
          dotLottieRefCallback={(instance) => {
            dotLottieRef.current = instance;
          }}
          src="https://lottie.host/dc63f5f7-7709-4a67-bf8f-54eae78b8c51/OCgiVsrrGR.lottie"
          loop={false}
          autoplay={false}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
      <span>AI Thinking</span>
    </button>
  );
};

export default AIAnimationButton;
