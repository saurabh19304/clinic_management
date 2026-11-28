import React from "react";
import { STATUS_MAP } from "../constants";

const ToothCard = ({
  tooth,
  isSelected,
  status = "healthy",
  isBracePreview = false,
  isVisible = true,
  onClick,
}) => {
  const statusMeta = STATUS_MAP[status] || STATUS_MAP.healthy;
  const isMissing = status === "missing";
  const hasBraces = status === "braces" || (isBracePreview && isSelected);
  const isBracesDashed = isBracePreview && isSelected && status !== "braces";

  // Bracket vertical position on crown
  const bracketTop = tooth.arch === "upper" ? "42px" : "18px";

  return (
    <div
      onClick={onClick}
      style={{
        flex: "1 1 0",
        minWidth: "36px",
        maxWidth: "52px",
        minHeight: "108px",
        borderRadius: "14px",
        border: isSelected
          ? isBracePreview
            ? "2.5px dashed #5B7A99"
            : "2.5px solid #5D7A8A"
          : "2px solid transparent",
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
      {/* SVG Tooth Image Container with Status Dot & Braces */}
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
            zIndex: 4,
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

        {/* Orthodontic Braces Bracket & Archwire */}
        {hasBraces && (
          <div
            style={{
              position: "absolute",
              top: bracketTop,
              left: "-8px",
              right: "-8px",
              height: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 3,
              pointerEvents: "none",
            }}
          >
            {/* Archwire passing through tooth */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                height: "2.5px",
                backgroundColor: isBracesDashed ? "#8FA3B5" : "#486581",
                borderTop: isBracesDashed ? "2px dashed #5B7A99" : "none",
                boxShadow: "0 1px 2px rgba(0,0,0,0.3)",
                zIndex: 1,
              }}
            />

            {/* Metallic Bracket with slots */}
            <div
              style={{
                position: "relative",
                width: "14px",
                height: "12px",
                background: "linear-gradient(135deg, #F1F5F9 0%, #94A3B8 50%, #64748B 100%)",
                border: `1.5px ${isBracesDashed ? "dashed" : "solid"} #475569`,
                borderRadius: "3px",
                boxShadow: "0 2px 5px rgba(0,0,0,0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 2,
              }}
            >
              {/* Bracket slot cross */}
              <div
                style={{
                  width: "6px",
                  height: "2px",
                  backgroundColor: "#1E293B",
                  borderRadius: "1px",
                }}
              />
            </div>
          </div>
        )}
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
