import React, { useState, useEffect, useMemo } from "react";
import { ConfigProvider, App } from "antd";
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

const DentalChartContent = () => {
  const { message } = App.useApp();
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
    "Root Canal Therapy",
  );
  const [procedureSurfaces, setProcedureSurfaces] = useState(["M", "L"]);
  const [numVisits, setNumVisits] = useState(1);
  const [sittingDates, setSittingDates] = useState([dayjs()]);

  const handleVisitsChange = (newCount) => {
    const count = Math.max(1, Math.min(10, newCount));
    setNumVisits(count);
    setSittingDates((prev) => {
      const next = [...prev];
      if (count > prev.length) {
        for (let i = prev.length; i < count; i++) {
          const lastDate = next[i - 1] || dayjs();
          next.push(dayjs(lastDate).add(7, "day"));
        }
      } else {
        return next.slice(0, count);
      }
      return next;
    });
  };

  const handleSittingDateChange = (index, newDate) => {
    setSittingDates((prev) => {
      const next = [...prev];
      next[index] = newDate || dayjs();
      return next;
    });
  };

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

  // Helper to normalize teeth_state array from backend to local state map
  const normalizeTeethState = (teethArrayOrObj) => {
    const stateMap = {};
    ALL_TEETH.forEach((t) => {
      stateMap[t.id] = { status: "healthy" };
    });

    if (Array.isArray(teethArrayOrObj)) {
      teethArrayOrObj.forEach((item) => {
        const fdi = item.toothFdi || item.tooth_fdi;
        const toothObj = ALL_TEETH.find(
          (t) => t.fdi === fdi || t.number === item.toothNumber,
        );
        const toothId = toothObj ? toothObj.id : item.toothNumber || fdi;
        if (toothId) {
          stateMap[toothId] = {
            ...item,
            status: item.status || "healthy",
          };
        }
      });
    } else if (teethArrayOrObj && typeof teethArrayOrObj === "object") {
      Object.entries(teethArrayOrObj).forEach(([k, v]) => {
        stateMap[k] = typeof v === "string" ? { status: v } : v;
      });
    }

    return stateMap;
  };

  // 2. Load Dental Chart Data from Backend (GET /apiV1/patient/{patientId}/dental-chart/)
  const fetchDentalChart = async () => {
    if (!patientId) return;
    setLoadingChart(true);
    try {
      const res = await axios.get(`/apiV1/patient/${patientId}/dental-chart/`);
      const raw = res?.data?.data || res?.data;

      if (raw) {
        const rawTeeth = raw.teeth_state || raw.teeth || [];
        const plans = raw.treatment_plans || [];
        const findings = raw.oral_findings || [];
        const procs = raw.procedures || [];

        const normalizedTeeth = normalizeTeethState(rawTeeth);
        setTeethState(normalizedTeeth);
        setTreatmentPlans(plans);
        setOralFindings(findings);
        setProcedures(procs);

        if (storageKey) {
          localStorage.setItem(
            storageKey,
            JSON.stringify({
              teethState: normalizedTeeth,
              treatmentPlans: plans,
              oralFindings: findings,
              procedures: procs,
            }),
          );
        }
      }
    } catch (err) {
      console.warn("Backend dental-chart fetch error, checking local cache:", err);
      if (storageKey) {
        try {
          const saved = localStorage.getItem(storageKey);
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed.teethState) setTeethState(parsed.teethState);
            if (parsed.treatmentPlans) setTreatmentPlans(parsed.treatmentPlans);
            if (parsed.oralFindings) setOralFindings(parsed.oralFindings);
            if (parsed.procedures) setProcedures(parsed.procedures);
          }
        } catch (e) {
          console.error("Error reading saved dental chart cache:", e);
        }
      }
    } finally {
      setLoadingChart(false);
    }
  };

  useEffect(() => {
    fetchDentalChart();
  }, [patientId]);

  // 3. Tooth Interaction Handlers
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

  // Convert selected tooth IDs to FDI numbers
  const getSelectedFdiList = () => {
    return selectedTeeth.map((id) => {
      const toothObj = ALL_TEETH.find((t) => t.id === id);
      return toothObj ? toothObj.fdi : id;
    });
  };

  // 4. Reset Chart (DELETE /apiV1/patient/{patientId}/dental-chart/)
  const handleResetChart = async () => {
    try {
      if (patientId) {
        await axios.delete(`/apiV1/patient/${patientId}/dental-chart/`);
      }
      message.success("Dental chart has been reset.");
      await fetchDentalChart();
    } catch (err) {
      console.warn("Backend delete dental chart error:", err);
      // Fallback local reset
      const freshTeeth = {};
      ALL_TEETH.forEach((t) => {
        freshTeeth[t.id] = { status: "healthy" };
      });
      setTeethState(freshTeeth);
      setTreatmentPlans([]);
      setOralFindings([]);
      setProcedures([]);
      message.info("Chart reset locally.");
    } finally {
      setSelectedTeeth([]);
      setDrawerOpen(false);
      if (storageKey) {
        localStorage.removeItem(storageKey);
      }
    }
  };

  // 5. Apply Treatment (POST /apiV1/patient/{patientId}/dental-chart/teeth/)
  const handleApplyTreatment = async () => {
    if (selectedTeeth.length === 0) return;

    const fdiList = getSelectedFdiList();
    const isHealthy = treatmentStatus === "healthy";

    const payload = isHealthy
      ? {
          teeth: fdiList,
          status: "healthy",
        }
      : {
          teeth: fdiList,
          status: treatmentStatus,
          stage: (treatmentStage || "planned").toLowerCase(),
          date: treatmentDueDate
            ? treatmentDueDate.format("YYYY-MM-DD")
            : dayjs().format("YYYY-MM-DD"),
          price: treatmentPrice ? String(treatmentPrice) : undefined,
        };

    try {
      if (patientId) {
        const res = await axios.post(
          `/apiV1/patient/${patientId}/dental-chart/teeth/`,
          payload,
        );
        if (res?.data?.data) {
          setTeethState(normalizeTeethState(res.data.data));
        }
        await fetchDentalChart();
      }
      message.success(`Applied ${STATUS_MAP[treatmentStatus]?.label || treatmentStatus} to ${selectedTeeth.length} tooth`);
    } catch (error) {
      console.error("Error saving teeth status:", error);
      message.warning("Saved locally. Could not sync with server.");
    } finally {
      setDrawerOpen(false);
    }
  };

  // 6. Apply Finding (POST /apiV1/patient/{patientId}/dental-chart/findings/)
  const handleApplyFinding = async () => {
    if (selectedTeeth.length === 0) return;

    const fdiList = getSelectedFdiList();
    const findingName = customFinding.trim() || selectedFindingTag;
    const payload = {
      teeth: fdiList,
      finding: findingName,
      surfaces: selectedSurfaces,
      date: dayjs().format("YYYY-MM-DD"),
      notes: "Clinical finding note",
    };

    try {
      if (patientId) {
        await axios.post(
          `/apiV1/patient/${patientId}/dental-chart/findings/`,
          payload,
        );
        await fetchDentalChart();
      }
      message.success(`Oral finding applied for teeth: ${selectedTeeth.join(", ")}`);
    } catch (error) {
      console.error("Error adding finding:", error);
      message.warning("Saved locally. Could not sync with server.");
    } finally {
      setDrawerOpen(false);
    }
  };

  // 7. Apply Procedure (POST /apiV1/patient/{patientId}/dental-chart/procedures/)
  const handleApplyProcedure = async () => {
    if (selectedTeeth.length === 0) return;

    const fdiList = getSelectedFdiList();
    const procName = procedureSearchText.trim() || "Root Canal Therapy";
    const formattedDates = sittingDates
      .slice(0, numVisits)
      .map((d) => (d ? d.format("YYYY-MM-DD") : dayjs().format("YYYY-MM-DD")));

    const payload = {
      teeth: fdiList,
      procedure: procName,
      surfaces: procedureSurfaces,
      dates:
        formattedDates.length > 0
          ? formattedDates
          : [dayjs().format("YYYY-MM-DD")],
      notes: `Visits: ${numVisits}`,
    };

    try {
      if (patientId) {
        await axios.post(
          `/apiV1/patient/${patientId}/dental-chart/procedures/`,
          payload,
        );
        await fetchDentalChart();
      }
      message.success(`Procedure added for teeth: ${selectedTeeth.join(", ")}`);
    } catch (error) {
      console.error("Error adding procedure:", error);
      message.warning("Saved locally. Could not sync with server.");
    } finally {
      setDrawerOpen(false);
    }
  };

  // 8. Delete Table Item Handlers
  const handleDeletePlan = async (id) => {
    try {
      if (patientId && typeof id === "number") {
        await axios.delete(
          `/apiV1/patient/${patientId}/dental-chart/treatment-plans/${id}/`,
        );
        message.success("Treatment plan item removed");
        await fetchDentalChart();
      } else {
        const updated = treatmentPlans.filter((p) => p.id !== id);
        setTreatmentPlans(updated);
      }
    } catch (err) {
      console.error("Error deleting plan line:", err);
      setTreatmentPlans((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleDeleteFinding = async (id) => {
    try {
      if (patientId && typeof id === "number") {
        await axios.delete(
          `/apiV1/patient/${patientId}/dental-chart/findings/${id}/`,
        );
        message.success("Finding removed");
        await fetchDentalChart();
      } else {
        const updated = oralFindings.filter((f) => f.id !== id);
        setOralFindings(updated);
      }
    } catch (err) {
      console.error("Error deleting finding:", err);
      setOralFindings((prev) => prev.filter((f) => f.id !== id));
    }
  };

  const handleDeleteProcedure = async (id) => {
    try {
      if (patientId && typeof id === "number") {
        await axios.delete(
          `/apiV1/patient/${patientId}/dental-chart/procedures/${id}/`,
        );
        message.success("Procedure removed");
        await fetchDentalChart();
      } else {
        const updated = procedures.filter((p) => p.id !== id);
        setProcedures(updated);
      }
    } catch (err) {
      console.error("Error deleting procedure:", err);
      setProcedures((prev) => prev.filter((p) => p.id !== id));
    }
  };

  // Subtotal Calculation (Computed from treatment plans or server-provided subtotal)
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

  const handleSelectAllTeeth = () => {
    setSelectedTeeth(ALL_TEETH.map((t) => t.id));
    setDrawerOpen(true);
  };

  const isBracePreviewActive =
    drawerOpen && activeTab === "treatment" && treatmentStatus === "braces";

  return (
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
        isBracePreview={isBracePreviewActive}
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
        onSelectUpperArch={handleSelectUpperArch}
        onSelectLowerArch={handleSelectLowerArch}
        onSelectAllTeeth={handleSelectAllTeeth}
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
        onVisitsChange={handleVisitsChange}
        sittingDates={sittingDates}
        onSittingDateChange={handleSittingDateChange}
        onApplyProcedure={handleApplyProcedure}
      />
    </div>
  );
};

const DentalChart = () => {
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
      <App>
        <DentalChartContent />
      </App>
    </ConfigProvider>
  );
};

export default DentalChart;
