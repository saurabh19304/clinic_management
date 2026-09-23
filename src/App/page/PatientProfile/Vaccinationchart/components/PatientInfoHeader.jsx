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
  doctorName = "Dr. Yash Chopra",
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

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#fff",
        borderRadius: 16,
        padding: "16px 24px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
        marginBottom: 20,
        flexWrap: "wrap",
        gap: 16,
      }}
    >
      {/* Left Patient Info */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Tooltip title="Exit to Patient Profile">
          <div
            onClick={onExit}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#eff6ff";
              e.currentTarget.style.borderColor = "#93c5fd";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#fff";
              e.currentTarget.style.borderColor = "#bfdbfe";
            }}
            style={{
              marginRight: "4px",
              border: "1px solid #bfdbfe",
              backgroundColor: "#fff",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              cursor: "pointer",
              transition: "all 0.2s",
              flexShrink: 0,
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#003893"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="9 16 5 12 9 8" />
              <line x1="5" y1="12" x2="13" y2="12" />
            </svg>
          </div>
        </Tooltip>
        <Avatar
          size={52}
          style={{
            backgroundColor: "#3B82F6",
            color: "#fff",
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: "0.5px",
          }}
        >
          {initials}
        </Avatar>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: "#003893", fontSize: "16px", fontWeight: 700, fontFamily: "Roboto, sans-serif" }}>
              {patientName || "Patient"}
            </span>
            <UserOutlined style={{ color: "#003893", fontSize: 14 }} />
          </div>
          <div style={{ fontSize: "13px", color: "#64748B", marginTop: 2, fontWeight: 500 }}>
            {gender || "—"} | {age || "—"}
          </div>
          <div style={{ fontSize: "12px", color: "#94A3B8", marginTop: 1 }}>
            Consultation with {doctorName || "Dr. Yash Chopra"}
          </div>
        </div>
      </div>

      {/* Middle Stats Badges with Quick One-Click Filter */}
      {stats && (
        <div id="tour-stats-filter" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <div
            onClick={() => onSelectStatusFilter && onSelectStatusFilter(statusFilter === "vaccinated" ? "all" : "vaccinated")}
            style={{
              padding: "5px 12px",
              borderRadius: 8,
              background: "#C8F7DC",
              color: "#065F46",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s ease",
              outline: statusFilter === "vaccinated" ? "2.5px solid #059669" : "none",
              outlineOffset: "1px",
              boxShadow: statusFilter === "vaccinated" ? "0 2px 8px rgba(6,95,70,0.25)" : "none",
              transform: statusFilter === "vaccinated" ? "scale(1.04)" : "scale(1)",
              userSelect: "none",
            }}
            title="Click to filter Vaccinated doses"
          >
            Vaccinated: {stats.vaccinated ?? 0}
          </div>
          <div
            onClick={() => onSelectStatusFilter && onSelectStatusFilter(statusFilter === "due" ? "all" : "due")}
            style={{
              padding: "5px 12px",
              borderRadius: 8,
              background: "#FFE7CF",
              color: "#C2650A",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s ease",
              outline: statusFilter === "due" ? "2.5px solid #D97706" : "none",
              outlineOffset: "1px",
              boxShadow: statusFilter === "due" ? "0 2px 8px rgba(194,101,10,0.25)" : "none",
              transform: statusFilter === "due" ? "scale(1.04)" : "scale(1)",
              userSelect: "none",
            }}
            title="Click to filter Due doses"
          >
            Due: {stats.due ?? 0}
          </div>
          <div
            onClick={() => onSelectStatusFilter && onSelectStatusFilter(statusFilter === "overdue" ? "all" : "overdue")}
            style={{
              padding: "5px 12px",
              borderRadius: 8,
              background: "#FFD9D9",
              color: "#C22B2B",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s ease",
              outline: statusFilter === "overdue" ? "2.5px solid #E11D48" : "none",
              outlineOffset: "1px",
              boxShadow: statusFilter === "overdue" ? "0 2px 8px rgba(194,43,43,0.25)" : "none",
              transform: statusFilter === "overdue" ? "scale(1.04)" : "scale(1)",
              userSelect: "none",
            }}
            title="Click to filter Overdue doses"
          >
            Overdue: {stats.overdue ?? 0}
          </div>
          <div
            onClick={() => onSelectStatusFilter && onSelectStatusFilter(statusFilter === "not_started" ? "all" : "not_started")}
            style={{
              padding: "5px 12px",
              borderRadius: 8,
              background: "#EFF6FF",
              color: "#1D4ED8",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s ease",
              outline: statusFilter === "not_started" ? "2.5px solid #2563EB" : "none",
              outlineOffset: "1px",
              boxShadow: statusFilter === "not_started" ? "0 2px 8px rgba(29,78,216,0.25)" : "none",
              transform: statusFilter === "not_started" ? "scale(1.04)" : "scale(1)",
              userSelect: "none",
            }}
            title="Click to filter Not Started doses"
          >
            Not Started: {stats.not_started ?? 0}
          </div>
          {statusFilter !== "all" && (
            <div
              onClick={() => onSelectStatusFilter && onSelectStatusFilter("all")}
              style={{
                padding: "3px 8px",
                borderRadius: 6,
                background: "#E2E8F0",
                color: "#475569",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
                userSelect: "none",
              }}
              title="Reset filter to show all"
            >
              Reset ✕
            </div>
          )}
        </div>
      )}

      {/* Right Action Buttons */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        {/* Quick Vaccine Search */}
        {onSearchChange && (
          <div id="tour-search-bar">
            <Input
              prefix={
                <SearchOutlined
                  style={{
                    color: isSearchFocused || searchQuery ? "#0052CC" : "#64748B",
                    fontSize: 14,
                    marginRight: 4,
                    transition: "color 0.2s ease",
                  }}
                />
              }
              placeholder="Search vaccine (e.g. Polio, BCG)..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              allowClear
              style={{
                width: 270,
                height: 40,
                borderRadius: 8,
                background: isSearchFocused || searchQuery ? "#FFFFFF" : "#F8FAFC",
                border: isSearchFocused || searchQuery ? "1.5px solid #0052CC" : "1.5px solid #CBD5E1",
                boxShadow: "none",
                fontSize: 13,
                fontWeight: 500,
                transition: "border 0.15s ease, background 0.15s ease",
              }}
            />
          </div>
        )}

        {/* Action Group */}
        <div id="tour-action-buttons" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* 1. Filter Popover */}
          <Popover
            content={filterContent}
            title={<span style={{ fontSize: 14, fontWeight: 600, color: "#003893" }}>Filter Vaccination</span>}
            trigger="click"
            open={isFilterOpen}
            onOpenChange={(visible) => setIsFilterOpen(visible)}
            placement="bottomRight"
          >
            <Button
              icon={<SlidersOutlined style={{ fontSize: 14 }} />}
              style={{
                borderRadius: 8,
                height: 40,
                padding: "0 18px",
                fontWeight: 600,
                color: "#1E293B",
                borderColor: "#CBD5E1",
              }}
            >
              Filter
            </Button>
          </Popover>

          {/* 2. Add Vaccination */}
          <Button
            onClick={onAddVaccination}
            style={{
              borderRadius: 8,
              height: 40,
              padding: "0 18px",
              fontWeight: 600,
              color: "#0052CC",
              borderColor: "#CBD5E1",
            }}
          >
            Add Vaccination
          </Button>

          {/* 3. Print & Preview */}
          <Button
            type="primary"
            icon={<PrinterOutlined style={{ fontSize: 16, color: "#FFFFFF" }} />}
            onClick={onPrintPreview}
            style={{
              height: 40,
              padding: "8px 20px",
              borderRadius: 10,
              background: "linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%)",
              fontFamily: "Roboto, system-ui, sans-serif",
              fontWeight: 500,
              fontSize: 15,
              color: "#FFFFFF",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              border: "none",
              boxShadow: "none",
            }}
          >
            Print &amp; Preview
          </Button>

          {/* 4. Guided Tour Replay Button */}
          {onStartTour && (
            <Tooltip title="Guided Tour of Vaccination Chart">
              <Button
                icon={<QuestionCircleOutlined style={{ fontSize: 15, color: "#0052CC" }} />}
                onClick={onStartTour}
                style={{
                  borderRadius: 8,
                  height: 40,
                  padding: "0 13px",
                  fontWeight: 600,
                  color: "#0052CC",
                  borderColor: "#CBD5E1",
                  background: "#F8FAFC",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                Guide
              </Button>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  );
}
