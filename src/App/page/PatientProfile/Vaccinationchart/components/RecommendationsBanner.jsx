import React from "react";
import { Tag, Button, Spin } from "antd";
import { ThunderboltFilled, ArrowRightOutlined } from "@ant-design/icons";

export default function RecommendationsBanner({
  recommendations = [],
  loading = false,
  onApply,
  isDrawer = false,
}) {
  if (loading) {
    return (
      <div
        style={{
          padding: isDrawer ? "10px 14px" : "12px 16px",
          background: "#F0FDF4",
          borderRadius: 12,
          border: "1px solid #BBF7D0",
          marginBottom: 16,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Spin size="small" />
        <span style={{ fontSize: 13, color: "#166534", fontWeight: 500 }}>
          Analyzing patient immunization history with ML model...
        </span>
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  const getTimingTag = (timing) => {
    const cat = timing?.category || "due";
    if (cat === "overdue") return <Tag color="error" style={{ borderRadius: 4, fontWeight: 600, margin: 0 }}>Overdue</Tag>;
    if (cat === "due") return <Tag color="warning" style={{ borderRadius: 4, fontWeight: 600, margin: 0 }}>Due Today</Tag>;
    return <Tag color="processing" style={{ borderRadius: 4, fontWeight: 600, margin: 0 }}>Upcoming</Tag>;
  };

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #F0FDF4 0%, #ECFDF5 100%)",
        border: "1px solid #A7F3D0",
        borderRadius: 12,
        padding: isDrawer ? "12px 14px" : "12px 18px",
        marginBottom: 16,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: isDrawer ? 10 : 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <ThunderboltFilled style={{ color: "#059669", fontSize: 16 }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: "#065F46" }}>
            AI / ML Suggested Doses for this Patient
          </span>
          {!isDrawer && (
            <span style={{ fontSize: 12, color: "#047857" }}>
              (ranked based on age, gender &amp; completion history)
            </span>
          )}
        </div>
        {isDrawer && recommendations.length > 2 && (
          <span style={{ fontSize: 11, color: "#059669", fontWeight: 500 }}>
            Scroll to see all →
          </span>
        )}
      </div>

      <div
        style={{
          display: "flex",
          gap: 10,
          width: "100%",
          overflowX: isDrawer ? "auto" : "visible",
          paddingBottom: isDrawer ? 4 : 0,
          WebkitOverflowScrolling: "touch",
        }}
      >
        {recommendations.slice(0, 5).map((rec, idx) => {
          const vName = rec.vaccine?.name || "Vaccine";
          const dName = rec.dose?.name || `Dose ${rec.dose?.sequence || 1}`;

          return (
            <div
              key={rec.dose?.id || idx}
              onClick={() => onApply && onApply(rec)}
              style={{
                flex: isDrawer ? "0 0 240px" : "1 1 0",
                minWidth: isDrawer ? 240 : 0,
                background: "#FFFFFF",
                border: "1px solid #D1FAE5",
                borderRadius: 8,
                padding: "10px 12px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 6,
                boxShadow: "0 2px 4px rgba(0,0,0,0.03)",
                boxSizing: "border-box",
                cursor: onApply ? "pointer" : "default",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#059669";
                e.currentTarget.style.boxShadow = "0 3px 8px rgba(5,150,105,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#D1FAE5";
                e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.03)";
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, marginBottom: 2 }}>
                  <span
                    style={{
                      fontWeight: 700,
                      fontSize: 13,
                      color: "#0F172A",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={vName}
                  >
                    {vName}
                  </span>
                  {getTimingTag(rec.timing)}
                </div>

                <div
                  style={{
                    fontSize: 12,
                    color: "#475569",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={dName}
                >
                  {dName}
                </div>

                {rec.brand?.name && (
                  <div
                    style={{
                      fontSize: 11,
                      color: "#059669",
                      fontWeight: 500,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      marginTop: 2,
                    }}
                    title={rec.brand.name}
                  >
                    • {rec.brand.name}
                  </div>
                )}
              </div>

              {onApply && (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                  {rec.ml_score ? (
                    <span style={{ fontSize: 10, color: "#64748B", fontWeight: 500 }}>
                      Match: {Math.round(Number(rec.ml_score) * 100)}%
                    </span>
                  ) : <span />}
                  <Button
                    size="small"
                    type="link"
                    icon={<ArrowRightOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      onApply(rec);
                    }}
                    style={{
                      padding: 0,
                      height: 20,
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#059669",
                    }}
                  >
                    Apply
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

