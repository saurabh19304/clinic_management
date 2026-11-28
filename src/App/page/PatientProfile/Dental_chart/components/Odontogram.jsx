import React from "react";
import { Divider, Spin } from "antd";
import ToothCard from "./ToothCard";
import { UPPER_TEETH, LOWER_TEETH } from "../constants";

const Odontogram = ({
  teethState,
  selectedTeeth,
  onToothClick,
  toothTypeFilter,
  drawerOpen,
  loadingChart,
  isBracePreview = false,
}) => {
  const isToothVisible = (tooth) => {
    if (toothTypeFilter === "all") return true;
    return tooth.type.toLowerCase() === toothTypeFilter.toLowerCase();
  };

  return (
    <div
      style={{
        background: "#FFFFFF",
        borderRadius: "18px",
        padding: "24px 20px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
        marginBottom: "18px",
      }}
    >
      <Spin spinning={loadingChart}>
        {/* UPPER (MAXILLARY) */}
        <div style={{ marginBottom: "26px" }}>
          <div
            style={{
              textAlign: "center",
              fontWeight: "700",
              fontSize: "13px",
              color: "#003056",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: "16px",
            }}
          >
            UPPER (MAXILLARY)
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: drawerOpen ? "4px" : "8px",
              overflowX: "auto",
              paddingBottom: "8px",
            }}
          >
            {UPPER_TEETH.map((tooth) => (
              <ToothCard
                key={tooth.id}
                tooth={tooth}
                isSelected={selectedTeeth.includes(tooth.id)}
                status={teethState[tooth.id]?.status || "healthy"}
                isBracePreview={isBracePreview}
                isVisible={isToothVisible(tooth)}
                onClick={() => onToothClick(tooth.id)}
              />
            ))}
          </div>
        </div>

        <Divider style={{ margin: "20px 0", borderColor: "#F1F5F9" }} />

        {/* LOWER (MANDIBULAR) */}
        <div>
          <div
            style={{
              textAlign: "center",
              fontWeight: "700",
              fontSize: "13px",
              color: "#003056",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: "16px",
            }}
          >
            LOWER (MANDIBULAR)
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: drawerOpen ? "4px" : "8px",
              overflowX: "auto",
              paddingBottom: "8px",
            }}
          >
            {LOWER_TEETH.map((tooth) => (
              <ToothCard
                key={tooth.id}
                tooth={tooth}
                isSelected={selectedTeeth.includes(tooth.id)}
                status={teethState[tooth.id]?.status || "healthy"}
                isBracePreview={isBracePreview}
                isVisible={isToothVisible(tooth)}
                onClick={() => onToothClick(tooth.id)}
              />
            ))}
          </div>
        </div>
      </Spin>
    </div>
  );
};

export default Odontogram;
