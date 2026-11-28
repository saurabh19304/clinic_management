import React from "react";
import { Drawer, Button, Input, DatePicker } from "antd";
import { CloseOutlined, MinusOutlined, PlusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import {
  STATUS_OPTIONS,
  FINDING_PRESETS,
  SURFACE_LABELS,
  ALL_TEETH,
} from "../constants";

const DentalDrawer = ({
  drawerOpen,
  setDrawerOpen,
  activeTab,
  setActiveTab,
  selectedTeeth,
  setSelectedTeeth,
  primarySelectedToothNum,
  // Treatment Form State
  treatmentStatus,
  setTreatmentStatus,
  treatmentStage,
  setTreatmentStage,
  treatmentDueDate,
  setTreatmentDueDate,
  treatmentPrice,
  setTreatmentPrice,
  onApplyTreatment,
  onSelectUpperArch,
  onSelectLowerArch,
  onSelectAllTeeth,
  // Finding Form State
  selectedFindingTag,
  setSelectedFindingTag,
  customFinding,
  setCustomFinding,
  selectedSurfaces,
  setSelectedSurfaces,
  onApplyFinding,
  // Procedure Form State
  procedureSearchText,
  setProcedureSearchText,
  procedureSurfaces,
  setProcedureSurfaces,
  numVisits,
  onVisitsChange,
  sittingDates,
  onSittingDateChange,
  onApplyProcedure,
}) => {
  // Toggle surface selection (B, M, O, D, L)
  const toggleSurface = (surface, isProcedure = false) => {
    if (isProcedure) {
      setProcedureSurfaces((prev) =>
        prev.includes(surface)
          ? prev.filter((s) => s !== surface)
          : [...prev, surface],
      );
    } else {
      setSelectedSurfaces((prev) =>
        prev.includes(surface)
          ? prev.filter((s) => s !== surface)
          : [...prev, surface],
      );
    }
  };

  // Dynamic surface text
  const formatSurfaceChipText = (surfaces, toothNum) => {
    if (!surfaces || surfaces.length === 0) {
      return `Tooth ${toothNum || 12} - Whole tooth`;
    }
    const labelParts = surfaces.map((s) => SURFACE_LABELS[s] || s);
    return `Tooth ${toothNum || 12} - ${labelParts.join(" - ")}`;
  };

  return (
    <Drawer
      open={drawerOpen}
      onClose={() => setDrawerOpen(false)}
      width={390}
      closable={false}
      mask={false}
      styles={{
        body: {
          padding: 0,
          display: "flex",
          flexDirection: "column",
          height: "100%",
          background: "#FFFFFF",
        },
        content: {
          borderRadius: 0,
          overflow: "hidden",
          boxShadow: "-6px 0 24px rgba(0, 48, 86, 0.12)",
        },
      }}
    >
      {/* HEADER */}
      <div
        style={{
          padding: "18px 22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #F1F5F9",
        }}
      >
        <span style={{ fontSize: "18px", fontWeight: "700", color: "#003056" }}>
          {activeTab === "treatment"
            ? "Treatment Planner"
            : activeTab === "finding"
              ? "Oral Finding"
              : "Procedures"}
        </span>

        <div
          onClick={() => setDrawerOpen(false)}
          style={{
            width: "30px",
            height: "30px",
            borderRadius: "50%",
            border: "1.5px solid #CBD5E1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "#64748B",
          }}
        >
          <CloseOutlined style={{ fontSize: "12px" }} />
        </div>
      </div>

      {/* SCROLLABLE CONTENT */}
      <div style={{ padding: "20px 22px", flex: 1, overflowY: "auto" }}>
        {/* Top Navigation Segmented Tabs */}
        <div
          style={{
            display: "flex",
            backgroundColor: "#F0F6FD",
            border: "1px solid #E0EDFB",
            borderRadius: "28px",
            padding: "4px",
            marginBottom: "20px",
          }}
        >
          <button
            onClick={() => setActiveTab("treatment")}
            style={{
              flex: 1,
              padding: "8px 0",
              fontSize: "13px",
              fontWeight: activeTab === "treatment" ? "600" : "500",
              color: activeTab === "treatment" ? "#003056" : "#64748B",
              backgroundColor:
                activeTab === "treatment" ? "#FFFFFF" : "transparent",
              border:
                activeTab === "treatment" ? "1.5px solid #2563EB" : "none",
              borderRadius: "22px",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            Treatment
          </button>
          <button
            onClick={() => setActiveTab("finding")}
            style={{
              flex: 1,
              padding: "8px 0",
              fontSize: "13px",
              fontWeight: activeTab === "finding" ? "600" : "500",
              color: activeTab === "finding" ? "#003056" : "#64748B",
              backgroundColor:
                activeTab === "finding" ? "#FFFFFF" : "transparent",
              border: activeTab === "finding" ? "1.5px solid #2563EB" : "none",
              borderRadius: "22px",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            Oral Finding
          </button>
          <button
            onClick={() => setActiveTab("procedure")}
            style={{
              flex: 1,
              padding: "8px 0",
              fontSize: "13px",
              fontWeight: activeTab === "procedure" ? "600" : "500",
              color: activeTab === "procedure" ? "#003056" : "#64748B",
              backgroundColor:
                activeTab === "procedure" ? "#FFFFFF" : "transparent",
              border:
                activeTab === "procedure" ? "1.5px solid #2563EB" : "none",
              borderRadius: "22px",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            Procedures
          </button>
        </div>

        {/* SELECTED TEETH SECTION */}
        <div style={{ marginBottom: "18px" }}>
          <div
            style={{
              fontSize: "11px",
              fontWeight: "700",
              color: "#64748B",
              letterSpacing: "0.05em",
              marginBottom: "8px",
              textTransform: "uppercase",
            }}
          >
            SELECTED TEETH
          </div>

          {/* Row 1: Selected Tooth Numbers (e.g. 12 x) */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: "8px",
            }}
          >
            {selectedTeeth.map((id) => {
              const tObj = ALL_TEETH.find((t) => t.id === id);
              return (
                <div
                  key={id}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    backgroundColor: "#E2EFFF",
                    color: "#003056",
                    padding: "5px 14px",
                    borderRadius: "16px",
                    fontSize: "13px",
                    fontWeight: "600",
                  }}
                >
                  <span>{tObj?.number || id}</span>
                  <CloseOutlined
                    onClick={() => {
                      const upd = selectedTeeth.filter((tid) => tid !== id);
                      setSelectedTeeth(upd);
                      if (upd.length === 0) setDrawerOpen(false);
                    }}
                    style={{ fontSize: "10px", cursor: "pointer" }}
                  />
                </div>
              );
            })}
          </div>

          {/* Row 2: Selected Tooth Surface Summary Chip */}
          {selectedTeeth.length > 0 && (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "#E2EFFF",
                color: "#003056",
                padding: "6px 14px",
                borderRadius: "16px",
                fontSize: "13px",
                fontWeight: "600",
              }}
            >
              <span>
                {formatSurfaceChipText(
                  activeTab === "procedure"
                    ? procedureSurfaces
                    : selectedSurfaces,
                  primarySelectedToothNum,
                )}
              </span>
              <CloseOutlined
                onClick={() => {
                  if (activeTab === "procedure") setProcedureSurfaces([]);
                  else setSelectedSurfaces([]);
                }}
                style={{ fontSize: "10px", cursor: "pointer" }}
              />
            </div>
          )}
        </div>

        {/* TAB 1: TREATMENT */}
        {activeTab === "treatment" && (
          <div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                color: "#64748B",
                letterSpacing: "0.05em",
                marginBottom: "8px",
              }}
            >
              SET STATUS
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "8px",
                marginBottom: "18px",
              }}
            >
              {STATUS_OPTIONS.map((item) => {
                const isSelected = treatmentStatus === item.key;
                return (
                  <div
                    key={item.key}
                    onClick={() => {
                      setTreatmentStatus(item.key);
                      if (item.key === "braces") {
                        setTreatmentPrice("42000");
                      }
                    }}
                    style={{
                      border: isSelected
                        ? `2px solid ${item.color}`
                        : "1.5px solid #E2E8F0",
                      backgroundColor: isSelected ? item.bg : "#FFFFFF",
                      padding: "9px 12px",
                      borderRadius: "10px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        backgroundColor: item.color,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: isSelected ? "700" : "500",
                        color: isSelected ? item.color : "#334155",
                      }}
                    >
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* BRACES SPECIAL BANNER & QUICK SPAN SELECTION */}
            {treatmentStatus === "braces" && (
              <div style={{ marginBottom: "16px" }}>
                <div
                  style={{
                    fontSize: "11px",
                    fontWeight: "700",
                    color: "#64748B",
                    letterSpacing: "0.05em",
                    marginBottom: "8px",
                  }}
                >
                  QUICK SPAN SELECTION
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={onSelectUpperArch}
                    style={{
                      flex: 1,
                      minWidth: "85px",
                      padding: "8px 10px",
                      borderRadius: "10px",
                      border: "1.5px solid #5B7A99",
                      backgroundColor: "#EEF2F6",
                      color: "#5B7A99",
                      fontSize: "11.5px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    Upper Arch
                  </button>
                  <button
                    type="button"
                    onClick={onSelectLowerArch}
                    style={{
                      flex: 1,
                      minWidth: "85px",
                      padding: "8px 10px",
                      borderRadius: "10px",
                      border: "1.5px solid #5B7A99",
                      backgroundColor: "#EEF2F6",
                      color: "#5B7A99",
                      fontSize: "11.5px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    Lower Arch
                  </button>
                  <button
                    type="button"
                    onClick={onSelectAllTeeth}
                    style={{
                      flex: 1,
                      minWidth: "85px",
                      padding: "8px 10px",
                      borderRadius: "10px",
                      border: "1.5px solid #5B7A99",
                      backgroundColor: "#EEF2F6",
                      color: "#5B7A99",
                      fontSize: "11.5px",
                      fontWeight: "700",
                      cursor: "pointer",
                    }}
                  >
                    Full Mouth
                  </button>
                </div>
              </div>
            )}

            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                color: "#64748B",
                letterSpacing: "0.05em",
                marginBottom: "8px",
              }}
            >
              STAGE
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "8px",
                marginBottom: "18px",
              }}
            >
              <button
                onClick={() => {
                  setTreatmentStage("Planned");
                  if (!treatmentDueDate) setTreatmentDueDate(dayjs());
                }}
                style={{
                  padding: "10px 0",
                  fontSize: "13px",
                  fontWeight: "700",
                  backgroundColor:
                    treatmentStage === "Planned" ? "#003056" : "#FFFFFF",
                  color: treatmentStage === "Planned" ? "#FFFFFF" : "#64748B",
                  border: "1.5px solid",
                  borderColor:
                    treatmentStage === "Planned" ? "#003056" : "#E2E8F0",
                  borderRadius: "10px",
                  cursor: "pointer",
                }}
              >
                Planned
              </button>
              <button
                onClick={() => {
                  setTreatmentStage("Completed");
                  setTreatmentDueDate(dayjs());
                }}
                style={{
                  padding: "10px 0",
                  fontSize: "13px",
                  fontWeight: "700",
                  backgroundColor:
                    treatmentStage === "Completed" ? "#003056" : "#FFFFFF",
                  color: treatmentStage === "Completed" ? "#FFFFFF" : "#64748B",
                  border: "1.5px solid",
                  borderColor:
                    treatmentStage === "Completed" ? "#003056" : "#E2E8F0",
                  borderRadius: "10px",
                  cursor: "pointer",
                }}
              >
                Completed
              </button>
            </div>

            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                color: "#64748B",
                letterSpacing: "0.05em",
                marginBottom: "6px",
              }}
            >
              {treatmentStage === "Completed"
                ? "COMPLETION DATE"
                : "PLANNED DATE & TIME"}
            </div>
            {treatmentStage === "Completed" ? (
              <DatePicker
                value={treatmentDueDate}
                onChange={(d) => setTreatmentDueDate(d)}
                format="DD MMM YYYY"
                style={{
                  width: "100%",
                  height: "42px",
                  borderRadius: "10px",
                  marginBottom: "18px",
                }}
              />
            ) : (
              <DatePicker
                showTime={{ format: "hh:mm A", use12Hours: true }}
                value={treatmentDueDate}
                onChange={(d) => setTreatmentDueDate(d)}
                format="DD MMM YYYY, hh:mm A"
                placeholder="Select planned date & time"
                style={{
                  width: "100%",
                  height: "42px",
                  borderRadius: "10px",
                  marginBottom: "18px",
                }}
              />
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "6px",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: "700",
                  color: "#64748B",
                  letterSpacing: "0.05em",
                }}
              >
                {treatmentStatus === "braces"
                  ? `TOTAL TREATMENT COST (${selectedTeeth.length} TEETH)`
                  : "PRICE PER TOOTH"}
              </span>
              {treatmentStatus === "braces" && selectedTeeth.length > 0 && (
                <span
                  style={{
                    fontSize: "11px",
                    color: "#5B7A99",
                    fontWeight: "600",
                  }}
                >
                  ≈ ₹
                  {Math.round(
                    (Number(treatmentPrice) || 0) /
                      Math.max(selectedTeeth.length, 1),
                  )}{" "}
                  / tooth
                </span>
              )}
            </div>
            <Input
              prefix="₹"
              value={treatmentPrice}
              onChange={(e) => setTreatmentPrice(e.target.value)}
              placeholder={treatmentStatus === "braces" ? "42000" : "500"}
              style={{
                height: "42px",
                borderRadius: "10px",
                fontWeight: "600",
                color: "#0F172A",
              }}
            />
          </div>
        )}

        {/* TAB 2: ORAL FINDING */}
        {activeTab === "finding" && (
          <div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                color: "#64748B",
                letterSpacing: "0.05em",
                marginBottom: "8px",
              }}
            >
              FINDING
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginBottom: "14px",
              }}
            >
              {FINDING_PRESETS.map((tag) => {
                const isSelected = selectedFindingTag === tag;
                return (
                  <div
                    key={tag}
                    onClick={() => setSelectedFindingTag(tag)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "20px",
                      border: isSelected
                        ? "1.5px solid #003056"
                        : "1.5px solid #E2E8F0",
                      backgroundColor: isSelected ? "#003056" : "#FFFFFF",
                      color: isSelected ? "#FFFFFF" : "#0F172A",
                      fontSize: "13px",
                      fontWeight: "500",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {tag}
                  </div>
                );
              })}
            </div>

            <Input
              placeholder="Or type a custom finding"
              value={customFinding}
              onChange={(e) => setCustomFinding(e.target.value)}
              style={{
                height: "42px",
                borderRadius: "10px",
                marginBottom: "20px",
              }}
            />

            {/* TOOTH AREA */}
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                color: "#64748B",
                letterSpacing: "0.05em",
                marginBottom: "10px",
              }}
            >
              TOOTH AREA
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                margin: "12px 0 10px 0",
              }}
            >
              {/* Top: B */}
              <button
                onClick={() => toggleSurface("B")}
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "10px",
                  backgroundColor: selectedSurfaces.includes("B")
                    ? "#003056"
                    : "#F8FAFC",
                  color: selectedSurfaces.includes("B") ? "#FFFFFF" : "#0F172A",
                  fontWeight: "700",
                  fontSize: "14px",
                  border: "1.5px solid",
                  borderColor: selectedSurfaces.includes("B")
                    ? "#003056"
                    : "#E2E8F0",
                  cursor: "pointer",
                }}
              >
                B
              </button>

              {/* Middle Row: M - O - D */}
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  onClick={() => toggleSurface("M")}
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "10px",
                    backgroundColor: selectedSurfaces.includes("M")
                      ? "#003056"
                      : "#F8FAFC",
                    color: selectedSurfaces.includes("M")
                      ? "#FFFFFF"
                      : "#0F172A",
                    fontWeight: "700",
                    fontSize: "14px",
                    border: "1.5px solid",
                    borderColor: selectedSurfaces.includes("M")
                      ? "#003056"
                      : "#E2E8F0",
                    cursor: "pointer",
                  }}
                >
                  M
                </button>
                <button
                  onClick={() => toggleSurface("O")}
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "10px",
                    backgroundColor: selectedSurfaces.includes("O")
                      ? "#003056"
                      : "#F8FAFC",
                    color: selectedSurfaces.includes("O")
                      ? "#FFFFFF"
                      : "#0F172A",
                    fontWeight: "700",
                    fontSize: "14px",
                    border: "1.5px solid",
                    borderColor: selectedSurfaces.includes("O")
                      ? "#003056"
                      : "#E2E8F0",
                    cursor: "pointer",
                  }}
                >
                  O
                </button>
                <button
                  onClick={() => toggleSurface("D")}
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "10px",
                    backgroundColor: selectedSurfaces.includes("D")
                      ? "#003056"
                      : "#F8FAFC",
                    color: selectedSurfaces.includes("D")
                      ? "#FFFFFF"
                      : "#0F172A",
                    fontWeight: "700",
                    fontSize: "14px",
                    border: "1.5px solid",
                    borderColor: selectedSurfaces.includes("D")
                      ? "#003056"
                      : "#E2E8F0",
                    cursor: "pointer",
                  }}
                >
                  D
                </button>
              </div>

              {/* Bottom: L */}
              <button
                onClick={() => toggleSurface("L")}
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "10px",
                  backgroundColor: selectedSurfaces.includes("L")
                    ? "#003056"
                    : "#F8FAFC",
                  color: selectedSurfaces.includes("L") ? "#FFFFFF" : "#0F172A",
                  fontWeight: "700",
                  fontSize: "14px",
                  border: "1.5px solid",
                  borderColor: selectedSurfaces.includes("L")
                    ? "#003056"
                    : "#E2E8F0",
                  cursor: "pointer",
                }}
              >
                L
              </button>
            </div>

            {/* Surface legend */}
            <div
              style={{
                fontSize: "11px",
                color: "#64748B",
                textAlign: "center",
                lineHeight: "1.8",
                marginTop: "12px",
              }}
            >
              • B-Buccal / Facial • M-Mesial • L-lingual/Palatal • D-Distal
            </div>
          </div>
        )}

        {/* TAB 3: PROCEDURES */}
        {activeTab === "procedure" && (
          <div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                color: "#64748B",
                letterSpacing: "0.05em",
                marginBottom: "8px",
              }}
            >
              PROCEDURE
            </div>
            <Input
              placeholder="Root Canal Therapy"
              value={procedureSearchText}
              onChange={(e) => setProcedureSearchText(e.target.value)}
              style={{
                height: "42px",
                borderRadius: "10px",
                marginBottom: "18px",
              }}
            />

            {/* TOOTH AREA */}
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                color: "#64748B",
                letterSpacing: "0.05em",
                marginBottom: "10px",
              }}
            >
              TOOTH AREA
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                margin: "12px 0 10px 0",
              }}
            >
              {/* Top: B */}
              <button
                onClick={() => toggleSurface("B", true)}
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "10px",
                  backgroundColor: procedureSurfaces.includes("B")
                    ? "#003056"
                    : "#F8FAFC",
                  color: procedureSurfaces.includes("B")
                    ? "#FFFFFF"
                    : "#0F172A",
                  fontWeight: "700",
                  fontSize: "14px",
                  border: "1.5px solid",
                  borderColor: procedureSurfaces.includes("B")
                    ? "#003056"
                    : "#E2E8F0",
                  cursor: "pointer",
                }}
              >
                B
              </button>

              {/* Middle Row: M - O - D */}
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  onClick={() => toggleSurface("M", true)}
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "10px",
                    backgroundColor: procedureSurfaces.includes("M")
                      ? "#003056"
                      : "#F8FAFC",
                    color: procedureSurfaces.includes("M")
                      ? "#FFFFFF"
                      : "#0F172A",
                    fontWeight: "700",
                    fontSize: "14px",
                    border: "1.5px solid",
                    borderColor: procedureSurfaces.includes("M")
                      ? "#003056"
                      : "#E2E8F0",
                    cursor: "pointer",
                  }}
                >
                  M
                </button>
                <button
                  onClick={() => toggleSurface("O", true)}
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "10px",
                    backgroundColor: procedureSurfaces.includes("O")
                      ? "#003056"
                      : "#F8FAFC",
                    color: procedureSurfaces.includes("O")
                      ? "#FFFFFF"
                      : "#0F172A",
                    fontWeight: "700",
                    fontSize: "14px",
                    border: "1.5px solid",
                    borderColor: procedureSurfaces.includes("O")
                      ? "#003056"
                      : "#E2E8F0",
                    cursor: "pointer",
                  }}
                >
                  O
                </button>
                <button
                  onClick={() => toggleSurface("D", true)}
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "10px",
                    backgroundColor: procedureSurfaces.includes("D")
                      ? "#003056"
                      : "#F8FAFC",
                    color: procedureSurfaces.includes("D")
                      ? "#FFFFFF"
                      : "#0F172A",
                    fontWeight: "700",
                    fontSize: "14px",
                    border: "1.5px solid",
                    borderColor: procedureSurfaces.includes("D")
                      ? "#003056"
                      : "#E2E8F0",
                    cursor: "pointer",
                  }}
                >
                  D
                </button>
              </div>

              {/* Bottom: L */}
              <button
                onClick={() => toggleSurface("L", true)}
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "10px",
                  backgroundColor: procedureSurfaces.includes("L")
                    ? "#003056"
                    : "#F8FAFC",
                  color: procedureSurfaces.includes("L")
                    ? "#FFFFFF"
                    : "#0F172A",
                  fontWeight: "700",
                  fontSize: "14px",
                  border: "1.5px solid",
                  borderColor: procedureSurfaces.includes("L")
                    ? "#003056"
                    : "#E2E8F0",
                  cursor: "pointer",
                }}
              >
                L
              </button>
            </div>

            {/* Surface legend */}
            <div
              style={{
                fontSize: "11px",
                color: "#64748B",
                textAlign: "center",
                lineHeight: "1.8",
                marginTop: "12px",
                marginBottom: "18px",
              }}
            >
              • B-Buccal / Facial • M-Mesial • L-lingual/Palatal • D-Distal
            </div>

            {/* NUMBER OF VISITS */}
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                color: "#64748B",
                letterSpacing: "0.05em",
                marginBottom: "8px",
              }}
            >
              NUMBER OF VISITS
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                marginBottom: "18px",
              }}
            >
              <button
                onClick={() =>
                  onVisitsChange?.(Math.max(1, (numVisits || 1) - 1))
                }
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "8px",
                  border: "1.5px solid #E2E8F0",
                  backgroundColor: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: (numVisits || 1) > 1 ? "pointer" : "default",
                  color: (numVisits || 1) > 1 ? "#003056" : "#CBD5E1",
                }}
              >
                <MinusOutlined style={{ fontSize: "12px" }} />
              </button>
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: "700",
                  color: "#003056",
                }}
              >
                {numVisits || 1}
              </span>
              <button
                onClick={() =>
                  onVisitsChange?.(Math.min(10, (numVisits || 1) + 1))
                }
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "8px",
                  border: "1.5px solid #E2E8F0",
                  backgroundColor: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: (numVisits || 1) < 10 ? "pointer" : "default",
                  color: (numVisits || 1) < 10 ? "#003056" : "#CBD5E1",
                }}
              >
                <PlusOutlined style={{ fontSize: "12px" }} />
              </button>
            </div>

            {/* SITTINGS DATES */}
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                color: "#64748B",
                letterSpacing: "0.05em",
                marginBottom: "10px",
              }}
            >
              SITTINGS DATES ({numVisits || 1}{" "}
              {(numVisits || 1) > 1 ? "VISITS" : "VISIT"})
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginBottom: "18px",
              }}
            >
              {Array.from({ length: numVisits || 1 }).map((_, idx) => {
                const currentDate =
                  sittingDates && sittingDates[idx]
                    ? sittingDates[idx]
                    : dayjs().add(idx * 7, "day");
                return (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: "600",
                        color: "#003056",
                        minWidth: "60px",
                        flexShrink: 0,
                      }}
                    >
                      Visit {idx + 1}:
                    </span>
                    <DatePicker
                      value={currentDate}
                      onChange={(d) => onSittingDateChange?.(idx, d)}
                      format="DD MMM YYYY"
                      style={{
                        flex: 1,
                        height: "40px",
                        borderRadius: "10px",
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* STICKY BOTTOM BUTTON */}
      <div
        style={{
          padding: "16px 22px",
          backgroundColor: "#F1F6FB",
          borderTop: "1px solid #E2E8F0",
        }}
      >
        <Button
          type="primary"
          onClick={() => {
            if (activeTab === "treatment") onApplyTreatment();
            else if (activeTab === "finding") onApplyFinding();
            else onApplyProcedure();
          }}
          block
          style={{
            height: "48px",
            borderRadius: "12px",
            backgroundColor: "#00529B",
            fontWeight: "700",
            fontSize: "15px",
          }}
        >
          {selectedTeeth.length > 1
            ? `Apply Teeth (${selectedTeeth.length} Teeth)`
            : selectedTeeth.length === 1
              ? `Apply Tooth ${primarySelectedToothNum}`
              : "Apply Teeth"}
        </Button>
      </div>
    </Drawer>
  );
};

export default DentalDrawer;
