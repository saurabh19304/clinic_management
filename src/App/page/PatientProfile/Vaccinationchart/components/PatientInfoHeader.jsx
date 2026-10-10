import React from "react";
import { Avatar, Button, Popover, Tooltip, Input } from "antd";
import { SlidersOutlined, PrinterOutlined, UserOutlined, SearchOutlined, QuestionCircleOutlined } from "@ant-design/icons";

/**
 * PatientInfoHeader Component
 * Preserves the exact header UI: Patient avatar/name/vitals, Exit button, Interactive Stats badges, Vaccine search, Filter, Add Vaccination, Print & Preview.
 */
export default function PatientInfoHeader({
  patientName = "Patient",
  gender = "Male",
  age = "—",
  doctorName = "",
  stats = null,
  statusFilter = "all",
  onSelectStatusFilter,
  searchQuery = "",
  onSearchChange,
  onPrintPreview,
  onAddVaccination,
  filterContent,
  isFilterOpen,
  setIsFilterOpen,
  onExit,
  onStartTour,
}) {
  const initials = patientName
    ? patientName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0]?.toUpperCase())
      .slice(0, 2)
      .join("") || "PT"
    : "PT";

  const [isSearchFocused, setIsSearchFocused] = React.useState(false);
  const [isSearchHovered, setIsSearchHovered] = React.useState(false);
  const [isExitHovered, setIsExitHovered] = React.useState(false);

  // Format decimal age strings (e.g. 22.073972602739726 -> 22 Yrs)
  const formatDisplayAge = (rawAge) => {
    if (!rawAge || rawAge === "—") return "—";
    const num = parseFloat(rawAge);
    if (isNaN(num)) return rawAge;
    if (num < 1) {
      const months = Math.round(num * 12);
      return `${months} ${months === 1 ? "M" : "Months"}`;
    }
    return `${Math.floor(num)} Yrs`;
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#fff",
        borderRadius: 8,
        padding: "12px 20px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        border: "1px solid #E2E8F0",
        marginBottom: 16,
        flexWrap: "nowrap",
        gap: 12,
        width: "100%",
        boxSizing: "border-box",
        overflowX: "auto",
      }}
    >
      {/* 1. Left Patient Info */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <Tooltip title="Exit to Patient Profile">
          <div
            onClick={onExit}
            onMouseEnter={(e) => {
              setIsExitHovered(true);
              e.currentTarget.style.backgroundColor = "#F4F4F5";
              e.currentTarget.style.borderColor = "#D4D4D8";
            }}
            onMouseLeave={(e) => {
              setIsExitHovered(false);
              e.currentTarget.style.backgroundColor = "#fff";
              e.currentTarget.style.borderColor = "#E4E4E7";
            }}
            style={{
              marginRight: "2px",
              border: "1px solid #E4E4E7",
              backgroundColor: "#fff",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: "50%",
              width: "38px",
              height: "38px",
              cursor: "pointer",
              transition: "all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
              flexShrink: 0,
            }}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#475569"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                transform: isExitHovered ? "translateX(-3px)" : "translateX(0)",
                transition: "transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
              }}
            >
              <path d="M14 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="9 16 5 12 9 8" />
              <line x1="5" y1="12" x2="13" y2="12" />
            </svg>
          </div>
        </Tooltip>
        <Avatar
          size={46}
          style={{
            backgroundColor: "#F1F5F9",
            color: "#0F172A",
            border: "1px solid #CBD5E1",
            fontWeight: 700,
            fontSize: 17,
            letterSpacing: "0.5px",
            flexShrink: 0,
          }}
        >
          {initials}
        </Avatar>
        <div style={{ whiteSpace: "nowrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: "#0F172A", fontSize: "15px", fontWeight: 700, fontFamily: "Roboto, sans-serif" }}>
              {patientName || "Patient"}
            </span>
            <UserOutlined style={{ color: "#0F172A", fontSize: 13 }} />
          </div>
          <div style={{ fontSize: "12px", color: "#64748B", marginTop: 1, fontWeight: 500 }}>
            {gender || "—"} | {formatDisplayAge(age)}
          </div>
          {doctorName ? (
            <div style={{ fontSize: "11px", color: "#94A3B8", marginTop: 1 }}>
              Consultation with {doctorName.startsWith("Dr.") ? doctorName : `Dr. ${doctorName}`}
            </div>
          ) : null}
        </div>
      </div>

      {/* 2. Middle Stats Badges with Quick One-Click Filter */}
      {stats && (
        <div id="tour-stats-filter" style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <div
            className="stat-filter-badge"
            onClick={() => onSelectStatusFilter && onSelectStatusFilter(statusFilter === "vaccinated" ? "all" : "vaccinated")}
            style={{
              padding: "4px 9px",
              borderRadius: 7,
              background: "#C8F7DC",
              color: "#065F46",
              fontSize: 11.5,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)",
              outline: statusFilter === "vaccinated" ? "2.5px solid #059669" : "none",
              outlineOffset: "1px",
              boxShadow: statusFilter === "vaccinated" ? "0 2px 8px rgba(6,95,70,0.25)" : "none",
              transform: statusFilter === "vaccinated" ? "scale(1.05)" : "scale(1)",
              userSelect: "none",
              whiteSpace: "nowrap",
            }}
            title="Click to filter Vaccinated doses"
          >
            Vaccinated: {stats.vaccinated ?? 0}
          </div>
          <div
            className="stat-filter-badge"
            onClick={() => onSelectStatusFilter && onSelectStatusFilter(statusFilter === "due" ? "all" : "due")}
            style={{
              padding: "4px 9px",
              borderRadius: 7,
              background: "#FFE7CF",
              color: "#C2650A",
              fontSize: 11.5,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)",
              outline: statusFilter === "due" ? "2.5px solid #D97706" : "none",
              outlineOffset: "1px",
              boxShadow: statusFilter === "due" ? "0 2px 8px rgba(194,101,10,0.25)" : "none",
              transform: statusFilter === "due" ? "scale(1.05)" : "scale(1)",
              userSelect: "none",
              whiteSpace: "nowrap",
            }}
            title="Click to filter Due doses"
          >
            Due: {stats.due ?? 0}
          </div>
          <div
            className="stat-filter-badge"
            onClick={() => onSelectStatusFilter && onSelectStatusFilter(statusFilter === "overdue" ? "all" : "overdue")}
            style={{
              padding: "4px 9px",
              borderRadius: 7,
              background: "#FFD9D9",
              color: "#C22B2B",
              fontSize: 11.5,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)",
              outline: statusFilter === "overdue" ? "2.5px solid #E11D48" : "none",
              outlineOffset: "1px",
              boxShadow: statusFilter === "overdue" ? "0 2px 8px rgba(194,43,43,0.25)" : "none",
              transform: statusFilter === "overdue" ? "scale(1.05)" : "scale(1)",
              userSelect: "none",
              whiteSpace: "nowrap",
            }}
            title="Click to filter Overdue doses"
          >
            Overdue: {stats.overdue ?? 0}
          </div>
          <div
            className="stat-filter-badge"
            onClick={() => onSelectStatusFilter && onSelectStatusFilter(statusFilter === "not_started" ? "all" : "not_started")}
            style={{
              padding: "4px 9px",
              borderRadius: 6,
              background: "#F4F4F5",
              color: "#52525B",
              fontSize: 11.5,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.18s ease",
              outline: statusFilter === "not_started" ? "2px solid #64748B" : "none",
              outlineOffset: "1px",
              boxShadow: statusFilter === "not_started" ? "0 1px 4px rgba(0,0,0,0.1)" : "none",
              transform: statusFilter === "not_started" ? "scale(1.04)" : "scale(1)",
              userSelect: "none",
              whiteSpace: "nowrap",
            }}
            title="Click to filter Not Started doses"
          >
            Not Started: {stats.not_started ?? 0}
          </div>
          {statusFilter !== "all" && (
            <div
              className="stat-reset-badge"
              onClick={() => onSelectStatusFilter && onSelectStatusFilter("all")}
              style={{
                padding: "3px 7px",
                borderRadius: 6,
                background: "#E2E8F0",
                color: "#475569",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
                userSelect: "none",
                animation: "resetSlideIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards",
                transition: "all 0.15s ease",
                whiteSpace: "nowrap",
              }}
              title="Reset filter to show all"
            >
              Reset ✕
            </div>
          )}
        </div>
      )}

      {/* 3. Right Action Buttons (Search + Filter + Add + Print + Guide) */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        {/* Quick Vaccine Search with static width */}
        {onSearchChange && (
          <div id="tour-search-bar">
            <Input
              prefix={
                <SearchOutlined
                  style={{
                    color: isSearchFocused || searchQuery ? "#0F172A" : "#64748B",
                    fontSize: 13,
                    marginRight: 3,
                    transition: "color 0.2s ease",
                  }}
                />
              }
              placeholder="Search vaccine..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              onMouseEnter={() => setIsSearchHovered(true)}
              onMouseLeave={(e) => setIsSearchHovered(false)}
              allowClear
              style={{
                width: 200,
                height: 38,
                borderRadius: 6,
                background: isSearchFocused || searchQuery ? "#FFFFFF" : "#F8FAFC",
                border:
                  isSearchFocused || searchQuery
                    ? "1.5px solid #64748B"
                    : isSearchHovered
                    ? "1.5px solid #94A3B8"
                    : "1.5px solid #CBD5E1",
                boxShadow: "none",
                fontSize: 12.5,
                fontWeight: 500,
                transition: "border 0.15s ease, background 0.15s ease",
              }}
            />
          </div>
        )}

        {/* Action Group */}
        <div id="tour-action-buttons" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* 1. Filter Popover */}
          <Popover
            content={filterContent}
            title={<span style={{ fontSize: 14, fontWeight: 600, color: "#0F172A" }}>Filter Vaccination</span>}
            trigger="click"
            open={isFilterOpen}
            onOpenChange={(visible) => setIsFilterOpen(visible)}
            placement="bottomRight"
          >
            <Button
              className="action-secondary-btn"
              icon={<SlidersOutlined style={{ fontSize: 13 }} />}
              style={{
                borderRadius: 6,
                height: 38,
                padding: "0 13px",
                fontWeight: 600,
                fontSize: 13,
                color: "#0F172A",
                borderColor: "#CBD5E1",
                background: "#F8FAFC",
              }}
            >
              Filter
            </Button>
          </Popover>

          {/* 2. Add Vaccination */}
          <Button
            className="action-secondary-btn"
            onClick={onAddVaccination}
            style={{
              borderRadius: 6,
              height: 38,
              padding: "0 13px",
              fontWeight: 600,
              fontSize: 13,
              color: "#0F172A",
              borderColor: "#CBD5E1",
              background: "#F8FAFC",
            }}
          >
            Add Vaccination
          </Button>

          {/* 3. Print & Preview */}
          <Button
            className="print-preview-btn"
            type="default"
            icon={<PrinterOutlined style={{ fontSize: 15, color: "#0F172A" }} />}
            onClick={onPrintPreview}
            style={{
              height: 38,
              padding: "0 15px",
              borderRadius: 6,
              background: "#F8FAFC",
              fontFamily: "Roboto, system-ui, sans-serif",
              fontWeight: 600,
              fontSize: 13.5,
              color: "#0F172A",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              border: "1px solid #CBD5E1",
              boxShadow: "none",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#E2E8F0";
              e.currentTarget.style.borderColor = "#94A3B8";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#F8FAFC";
              e.currentTarget.style.borderColor = "#CBD5E1";
            }}
          >
            Print &amp; Preview
          </Button>

          {/* 4. Guided Tour Replay Button */}
          {onStartTour && (
            <Tooltip title="Guided Tour of Vaccination Chart">
              <Button
                className="action-secondary-btn"
                icon={<QuestionCircleOutlined style={{ fontSize: 14, color: "#0F172A" }} />}
                onClick={onStartTour}
                style={{
                  borderRadius: 6,
                  height: 38,
                  padding: "0 11px",
                  fontWeight: 600,
                  fontSize: 13,
                  color: "#0F172A",
                  borderColor: "#CBD5E1",
                  background: "#F8FAFC",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                Guide
              </Button>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Scoped CSS for Header Microanimations */}
      <style>{`
        @keyframes resetSlideIn {
          0% { opacity: 0; transform: translateX(-8px) scale(0.9); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
        .stat-filter-badge:active {
          transform: scale(0.96) !important;
        }
        .stat-reset-badge:hover {
          background: #CBD5E1 !important;
          color: #1E293B !important;
        }
        .stat-reset-badge:active {
          transform: scale(0.95) !important;
        }
        .action-secondary-btn {
          transition: all 0.18s cubic-bezier(0.34, 1.56, 0.64, 1) !important;
        }
        .action-secondary-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08) !important;
        }
        .action-secondary-btn:active {
          transform: translateY(1px) scale(0.98) !important;
        }
        .print-preview-btn {
          transition: all 0.2s ease !important;
        }
        .print-preview-btn:hover {
          transform: translateY(-1px);
          background: #27272A !important;
          box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15) !important;
        }
        .print-preview-btn:active {
          transform: translateY(1px) scale(0.98) !important;
        }
        .print-preview-btn::after {
          content: "";
          position: absolute;
          top: -50%;
          left: -80%;
          width: 45%;
          height: 200%;
          background: linear-gradient(to right, rgba(255,255,255,0) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0) 100%);
          transform: rotate(25deg);
          pointer-events: none;
        }
        .print-preview-btn:hover::after {
          left: 140%;
          transition: left 0.65s cubic-bezier(0.4, 0, 0.2, 1);
        }
      `}</style>
    </div>
  );
}
