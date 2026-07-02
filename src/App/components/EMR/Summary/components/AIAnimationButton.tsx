import React, { useEffect, useState } from 'react';
import summaryFooterLogo from '../../../../assest/images/prescription/summary-footer-logo.svg';

interface AIAnimationButtonProps {
  onClick?: () => void;
  className?: string;
  /** Outlined circular chip matching Summary footer (Figma); default is simple bordered circle */
  variant?: 'default' | 'prescriptionHeader';
}

export const AIAnimationButton: React.FC<AIAnimationButtonProps> = ({
  onClick,
  className = '',
  variant = 'default',
}) => {
  const useFooterStyleChip = variant === 'prescriptionHeader';
  const [expanded, setExpanded] = useState(false);
  const [dotPhase, setDotPhase] = useState(0);

  useEffect(() => {
    if (!expanded || !useFooterStyleChip) return;
    const id = window.setInterval(() => {
      setDotPhase((p) => (p + 1) % 4);
    }, 450);
    return () => window.clearInterval(id);
  }, [expanded, useFooterStyleChip]);

  const handleClick = () => {
    if (useFooterStyleChip) {
      setExpanded((prev) => !prev);
    }
    onClick?.();
  };

  const collapsedHeader = useFooterStyleChip && !expanded;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-expanded={useFooterStyleChip ? expanded : undefined}
      aria-label={expanded ? 'AI Thinking' : 'Open AI thinking'}
      className={`flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors ${className} ${
        collapsedHeader ? 'summary-ai-thinking-btn--collapsed' : ''
      }`}
    >
      <span
        className={
          useFooterStyleChip
            ? 'summary-ai-thinking-icon-chip'
            : 'inline-flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white'
        }
        aria-hidden
      >
        <img
          src={summaryFooterLogo}
          alt=""
          className={
            useFooterStyleChip
              ? 'summary-ai-thinking-icon-img'
              : 'h-full w-full object-contain p-0.5'
          }
        />
      </span>
      {(!useFooterStyleChip || expanded) && (
        <span className="summary-ai-thinking-label whitespace-nowrap">
          AI Thinking{useFooterStyleChip && expanded ? '.'.repeat(dotPhase) : ''}
        </span>
      )}
    </button>
  );
};

export default AIAnimationButton;
