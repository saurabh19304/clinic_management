import React, { useState, useMemo } from "react";
import { Button } from "antd";
import { MinusOutlined } from "@ant-design/icons";
import PropTypes from "prop-types";

const GRADIENT = "linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)";
const GRADIENT_HOVER_FILTER = "brightness(1.2)";

// Base styles that don't change between renders
const BASE_STYLE = {
  background: GRADIENT,
  backgroundColor: "transparent",
  border: "none",
  color: "#FFFFFF",
  transition: "filter 300ms ease-out, transform 300ms ease-out",
};

/**
 * EMRCloseButton - Reusable close button for EMR accordions
 * Uses minus (-) icon instead of X for closing accordions
 */
const EMRCloseButton = ({
  onClick,
  className = "",
  ariaLabel = "Close",
  style = {},
}) => {
  const [hovered, setHovered] = useState(false);

  // Memoize computed style to prevent object recreation on every render
  const computedStyle = useMemo(() => ({
    ...BASE_STYLE,
    filter: hovered ? GRADIENT_HOVER_FILTER : "none",
    transform: hovered ? "scale(1.08)" : "scale(1)",
    ...style,
  }), [hovered, style]);

  return (
    <Button
      className={`emr-close-btn ${className}`}
      shape="circle"
      icon={<MinusOutlined />}
      onClick={onClick}
      aria-label={ariaLabel}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={computedStyle}
    />
  );
};

EMRCloseButton.propTypes = {
  onClick: PropTypes.func.isRequired,
  className: PropTypes.string,
  ariaLabel: PropTypes.string,
  style: PropTypes.object,
};

export default EMRCloseButton;
