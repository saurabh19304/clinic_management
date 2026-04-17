import React from "react";
import { Button } from "antd";
import { MinusOutlined } from "@ant-design/icons";
import PropTypes from "prop-types";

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
  return (
    <Button
      className={`emr-close-btn ${className}`}
      shape="circle"
      icon={<MinusOutlined />}
      onClick={onClick}
      aria-label={ariaLabel}
      style={style}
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
