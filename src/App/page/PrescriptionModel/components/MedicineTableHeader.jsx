import React, { useState, useEffect, useMemo } from "react";
import { PlusOutlined, CaretDownOutlined } from "@ant-design/icons";
import { Tooltip, Dropdown } from "antd";
import { useData } from "../../../../context/data-context";
import { fetchMedicineSettingCached } from "./medicineSettingsCache";
import { searchMedicineNotes } from "../../../components/EMR/Medicines/api";
import "./Medicines.css";

const DEFAULT_TYPES = [
  "TAB", "CAP", "SYP", "INJ", "OINT", "CREAM", "DROP", "LOTION", "GEL", "POWDER", "SUSP", "RESP", "SACHET", "SPRAY"
];

const DEFAULT_DOSAGE_FREQUENCIES = [
  "1-0-1", "1-0-0", "0-0-1", "1-1-1", "0-1-0", "1-1-0", "0-1-1", "1-0-0-1",
  "SOS", "STAT", "Once a day", "Twice a day", "Thrice a day"
];

const DEFAULT_INSTRUCTIONS = [
  "After Food", "Before Food", "With Food", "Empty Stomach", "At Bedtime", "As Directed", "In the Morning", "In the Evening"
];

const DEFAULT_QUANTITIES = [
  "1", "2", "3", "4", "5", "6", "7", "10", "14", "15", "20", "30", "50", "100"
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

const MedicineTableHeader = ({
  onAddMedicine,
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
            items.push({ key: text, label: text });
          }
        });

        rawSettings.forEach((s) => {
          const text = String(s.title || s.name || s.note || "").trim();
          if (text && !seen.has(text.toLowerCase())) {
            seen.add(text.toLowerCase());
            items.push({ key: text, label: text });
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
    setPrescription((prevPrescription) => {
      return prevPrescription.map((med) => {
        const updatedMed = {
          ...med,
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
  };

  const handleFrequencySelect = (val) => {
    const cleanFreq = String(val || "").replace(/-{2,}/g, "-");
    const selectedObj = dosageChoices.find(
      (d) => (d.title || d.value) === cleanFreq
    );
    updateAllRows("frequency", cleanFreq, {
      frequency_obj: () => selectedObj || null,
    });
  };

  const handleIntakeSelect = (val) => {
    const selectedObj = instructionChoices.find(
      (i) => (i.title || i.value) === val
    );
    updateAllRows("Intake", val, {
      Intake_obj: () => selectedObj || null,
    });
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
      duration: () => mappedDuration,
    });
  };

  const handleDurationNumberSelect = (val) => {
    updateAllRows("durationNumber", Number(val));
  };

  const handleQuantitySelect = (val) => {
    const numVal = isNaN(Number(val)) ? val : Number(val);
    updateAllRows("quantity", numVal);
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
  };

  const handleInternalNotesSelect = (val) => {
    updateAllRows("internal_notes", val);
  };

  const gridTemplateColumns = [
    "35px",
    "minmax(130px, 1.1fr)",
    "minmax(184px, 1.25fr)",
    "minmax(220px, 1.5fr)",
    "minmax(184px, 1.25fr)",
    "minmax(184px, 1.25fr)",
    "minmax(236px, 1.45fr)",
    ...visibleOptionalColumns.map(() => "minmax(184px, 1.15fr)"),
    "56px",
  ].join(" ");

  const typeMenuItems = useMemo(() => {
    const list = [...(medicineTypeOptions || [])];
    const seen = new Set();
    const items = [];

    list.forEach((item) => {
      const val =
        typeof item === "string"
          ? item
          : item?.value || item?.title || item?.name || "";
      const key = String(val).trim();
      if (key && !seen.has(key.toLowerCase())) {
        seen.add(key.toLowerCase());
        items.push({ key, label: key });
      }
    });

    DEFAULT_TYPES.forEach((defType) => {
      if (!seen.has(defType.toLowerCase())) {
        seen.add(defType.toLowerCase());
        items.push({ key: defType, label: defType });
      }
    });

    return items;
  }, [medicineTypeOptions]);

  const dosageMenuItems = useMemo(() => {
    const seen = new Set();
    const items = [];

    (dosageChoices || []).forEach((d) => {
      const title = String(d.title || d.value || d.name || "").trim();
      if (title && !seen.has(title.toLowerCase())) {
        seen.add(title.toLowerCase());
        items.push({ key: title, label: title });
      }
    });

    DEFAULT_DOSAGE_FREQUENCIES.forEach((defFreq) => {
      if (!seen.has(defFreq.toLowerCase())) {
        seen.add(defFreq.toLowerCase());
        items.push({ key: defFreq, label: defFreq });
      }
    });

    return items;
  }, [dosageChoices]);

  const instructionMenuItems = useMemo(() => {
    const seen = new Set();
    const items = [];

    (instructionChoices || []).forEach((i) => {
      const title = String(i.title || i.value || i.name || "").trim();
      if (title && !seen.has(title.toLowerCase())) {
        seen.add(title.toLowerCase());
        items.push({ key: title, label: title });
      }
    });

    DEFAULT_INSTRUCTIONS.forEach((defInst) => {
      if (!seen.has(defInst.toLowerCase())) {
        seen.add(defInst.toLowerCase());
        items.push({ key: defInst, label: defInst });
      }
    });

    return items;
  }, [instructionChoices]);

  const durationTypeMenuItems = [
    { key: "days", label: "Daily (Days)" },
    { key: "weeks", label: "Weekly (Weeks)" },
    { key: "months", label: "Monthly (Months)" },
  ];

  const durationNumberMenuItems = Array.from({ length: 30 }, (_, idx) => ({
    key: String(idx + 1),
    label: String(idx + 1),
  }));

  const quantityMenuItems = useMemo(() => {
    const seen = new Set();
    const items = [];

    (quantityChoices || []).forEach((q) => {
      const val = String(q.title || q.value || q.label || q || "").trim();
      if (val && !seen.has(val)) {
        seen.add(val);
        items.push({ key: val, label: val });
      }
    });

    DEFAULT_QUANTITIES.forEach((defQty) => {
      if (!seen.has(defQty)) {
        seen.add(defQty);
        items.push({ key: defQty, label: defQty });
      }
    });

    return items;
  }, [quantityChoices]);

  const routeMenuItems = [
    { key: "Oral (PO)", label: "Oral (PO)" },
    { key: "Sublingual (SL)", label: "Sublingual (SL)" },
    { key: "Buccal", label: "Buccal" },
    { key: "Topical", label: "Topical" },
    { key: "Transdermal", label: "Transdermal" },
    { key: "Inhalation", label: "Inhalation" },
    { key: "Nasal", label: "Nasal" },
    { key: "Ophthalmic (Eye)", label: "Ophthalmic (Eye)" },
    { key: "Otic (Ear)", label: "Otic (Ear)" },
    { key: "Rectal (PR)", label: "Rectal (PR)" },
    { key: "Vaginal (PV)", label: "Vaginal (PV)" },
    { key: "Intravenous (IV)", label: "Intravenous (IV)" },
    { key: "Intramuscular (IM)", label: "Intramuscular (IM)" },
    { key: "Subcutaneous (SC)", label: "Subcutaneous (SC)" },
    { key: "Intradermal (ID)", label: "Intradermal (ID)" },
    { key: "Intrathecal", label: "Intrathecal" },
    { key: "Intra-articular", label: "Intra-articular" },
    { key: "Intraosseous (IO)", label: "Intraosseous (IO)" },
    { key: "Intraperitoneal (IP)", label: "Intraperitoneal (IP)" },
  ];

  const internalNotesMenuItems = useMemo(() => {
    const seen = new Set();
    const items = [];

    (internalNotesChoices || []).forEach((n) => {
      const text = String(n.label || n.title || n.note || n.key || "").trim();
      if (text && !seen.has(text.toLowerCase())) {
        seen.add(text.toLowerCase());
        items.push({ key: text, label: text });
      }
    });

    DEFAULT_INTERNAL_NOTES.forEach((defNote) => {
      if (!seen.has(defNote.toLowerCase())) {
        seen.add(defNote.toLowerCase());
        items.push({ key: defNote, label: defNote });
      }
    });

    return items;
  }, [internalNotesChoices]);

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
      <Dropdown
        menu={{
          items: typeMenuItems,
          onClick: ({ key }) => handleTypeSelect(key),
          style: { maxHeight: "250px", overflowY: "auto" },
        }}
        trigger={["click"]}
      >
        <div
          className="col-header col-type"
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            userSelect: "none",
          }}
        >
          <span>Type</span>
          <CaretDownOutlined
            style={{ fontSize: 10, color: "#64748B", marginLeft: 4 }}
          />
        </div>
      </Dropdown>

      {/* Drug */}
      <div
        className="col-header col-drug"
        style={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          height: "100%",
          userSelect: "none",
        }}
      >
        <span>Drug</span>
      </div>

      {/* Dosage Frequency */}
      <Dropdown
        menu={{
          items: dosageMenuItems,
          onClick: ({ key }) => handleFrequencySelect(key),
          style: { maxHeight: "250px", overflowY: "auto" },
        }}
        trigger={["click"]}
      >
        <div
          className="col-header col-dosage"
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            userSelect: "none",
          }}
        >
          <span>Dosage Frequency</span>
          <CaretDownOutlined
            style={{ fontSize: 10, color: "#64748B", marginLeft: 4 }}
          />
        </div>
      </Dropdown>

      {/* Instructions */}
      <Dropdown
        menu={{
          items: instructionMenuItems,
          onClick: ({ key }) => handleIntakeSelect(key),
          style: { maxHeight: "250px", overflowY: "auto" },
        }}
        trigger={["click"]}
      >
        <div
          className="col-header col-instruction"
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            userSelect: "none",
          }}
        >
          <span>Instructions</span>
          <CaretDownOutlined
            style={{ fontSize: 10, color: "#64748B", marginLeft: 4 }}
          />
        </div>
      </Dropdown>

      {/* Duration Type */}
      <Dropdown
        menu={{
          items: durationTypeMenuItems,
          onClick: ({ key }) => handleDurationTypeSelect(key),
          style: { maxHeight: "250px", overflowY: "auto" },
        }}
        trigger={["click"]}
      >
        <div
          className="col-header col-durationtype"
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            userSelect: "none",
          }}
        >
          <span>Duration Type</span>
          <CaretDownOutlined
            style={{ fontSize: 10, color: "#64748B", marginLeft: 4 }}
          />
        </div>
      </Dropdown>

      {/* Duration */}
      <Dropdown
        menu={{
          items: durationNumberMenuItems,
          onClick: ({ key }) => handleDurationNumberSelect(Number(key)),
          style: { maxHeight: "250px", overflowY: "auto" },
        }}
        trigger={["click"]}
      >
        <div
          className="col-header col-duration"
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            userSelect: "none",
          }}
        >
          <span>Duration</span>
          <CaretDownOutlined
            style={{ fontSize: 10, color: "#64748B", marginLeft: 4 }}
          />
        </div>
      </Dropdown>

      {/* Optional Columns */}
      {visibleOptionalColumns.map((col) => {
        if (col.id === "quantity") {
          return (
            <Dropdown
              key={col.id}
              menu={{
                items: quantityMenuItems,
                onClick: ({ key }) => handleQuantitySelect(key),
                style: { maxHeight: "250px", overflowY: "auto" },
              }}
              trigger={["click"]}
            >
              <div
                className="col-header"
                style={{
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  height: "100%",
                  userSelect: "none",
                }}
              >
                <span>Quantity</span>
                <CaretDownOutlined
                  style={{ fontSize: 10, color: "#64748B", marginLeft: 4 }}
                />
              </div>
            </Dropdown>
          );
        }
        if (col.id === "route") {
          return (
            <Dropdown
              key={col.id}
              menu={{
                items: routeMenuItems,
                onClick: ({ key }) => handleRouteSelect(key),
                style: { maxHeight: "250px", overflowY: "auto" },
              }}
              trigger={["click"]}
            >
              <div
                className="col-header"
                style={{
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  height: "100%",
                  userSelect: "none",
                }}
              >
                <span>Route</span>
                <CaretDownOutlined
                  style={{ fontSize: 10, color: "#64748B", marginLeft: 4 }}
                />
              </div>
            </Dropdown>
          );
        }
        if (col.id === "internal_notes") {
          return (
            <Dropdown
              key={col.id}
              menu={{
                items: internalNotesMenuItems,
                onClick: ({ key }) => handleInternalNotesSelect(key),
                style: { maxHeight: "250px", overflowY: "auto" },
              }}
              trigger={["click"]}
            >
              <div
                className="col-header"
                style={{
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  height: "100%",
                  userSelect: "none",
                }}
              >
                <span>Internal Notes</span>
                <CaretDownOutlined
                  style={{ fontSize: 10, color: "#64748B", marginLeft: 4 }}
                />
              </div>
            </Dropdown>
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
