import React, { useState } from "react";
import { CheckCircleFilled, ClockCircleFilled } from "@ant-design/icons";
import { STATUS_CONFIG } from "../vaccinationUtils";

/**
 * DoseCell Component
 * Renders a dose matrix cell with status-matched colors, typography, icons, and interactive depth.
 */
export default function DoseCell({ dose }) {
  const [isHovered, setIsHovered] = useState(false);

  if (!dose) {
    return <div style={{ minHeight: 64, height: "100%", width: "100%", background: "#F8FAFC" }} />;
  }

  const { label, date, status } = dose;
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.not_started;

  const isVaccinated = status === "vaccinated";
  const isDue = status === "due";
  const isOverdue = status === "overdue";
  const isMissed = status === "missed";

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: isHovered ? cfg.hoverBg : cfg.bg,
        padding: "12px 14px",
        minHeight: 64,
        height: "100%",
        width: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        cursor: "pointer",
        transition: "all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
        transform: isHovered ? "translateY(-3px) scale(1.02)" : "translateY(0) scale(1)",
        boxShadow: isHovered ? `${cfg.shadow}, inset 0 0 0 1.5px ${cfg.borderColor}` : "none",
        borderRadius: isHovered ? 8 : 0,
        zIndex: isHovered ? 10 : 1,
        position: "relative",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", gap: 6, minWidth: 0 }}>
        <span
          style={{
            display: "block",
            fontSize: "13px",
            fontWeight: 600,
            color: isHovered ? cfg.hoverColor : cfg.color,
            lineHeight: 1.25,
            transition: "color 0.15s ease",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            flex: 1,
            minWidth: 0,
          }}
          title={label}
        >
          {label}
        </span>

        {isVaccinated && (
          <CheckCircleFilled
            style={{
              color: isHovered ? "#047857" : "#059669",
              fontSize: 16,
              flexShrink: 0,
              transform: isHovered ? "scale(1.1)" : "scale(1)",
              transition: "transform 0.15s ease",
            }}
          />
        )}

        {isDue && (
          <ClockCircleFilled
            style={{
              color: isHovered ? "#B45309" : "#D97706",
              fontSize: 14,
              flexShrink: 0,
              transform: isHovered ? "scale(1.1)" : "scale(1)",
              transition: "transform 0.15s ease",
            }}
          />
        )}

        {isOverdue && (
          <ClockCircleFilled
            style={{
              color: isHovered ? "#BE123C" : "#E11D48",
              fontSize: 14,
              flexShrink: 0,
              transform: isHovered ? "scale(1.1)" : "scale(1)",
              transition: "transform 0.15s ease",
            }}
          />
        )}

        {isMissed && (
          <span
            style={{
              fontSize: "10px",
              fontWeight: 700,
              color: isHovered ? "#1E293B" : "#64748B",
              background: isHovered ? "#CBD5E1" : "#E2E8F0",
              padding: "1px 5px",
              borderRadius: 4,
              letterSpacing: "0.3px",
              textTransform: "uppercase",
              flexShrink: 0,
            }}
          >
            Missed
          </span>
        )}
      </div>

      {date && (
        <span
          style={{
            fontSize: "11px",
            fontWeight: isVaccinated ? 500 : 400,
            color: isHovered ? cfg.hoverColor : (isVaccinated ? "#047857" : "#64748B"),
            display: "block",
            marginTop: 4,
            lineHeight: 1.2,
          }}
        >
          {date}
        </span>
      )}
    </div>
  );
}
