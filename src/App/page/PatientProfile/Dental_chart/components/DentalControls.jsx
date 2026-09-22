import React from "react";
import { Button, Dropdown } from "antd";
import { CheckSquareOutlined, DownOutlined } from "@ant-design/icons";
import { STATUS_OPTIONS } from "../constants";

const DentalControls = ({
  isMultiSelectMode,
  setIsMultiSelectMode,
  onSelectUpperArch,
  onSelectLowerArch,
  onClearSelection,
  toothTypeFilter,
  onSelectToothType,
}) => {
  return (
    <>
      {/* 2. ACTION CONTROLS BAR */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "14px",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        {/* Left: Quick Actions */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <Button
            type={isMultiSelectMode ? "primary" : "default"}
            onClick={() => setIsMultiSelectMode(!isMultiSelectMode)}
            icon={<CheckSquareOutlined />}
            style={{
              height: "36px",
              borderRadius: "8px",
              fontWeight: "500",
              borderColor: isMultiSelectMode ? "#003056" : "#E2E8F0",
              backgroundColor: isMultiSelectMode ? "#003056" : "#FFFFFF",
              color: isMultiSelectMode ? "#FFFFFF" : "#334155",
            }}
          >
            Select Multiple
          </Button>

          <Button
            onClick={onSelectUpperArch}
            style={{
              height: "36px",
              borderRadius: "8px",
              fontWeight: "500",
              color: "#334155",
              borderColor: "#E2E8F0",
            }}
          >
            Upper Arch
          </Button>

          <Button
            onClick={onSelectLowerArch}
            style={{
              height: "36px",
              borderRadius: "8px",
              fontWeight: "500",
              color: "#334155",
              borderColor: "#E2E8F0",
            }}
          >
            Lower Arch
          </Button>

          <Button
            onClick={onClearSelection}
            style={{
              height: "36px",
              borderRadius: "8px",
              fontWeight: "500",
              color: "#64748B",
              borderColor: "#E2E8F0",
            }}
          >
            Clear
          </Button>
        </div>

        {/* Right: Filter Dropdown */}
        <div>
          <Dropdown
            menu={{
              items: [
                {
                  key: "all",
                  label: "All Tooth Types",
                  onClick: () => onSelectToothType("all"),
                },
                {
                  key: "incisor",
                  label: "Incisors",
                  onClick: () => onSelectToothType("incisor"),
                },
                {
                  key: "canine",
                  label: "Canines",
                  onClick: () => onSelectToothType("canine"),
                },
                {
                  key: "premolar",
                  label: "Premolars",
                  onClick: () => onSelectToothType("premolar"),
                },
                {
                  key: "molar",
                  label: "Molars",
                  onClick: () => onSelectToothType("molar"),
                },
              ],
            }}
          >
            <Button
              style={{
                height: "36px",
                borderRadius: "8px",
                fontWeight: "500",
                color: "#334155",
                borderColor: "#E2E8F0",
              }}
            >
              {toothTypeFilter === "all"
                ? "Filter by tooth type"
                : `Type: ${toothTypeFilter.charAt(0).toUpperCase() + toothTypeFilter.slice(1)}`}{" "}
              <DownOutlined style={{ fontSize: "11px" }} />
            </Button>
          </Dropdown>
        </div>
      </div>

      {/* 3. STATUS LEGEND */}
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: "14px",
          padding: "10px 18px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
          display: "flex",
          alignItems: "center",
          gap: "18px",
          marginBottom: "16px",
          overflowX: "auto",
          flexWrap: "nowrap",
        }}
      >
        {STATUS_OPTIONS.map((item) => (
          <div
            key={item.key}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              whiteSpace: "nowrap",
              fontSize: "12px",
              fontWeight: "600",
              color: "#334155",
            }}
          >
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: item.color,
                display: "inline-block",
              }}
            />
            {item.label}
          </div>
        ))}
      </div>
    </>
  );
};

export default DentalControls;
