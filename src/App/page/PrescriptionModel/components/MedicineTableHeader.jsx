import React, { useState, useEffect, useMemo } from "react";
import { PlusOutlined, CaretDownOutlined, SearchOutlined, DeleteOutlined, CloseOutlined } from "@ant-design/icons";
import { Tooltip, Dropdown, Input, Tag, message, DatePicker } from "antd";
import dayjs from "dayjs";
import { useData } from "../../../../context/data-context";
import { fetchMedicineSettingCached } from "./medicineSettingsCache";
import { searchMedicineNotes } from "../../../components/EMR/Medicines/api";
import { formatFrequencyWithEmDash } from "../../../utils/dosageFrequencyHelper";
import "./Medicines.css";

const DEFAULT_TYPES = [
  "TAB", "CAP", "SYP", "INJ", "OINT", "CREAM", "DROP", "LOTION", "GEL", "POWDER", "SUSP", "RESP", "SACHET", "SPRAY"
];

const DEFAULT_DOSAGE_FREQUENCIES = [
  "OD", "0 — 0 — 1 — 1", "1 — 0 — 0", "TDS", "1 — 1 — 1", "0 — 0 — 1", "1 — 0 — 1", "BD", "HS", "SOS", "STAT",
  "Once a day", "Twice a day", "Thrice a day"
];

const DEFAULT_INSTRUCTIONS = [
  "After Food", "Before Food", "With Food", "Empty Stomach", "At Bedtime", "As Directed", "In the Morning", "In the Evening"
];

const DEFAULT_QUANTITIES = [
  "10", "15", "30", "5", "6", "7", "20", "60", "1", "2", "14", "50", "100"
];

const DEFAULT_INTERNAL_NOTES = [
  "Review in 1 week",
  "Review in 2 weeks",
  "Review in 1 month",
  "Review SOS",
  "Take with plenty of water",
  "Avoid alcohol",
  "Complete full course"
];

const DEFAULT_UNITS = [
  "mg", "ml", "gm", "tablet", "capsule", "drops", "puffs", "mcg", "IU", "vial", "ampoule", "sachet", "teaspoon", "tablespoon"
];

const BASELINE_CONFIDENCE = {
  frequency: {
    "od": 100, "0-0-1-1": 95, "0–0–1–1": 95, "0011": 95,
    "1-0-0": 90, "1–0–0": 90, "100": 90,
    "tds": 88, "1-1-1": 85, "1–1–1": 85, "111": 85,
    "0-0-1": 78, "0–0–1": 78, "001": 78,
    "1-0-1": 75, "1–0–1": 75, "101": 75,
    "bd": 72, "hs": 70, "sos": 65, "stat": 60,
    "once a day": 95, "twice a day": 80, "thrice a day": 85,
  },
  instruction: {
    "after food": 95, "after_food": 95,
    "before food": 95, "before_food": 95,
    "with food": 90, "with warm water": 90, "with water": 90,
    "empty stomach": 90, "at bedtime": 90, "at night": 90,
    "as directed": 85, "in the morning": 85, "in the evening": 85,
  },
  durationType: {
    "days": 95, "daily": 95,
    "weeks": 90, "weekly": 90,
    "months": 85, "monthly": 85,
  },
  duration: {
    "3": 95, "5": 95, "7": 92, "10": 90, "14": 90, "15": 88, "30": 85, "1": 85, "2": 80,
  },
  type: {
    "tab": 95, "tablet": 95, "cap": 90, "capsule": 90,
    "syp": 90, "syrup": 90, "inj": 85, "injection": 85,
    "oint": 82, "ointment": 82, "cream": 82, "gel": 80,
    "drop": 80, "drops": 80, "lotion": 78, "powder": 75,
  },
  quantity: {
    "10": 95, "15": 95, "30": 92, "5": 90, "6": 88, "7": 85, "20": 82, "60": 80, "1": 75, "2": 70,
  },
  unit: {
    "mg": 98, "ml": 95, "gm": 90, "tablet": 92, "capsule": 90, "drops": 88,
    "puffs": 85, "mcg": 85, "iu": 80, "vial": 80, "ampoule": 78, "sachet": 75,
  },
  route: {
    "oral (po)": 98, "oral": 98, "topical": 95,
    "intravenous (iv)": 90, "intramuscular (im)": 90,
    "subcutaneous (sc)": 88, "sublingual (sl)": 85,
    "inhalation": 82, "nasal": 80, "ophthalmic (eye)": 78, "otic (ear)": 75,
  },
  internalNotes: {
    "review in 1 week": 95, "review in 2 weeks": 90, "review in 1 month": 85,
    "review sos": 85, "take with plenty of water": 92,
    "avoid alcohol": 88, "complete full course": 90,
  }
};

const getHeaderConfidence = (category, val, rawConfidence = null) => {
  if (rawConfidence != null && !isNaN(rawConfidence) && Number(rawConfidence) > 0) {
    return Math.round(Number(rawConfidence) > 1 ? Number(rawConfidence) : Number(rawConfidence) * 100);
  }
  const clean = String(val || "").toLowerCase().trim().replace(/[\s_-]+/g, " ");
  if (BASELINE_CONFIDENCE[category]?.[clean] != null) {
    return BASELINE_CONFIDENCE[category][clean];
  }
  const simpleClean = clean.replace(/[^a-z0-9]/g, "");
  for (const [k, score] of Object.entries(BASELINE_CONFIDENCE[category] || {})) {
    if (k.replace(/[^a-z0-9]/g, "") === simpleClean) return score;
  }
  return 75;
};

// Reusable Header Dropdown with Search, Confidence Scores, and Keyboard Accessibility
const HeaderSearchDropdown = ({
  title,
  colClass = "",
  items = [],
  onSelect,
  onClear,
  placeholder = "Search...",
  onSearchDb,
  maxLength,
  numericOnly = false,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const inputRef = React.useRef(null);

  useEffect(() => {
    if (open) {
      const focusInput = () => {
        if (inputRef.current) {
          if (typeof inputRef.current.focus === "function") {
            inputRef.current.focus({ cursor: "all" });
          } else if (inputRef.current.input && typeof inputRef.current.input.focus === "function") {
            inputRef.current.input.focus();
          }
        }
      };
      focusInput();
      const t1 = setTimeout(focusInput, 30);
      const t2 = setTimeout(focusInput, 80);
      const t3 = setTimeout(focusInput, 150);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } else {
      setSearch("");
    }
  }, [open]);

  const filteredItems = useMemo(() => {
    let list = [...(items || [])];
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(item =>
        String(item.label || item.key || "").toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => (b.score || 0) - (a.score || 0));
  }, [items, search]);

  const hasExactMatch = useMemo(() => {
    if (!search.trim()) return true;
    const q = search.toLowerCase().trim();
    return (items || []).some(
      (item) => String(item.label || item.key || "").toLowerCase().trim() === q
    );
  }, [items, search]);

  const handleApplyCustom = () => {
    if (search.trim()) {
      onSelect(search.trim());
      setOpen(false);
      setSearch("");
    }
  };

  const overlay = (
    <div
      style={{
        background: "#FFFFFF",
        borderRadius: "8px",
        boxShadow: "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12)",
        border: "1px solid #E2E8F0",
        minWidth: "210px",
        maxWidth: "280px",
        overflow: "hidden",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ padding: "8px", borderBottom: "1px solid #F1F5F9", background: "#F8FAFC" }}>
        <Input
          ref={inputRef}
          prefix={<SearchOutlined style={{ color: "#94A3B8", fontSize: 13 }} />}
          placeholder={placeholder}
          size="small"
          allowClear
          value={search}
          maxLength={maxLength}
          inputMode={numericOnly ? "numeric" : undefined}
          onChange={(e) => {
            let val = e.target.value;
            if (numericOnly) val = val.replace(/\D/g, "");
            if (maxLength) val = val.slice(0, maxLength);
            setSearch(val);
            if (onSearchDb) onSearchDb(val);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && search.trim()) {
              e.preventDefault();
              handleApplyCustom();
              return;
            }
            if (numericOnly) {
              const allowed = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab", "Home", "End", "Escape"];
              if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return;
              if (!/^\d$/.test(e.key)) {
                e.preventDefault();
                return;
              }
              const currentVal = e.target?.value || "";
              const isSelected = e.target?.selectionStart !== undefined && e.target.selectionStart !== e.target.selectionEnd;
              if (!isSelected && maxLength && currentVal.length >= maxLength) {
                e.preventDefault();
              }
            }
          }}
          autoFocus
          style={{ borderRadius: "6px" }}
        />
      </div>
      <div style={{ maxHeight: "240px", overflowY: "auto", padding: "4px" }}>
        {search.trim() && !hasExactMatch && (
          <div
            onClick={handleApplyCustom}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "7px 10px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "13px",
              color: "#0284C7",
              background: "#F0F9FF",
              marginBottom: "4px",
              fontWeight: 600,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#E0F2FE")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#F0F9FF")}
          >
            + Use "{search.trim()}"
          </div>
        )}
        {filteredItems.length === 0 && (!search.trim() || hasExactMatch) ? (
          <div style={{ padding: "12px", textAlign: "center", color: "#94A3B8", fontSize: 13 }}>
            No options found
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.key}
              onClick={() => {
                onSelect(item.key, item);
                setOpen(false);
                setSearch("");
              }}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "7px 10px",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "13px",
                color: "#1E293B",
                transition: "background 0.15s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#EFF6FF")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginRight: 8, fontWeight: 500 }}>
                {item.label}
              </span>
              {item.score != null && item.score > 0 && (
                <Tag
                  color="green"
                  style={{
                    margin: 0,
                    fontSize: "11px",
                    padding: "0 4px",
                    fontWeight: 500,
                    color: "#237804",
                    background: "#F6FFED",
                    border: "1px solid #B7EB8F",
                    flexShrink: 0,
                  }}
                >
                  {item.score}%
                </Tag>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      popupRender={() => overlay}
      trigger={["click"]}
    >
      <div
        className={`col-header ${colClass}`}
        onMouseEnter={() => setIsHeaderHovered(true)}
        onMouseLeave={() => setIsHeaderHovered(false)}
        style={{
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          userSelect: "none",
          position: "relative",
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 16, height: 16, flexShrink: 0 }}>
          {onClear && isHeaderHovered ? (
            <Tooltip title="Clear column">
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 16,
                  height: 16,
                  borderRadius: 3,
                  color: "#E11D48",
                  background: "#FFE4E6",
                  border: "1px solid #FDA4AF",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#FECDD3";
                  e.currentTarget.style.color = "#BE123C";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#FFE4E6";
                  e.currentTarget.style.color = "#E11D48";
                }}
              >
                <CloseOutlined style={{ fontSize: 10, fontWeight: 700 }} />
              </span>
            </Tooltip>
          ) : (
            <CaretDownOutlined style={{ fontSize: 10, color: "#64748B" }} />
          )}
        </div>
      </div>
    </Dropdown>
  );
};

// Reusable Header Dropdown for Date Range Column
const HeaderDateRangeDropdown = ({
  title = "Date Range",
  colClass = "",
  onSelect,
  onClear,
}) => {
  const [open, setOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState(null);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);

  const presets = [
    { label: "3 Days", days: 3 },
    { label: "5 Days", days: 5 },
    { label: "7 Days (1 Wk)", days: 7 },
    { label: "10 Days", days: 10 },
    { label: "14 Days (2 Wks)", days: 14 },
    { label: "1 Month (30d)", days: 30 },
    { label: "2 Months (60d)", days: 60 },
    { label: "3 Months (90d)", days: 90 },
  ];

  const handlePreset = (days) => {
    const start = dayjs().format("YYYY-MM-DD");
    const end = dayjs().add(days - 1, "day").format("YYYY-MM-DD");
    const str = `${start} to ${end}`;
    onSelect(str);
    setOpen(false);
  };

  const overlay = (
    <div
      style={{
        background: "#FFFFFF",
        borderRadius: "8px",
        boxShadow: "0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12)",
        border: "1px solid #E2E8F0",
        minWidth: "270px",
        padding: "12px",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ fontSize: "12px", fontWeight: 600, color: "#64748B", marginBottom: "8px" }}>
        Quick Presets (from Today)
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginBottom: "12px" }}>
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => handlePreset(p.days)}
            style={{
              padding: "6px 8px",
              border: "1px solid #E2E8F0",
              borderRadius: "6px",
              background: "#F8FAFC",
              fontSize: "12px",
              cursor: "pointer",
              textAlign: "left",
              color: "#1E293B",
              fontWeight: 500,
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#3B82F6";
              e.currentTarget.style.background = "#EFF6FF";
              e.currentTarget.style.color = "#1D4ED8";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#E2E8F0";
              e.currentTarget.style.background = "#F8FAFC";
              e.currentTarget.style.color = "#1E293B";
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div style={{ fontSize: "12px", fontWeight: 600, color: "#64748B", marginBottom: "6px" }}>
        Custom Date Range
      </div>
      <DatePicker.RangePicker
        size="small"
        style={{ width: "100%", borderRadius: "6px" }}
        disabledDate={(current) => current && (current < dayjs().startOf("day") || current > dayjs().add(1, "year").endOf("day"))}
        value={selectedRange}
        onChange={(dates) => {
          setSelectedRange(dates);
          if (dates && dates[0] && dates[1]) {
            if (dates[1].isAfter(dayjs().add(1, "year").endOf("day"))) {
              message.error("End date cannot exceed 1 year from today");
              return;
            }
            if (dates[1].isBefore(dates[0])) {
              message.error("End date cannot be before start date");
              return;
            }
            const str = `${dates[0].format("YYYY-MM-DD")} to ${dates[1].format("YYYY-MM-DD")}`;
            onSelect(str);
            setOpen(false);
          }
        }}
      />
    </div>
  );

  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      popupRender={() => overlay}
      trigger={["click"]}
    >
      <div
        className={`col-header ${colClass}`}
        onMouseEnter={() => setIsHeaderHovered(true)}
        onMouseLeave={() => setIsHeaderHovered(false)}
        style={{
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          userSelect: "none",
          position: "relative",
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 16, height: 16, flexShrink: 0 }}>
          {onClear && isHeaderHovered ? (
            <Tooltip title="Clear column">
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                  setSelectedRange(null);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 16,
                  height: 16,
                  borderRadius: 3,
                  color: "#E11D48",
                  background: "#FFE4E6",
                  border: "1px solid #FDA4AF",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#FECDD3";
                  e.currentTarget.style.color = "#BE123C";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#FFE4E6";
                  e.currentTarget.style.color = "#E11D48";
                }}
              >
                <CloseOutlined style={{ fontSize: 10, fontWeight: 700 }} />
              </span>
            </Tooltip>
          ) : (
            <CaretDownOutlined style={{ fontSize: 10, color: "#64748B" }} />
          )}
        </div>
      </div>
    </Dropdown>
  );
};

const MedicineTableHeader = ({
  onAddMedicine,
  onFocusDrugSearch,
  visibleOptionalColumns = [],
  tableMinWidth = 1243,
  prescription = [],
  setPrescription,
  refreshMedicineCounter = 0,
  medicineTypeOptions = [],
}) => {
  const dataValue = useData();
  const [dosageChoices, setDosageChoices] = useState([]);
  const [instructionChoices, setInstructionChoices] = useState([]);
  const [routeChoices, setRouteChoices] = useState([]);
  const [quantityChoices, setQuantityChoices] = useState([]);
  const [internalNotesChoices, setInternalNotesChoices] = useState([]);

  useEffect(() => {
    const { selectedDoctor } = dataValue?.dataState || {};
    if (!selectedDoctor) return;

    fetchMedicineSettingCached(selectedDoctor, "dosage_frequency")
      .then((response) => {
        setDosageChoices(response?.data?.results || []);
      })
      .catch((err) => console.error(err));

    fetchMedicineSettingCached(selectedDoctor, "instruction")
      .then((response) => {
        setInstructionChoices(response?.data?.results || []);
      })
      .catch((err) => console.error(err));

    fetchMedicineSettingCached(selectedDoctor, "route_of_administration")
      .then((response) => {
        setRouteChoices(response?.data?.results || []);
      })
      .catch((err) => console.error(err));

    fetchMedicineSettingCached(selectedDoctor, "quantity")
      .then((response) => {
        setQuantityChoices(response?.data?.results || []);
      })
      .catch((err) => console.error(err));

    Promise.allSettled([
      searchMedicineNotes(selectedDoctor, "", 50),
      fetchMedicineSettingCached(selectedDoctor, "internal_notes"),
    ])
      .then(([notesRes, settingsRes]) => {
        const rawNotes =
          notesRes.status === "fulfilled" && Array.isArray(notesRes.value)
            ? notesRes.value
            : [];
        const rawSettings =
          settingsRes.status === "fulfilled" &&
          Array.isArray(settingsRes.value?.data?.results)
            ? settingsRes.value.data.results
            : [];
        const seen = new Set();
        const items = [];

        rawNotes.forEach((r) => {
          const text = String(r.note || r.title || "").trim();
          if (text && !seen.has(text.toLowerCase())) {
            seen.add(text.toLowerCase());
            items.push({ key: text, label: text, confidence: r.confidence });
          }
        });

        rawSettings.forEach((s) => {
          const text = String(s.title || s.name || s.note || "").trim();
          if (text && !seen.has(text.toLowerCase())) {
            seen.add(text.toLowerCase());
            items.push({ key: text, label: text, confidence: s.confidence });
          }
        });

        if (items.length > 0) {
          setInternalNotesChoices(items);
        }
      })
      .catch(() => {});
  }, [dataValue?.dataState?.selectedDoctor, refreshMedicineCounter]);

  const updateAllRows = (property, value, extraPropertyUpdates = null) => {
    if (!setPrescription || !prescription || prescription.length === 0) return;
    const isClearing = value === "" || value === null || value === undefined;
    setPrescription((prevPrescription) => {
      return prevPrescription.map((med) => {
        const extraCleared = {};
        if (extraPropertyUpdates) {
          Object.keys(extraPropertyUpdates).forEach((prop) => {
            const extraVal = extraPropertyUpdates[prop](med, value);
            if (extraVal === "" || extraVal === null || extraVal === undefined) {
              extraCleared[prop] = true;
            }
          });
        }

        const updatedMed = {
          ...med,
          _userModified: {
            ...(med._userModified || {}),
            [property]: true,
          },
          _userCleared: {
            ...(med._userCleared || {}),
            [property]: isClearing,
            ...extraCleared,
          },
          taperingSteps: med.taperingSteps
            ? med.taperingSteps.map((step) => ({ ...step }))
            : undefined,
        };

        updatedMed[property] = value;

        if (extraPropertyUpdates) {
          Object.keys(extraPropertyUpdates).forEach((prop) => {
            updatedMed[prop] = extraPropertyUpdates[prop](med, value);
          });
        }

        if (updatedMed.taperingSteps) {
          updatedMed.taperingSteps = updatedMed.taperingSteps.map((step) => {
            const updatedStep = { ...step };
            updatedStep[property] = value;
            if (extraPropertyUpdates) {
              Object.keys(extraPropertyUpdates).forEach((prop) => {
                updatedStep[prop] = extraPropertyUpdates[prop](step, value);
              });
            }
            return updatedStep;
          });
        }

        return updatedMed;
      });
    });
  };

  const handleTypeSelect = (val) => {
    updateAllRows("type", val);
    message.success(`Applied Form "${val}" to all rows`);
  };

  const handleFrequencySelect = (val) => {
    const cleanFreq = String(val || "").replace(/-{2,}/g, "-");
    const selectedObj = dosageChoices.find(
      (d) => (d.title || d.value) === cleanFreq
    );
    updateAllRows("frequency", cleanFreq, {
      frequency_obj: () => selectedObj || null,
    });
    message.success(`Applied Frequency "${cleanFreq}" to all rows`);
  };

  const handleIntakeSelect = (val) => {
    const selectedObj = instructionChoices.find(
      (i) => (i.title || i.value) === val
    );
    updateAllRows("Intake", val, {
      Intake_obj: () => selectedObj || null,
    });
    message.success(`Applied Instruction "${val}" to all rows`);
  };

  const handleDurationTypeSelect = (val) => {
    const lower = String(val || "").trim().toLowerCase();
    const unitMap = {
      days: "Days",
      day: "Days",
      daily: "Days",
      weeks: "Weeks",
      week: "Weeks",
      weekly: "Weeks",
      months: "Months",
      month: "Months",
      monthly: "Months",
    };
    const mappedDuration = unitMap[lower] || "Days";
    const mappedType = lower.includes("week")
      ? "weeks"
      : lower.includes("month")
      ? "months"
      : "days";
    updateAllRows("durationType", mappedType, {
      duration: (med) => {
        const num = med.durationNumber || 1;
        return `${num} ${mappedDuration}`;
      },
    });
    message.success(`Applied Duration Type "${mappedDuration}" to all rows`);
  };

  const handleDurationNumberSelect = (val) => {
    const num = Number(val);
    updateAllRows("durationNumber", num, {
      duration: (med) => {
        const dType = med.durationType || "days";
        const unitLabel = dType.includes("week") ? "Weeks" : dType.includes("month") ? "Months" : "Days";
        return `${num} ${unitLabel}`;
      }
    });
    message.success(`Applied Duration "${num}" to all rows`);
  };

  const handleQuantitySelect = (val) => {
    const numVal = isNaN(Number(val)) ? val : Number(val);
    updateAllRows("quantity", numVal);
    message.success(`Applied Quantity "${numVal}" to all rows`);
  };

  const handleRouteSelect = (val) => {
    const selectedObj =
      (routeChoices || []).find((r) => (r.title || r.label) === val) || {
        label: val,
        title: val,
      };
    updateAllRows("route_of_administration", val, {
      route_obj: () => selectedObj || null,
      number_of_tablets: () => 1,
    });
    message.success(`Applied Route "${val}" to all rows`);
  };

  const handleInternalNotesSelect = (val) => {
    updateAllRows("internal_notes", val);
    message.success(`Applied Note to all rows`);
  };

  const handleUnitSelect = (val) => {
    updateAllRows("unit", val);
    message.success(`Applied Unit "${val}" to all rows`);
  };

  const handleDateRangeSelect = (val) => {
    updateAllRows("date_range", val, {
      dateRange: () => val,
    });
    message.success(`Applied Date Range to all rows`);
  };

  const handleTypeClear = () => {
    updateAllRows("type", "");
    message.success("Cleared Form for all rows");
  };

  const handleFrequencyClear = () => {
    updateAllRows("frequency", "", {
      frequency_obj: () => null,
    });
    message.success("Cleared Frequency for all rows");
  };

  const handleIntakeClear = () => {
    updateAllRows("Intake", "", {
      Intake_obj: () => null,
      instruction: () => "",
      instructions: () => "",
    });
    message.success("Cleared Instructions for all rows");
  };

  const handleDurationTypeClear = () => {
    updateAllRows("durationType", "", {
      duration: (med) => (med.durationNumber ? `${med.durationNumber}` : ""),
    });
    message.success("Cleared Duration Type for all rows");
  };

  const handleDurationNumberClear = () => {
    updateAllRows("durationNumber", "", {
      duration: () => "",
    });
    message.success("Cleared Duration for all rows");
  };

  const handleQuantityClear = () => {
    updateAllRows("quantity", "");
    message.success("Cleared Quantity for all rows");
  };

  const handleRouteClear = () => {
    updateAllRows("route_of_administration", "", {
      route_obj: () => null,
    });
    message.success("Cleared Route for all rows");
  };

  const handleInternalNotesClear = () => {
    updateAllRows("internal_notes", "");
    message.success("Cleared Notes for all rows");
  };

  const handleUnitClear = () => {
    updateAllRows("unit", "");
    message.success("Cleared Unit for all rows");
  };

  const handleDateRangeClear = () => {
    updateAllRows("date_range", "", {
      dateRange: () => "",
    });
    message.success("Cleared Date Range for all rows");
  };

  const gridTemplateColumns = [
    "35px",
    "minmax(95px, 0.8fr)",
    "minmax(170px, 1.2fr)",
    "minmax(175px, 1.25fr)",
    "minmax(150px, 1.1fr)",
    "minmax(130px, 0.95fr)",
    "minmax(160px, 1.15fr)",
    ...visibleOptionalColumns.map(() => "minmax(150px, 1.1fr)"),
    "56px",
  ].join(" ");

  // Form (Type) Items
  const typeMenuItems = useMemo(() => {
    const list = [...(medicineTypeOptions || [])];
    const seen = new Set();
    const items = [];

    list.forEach((item) => {
      const val = typeof item === "string" ? item : item?.value || item?.title || item?.name || "";
      const key = String(val).trim();
      if (key && !seen.has(key.toLowerCase())) {
        seen.add(key.toLowerCase());
        items.push({
          key,
          label: key,
          score: getHeaderConfidence("type", key, item?.confidence || item?.confidence_score),
        });
      }
    });

    DEFAULT_TYPES.forEach((defType) => {
      if (!seen.has(defType.toLowerCase())) {
        seen.add(defType.toLowerCase());
        items.push({
          key: defType,
          label: defType,
          score: getHeaderConfidence("type", defType),
        });
      }
    });

    return items.sort((a, b) => (b.score || 0) - (a.score || 0));
  }, [medicineTypeOptions]);

  // Dosage Frequency Items
  const dosageMenuItems = useMemo(() => {
    const seen = new Set();
    const items = [];

    (dosageChoices || []).forEach((d) => {
      const rawTitle = String(d.title || d.value || d.name || "").trim();
      const title = formatFrequencyWithEmDash(rawTitle);
      const cleanKey = title.toLowerCase().replace(/[\s—–-]+/g, "");
      if (title && !seen.has(cleanKey)) {
        seen.add(cleanKey);
        items.push({
          key: title,
          label: title,
          score: getHeaderConfidence("frequency", rawTitle, d.confidence || d.confidence_score) || getHeaderConfidence("frequency", title, d.confidence || d.confidence_score),
        });
      }
    });

    DEFAULT_DOSAGE_FREQUENCIES.forEach((defFreq) => {
      const formatted = formatFrequencyWithEmDash(defFreq);
      const cleanKey = formatted.toLowerCase().replace(/[\s—–-]+/g, "");
      if (!seen.has(cleanKey)) {
        seen.add(cleanKey);
        items.push({
          key: formatted,
          label: formatted,
          score: getHeaderConfidence("frequency", formatted),
        });
      }
    });

    return items.sort((a, b) => (b.score || 0) - (a.score || 0));
  }, [dosageChoices]);

  // Instruction Items
  const instructionMenuItems = useMemo(() => {
    const seen = new Set();
    const items = [];

    (instructionChoices || []).forEach((i) => {
      const title = String(i.title || i.value || i.name || "").trim();
      if (title && !seen.has(title.toLowerCase())) {
        seen.add(title.toLowerCase());
        items.push({
          key: title,
          label: title,
          score: getHeaderConfidence("instruction", title, i.confidence || i.confidence_score),
        });
      }
    });

    DEFAULT_INSTRUCTIONS.forEach((defInst) => {
      if (!seen.has(defInst.toLowerCase())) {
        seen.add(defInst.toLowerCase());
        items.push({
          key: defInst,
          label: defInst,
          score: getHeaderConfidence("instruction", defInst),
        });
      }
    });

    return items.sort((a, b) => (b.score || 0) - (a.score || 0));
  }, [instructionChoices]);

  // Duration Type Items
  const durationTypeMenuItems = useMemo(() => [
    { key: "days", label: "Daily (Days)", score: 95 },
    { key: "weeks", label: "Weekly (Weeks)", score: 90 },
    { key: "months", label: "Monthly (Months)", score: 85 },
  ], []);

  // Duration Number Items
  const durationNumberMenuItems = useMemo(() => [
    { key: "3", label: "3", score: 95 },
    { key: "5", label: "5", score: 95 },
    { key: "7", label: "7", score: 92 },
    { key: "10", label: "10", score: 90 },
    { key: "14", label: "14", score: 90 },
    { key: "15", label: "15", score: 88 },
    { key: "30", label: "30", score: 85 },
    { key: "1", label: "1", score: 85 },
    { key: "2", label: "2", score: 80 },
    { key: "21", label: "21", score: 75 },
    ...Array.from({ length: 20 }, (_, idx) => {
      const k = String(idx + 4);
      if (["3", "5", "7", "10", "14", "15", "21"].includes(k)) return null;
      return { key: k, label: k, score: Math.max(65, 85 - idx * 2) };
    }).filter(Boolean)
  ].sort((a, b) => (b.score || 0) - (a.score || 0)), []);

  // Quantity Items
  const quantityMenuItems = useMemo(() => {
    const seen = new Set();
    const items = [];

    (quantityChoices || []).forEach((q) => {
      const val = String(q.title || q.value || q.label || q || "").trim();
      if (val && !seen.has(val)) {
        seen.add(val);
        items.push({
          key: val,
          label: val,
          score: getHeaderConfidence("quantity", val, q.confidence || q.confidence_score),
        });
      }
    });

    DEFAULT_QUANTITIES.forEach((defQty) => {
      if (!seen.has(defQty)) {
        seen.add(defQty);
        items.push({
          key: defQty,
          label: defQty,
          score: getHeaderConfidence("quantity", defQty),
        });
      }
    });

    return items.sort((a, b) => (b.score || 0) - (a.score || 0));
  }, [quantityChoices]);

  // Route Items
  const routeMenuItems = useMemo(() => [
    { key: "Oral (PO)", label: "Oral (PO)", score: 98 },
    { key: "Topical", label: "Topical", score: 95 },
    { key: "Intravenous (IV)", label: "Intravenous (IV)", score: 90 },
    { key: "Intramuscular (IM)", label: "Intramuscular (IM)", score: 90 },
    { key: "Subcutaneous (SC)", label: "Subcutaneous (SC)", score: 88 },
    { key: "Sublingual (SL)", label: "Sublingual (SL)", score: 85 },
    { key: "Inhalation", label: "Inhalation", score: 82 },
    { key: "Nasal", label: "Nasal", score: 80 },
    { key: "Ophthalmic (Eye)", label: "Ophthalmic (Eye)", score: 78 },
    { key: "Otic (Ear)", label: "Otic (Ear)", score: 75 },
    { key: "Buccal", label: "Buccal", score: 72 },
    { key: "Transdermal", label: "Transdermal", score: 70 },
    { key: "Rectal (PR)", label: "Rectal (PR)", score: 68 },
    { key: "Vaginal (PV)", label: "Vaginal (PV)", score: 65 },
  ].sort((a, b) => (b.score || 0) - (a.score || 0)), []);

  // Internal Notes Items
  const internalNotesMenuItems = useMemo(() => {
    const seen = new Set();
    const items = [];

    (internalNotesChoices || []).forEach((n) => {
      const text = String(n.label || n.title || n.note || n.key || "").trim();
      if (text && !seen.has(text.toLowerCase())) {
        seen.add(text.toLowerCase());
        items.push({
          key: text,
          label: text,
          score: getHeaderConfidence("internalNotes", text, n.confidence || n.confidence_score),
        });
      }
    });

    DEFAULT_INTERNAL_NOTES.forEach((defNote) => {
      if (!seen.has(defNote.toLowerCase())) {
        seen.add(defNote.toLowerCase());
        items.push({
          key: defNote,
          label: defNote,
          score: getHeaderConfidence("internalNotes", defNote),
        });
      }
    });

    return items.sort((a, b) => (b.score || 0) - (a.score || 0));
  }, [internalNotesChoices]);

  // Unit Items
  const unitMenuItems = useMemo(() => {
    return DEFAULT_UNITS.map((u) => ({
      key: u,
      label: u,
      score: getHeaderConfidence("unit", u),
    })).sort((a, b) => (b.score || 0) - (a.score || 0));
  }, []);

  return (
    <div
      className="med-table-header"
      style={{
        gridTemplateColumns,
        width: `${tableMinWidth}px`,
        minWidth: `${tableMinWidth}px`,
      }}
    >
      <span className="drag-placeholder" />

      {/* Type */}
      <HeaderSearchDropdown
        title="Type"
        colClass="col-type"
        items={typeMenuItems}
        placeholder="Search type..."
        onSelect={handleTypeSelect}
        onClear={handleTypeClear}
      />

      {/* Drug */}
      <div
        className="col-header col-drug"
        onClick={() => {
          onFocusDrugSearch?.();
        }}
        style={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          height: "100%",
          userSelect: "none",
          cursor: "pointer",
        }}
        title="Click to search medicines"
      >
        <span>Drug</span>
      </div>

      {/* Dosage Frequency */}
      <HeaderSearchDropdown
        title="Dosage Frequency"
        colClass="col-dosage"
        items={dosageMenuItems}
        placeholder="Search frequency..."
        onSelect={handleFrequencySelect}
        onClear={handleFrequencyClear}
      />

      {/* Instructions */}
      <HeaderSearchDropdown
        title="Instructions"
        colClass="col-instruction"
        items={instructionMenuItems}
        placeholder="Search instructions..."
        onSelect={handleIntakeSelect}
        onClear={handleIntakeClear}
      />

      {/* Duration Type */}
      <HeaderSearchDropdown
        title="Duration Type"
        colClass="col-durationtype"
        items={durationTypeMenuItems}
        placeholder="Search duration type..."
        onSelect={handleDurationTypeSelect}
        onClear={handleDurationTypeClear}
      />

      {/* Duration */}
      <HeaderSearchDropdown
        title="Duration"
        colClass="col-duration"
        items={durationNumberMenuItems}
        placeholder="Search duration..."
        onSelect={handleDurationNumberSelect}
        onClear={handleDurationNumberClear}
      />

      {/* Optional Columns */}
      {visibleOptionalColumns.map((col) => {
        if (col.id === "quantity") {
          return (
            <HeaderSearchDropdown
              key={col.id}
              title="Quantity"
              colClass=""
              items={quantityMenuItems}
              placeholder="Search quantity..."
              onSelect={handleQuantitySelect}
              onClear={handleQuantityClear}
              maxLength={3}
              numericOnly={true}
            />
          );
        }
        if (col.id === "route") {
          return (
            <HeaderSearchDropdown
              key={col.id}
              title="Route"
              colClass=""
              items={routeMenuItems}
              placeholder="Search route..."
              onSelect={handleRouteSelect}
              onClear={handleRouteClear}
            />
          );
        }
        if (col.id === "internal_notes") {
          return (
            <HeaderSearchDropdown
              key={col.id}
              title="Internal Notes"
              colClass=""
              items={internalNotesMenuItems}
              placeholder="Search notes..."
              onSelect={handleInternalNotesSelect}
              onClear={handleInternalNotesClear}
            />
          );
        }
        if (col.id === "unit") {
          return (
            <HeaderSearchDropdown
              key={col.id}
              title="Unit"
              colClass=""
              items={unitMenuItems}
              placeholder="Search or enter unit..."
              onSelect={handleUnitSelect}
              onClear={handleUnitClear}
            />
          );
        }
        if (col.id === "date_range" || col.id === "dateRange") {
          return (
            <HeaderDateRangeDropdown
              key={col.id}
              title="Date Range"
              colClass=""
              onSelect={handleDateRangeSelect}
              onClear={handleDateRangeClear}
            />
          );
        }
        return (
          <div
            key={col.id}
            className="col-header"
            style={{
              display: "flex",
              alignItems: "center",
              width: "100%",
              height: "100%",
              userSelect: "none",
            }}
          >
            <span>{col.label}</span>
          </div>
        );
      })}

      <div
        className="col-header col-actions"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
        }}
      >
        <Tooltip title="Add a column" placement="bottomRight">
          <button
            type="button"
            className="med-table-header-add-btn"
            onClick={onAddMedicine}
            aria-label="Add Column"
          >
            <PlusOutlined />
          </button>
        </Tooltip>
      </div>
    </div>
  );
};

export default MedicineTableHeader;
