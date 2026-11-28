import React from 'react';
import PropTypes from 'prop-types';

const HighlightedText = ({ text = '', highlight = '' }) => {
  if (!text) return null;
  const strText = String(text);
  const cleanHighlight = (typeof highlight === 'string' ? highlight : (typeof highlight === 'boolean' ? '' : String(highlight || ''))).trim();

  if (!cleanHighlight) {
    return <span>{strText}</span>;
  }

  // Escape string for regex
  const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const words = cleanHighlight
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => escapeRegExp(w).replace(/[-–—]/g, '\\s*[-–—]\\s*'));
  if (words.length === 0) {
    return <span>{strText}</span>;
  }

  const regex = new RegExp(`(${words.join('|')})`, 'gi');
  const parts = strText.split(regex);

  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <span
            key={i}
            className="highlight-text"
            style={{
              fontWeight: 700,
              color: '#000000',
              display: 'inline',
            }}
          >
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
};

HighlightedText.propTypes = {
  text: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  highlight: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.bool]),
};

export default HighlightedText;



