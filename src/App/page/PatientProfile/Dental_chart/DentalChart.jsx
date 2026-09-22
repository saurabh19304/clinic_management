import React, { useState, useEffect, useMemo } from "react";
import { ConfigProvider, message } from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import dayjs from "dayjs";
import { useData } from "../../../../context/data-context";

import {
  ALL_TEETH,
  UPPER_TEETH,
  LOWER_TEETH,
  STATUS_MAP,
  SURFACE_LABELS,
} from "./constants";

import DentalHeader from "./components/DentalHeader";
import DentalControls from "./components/DentalControls";
import Odontogram from "./components/Odontogram";
import DentalTables from "./components/DentalTables";
import DentalDrawer from "./components/DentalDrawer";

const DentalChart = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dataValue = useData();
  const searchParams = new URLSearchParams(location.search);
  const patientId = searchParams.get("patientId");

  const [patientData, setPatientData] = useState(null);
  const [loadingPatient, setLoadingPatient] = useState(false);
  const [loadingChart, setLoadingChart] = useState(false);

  // Selected Teeth state
  const [selectedTeeth, setSelectedTeeth] = useState([]);
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [toothTypeFilter, setToothTypeFilter] = useState("all");

  // Drawer / Planner State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("treatment"); // 'treatment' | 'finding' | 'procedure'

  // Per-tooth Chart State (status, condition, etc.)
  const [teethState, setTeethState] = useState(() => {
    const init = {};
    ALL_TEETH.forEach((t) => {
      init[t.id] = { status: "healthy" };
    });
    return init;
  });

  // Saved Tables State
  const [treatmentPlans, setTreatmentPlans] = useState([]);
  const [oralFindings, setOralFindings] = useState([]);
  const [procedures, setProcedures] = useState([]);

  // Treatment Form state
  const [treatmentStatus, setTreatmentStatus] = useState("healthy");
  const [treatmentStage, setTreatmentStage] = useState("Planned");
  const [treatmentDueDate, setTreatmentDueDate] = useState(dayjs());
  const [treatmentPrice, setTreatmentPrice] = useState("500");

  // Finding Form state
  const [selectedFindingTag, setSelectedFindingTag] = useState("Cavity");
  const [customFinding, setCustomFinding] = useState("");
  const [selectedSurfaces, setSelectedSurfaces] = useState(["M", "L"]);

  // Procedure Form state
  const [procedureSearchText, setProcedureSearchText] = useState(
    "Root Canal Theraphy",
  );
  const [procedureSurfaces, setProcedureSurfaces] = useState(["M", "L"]);
  const [numVisits, setNumVisits] = useState(1);
  const [sittingDate, setSittingDate] = useState(dayjs());

  const storageKey = patientId ? `dental_chart_full_state_${patientId}` : null;

  // 1. Load Patient Demographic Details
  useEffect(() => {
    if (!patientId) return;
    setLoadingPatient(true);
    axios
      .get(`/apiV1/patient/${patientId}/`)
      .then((res) => setPatientData(res.data))
      .catch((err) =>
        console.error("Error fetching patient for dental chart:", err),
      )
      .finally(() => setLoadingPatient(false));
  }, [patientId]);

  // 2. Load Dental Chart Data from Backend (with local fallback)
  useEffect(() => {
    if (!patientId) return;

    const fetchDentalChart = async () => {
      setLoadingChart(true);
      try {
        let res;
        try {
          res = await axios.get(`/apiV1/patient/${patientId}/dental-chart/`);
        } catch (e1) {
          try {
            res = await axios.get(`/apiV1/dental-chart/`, {
              params: { patient: patientId },
            });
          } catch (e2) {
            throw e1;
          }
        }

        if (res && res.data) {
          const raw = Array.isArray(res.data) ? res.data[0] || {} : res.data;
          const teeth = raw.teeth_state || raw.teethState || raw.teeth || null;
          const plans =
            raw.treatment_plans || raw.treatmentPlans || raw.plans || [];
          const findings =
            raw.oral_findings || raw.oralFindings || raw.findings || [];
          const procs = raw.procedures || raw.proceduresList || [];

          if (teeth && Object.keys(teeth).length > 0) setTeethState(teeth);
          if (plans) setTreatmentPlans(plans);
          if (findings) setOralFindings(findings);
          if (procs) setProcedures(procs);

          if (storageKey) {
            localStorage.setItem(
              storageKey,
              JSON.stringify({
                teethState: teeth || {},
                treatmentPlans: plans || [],
                oralFindings: findings || [],
                procedures: procs || [],
              }),
            );
          }
        }
      } catch (err) {
        console.warn(
          "Backend dental-chart fetch failed, loading local cache:",
          err,
        );
        if (storageKey) {
          try {
            const saved = localStorage.getItem(storageKey);
            if (saved) {
              const parsed = JSON.parse(saved);
              if (parsed.teethState) setTeethState(parsed.teethState);
              if (parsed.treatmentPlans)
                setTreatmentPlans(parsed.treatmentPlans);
              if (parsed.oralFindings) setOralFindings(parsed.oralFindings);
              if (parsed.procedures) setProcedures(parsed.procedures);
            }
          } catch (e) {
            console.error(
              "Error reading saved dental chart data from cache",
              e,
            );
          }
        }
      } finally {
        setLoadingChart(false);
      }
    };

    fetchDentalChart();
  }, [patientId, storageKey]);

  // 3. Persist state to Backend (POST/PUT) and localStorage
  const persistState = async (
    newTeethState,
    newPlans,
    newFindings,
    newProcs,
  ) => {
    const finalTeethState = newTeethState ?? teethState;
    const finalPlans = newPlans ?? treatmentPlans;
    const finalFindings = newFindings ?? oralFindings;
    const finalProcs = newProcs ?? procedures;

    if (storageKey) {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          teethState: finalTeethState,
          treatmentPlans: finalPlans,
          oralFindings: finalFindings,
          procedures: finalProcs,
        }),
      );
    }

    if (patientId) {
      const apiPayload = {
        patient: Number(patientId) || patientId,
        patient_id: Number(patientId) || patientId,
        teeth_state: finalTeethState,
        teethState: finalTeethState,
        treatment_plans: finalPlans,
        treatmentPlans: finalPlans,
        oral_findings: finalFindings,
        oralFindings: finalFindings,
        procedures: finalProcs,
      };

      try {
        await axios.post(
          `/apiV1/patient/${patientId}/dental-chart/`,
          apiPayload,
        );
      } catch (err) {
        console.warn(
          "Backend save dental-chart failed (persisted to localStorage):",
          err,
        );
      }
    }
  };

  // 4. Tooth Interaction Handlers
  const handleToothClick = (toothId) => {
    if (drawerOpen || isMultiSelectMode) {
      setSelectedTeeth((prev) => {
        const exists = prev.includes(toothId);
        const updated = exists
          ? prev.filter((id) => id !== toothId)
          : [...prev, toothId];
        return updated;
      });
      setDrawerOpen(true);
    } else {
      setSelectedTeeth([toothId]);
      setDrawerOpen(true);
    }
  };

  const handleSelectUpperArch = () => {
    setSelectedTeeth(UPPER_TEETH.map((t) => t.id));
    setDrawerOpen(true);
  };

  const handleSelectLowerArch = () => {
    setSelectedTeeth(LOWER_TEETH.map((t) => t.id));
    setDrawerOpen(true);
  };

  const handleSelectToothType = (typeKey) => {
    setToothTypeFilter(typeKey);
    if (typeKey !== "all") {
      const matching = ALL_TEETH.filter(
        (t) => t.type.toLowerCase() === typeKey.toLowerCase(),
      ).map((t) => t.id);
      setSelectedTeeth(matching);
      setDrawerOpen(true);
    }
  };

  const handleClearSelection = () => {
    setSelectedTeeth([]);
    setToothTypeFilter("all");
    setDrawerOpen(false);
  };

  // 5. Reset / Delete Chart (DELETE backend request)
  const handleResetChart = async () => {
    const freshTeeth = {};
    ALL_TEETH.forEach((t) => {
      freshTeeth[t.id] = { status: "healthy" };
    });
    setTeethState(freshTeeth);
    setTreatmentPlans([]);
    setOralFindings([]);
    setProcedures([]);
    setSelectedTeeth([]);
    setDrawerOpen(false);

    if (storageKey) {
      localStorage.removeItem(storageKey);
    }

    if (patientId) {
      try {
        await axios.delete(`/apiV1/patient/${patientId}/dental-chart/`);
      } catch (err) {
        console.warn("Backend delete dental chart error:", err);
      }
    }

    message.success("Dental chart has been reset.");
  };

  // 6. Apply Actions (auto-closes drawer)
  const handleApplyTreatment = () => {
    if (selectedTeeth.length === 0) return;

    const newTeethState = { ...teethState };
    const newPlans = [...treatmentPlans];

    selectedTeeth.forEach((toothId) => {
      newTeethState[toothId] = {
        ...newTeethState[toothId],
        status: treatmentStatus,
      };

      const toothObj = ALL_TEETH.find((t) => t.id === toothId);
      const existingIdx = newPlans.findIndex((p) => p.toothId === toothId);
      const planItem = {
        id: `tp_${toothId}_${Date.now()}`,
        toothId,
        toothNumber: toothObj?.number || toothId,
        type: toothObj?.type || "Tooth",
        status: treatmentStatus,
        statusLabel: STATUS_MAP[treatmentStatus]?.label || treatmentStatus,
        statusColor: STATUS_MAP[treatmentStatus]?.color || "#333",
        stage: treatmentStage,
        date: treatmentDueDate
          ? treatmentDueDate.format(
              treatmentStage === "Planned"
                ? "DD MMM YYYY, hh:mm A"
                : "DD MMM YYYY",
            )
          : dayjs().format("DD MMM YYYY"),
        price: Number(treatmentPrice) || 0,
      };

      if (treatmentStatus === "healthy") {
        if (existingIdx !== -1) newPlans.splice(existingIdx, 1);
      } else {
        if (existingIdx !== -1) {
          newPlans[existingIdx] = planItem;
        } else {
          newPlans.push(planItem);
        }
      }
    });

    setTeethState(newTeethState);
    setTreatmentPlans(newPlans);
    persistState(newTeethState, newPlans, oralFindings, procedures);
    setDrawerOpen(false);
    message.success(`Applied to ${selectedTeeth.length} tooth`);
  };

  const handleApplyFinding = () => {
    if (selectedTeeth.length === 0) return;
    const findingName = customFinding.trim() || selectedFindingTag;
    const areaString =
      selectedSurfaces.length > 0
        ? selectedSurfaces.map((s) => SURFACE_LABELS[s] || s).join(", ")
        : "Whole tooth";
    const dateStr = dayjs().format("DD MMM YYYY");

    const newFindings = [...oralFindings];
    selectedTeeth.forEach((toothId) => {
      const toothObj = ALL_TEETH.find((t) => t.id === toothId);
      newFindings.push({
        id: `of_${toothId}_${Date.now()}_${Math.random()}`,
        toothId,
        toothNumber: toothObj?.number || toothId,
        finding: findingName,
        area: areaString,
        date: dateStr,
        notes: "-----------",
      });
    });

    setOralFindings(newFindings);
    persistState(teethState, treatmentPlans, newFindings, procedures);
    setDrawerOpen(false);
    message.success(
      `Oral finding applied for tooth ${selectedTeeth.join(", ")}`,
    );
  };

  const handleApplyProcedure = () => {
    if (selectedTeeth.length === 0) return;
    const procName = procedureSearchText.trim() || "Root Canal Therapy";
    const areaString =
      procedureSurfaces.length > 0
        ? procedureSurfaces.map((s) => SURFACE_LABELS[s] || s).join(", ")
        : "Whole tooth";
    const dateStr = sittingDate
      ? sittingDate.format("DD MMM YYYY")
      : dayjs().format("DD MMM YYYY");

    const newProcs = [...procedures];
    selectedTeeth.forEach((toothId) => {
      const toothObj = ALL_TEETH.find((t) => t.id === toothId);
      newProcs.push({
        id: `proc_${toothId}_${Date.now()}_${Math.random()}`,
        toothId,
        toothNumber: toothObj?.number || toothId,
        procedure: procName,
        area: areaString,
        date: dateStr,
        notes: `Visits: ${numVisits}`,
      });
    });

    setProcedures(newProcs);
    persistState(teethState, treatmentPlans, oralFindings, newProcs);
    setDrawerOpen(false);
    message.success(`Procedure applied for tooth ${selectedTeeth.join(", ")}`);
  };

  // 7. Delete Table Item Handlers
  const handleDeletePlan = (id) => {
    const updated = treatmentPlans.filter((p) => p.id !== id);
    setTreatmentPlans(updated);
    persistState(teethState, updated, oralFindings, procedures);
  };

  const handleDeleteFinding = (id) => {
    const updated = oralFindings.filter((f) => f.id !== id);
    setOralFindings(updated);
    persistState(teethState, treatmentPlans, updated, procedures);
  };

  const handleDeleteProcedure = (id) => {
    const updated = procedures.filter((p) => p.id !== id);
    setProcedures(updated);
    persistState(teethState, treatmentPlans, oralFindings, updated);
  };

  // Subtotal Calculation
  const planSubtotal = useMemo(() => {
    return treatmentPlans.reduce(
      (sum, item) => sum + (Number(item.price) || 0),
      0,
    );
  }, [treatmentPlans]);

  const primarySelectedToothNum =
    selectedTeeth.length > 0
      ? ALL_TEETH.find((t) => t.id === selectedTeeth[0])?.number ||
        selectedTeeth[0]
      : null;

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#003056",
          borderRadius: 8,
          fontFamily:
            "Roboto, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        },
      }}
    >
      <div
        style={{
          background: "#EEF4FA",
          minHeight: "100vh",
          padding: "20px 24px",
          marginRight: drawerOpen ? "390px" : "0",
          transition: "margin-right 0.25s cubic-bezier(0.2, 0, 0, 1)",
        }}
      >
        {/* Header */}
        <DentalHeader
          navigate={navigate}
          patientData={patientData}
          selectedTeethCount={selectedTeeth.length}
          onResetChart={handleResetChart}
        />

        {/* Action Controls & Status Legend */}
        <DentalControls
          isMultiSelectMode={isMultiSelectMode}
          setIsMultiSelectMode={setIsMultiSelectMode}
          onSelectUpperArch={handleSelectUpperArch}
          onSelectLowerArch={handleSelectLowerArch}
          onClearSelection={handleClearSelection}
          toothTypeFilter={toothTypeFilter}
          onSelectToothType={handleSelectToothType}
        />

        {/* Odontogram Arch Card */}
        <Odontogram
          teethState={teethState}
          selectedTeeth={selectedTeeth}
          onToothClick={handleToothClick}
          toothTypeFilter={toothTypeFilter}
          drawerOpen={drawerOpen}
          loadingChart={loadingChart}
        />

        {/* Treatment, Findings & Procedures Tables */}
        <DentalTables
          treatmentPlans={treatmentPlans}
          planSubtotal={planSubtotal}
          onDeletePlan={handleDeletePlan}
          oralFindings={oralFindings}
          onDeleteFinding={handleDeleteFinding}
          procedures={procedures}
          onDeleteProcedure={handleDeleteProcedure}
        />

        {/* Slide-over Side Drawer */}
        <DentalDrawer
          drawerOpen={drawerOpen}
          setDrawerOpen={setDrawerOpen}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedTeeth={selectedTeeth}
          setSelectedTeeth={setSelectedTeeth}
          primarySelectedToothNum={primarySelectedToothNum}
          treatmentStatus={treatmentStatus}
          setTreatmentStatus={setTreatmentStatus}
          treatmentStage={treatmentStage}
          setTreatmentStage={setTreatmentStage}
          treatmentDueDate={treatmentDueDate}
          setTreatmentDueDate={setTreatmentDueDate}
          treatmentPrice={treatmentPrice}
          setTreatmentPrice={setTreatmentPrice}
          onApplyTreatment={handleApplyTreatment}
          selectedFindingTag={selectedFindingTag}
          setSelectedFindingTag={setSelectedFindingTag}
          customFinding={customFinding}
          setCustomFinding={setCustomFinding}
          selectedSurfaces={selectedSurfaces}
          setSelectedSurfaces={setSelectedSurfaces}
          onApplyFinding={handleApplyFinding}
          procedureSearchText={procedureSearchText}
          setProcedureSearchText={setProcedureSearchText}
          procedureSurfaces={procedureSurfaces}
          setProcedureSurfaces={setProcedureSurfaces}
          numVisits={numVisits}
          setNumVisits={setNumVisits}
          sittingDate={sittingDate}
          setSittingDate={setSittingDate}
          onApplyProcedure={handleApplyProcedure}
        />
      </div>
    </ConfigProvider>
  );
};

export default DentalChart;
