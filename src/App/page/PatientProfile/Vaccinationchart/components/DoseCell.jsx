import React, { useState } from "react";
import { Tooltip, Tag } from "antd";
import { CheckCircleFilled, ClockCircleFilled } from "@ant-design/icons";
import { STATUS_CONFIG } from "../vaccinationUtils";

/**
 * DoseCell Component
 * Renders a dose matrix cell with status-matched colors, 3.5px left status accent border,
 * micro-badge date chip, and rich hover details tooltip.
 */
export default function DoseCell({ dose }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  if (!dose) {
    return <div style={{ minHeight: 64, height: "100%", width: "100%", background: "#F8FAFC" }} />;
  }

  const { label, date, status, vaccine_name, brand_name, batch_number, route, site, record, due_date } = dose;
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.not_started;

  const isVaccinated = status === "vaccinated";
  const isDue = status === "due";
  const isOverdue = status === "overdue";
  const isMissed = status === "missed";

  // Build rich hover tooltip content
  const tooltipContent = (
    <div style={{ padding: "4px 2px", maxWidth: 240, fontSize: 12, lineHeight: 1.4 }}>
      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4, color: "#FFFFFF" }}>
        {vaccine_name ? `${vaccine_name} - ${label}` : label}
      </div>
      <div style={{ marginBottom: 6 }}>
        <Tag
          color={isVaccinated ? "success" : isOverdue ? "error" : isDue ? "warning" : "default"}
          style={{ borderRadius: 4, fontWeight: 600, fontSize: 11, padding: "0 6px" }}
        >
          {cfg.label}
        </Tag>
      </div>

      {isVaccinated ? (
        <div style={{ color: "#E2E8F0", fontSize: 11.5 }}>
          {record?.administered_on && <div><strong>Administered:</strong> {record.administered_on}</div>}
          {(brand_name || record?.brand_name) && <div><strong>Brand:</strong> {brand_name || record?.brand_name}</div>}
          {(batch_number || record?.batch_number) && <div><strong>Batch:</strong> {batch_number || record?.batch_number}</div>}
          {(route || record?.route || site || record?.site) && (
            <div><strong>Route / Site:</strong> {route || record?.route || "IM"} ({site || record?.site || "Left Arm"})</div>
          )}
        </div>
      ) : (
        <div style={{ color: "#E2E8F0", fontSize: 11.5 }}>
          {due_date && <div><strong>Due Date:</strong> {due_date}</div>}
          <div style={{ marginTop: 4, color: "#93C5FD", fontWeight: 600 }}>Click to record dose</div>
        </div>
      )}
    </div>
  );

  return (
    <Tooltip title={tooltipContent} mouseEnterDelay={0.25} placement="top">
      <div
        className="tour-dose-cell"
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setIsPressed(false);
        }}
        style={{
          background: isHovered ? cfg.hoverBg : cfg.bg,
          borderLeft: `3.5px solid ${cfg.borderColor}`,
          padding: "10px 12px",
          minHeight: 64,
          height: "100%",
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          cursor: "pointer",
          transition: "transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.18s ease, box-shadow 0.18s ease",
          transform: isPressed ? "scale(0.97)" : isHovered ? "translateY(-2px)" : "translateY(0)",
          boxShadow: isHovered ? `${cfg.shadow}, inset 0 0 0 1px ${cfg.borderColor}` : "none",
          borderRadius: isHovered ? 6 : 0,
          zIndex: isHovered ? 10 : 1,
          position: "relative",
          userSelect: "none",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", gap: 6, minWidth: 0 }}>
          <span
            style={{
              display: "block",
              fontSize: "12.5px",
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
                fontSize: 15,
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
                fontSize: 13,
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
                fontSize: 13,
                flexShrink: 0,
                transform: isHovered ? "scale(1.15)" : "scale(1)",
                animation: isHovered ? "alertTilt 0.45s ease-in-out infinite alternate" : "none",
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
          <div style={{ marginTop: 4 }}>
            <span
              style={{
                fontSize: "10.5px",
                fontWeight: 600,
                color: isHovered ? cfg.hoverColor : (isVaccinated ? "#065F46" : (isOverdue ? "#991B1B" : "#9A3412")),
                background: isHovered
                  ? "rgba(255, 255, 255, 0.6)"
                  : (isVaccinated ? "rgba(6, 95, 70, 0.08)" : (isOverdue ? "rgba(194, 43, 43, 0.08)" : "rgba(194, 101, 10, 0.08)")),
                padding: "1.5px 5px",
                borderRadius: 4,
                display: "inline-block",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {date}
            </span>
          </div>
        )}
      </div>
    </Tooltip>
  );
}

