import React, { useState, useEffect } from "react";
import { PlusOutlined, CaretDownOutlined } from "@ant-design/icons";
import { Tooltip, Dropdown } from "antd";
import { useData } from "../../../../context/data-context";
import { fetchMedicineSettingCached } from "./medicineSettingsCache";
import { searchMedicineNotes } from "../../../components/EMR/Medicines/api";
import "./Medicines.css";

const MedicineTableHeader = ({
  onAddMedicine,
  visibleOptionalColumns = [],
  tableMinWidth = 1243,
  prescription = [],
  setPrescription,
  refreshMedicineCounter = 0,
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

    fetchMedicineSettingCached(selectedDoctor, 'dosage_frequency')
      .then((response) => {
        setDosageChoices(response.data.results || []);
      })
      .catch((err) => console.error(err));
      
    fetchMedicineSettingCached(selectedDoctor, 'instruction')
      .then((response) => {
        setInstructionChoices(response.data.results || []);
      })
      .catch((err) => console.error(err));

    fetchMedicineSettingCached(selectedDoctor, 'route_of_administration')
      .then((response) => {
        setRouteChoices(response.data.results || []);
      })
      .catch((err) => console.error(err));

    fetchMedicineSettingCached(selectedDoctor, 'quantity')
      .then((response) => {
        setQuantityChoices(response.data.results || []);
      })
      .catch((err) => console.error(err));

    Promise.allSettled([
      searchMedicineNotes(selectedDoctor, "", 50),
      fetchMedicineSettingCached(selectedDoctor, "internal_notes"),
    ]).then(([notesRes, settingsRes]) => {
      const rawNotes = notesRes.status === "fulfilled" && Array.isArray(notesRes.value) ? notesRes.value : [];
      const rawSettings = settingsRes.status === "fulfilled" && Array.isArray(settingsRes.value?.data?.results) ? settingsRes.value.data.results : [];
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
    }).catch(() => {});
  }, [dataValue?.dataState?.selectedDoctor, refreshMedicineCounter]);

  const updateAllRows = (property, value, extraPropertyUpdates = null) => {
    if (!setPrescription || !prescription || prescription.length === 0) return;
    setPrescription(prevPrescription => {
      return prevPrescription.map(med => {
        const updatedMed = {
          ...med,
          taperingSteps: med.taperingSteps ? med.taperingSteps.map(step => ({ ...step })) : undefined
        };

        updatedMed[property] = value;

        if (extraPropertyUpdates) {
          Object.keys(extraPropertyUpdates).forEach(prop => {
            updatedMed[prop] = extraPropertyUpdates[prop](med, value);
          });
        }

        if (updatedMed.taperingSteps) {
          updatedMed.taperingSteps = updatedMed.taperingSteps.map(step => {
            const updatedStep = { ...step };
            updatedStep[property] = value;
            if (extraPropertyUpdates) {
              Object.keys(extraPropertyUpdates).forEach(prop => {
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

  const handleFrequencySelect = (val) => {
    const selectedObj = dosageChoices.find(d => d.title === val);
    updateAllRows("frequency", val, {
      frequency_obj: () => selectedObj || null
    });
  };

  const handleIntakeSelect = (val) => {
    const selectedObj = instructionChoices.find(i => i.title === val);
    updateAllRows("Intake", val, {
      Intake_obj: () => selectedObj || null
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
    updateAllRows("durationType", val, {
      duration: () => mappedDuration
    });
  };

  const handleDurationNumberSelect = (val) => {
    updateAllRows("durationNumber", val);
  };

  const handleQuantitySelect = (val) => {
    updateAllRows("quantity", val);
  };

  const handleRouteSelect = (val) => {
    const selectedObj = routeChoices.find(r => r.title === val);
    updateAllRows("route_of_administration", val, {
      route_obj: () => selectedObj || null,
      number_of_tablets: () => 1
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

  const dosageMenuItems = dosageChoices.map(d => ({
    key: d.title,
    label: d.title
  }));

  const instructionMenuItems = instructionChoices.map(i => ({
    key: i.title,
    label: i.title
  }));

  const durationTypeMenuItems = [
    { key: 'days', label: 'Daily' },
    { key: 'weeks', label: 'Weekly' },
    { key: 'months', label: 'Monthly' }
  ];

  const durationNumberMenuItems = Array.from({ length: 30 }, (_, idx) => ({
    key: String(idx + 1),
    label: String(idx + 1)
  }));

  const quantityMenuItems = (quantityChoices || []).map(q => ({
    key: String(q.title || q.value || q),
    label: String(q.title || q.label || q)
  }));

  const routeMenuItems = [
  { id: 1, label: "Oral (PO)" },
  { id: 2, label: "Sublingual (SL)" },
  { id: 3, label: "Buccal" },
  { id: 4, label: "Topical" },
  { id: 5, label: "Transdermal" },
  { id: 6, label: "Inhalation" },
  { id: 7, label: "Nasal" },
  { id: 8, label: "Ophthalmic (Eye)" },
  { id: 9, label: "Otic (Ear)" },
  { id: 10, label: "Rectal (PR)" },
  { id: 11, label: "Vaginal (PV)" },
  { id: 12, label: "Intravenous (IV)" },
  { id: 13, label: "Intramuscular (IM)" },
  { id: 14, label: "Subcutaneous (SC)" },
  { id: 15, label: "Intradermal (ID)" },
  { id: 16, label: "Intrathecal" },
  { id: 17, label: "Intra-articular" },
  { id: 18, label: "Intraosseous (IO)" },
  { id: 19, label: "Intraperitoneal (IP)" }
];
  return (
    <div className="med-table-header" style={{ gridTemplateColumns, width: `${tableMinWidth}px`, minWidth: `${tableMinWidth}px` }}>
      <span className="drag-placeholder" />
      <span className="col-header col-type">Type</span>
      <span className="col-header col-drug">Drug</span>
      
      <span className="col-header col-dosage">
        <Dropdown
          menu={{
            items: dosageMenuItems,
            onClick: ({ key }) => handleFrequencySelect(key),
            style: { maxHeight: '250px', overflowY: 'auto' }
          }}
          trigger={['click']}
          getPopupContainer={(triggerNode) => triggerNode.parentNode}
        >
          <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
            Dosage Frequency <CaretDownOutlined style={{ fontSize: 10, color: '#64748B', marginLeft: 4 }} />
          </span>
        </Dropdown>
      </span>

      <span className="col-header col-instruction">
        <Dropdown
          menu={{
            items: instructionMenuItems,
            onClick: ({ key }) => handleIntakeSelect(key),
            style: { maxHeight: '250px', overflowY: 'auto' }
          }}
          trigger={['click']}
          getPopupContainer={(triggerNode) => triggerNode.parentNode}
        >
          <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
            Instructions <CaretDownOutlined style={{ fontSize: 10, color: '#64748B', marginLeft: 4 }} />
          </span>
        </Dropdown>
      </span>

      <span className="col-header col-durationtype">
        <Dropdown
          menu={{
            items: durationTypeMenuItems,
            onClick: ({ key }) => handleDurationTypeSelect(key)
          }}
          trigger={['click']}
          getPopupContainer={(triggerNode) => triggerNode.parentNode}
        >
          <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
            Duration Type <CaretDownOutlined style={{ fontSize: 10, color: '#64748B', marginLeft: 4 }} />
          </span>
        </Dropdown>
      </span>

      <span className="col-header col-duration">
        <Dropdown
          menu={{
            items: durationNumberMenuItems,
            onClick: ({ key }) => handleDurationNumberSelect(Number(key)),
            style: { maxHeight: '250px', overflowY: 'auto' }
          }}
          trigger={['click']}
          getPopupContainer={(triggerNode) => triggerNode.parentNode}
        >
          <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
            Duration <CaretDownOutlined style={{ fontSize: 10, color: '#64748B', marginLeft: 4 }} />
          </span>
        </Dropdown>
      </span>

      {visibleOptionalColumns.map((col) => {
        if (col.id === "quantity") {
          return (
            <span key={col.id} className="col-header">
              <Dropdown
                menu={{
                  items: quantityMenuItems,
                  onClick: ({ key }) => handleQuantitySelect(Number(key)),
                  style: { maxHeight: '250px', overflowY: 'auto' }
                }}
                trigger={['click']}
                getPopupContainer={(triggerNode) => triggerNode.parentNode}
              >
                <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                  Quantity <CaretDownOutlined style={{ fontSize: 10, color: '#64748B', marginLeft: 4 }} />
                </span>
              </Dropdown>
            </span>
          );
        }
        if (col.id === "route") {
          return (
            <span key={col.id} className="col-header">
              <Dropdown
            
                menu={{
                  items: routeMenuItems,
                  onClick: ({ key }) => handleRouteSelect(key),
                  style: { maxHeight: '250px', overflowY: 'auto' }
                }}
                trigger={['click']}
                getPopupContainer={(triggerNode) => triggerNode.parentNode}
              >
                <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                  Route <CaretDownOutlined style={{ fontSize: 10, color: '#64748B', marginLeft: 4 }} />
                </span>
              </Dropdown>
            </span>
          );
        }
        if (col.id === "internal_notes" && internalNotesChoices.length > 0) {
          return (
            <span key={col.id} className="col-header">
              <Dropdown
                menu={{
                  items: internalNotesChoices,
                  onClick: ({ key }) => handleInternalNotesSelect(key),
                  style: { maxHeight: '250px', overflowY: 'auto' }
                }}
                trigger={['click']}
                getPopupContainer={(triggerNode) => triggerNode.parentNode}
              >
                <span style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                  Internal Notes <CaretDownOutlined style={{ fontSize: 10, color: '#64748B', marginLeft: 4 }} />
                </span>
              </Dropdown>
            </span>
          );
        }
        return (
          <span key={col.id} className="col-header">
            {col.label}
          </span>
        );
      })}

      <span className="col-header col-actions">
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
      </span>
    </div>
  );
};

export default MedicineTableHeader;
