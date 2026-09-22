import React from "react";
import { STATUS_MAP } from "../constants";

const ToothCard = ({ tooth, isSelected, status = "healthy", isVisible = true, onClick }) => {
  const statusMeta = STATUS_MAP[status] || STATUS_MAP.healthy;
  const isMissing = status === "missing";

  return (
    <div
      onClick={onClick}
      style={{
        flex: "1 1 0",
        minWidth: "36px",
        maxWidth: "52px",
        minHeight: "108px",
        borderRadius: "14px",
        border: isSelected ? "2.5px solid #5D7A8A" : "2px solid transparent",
        backgroundColor: isSelected ? "#F0F8FF" : "transparent",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "6px 2px 4px 2px",
        cursor: "pointer",
        position: "relative",
        opacity: isMissing ? 0.45 : 1,
        boxShadow: isSelected ? "0 4px 14px rgba(93, 122, 138, 0.18)" : "none",
        transition: "all 0.15s ease",
        userSelect: "none",
        flexShrink: 0,
      }}
    >
      {/* SVG Tooth Image Container with Status Dot */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "42px",
          height: "68px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Dynamic Single Status Dot Indicator */}
        <span
          style={{
            position: "absolute",
            top: tooth.arch === "upper" ? "1px" : "auto",
            bottom: tooth.arch === "lower" ? "1px" : "auto",
            right: tooth.arch === "upper" ? "1px" : "auto",
            left: tooth.arch === "lower" ? "1px" : "auto",
            width: "11px",
            height: "11px",
            borderRadius: "50%",
            backgroundColor: statusMeta.color,
            border: "2px solid #FFFFFF",
            boxShadow: "0 1.5px 3.5px rgba(0,0,0,0.3)",
            zIndex: 3,
          }}
        />

        {/* Tooth SVG Image */}
        <img
          src={tooth.asset}
          alt={tooth.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            filter: isMissing ? "grayscale(100%)" : "none",
            pointerEvents: "none",
          }}
          draggable={false}
        />
      </div>

      {/* Tooth Number */}
      <span
        style={{
          fontSize: "13px",
          fontWeight: isSelected ? "800" : "700",
          color: isSelected ? "#003056" : "#0F172A",
          marginTop: "2px",
        }}
      >
        {tooth.number}
      </span>
    </div>
  );
};

export default ToothCard;
