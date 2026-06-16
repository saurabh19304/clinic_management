import React from 'react';
import PropTypes from 'prop-types';

const HighlightedText = ({ text = '', highlight = '' }) => {
  if (!highlight.trim()) {
    return <span>{text}</span>;
  }

  // Escape string for regex
  const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapeRegExp(highlight)})`, 'gi');
  const parts = text.split(regex);

  return (
    <span>
      {parts.map((part, i) => 
        regex.test(part) ? (
          <span key={i} className="highlight-text" style={{ fontWeight: 600, color: '#1890ff' }}>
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
  text: PropTypes.string,
  highlight: PropTypes.string,
};

export default HighlightedText;
