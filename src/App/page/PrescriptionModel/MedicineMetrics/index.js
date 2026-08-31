import {
  Button,
  Input,
  Select,
  Skeleton,
  Tooltip,
  Popover,
  Tag,
  Empty,
  message,
  DatePicker,
} from "antd";
import "./index.css";
import { MoreOutlined, CloseOutlined } from "@ant-design/icons";
import axios from "axios";
import React, { useEffect, useRef, useState, useCallback } from "react";
import dayjs from "dayjs";
import { useData } from "../../../../context/data-context";
import {
  DeleteOutlined,
  PlusCircleOutlined,
  CaretDownOutlined,
  EditOutlined,
  BulbOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";
import { addDosageFieldValue } from "../../../services/dosageFieldService";
import { PlusOutlined } from "@ant-design/icons";
import {
  fetchMedicineSettingCached,
  invalidateMedicineSettingCache,
  deleteMedicineSetting,
} from "../components/medicineSettingsCache";
// import { fetchMedicineSettingCached } from "../components/medicineSettingsCache";

const { Option } = Select;

const normalizeDurationTypeValue = (val) => {
  if (!val) return undefined;
  const s = String(val).trim().toLowerCase();
  if (/^\d+$/.test(s)) return undefined;
  if (s === "days" || s === "day" || s === "daily") return "days";
  if (s === "weeks" || s === "week" || s === "weekly") return "weeks";
  if (s === "months" || s === "month" || s === "monthly") return "months";
  return val;
};

const formatDurationLabel = (value) => {
  if (!value) return value;
  const normalized = value.toString().trim().toLowerCase();
  if (/^\d+$/.test(normalized)) return "";
  if (normalized === "days" || normalized === "day" || normalized === "daily") return "Daily";
  if (normalized === "weeks" || normalized === "week" || normalized === "weekly") return "Weekly";
  if (normalized === "months" || normalized === "month" || normalized === "monthly") return "Monthly";
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const routedata = [
  { id: 1, label: "Oral" },
  { id: 2, label: "Sublingual" },
  { id: 3, label: "Buccal" },
  { id: 4, label: "Topical" },
  { id: 5, label: "Transdermal" },
  { id: 6, label: "Inhalation" },
  { id: 7, label: "Nasal" },
  { id: 8, label: "Ophthalmic" },
  { id: 9, label: "Otic" },
  { id: 10, label: "Rectal" },
  { id: 11, label: "Vaginal" },
  { id: 12, label: "Intravenous (IV)" },
  { id: 13, label: "Intramuscular (IM)" },
  { id: 14, label: "Subcutaneous (SC)" },
  { id: 15, label: "Intradermal (ID)" },
  { id: 16, label: "Intrathecal" },
  { id: 17, label: "Intraosseous (IO)" },
  { id: 18, label: "Epidural" },
  { id: 19, label: "Intra-articular" },
  { id: 20, label: "Intraperitoneal" },
  { id: 21, label: "Intravesical" },
  { id: 22, label: "Urethral" },
  { id: 23, label: "Implant" },
  { id: 24, label: "Irrigation" },
  { id: 25, label: "Dental" },
  { id: 26, label: "Mucosal" },
  { id: 27, label: "Nebulization" },
  { id: 28, label: "Endotracheal" },
  { id: 29, label: "Percutaneous" },
  { id: 30, label: "Intranasal Spray" },
];

const mapPredictedType = (predictedType, options) => {
  if (!predictedType || typeof predictedType !== "string") return predictedType;
  const clean = predictedType.toLowerCase().trim();
  const opts = Array.isArray(options) ? options : [];

  const directMatch = opts.find(
    (opt) => typeof opt === "string" && opt.toLowerCase() === clean,
  );
  if (directMatch) return directMatch;

  if (clean.includes("tablet") || clean === "tab") return "TAB";
  if (clean.includes("capsule") || clean === "cap") return "CAP";
  if (clean.includes("syrup") || clean === "syp") return "SYP";
  if (clean.includes("injection") || clean === "inj") return "INJ";
  if (clean.includes("drop") || clean === "drops") return "DROP";
  if (clean.includes("ointment") || clean === "oint") return "OINT";
  if (clean.includes("cream")) return "CREAM";
  if (clean.includes("gel")) return "GEL";
  if (clean.includes("lotion")) return "LOTION";
  if (clean.includes("powder")) return "POWDER";
  if (clean.includes("spray")) return "SPRAY";
  if (clean.includes("solution") || clean === "sol") return "SOL";
  if (clean.includes("suspension") || clean === "susp") return "SUSP";

  const partialMatch = opts.find((opt) => {
    if (typeof opt !== "string") return false;
    const optClean = opt.toLowerCase();
    return clean.includes(optClean) || optClean.includes(clean);
  });
  if (partialMatch) return partialMatch;

  return predictedType;
};

const mapPredictedInstruction = (inst, choices) => {
  if (!inst || typeof inst !== "string") return inst;
  const normalizedInst = inst.replace(/_/g, " ").toLowerCase().trim();
  const opts = Array.isArray(choices) ? choices : [];

  const matched = opts.find(
    (c) =>
      typeof c?.title === "string" &&
      c.title.toLowerCase().trim() === normalizedInst,
  );
  if (matched) return matched.title;

  return inst
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const normalizeDosageFrequencyLabel = (value) => {
  if (!value) return value;
  return value.toString().replace(/-{2,}/g, "-");
};

// Score -> color bucket, used for both the confidence and match % tags
const scoreColor = (pct) => {
  if (pct === null || pct === undefined || isNaN(pct) || Number(pct) === 0) return "default";
  const n = Number(pct);
  if (n >= 80) return "green";
  if (n >= 55) return "gold";
  return "orange";
};

function MedicineMetrics({
  medicine,
  prescription,
  setPrescription,
  index,
  handleRemovePrescrip,
  setRefreshMedicineCounter,
  refreshMedicineCounter,
  focusOnMedicineSearch = () => {},
  onDragReorder,
  onDragStart,
  onDragOver,
  onDrop,
  isDragOver,
  medicineTypeOptions = [],
  durationTypes = [],
  defaultDuration = "days",
  instructionOptions = [],
  visibleOptionalColumns = [],
  tableMinWidth = 1243,
}) {
  const dataValue = useData();

  const [routeText, setRouteText] = useState(false);
  const [routeChoices, setRouteChoices] = useState([]);
  const [instructionChoices, setInstructionChoices] = useState([]);
  const [dosageChoices, setDosageChoices] = useState([]);
  const [dosageFreqSearchInput, setDosageFreqSearchInput] = useState("");
  const [quantitySearchInput, setQuantitySearchInput] = useState("");
  const [durationTypeSearchInput, setDurationTypeSearchInput] = useState("");
  const [durationSearchInput, setDurationSearchInput] = useState("");
  const [instructionSearchInput, setInstructionSearchInput] = useState("");
  const [addNewInput, setAddNewInput] = useState("");
  const [addNewLoading, setAddNewLoading] = useState(false);
  const doctorId = dataValue?.dataState?.selectedDoctor;
  const [durationTypeChoices, setDurationTypeChoices] = useState([]);
  const [durationChoices, setDurationChoices] = useState([]);
  const [quantityChoices, setQuantityChoices] = useState([]);
  const [openMenuKey, setOpenMenuKey] = useState(null);
  // --- Dosage recommendations (ML suggestions) state ---
  const [dosageRecommendations, setDosageRecommendations] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const [recommendationsOpen, setRecommendationsOpen] = useState(false);
  const [appliedRecommendationId, setAppliedRecommendationId] = useState(
    medicine?.dosage_recommendation_id || null,
  );

  const dosageRef = useRef(null);
  const instructionRef = useRef(null);
  const durationRef = useRef(null);
  const durationTypeRef = useRef(null);
  const typeRef = useRef(null);
  const medicineNameInputRef = useRef(null);

  const [editingMedicineName, setEditingMedicineName] = useState(false);

  const prescriptionRef = useRef(prescription);
  const indexRef = useRef(index);
  const dosageChoicesRef = useRef(dosageChoices);
  const instructionChoicesRef = useRef(instructionChoices);
  const routeChoicesRef = useRef(routeChoices);

  useEffect(() => {
    prescriptionRef.current = prescription;
  }, [prescription]);
  useEffect(() => {
    indexRef.current = index;
  }, [index]);
  useEffect(() => {
    dosageChoicesRef.current = dosageChoices;
  }, [dosageChoices]);
  useEffect(() => {
    instructionChoicesRef.current = instructionChoices;
  }, [instructionChoices]);
  useEffect(() => {
    routeChoicesRef.current = routeChoices;
  }, [routeChoices]);

  const isMedicineIncomplete = (medicine) => {
    const requiredFields = [
      medicine?.drug_name,
      medicine?.type,
      medicine?.frequency,
      medicine?.Intake,
      medicine?.durationNumber,
      medicine?.duration,
    ];
    const filledFields = requiredFields.filter((field) => {
      if (field === null || field === undefined) return false;
      return field.toString().trim().length > 0;
    });
    return (
      filledFields.length > 0 && filledFields.length < requiredFields.length
    );
  };

  const medicineHasAnyData = (medicine) => {
    if (!medicine) return false;
    return Boolean(
      (medicine.drug_name && medicine.drug_name.toString().trim()) ||
      (medicine.frequency && medicine.frequency.toString().trim()) ||
      (medicine.Intake && medicine.Intake.toString().trim()) ||
      (medicine.durationNumber && medicine.durationNumber.toString().trim()),
    );
  };

  const shouldShowFieldError = (medicine, fieldValue) => {
    if (!medicine || !medicineHasAnyData(medicine)) return false;
    if (!fieldValue) return true;
    return fieldValue.toString().trim().length === 0;
  };

  const getRequiredClass = (record, fieldValue) =>
    shouldShowFieldError(record, fieldValue) ? " cell-required" : "";

  const [dropdownVisibility, setDropdownVisibility] = useState({});
  const closeMenuTimerRef = useRef(null);

  const scheduleMenuClose = (rowKey) => {
    if (closeMenuTimerRef.current) clearTimeout(closeMenuTimerRef.current);
    closeMenuTimerRef.current = setTimeout(() => {
      setOpenMenuKey((prev) => (prev === rowKey ? null : prev));
    }, 400); // adjust delay as needed
  };

  const cancelMenuClose = () => {
    if (closeMenuTimerRef.current) clearTimeout(closeMenuTimerRef.current);
  };
  const getVisKey = (field, stepIndex) =>
    `${field}-${stepIndex === null || stepIndex === undefined ? "base" : stepIndex}`;

  const isDropdownOpen = useCallback(
    (field, stepIndex) => !!dropdownVisibility[getVisKey(field, stepIndex)],
    [dropdownVisibility],
  );

  const setDropdownOpen = useCallback((field, stepIndex, open) => {
    setDropdownVisibility((prev) => ({
      ...prev,
      [getVisKey(field, stepIndex)]: open,
    }));
    if (!open) setOpenMenuKey(null);
  }, []);

  const closeAllDropdowns = useCallback(() => {
    setDropdownVisibility((prev) => {
      if (Object.values(prev).every((v) => !v)) return prev;
      const cleared = {};
      Object.keys(prev).forEach((k) => {
        cleared[k] = false;
      });
      return cleared;
    });
  }, []);

  const [loading, setLoading] = useState({ dosage: false, instruction: false });

  useEffect(() => {
    fetchMedicineSettings();
  }, [refreshMedicineCounter]);

  useEffect(() => {
    const handleInteractionOutside = (e) => {
      const isInsideSelect =
        e.target?.closest?.(".ant-select") ||
        e.target?.closest?.(".ant-select-dropdown");
      if (!isInsideSelect) closeAllDropdowns();
    };
    const handleScroll = (e) => {
      if (
        e.target?.closest?.(".ant-select-dropdown") ||
        e.target?.closest?.(".rc-virtual-list")
      )
        return;
      closeAllDropdowns();
    };

    document.addEventListener("mousedown", handleInteractionOutside);
    document.addEventListener("touchstart", handleInteractionOutside);
    window.addEventListener("scroll", handleScroll, true);

    return () => {
      document.removeEventListener("mousedown", handleInteractionOutside);
      document.removeEventListener("touchstart", handleInteractionOutside);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [closeAllDropdowns]);

  const handlePropertyChange = useCallback(
    (index, property, value, object, stepIndex = null) => {
      let actualValue = value;
      let actualObject = null;

      if (typeof object === "object" && object !== null) {
        actualObject = object.obj ? object.obj : object;
      }

      let valueToStore =
        actualObject && actualObject.title
          ? actualObject.title
          : actualValue === undefined
            ? ""
            : actualValue;

      setPrescription((prevPrescription) => {
        return prevPrescription.map((med, idx) => {
          if (idx !== index) return med;

          const updatedMed = {
            ...med,
            taperingSteps: med.taperingSteps
              ? med.taperingSteps.map((step) => ({ ...step }))
              : undefined,
          };

          if (stepIndex !== null) {
            const step = updatedMed.taperingSteps?.[stepIndex];
            if (step) {
              step[property] = valueToStore;
              if (actualObject) {
                if (property === "frequency")
                  step["frequency_obj"] = actualObject;
                if (property === "Intake") step["Intake_obj"] = actualObject;
              }
              if (property === "durationType") {
                const lower = String(valueToStore || "").trim().toLowerCase();
                if (/^\d+$/.test(lower)) {
                  return;
                }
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
                step["durationType"] = unitMap[lower]
                  ? (lower.includes("week") ? "weeks" : lower.includes("month") ? "months" : "days")
                  : valueToStore;
                step["duration"] = unitMap[lower] || "Days";
              }
            }
          } else {
            updatedMed[property] = valueToStore;
            if (actualObject) {
              if (property === "route_of_administration") {
                updatedMed["route_obj"] = actualObject;
                updatedMed["number_of_tablets"] = 1;
              } else if (property === "frequency") {
                updatedMed["frequency_obj"] = actualObject;
              } else if (property === "Intake") {
                updatedMed["Intake_obj"] = actualObject;
              }
            }
            if (property === "durationType") {
              const lower = String(valueToStore || "").trim().toLowerCase();
              if (/^\d+$/.test(lower)) {
                return;
              }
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
              updatedMed["durationType"] = unitMap[lower]
                ? (lower.includes("week") ? "weeks" : lower.includes("month") ? "months" : "days")
                : valueToStore;
              updatedMed["duration"] = unitMap[lower] || "Days";
            }
          }
          return updatedMed;
        });
      });
    },
    [setPrescription],
  );

  const handleEditMedicineName = () => {
    setEditingMedicineName(true);
    setTimeout(() => {
      if (medicineNameInputRef.current) {
        medicineNameInputRef.current.focus();
        medicineNameInputRef.current.select();
      }
    }, 100);
  };

  const handleMedicineNameChange = (value) => {
    handlePropertyChange(index, "drug_name", value);
  };

  const handleMedicineNameBlur = () => {
    setEditingMedicineName(false);
  };

  // FIX 1: Change ref to track string instead of boolean to prevent caching bugs
  const mlFetchedRef = useRef(null);

  // ---------------------------------------------------------------------
  // Fetch Dosage Recommendations API (GET /apiV1/dosage-recommendations/)
  // ---------------------------------------------------------------------
  useEffect(() => {
    // FIX 2: Use composition or drug_name as the unique identifier
    const drugIdentifier = medicine?.composition || medicine?.drug_name;
    if (!drugIdentifier) return;

    // Only skip if we have ALREADY fetched for this EXACT medicine
    if (mlFetchedRef.current === drugIdentifier) return;

    const isDosageAlreadyFilled =
      medicine.frequency && medicine.Intake && medicine.durationNumber;

    if (!medicine.frequency) {
      setTimeout(() => {
        setDropdownOpen("dosage", null, true);
        // FIX 3: Automatically open the ML suggestions popover
        setRecommendationsOpen(true);
      }, 200);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 10000);

    const fetchDosageRecommendations = async () => {
      try {
        // Mark as fetched for THIS specific drug
        mlFetchedRef.current = drugIdentifier;
        setRecommendationsLoading(true);

        const params = new URLSearchParams({
          medicine: drugIdentifier,
        });
        if (medicine.patient_id) {
          params.append("patient_id", medicine.patient_id);
        }

        const response = await axios.get(
          `/apiV1/dosage-recommendations/?${params.toString()}`,
          {
            signal: controller.signal,
          },
        );

        clearTimeout(timeoutId);
        const data = response.data;

        if (data && data.success) {
          const currentPrescription = prescriptionRef.current;
          const currentIndex = indexRef.current;
          const currentMed = currentPrescription[currentIndex];

          setDosageRecommendations(
            Array.isArray(data.recommendations) ? data.recommendations : [],
          );

          if (data.options && data.options.available_frequencies) {
            const apiFrequencies = data.options.available_frequencies.map(
              (freq, idx) => ({
                id: `api-freq-${idx}`,
                title: freq,
              }),
            );

            setDosageChoices((prev) => {
              const existingTitles = new Set(prev.map((c) => c.title));
              const uniqueNew = apiFrequencies.filter(
                (f) => !existingTitles.has(f.title),
              );
              return [...prev, ...uniqueNew];
            });
          }

          if (
            !isDosageAlreadyFilled &&
            data.recommendations &&
            data.recommendations.length > 0
          ) {
            const topRec = data.recommendations[0];

            if (!currentMed.frequency && topRec.frequency) {
              handlePropertyChange(currentIndex, "frequency", topRec.frequency);
            }
            if (!currentMed.Intake && topRec.instructions) {
              const mappedInstruction = mapPredictedInstruction(
                topRec.instructions,
                instructionChoicesRef.current,
              );
              handlePropertyChange(currentIndex, "Intake", mappedInstruction);
            }
            if (
              !currentMed.route_of_administration &&
              topRec.route_of_administration
            ) {
              handlePropertyChange(
                currentIndex,
                "route_of_administration",
                topRec.route_of_administration,
              );
            }
            if (!currentMed.type && topRec.dosage_form) {
              const mappedType = mapPredictedType(
                topRec.dosage_form,
                medicineTypeOptions,
              );
              handlePropertyChange(currentIndex, "type", mappedType);
            }
            if (!currentMed.durationNumber && topRec.duration) {
              handlePropertyChange(
                currentIndex,
                "durationNumber",
                topRec.duration,
              );
            }
            if (!currentMed.durationType && topRec.duration_type) {
              const dt = String(topRec.duration_type).trim();
              if (!/^\d+$/.test(dt)) {
                handlePropertyChange(
                  currentIndex,
                  "durationType",
                  dt.toLowerCase(),
                );
                handlePropertyChange(
                  currentIndex,
                  "duration",
                  dt,
                );
              }
            }
            if (!currentMed.quantity && topRec.quantity) {
              handlePropertyChange(currentIndex, "quantity", topRec.quantity);
            }
            if (topRec.strength && !currentMed.strength) {
              handlePropertyChange(currentIndex, "strength", topRec.strength);
            }
            if (topRec.strength_unit && !currentMed.strength_unit) {
              handlePropertyChange(
                currentIndex,
                "strength_unit",
                topRec.strength_unit,
              );
            }
            if (topRec.timing && !currentMed.timing) {
              handlePropertyChange(currentIndex, "timing", topRec.timing);
            }
            if (topRec.max_daily_dose && !currentMed.max_daily_dose) {
              handlePropertyChange(
                currentIndex,
                "max_daily_dose",
                topRec.max_daily_dose,
              );
            }
            if (topRec.days_range && !currentMed.days_range) {
              handlePropertyChange(
                currentIndex,
                "days_range",
                topRec.days_range,
              );
            }

            if (!currentMed.dosage_recommendation_id) {
              handlePropertyChange(
                currentIndex,
                "dosage_recommendation_id",
                topRec.id,
              );
              setAppliedRecommendationId(topRec.id);
            }
          }
        }
      } catch (error) {
        if (axios.isCancel(error)) {
          console.log(
            "Dosage recommendations API request cancelled or timed out",
          );
        } else {
          console.log("Dosage recommendations API error:", error);
        }
      } finally {
        setRecommendationsLoading(false);
      }
    };

    fetchDosageRecommendations();

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
    // FIX 4: Correct dependency array to listen to medicine changes properly
  }, [medicine?.drug_name, medicine?.composition, medicine?.patient_id]);

  const handleDeleteChoice = async (e, item, setChoices, settingType) => {
    e.stopPropagation();
    setOpenMenuKey(null);
    cancelMenuClose();
    setChoices((prev) => prev.filter((c) => c.id !== item.id));

    const itemTitleStr = String(item?.title ?? "").trim().toLowerCase();
    if (itemTitleStr && setPrescription) {
      setPrescription((prev) => {
        if (!Array.isArray(prev)) return prev;
        return prev.map((med) => {
          const updatedMed = { ...med };
          let medChanged = false;

          const matchesItem = (val) => {
            if (val === undefined || val === null) return false;
            return String(val).trim().toLowerCase() === itemTitleStr;
          };

          if (settingType === "duration") {
            if (matchesItem(med.durationNumber)) {
              updatedMed.durationNumber = "";
              medChanged = true;
            }
          } else if (settingType === "dosage_frequency") {
            if (matchesItem(med.frequency) || updatedMed.frequency_obj?.id === item.id || matchesItem(updatedMed.frequency_obj?.title)) {
              updatedMed.frequency = "";
              updatedMed.frequency_obj = null;
              medChanged = true;
            }
          } else if (settingType === "instruction") {
            if (matchesItem(med.Intake) || updatedMed.Intake_obj?.id === item.id || matchesItem(updatedMed.Intake_obj?.title)) {
              updatedMed.Intake = "";
              updatedMed.Intake_obj = null;
              medChanged = true;
            }
          } else if (settingType === "duration_type") {
            if (matchesItem(med.durationType) || matchesItem(med.duration)) {
              updatedMed.durationType = "";
              updatedMed.duration = "";
              medChanged = true;
            }
          } else if (settingType === "quantity") {
            if (matchesItem(med.quantity)) {
              updatedMed.quantity = "";
              medChanged = true;
            }
          } else if (settingType === "route_of_administration") {
            if (matchesItem(med.route_of_administration) || updatedMed.route_obj?.id === item.id) {
              updatedMed.route_of_administration = "";
              updatedMed.route_obj = null;
              medChanged = true;
            }
          }

          if (Array.isArray(updatedMed.taperingSteps)) {
            updatedMed.taperingSteps = updatedMed.taperingSteps.map((step) => {
              const updatedStep = { ...step };
              if (settingType === "duration" && matchesItem(step.durationNumber)) {
                updatedStep.durationNumber = "";
                medChanged = true;
              } else if (settingType === "dosage_frequency" && matchesItem(step.frequency)) {
                updatedStep.frequency = "";
                updatedStep.frequency_obj = null;
                medChanged = true;
              } else if (settingType === "instruction" && matchesItem(step.Intake)) {
                updatedStep.Intake = "";
                updatedStep.Intake_obj = null;
                medChanged = true;
              } else if (settingType === "duration_type" && (matchesItem(step.durationType) || matchesItem(step.duration))) {
                updatedStep.durationType = "";
                updatedStep.duration = "";
                medChanged = true;
              }
              return updatedStep;
            });
          }

          return medChanged ? updatedMed : med;
        });
      });
    }

    try {
      await deleteMedicineSetting(item.id);
      invalidateMedicineSettingCache(doctorId, settingType);
      setRefreshMedicineCounter?.((prev) => (prev || 0) + 1);
      message.success(`${item.title} removed`);
    } catch (err) {
      fetchMedicineSettings();
      message.error("Failed to delete");
    }
  };

  const handleEnterToAdd = (
    searchValue,
    choices,
    field,
    setChoices,
    propertyName,
    stepIndex,
    e,
  ) => {
    const val = searchValue?.trim();
    if (!val) return;
    if (field === "durationType" && (/^\d+$/.test(val) || /^\d/.test(val))) {
      message.error("Numbers are not valid duration types. Please select Daily, Weekly, or Monthly.");
      return;
    }
    const exists = choices.some(
      (c) => String(c.title).toLowerCase() === val.toLowerCase(),
    );
    if (exists) return; // let antd select it normally
    e.preventDefault();
    handleAddNew(field, setChoices, propertyName, stepIndex, val);
  };
const renderDeletableOption = (label, item, setChoices, settingType, extraNode = null) => {
  const rowKey = `${settingType}-${item.id}`;
  const showDelete = openMenuKey === rowKey;
  return (
    <div className="emr-group-row" style={{ width: "100%" }}>
      <span className="emr-group-label" style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {label}
      </span>
      {extraNode}
      <div
        className="emr-group-actions"
        style={{ visibility: "visible" }}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {showDelete ? (
          <button
            type="button"
            className="emr-group-delete-confirm-btn"
          onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuKey(null);
              handleDeleteChoice(e, item, setChoices, settingType);
            }}
          >
            <DeleteOutlined style={{ fontSize: 11 }} />
            <span>Delete</span>
          </button>
        ) : (
          <button
            type="button"
            className="emr-group-more-btn"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuKey((prev) => (prev === rowKey ? null : rowKey));
            }}
            title="More"
          >
            &#8942;
          </button>
        )}
      </div>
    </div>
  );
};

  const closeDropdownHeader = (field, stepIndex) => (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        padding: "2px 6px",
      }}
    >
      <CloseOutlined
        style={{ cursor: "pointer", fontSize: 12, color: "#94A3B8" }}
        onClick={() => setDropdownOpen(field, stepIndex, false)}
      />
    </div>
  );
  const handleAddNew = async (
    field,
    setChoices,
    propertyName,
    stepIndex = null,
    valueOverride = null,
  ) => {
    const value = (valueOverride ?? addNewInput).trim();

    if (!value) {
      message.warning("Please enter a value");
      return;
    }

    if (field === "durationType") {
      if (/^\d+$/.test(value) || /^\d/.test(value)) {
        message.error("Numbers are not valid duration types. Please select Daily, Weekly, or Monthly.");
        return;
      }
    }

    // Duration must be > 0
    if (field === "duration" || field === "quantity") {
      const numericValue = Number(value);
      if (!Number.isInteger(numericValue) || numericValue <= 0) {
        message.error(
          `${field === "duration" ? "Duration" : "Quantity"} must be a positive number`,
        );
        return;
      }
      if (numericValue > 32767) {
        message.error("Value cannot be greater than 32767");
        return;
      }
    }

    setAddNewLoading(true);

    try {
      const res = await addDosageFieldValue({
        field,
        value:
          field === "duration" || field === "quantity" ? Number(value) : value,
        doctor: doctorId,
        drug: medicine?.drug_name,
      });

      if (!res?.success) {
        throw new Error(res?.message || "Failed to save value");
      }

      console.log("Saved successfully:", res);
      const settingTypeMap = {
        frequency: "dosage_frequency",
        instruction: "instruction",
        durationType: "duration_type",
        duration: "duration",
        type: "type",
        route: "route_of_administration",
        quantity: "quantity",
        unit: "unit",
      };
      invalidateMedicineSettingCache(doctorId, settingTypeMap[field]);
      setRefreshMedicineCounter?.((prev) => (prev || 0) + 1);

      /*
       * Add returned value to dropdown.
       * This is important so it remains visible after reopening.
       */
      if (setChoices) {
        setChoices((prev) => {
          const exists = prev.some(
            (item) =>
              String(item.title).trim().toLowerCase() ===
              String(res.value).trim().toLowerCase(),
          );

          if (exists) {
            return prev;
          }

          return [
            ...prev,
            {
              id: res.id,
              title: String(res.value),
            },
          ];
        });
      }

      /*
       * Automatically select the newly saved value
       */
      handlePropertyChange(index, propertyName, res.value, null, stepIndex);

      message.success(
        res.created
          ? `${res.value} added successfully`
          : `${res.value} already exists - using it`,
      );

      // Clear input
      setAddNewInput("");
    } catch (error) {
      console.error("handleAddNew ERROR:", error);

      message.error(error?.message || "Unable to save new dosage value");
    } finally {
      setAddNewLoading(false);
    }
  };

  const addNewFooter = (field, setChoices, propertyName, stepIndex = null) => {
    const isDurationTypeNumber = field === "durationType" && /^\d+$/.test(addNewInput?.trim() || "");
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 4,
          padding: 8,
          borderTop: "1px solid #f0f0f0",
        }}
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
      >
        {isDurationTypeNumber && (
          <div style={{ color: "#DC2626", fontSize: "11px", fontWeight: 500 }}>
            Numbers are not valid duration types
          </div>
        )}
        <div style={{ display: "flex", gap: 4 }}>
          <Input
            size="small"
            placeholder={
              field === "duration"
                ? "Enter number"
                : field === "durationType"
                ? "Enter unit (e.g. Daily)"
                : "Type new value"
            }
            value={addNewInput}
            status={isDurationTypeNumber ? "error" : ""}
            onChange={(e) => setAddNewInput(e.target.value)}
            onPressEnter={() =>
              handleAddNew(field, setChoices, propertyName, stepIndex)
            }
          />

          <Button
            size="small"
            type="primary"
            loading={addNewLoading}
            disabled={isDurationTypeNumber}
            icon={<PlusOutlined />}
            onClick={() => handleAddNew(field, setChoices, propertyName, stepIndex)}
          />
        </div>
      </div>
    );
  };

  const applyRecommendation = (rec) => {
    if (!rec) return;

    if (rec.frequency) handlePropertyChange(index, "frequency", rec.frequency);
    if (rec.instructions) {
      const mappedInstruction = mapPredictedInstruction(
        rec.instructions,
        instructionChoicesRef.current,
      );
      handlePropertyChange(index, "Intake", mappedInstruction);
    }
    if (rec.route_of_administration)
      handlePropertyChange(
        index,
        "route_of_administration",
        rec.route_of_administration,
      );
    if (rec.dosage_form) {
      const mappedType = mapPredictedType(rec.dosage_form, medicineTypeOptions);
      handlePropertyChange(index, "type", mappedType);
    }
    if (rec.duration)
      handlePropertyChange(index, "durationNumber", rec.duration);
    if (rec.duration_type && !/^\d+$/.test(String(rec.duration_type).trim())) {
      handlePropertyChange(
        index,
        "durationType",
        rec.duration_type.toLowerCase(),
      );
      handlePropertyChange(index, "duration", rec.duration_type);
    }
    if (rec.quantity) handlePropertyChange(index, "quantity", rec.quantity);
    if (rec.strength) handlePropertyChange(index, "strength", rec.strength);
    if (rec.strength_unit)
      handlePropertyChange(index, "strength_unit", rec.strength_unit);
    if (rec.timing) handlePropertyChange(index, "timing", rec.timing);
    if (rec.max_daily_dose)
      handlePropertyChange(index, "max_daily_dose", rec.max_daily_dose);
    if (rec.days_range)
      handlePropertyChange(index, "days_range", rec.days_range);

    handlePropertyChange(index, "dosage_recommendation_id", rec.id);
    setAppliedRecommendationId(rec.id);
    setRecommendationsOpen(false);
    message.success(
      `Applied suggestion for ${medicine?.drug_name || "medicine"}`,
    );
  };

  const handleToggleTapering = (index) => {
    const updatedPrescription = [...prescription];
    const med = updatedPrescription[index];

    if (!med.isTapering) {
      med.isTapering = true;
      med.taperingSteps = [
        {
          frequency: med.frequency || "",
          frequency_obj: med.frequency_obj || null,
          Intake: med.Intake || "",
          Intake_obj: med.Intake_obj || null,
          durationNumber: med.durationNumber || "",
          duration: med.duration || "Days",
          durationType: med.durationType || "days",
        },
      ];
      message.success("Tapering dose enabled");
    } else {
      med.isTapering = false;
      med.taperingSteps = [];
    }
    setPrescription(updatedPrescription);
  };

  const handleAddTaperStep = (medicineIndex) => {
    const updatedPrescription = [...prescription];
    const med = updatedPrescription[medicineIndex];
    const steps = med.taperingSteps;

    const sourceStep = steps.length > 0 ? steps[steps.length - 1] : med;

    if (sourceStep) {
      med.taperingSteps.push({
        frequency: sourceStep.frequency || "",
        frequency_obj: sourceStep.frequency_obj || null,
        Intake: sourceStep.Intake || "",
        Intake_obj: sourceStep.Intake_obj || null,
        durationNumber: sourceStep.durationNumber || "",
        duration: sourceStep.duration || "Days",
        durationType: sourceStep.durationType || "days",
      });
      setPrescription(updatedPrescription);
    }
  };

  const handleRemoveTaperStep = (medicineIndex, stepIndex) => {
    const updatedPrescription = [...prescription];
    const med = updatedPrescription[medicineIndex];
    med.taperingSteps.splice(stepIndex, 1);
    setPrescription(updatedPrescription);
  };

  const fetchMedicineSettings = () => {
    const { selectedDoctor } = dataValue?.dataState;

    if (!selectedDoctor) return;

    fetchMedicineSettingCached(selectedDoctor, "dosage_frequency")
      .then((r) => setDosageChoices(r.data.results || []))
      .catch(console.error);

    fetchMedicineSettingCached(selectedDoctor, "instruction")
      .then((r) => setInstructionChoices(r.data.results || []))
      .catch(console.error);

    fetchMedicineSettingCached(selectedDoctor, "route_of_administration")
      .then((r) =>
        setRouteChoices(r.data.results?.length ? r.data.results : routedata),
      )
      .catch(() => setRouteChoices(routedata));

    fetchMedicineSettingCached(selectedDoctor, "duration_type") // ADD
      .then((r) => {
        const valid = (r.data.results || []).filter(
          (item) => !/^\d+$/.test(String(item?.title || "").trim()),
        );
        setDurationTypeChoices(valid);
      })
      .catch(console.error);

    fetchMedicineSettingCached(selectedDoctor, "duration") // ADD
      .then((r) => setDurationChoices(r.data.results || []))
      .catch(console.error);

    fetchMedicineSettingCached(selectedDoctor, "quantity")
      .then((r) => setQuantityChoices(r.data.results || []))
      .catch(console.error);
  };

  const getStepKey = (stepIndex) => (stepIndex === null ? "base" : stepIndex);

  const renderRecommendationCard = (rec) => {
    const confidencePct =
      rec.confidence_score !== undefined && rec.confidence_score !== null
        ? Math.round(rec.confidence_score > 1 ? rec.confidence_score : rec.confidence_score * 100)
        : (rec.confidence !== undefined && rec.confidence !== null
            ? Math.round(rec.confidence > 1 ? rec.confidence : rec.confidence * 100)
            : 0);
    const matchPct =
      rec.match_score !== undefined && rec.match_score !== null
        ? Math.round(rec.match_score)
        : null;
    const isApplied = appliedRecommendationId === rec.id;

    return (
      <div
        key={rec.id}
        role="button"
        tabIndex={0}
        onClick={() => applyRecommendation(rec)}
        className={`dosage-rec-card${isApplied ? " dosage-rec-card--applied" : ""}`}
        style={{
          border: isApplied ? "1px solid #01549A" : "1px solid #E5E7EB",
          borderRadius: 8,
          padding: "8px 10px",
          marginBottom: 8,
          cursor: "pointer",
          background: isApplied ? "#F0F7FF" : "#fff",
          transition: "background 0.15s, border-color 0.15s",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <span style={{ fontWeight: 600, fontSize: 13, color: "#111827" }}>
            {rec.rank ? `#${rec.rank} · ` : ""}
            {rec.display_strength ||
              (rec.strength
                ? `${rec.strength} ${rec.strength_unit || ""}`
                : "")}{" "}
            {rec.dosage_form || ""}
            {isApplied && (
              <CheckCircleFilled
                style={{ color: "#01549A", marginLeft: 6, fontSize: 13 }}
              />
            )}
          </span>
          <div style={{ display: "flex", gap: 4 }}>
            {matchPct !== null && (
              <Tag
                color={scoreColor(matchPct)}
                style={{ margin: 0, fontSize: 11 }}
              >
                {matchPct}% match
              </Tag>
            )}
            <Tag
              color="green"
              style={{ margin: 0, fontSize: 11 }}
            >
              {confidencePct}% confidence
            </Tag>
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#4B5563", lineHeight: 1.5 }}>
          {rec.frequency && <span>{rec.frequency}</span>}
          {rec.timing && <span> · {rec.timing}</span>}
          {rec.instructions && (
            <span>
              {" "}
              ·{" "}
              {mapPredictedInstruction(
                rec.instructions,
                instructionChoicesRef.current,
              )}
            </span>
          )}
          {(rec.duration || rec.days_range) && (
            <span>
              {" "}
              · {rec.days_range || `${rec.duration} ${rec.duration_type || ""}`}
            </span>
          )}
          {rec.quantity ? <span> · Qty {rec.quantity}</span> : null}
          {rec.route_of_administration ? (
            <span> · {rec.route_of_administration}</span>
          ) : null}
        </div>
        {rec.indication && (
          <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>
            For: {rec.indication}
            {rec.max_daily_dose ? ` · Max ${rec.max_daily_dose}/day` : ""}
          </div>
        )}
      </div>
    );
  };

  const recommendationsPopoverContent = (
    <div style={{ width: 320, maxHeight: 360, overflowY: "auto" }}>
      {recommendationsLoading ? (
        <Skeleton active paragraph={{ rows: 3 }} />
      ) : dosageRecommendations.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No dosage suggestions found for this medicine"
          style={{ margin: "16px 0" }}
        />
      ) : (
        dosageRecommendations.map((rec) => renderRecommendationCard(rec))
      )}
    </div>
  );

  // Helper function to calculate score for Dosage dropdown
  const getConfidenceForDosage = useCallback(
    (dosage) => {
      if (!dosage?.title) return 0;
      if (dosage.confidence_score != null) {
        const val = Number(dosage.confidence_score);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (dosage.confidence != null) {
        const val = Number(dosage.confidence);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (!dosageRecommendations?.length) return 0;

      const target = String(dosage.title).toLowerCase().trim();
      const match = dosageRecommendations.find((rec) => {
        if (!rec) return false;
        const freq = String(rec.frequency || '').toLowerCase().trim();
        const freqDisp = String(rec.frequency_display || '').toLowerCase().trim();
        const dosageVal = String(rec.dosage || rec.dose || '').toLowerCase().trim();
        const timing = String(rec.timing || '').toLowerCase().trim();
        const arrayStr = Array.isArray(rec.dosage_array) ? rec.dosage_array.join('-') : '';

        return (
          Boolean(freq && freq === target) ||
          Boolean(dosageVal && dosageVal === target) ||
          Boolean(timing && timing === target) ||
          Boolean(arrayStr && arrayStr === target) ||
          Boolean(freqDisp && (freqDisp === target || freqDisp.startsWith(target)))
        );
      });

      if (match?.confidence_score != null) {
        const val = Number(match.confidence_score);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (match?.confidence != null) {
        const val = Number(match.confidence);
        return Math.round(val > 1 ? val : val * 100);
      }
      return 0;
    },
    [dosageRecommendations],
  );

  // Helper function to calculate score for Instruction dropdown
  const getConfidenceForInstruction = useCallback(
    (instruction) => {
      if (!instruction?.title) return 0;
      if (instruction.confidence_score != null) {
        const val = Number(instruction.confidence_score);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (instruction.confidence != null) {
        const val = Number(instruction.confidence);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (!dosageRecommendations?.length) return 0;

      const target = String(instruction.title).toLowerCase().trim();
      const match = dosageRecommendations.find((rec) => {
        if (!rec) return false;
        const inst = String(rec.instructions || '').toLowerCase().trim();
        const timing = String(rec.timing || '').toLowerCase().trim();
        const mappedInst = String(mapPredictedInstruction(
          rec.instructions,
          instructionChoicesRef.current,
        ) || '').toLowerCase().trim();

        return (
          Boolean(inst && inst === target) ||
          Boolean(timing && timing === target) ||
          Boolean(mappedInst && mappedInst === target) ||
          Boolean(inst && (inst.includes(target) || target.includes(inst)))
        );
      });

      if (match?.confidence_score != null) {
        const val = Number(match.confidence_score);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (match?.confidence != null) {
        const val = Number(match.confidence);
        return Math.round(val > 1 ? val : val * 100);
      }
      return 0;
    },
    [dosageRecommendations],
  );

  // Helper function to calculate score for Duration Type dropdown
  const getConfidenceForDurationType = useCallback(
    (durationType) => {
      const titleStr = typeof durationType === 'object' ? durationType?.title : String(durationType || '');
      if (!titleStr) return 0;
      if (typeof durationType === 'object' && durationType.confidence_score != null) {
        const val = Number(durationType.confidence_score);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (typeof durationType === 'object' && durationType.confidence != null) {
        const val = Number(durationType.confidence);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (!dosageRecommendations?.length) return 0;

      const target = titleStr.toLowerCase().trim();
      const normTarget = normalizeDurationTypeValue(target);

      const match = dosageRecommendations.find((rec) => {
        if (!rec) return false;
        const dType = String(rec.duration_type || '').toLowerCase().trim();
        const normDType = normalizeDurationTypeValue(dType);
        const daysRange = String(rec.days_range || '').toLowerCase().trim();

        return (
          Boolean(dType && dType === target) ||
          Boolean(normDType && normDType === normTarget) ||
          Boolean(daysRange && daysRange.includes(target)) ||
          (target === 'days' && (dType.includes('day') || normDType === 'days')) ||
          (target === 'weeks' && (dType.includes('week') || normDType === 'weeks')) ||
          (target === 'months' && (dType.includes('month') || normDType === 'months'))
        );
      });

      if (match?.confidence_score != null) {
        const val = Number(match.confidence_score);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (match?.confidence != null) {
        const val = Number(match.confidence);
        return Math.round(val > 1 ? val : val * 100);
      }
      return 0;
    },
    [dosageRecommendations],
  );

  // Helper function to calculate score for Duration Number dropdown
  const getConfidenceForDuration = useCallback(
    (durationNum) => {
      const numStr = typeof durationNum === 'object' ? durationNum?.title : String(durationNum ?? '');
      if (!numStr) return 0;
      if (typeof durationNum === 'object' && durationNum.confidence_score != null) {
        const val = Number(durationNum.confidence_score);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (typeof durationNum === 'object' && durationNum.confidence != null) {
        const val = Number(durationNum.confidence);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (!dosageRecommendations?.length) return 0;

      const target = numStr.trim();
      const match = dosageRecommendations.find((rec) => {
        if (!rec) return false;
        const dNum = String(rec.duration ?? '').trim();
        const daysRange = String(rec.days_range || '').trim();

        return (
          Boolean(dNum && dNum === target) ||
          Boolean(daysRange && (daysRange === target || daysRange.startsWith(`${target} `) || daysRange.startsWith(`${target}-`) || daysRange.includes(target)))
        );
      });

      if (match?.confidence_score != null) {
        const val = Number(match.confidence_score);
        return Math.round(val > 1 ? val : val * 100);
      }
      if (match?.confidence != null) {
        const val = Number(match.confidence);
        return Math.round(val > 1 ? val : val * 100);
      }
      return 0;
    },
    [dosageRecommendations],
  );

  const renderStepSelects = (step, stepIndex) => {
    const stepKey = getStepKey(stepIndex);

    return (
      <>
        <div
          className={`cell cell-dosage${getRequiredClass(step, step.frequency)}`}
          title={shouldShowFieldError(step, step.frequency) ? "Dosage frequency is required" : undefined}
        >
          <Select
            ref={stepIndex === null ? dosageRef : null}
            key={`dosage-${index}-${stepKey}`}
            data-row={index}
            data-select="dosage"
            data-step={stepKey}
            value={step.frequency || undefined}
            showSearch
            defaultActiveFirstOption={true}
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            placeholder={shouldShowFieldError(step, step.frequency) ? "Dose (Required)" : "Dose"}
            optionLabelProp="label"
            dropdownRender={(menu) => (
              <>
                {closeDropdownHeader("dosage", stepIndex)}
                {menu}
                {addNewFooter(
                  "frequency",
                  setDosageChoices,
                  "frequency",
                  stepIndex,
                )}
              </>
            )}
            onInputKeyDown={(e) => {
              if (e.key === "Enter")
                handleEnterToAdd(
                  dosageFreqSearchInput,
                  dosageChoices,
                  "frequency",
                  setDosageChoices,
                  "frequency",
                  stepIndex,
                  e,
                );
            }}
            onSearch={(value) => {
              setDosageFreqSearchInput(value);
              if (!value) return;
              fetchMedicineSettingCached(
                doctorId,
                "dosage_frequency",
                value,
              ).then((response) => {
                setDosageChoices(response.data.results || []);
              });
            }}
            onChange={(value) => {
              const selectedObject = dosageChoices.find(
                (item) => item.title === value,
              );
              handlePropertyChange(
                index,
                "frequency",
                value,
                selectedObject,
                stepIndex,
              );
              setDropdownOpen("dosage", stepIndex, false);
              setTimeout(
                () => setDropdownOpen("instruction", stepIndex, true),
                50,
              );
            }}
            open={isDropdownOpen("dosage", stepIndex)}
            onOpenChange={(open) => setDropdownOpen("dosage", stepIndex, open)}
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 90 } } }}
          >
            {dosageChoices.map((item) => {
              const score = getConfidenceForDosage(item);
              return (
                <Option
                  key={`custom-dosage-${item.id}`}
                  value={item.title}
                  label={item.title}
                >
                  {renderDeletableOption(
                    item.title,
                    item,
                    setDosageChoices,
                    "dosage_frequency",
                    <Tag
                      color="green"
                      style={{
                        margin: 0,
                        fontSize: "11px",
                        padding: "0 4px",
                      }}
                    >
                      {score}%
                    </Tag>,
                  )}
                </Option>
              );
            })}
          </Select>
        </div>

        <div
          className={`cell cell-instruction${getRequiredClass(step, step.Intake)}`}
          title={shouldShowFieldError(step, step.Intake) ? "Instruction is required" : undefined}
        >
          <Select
            ref={stepIndex === null ? instructionRef : null}
            key={`instruction-${index}-${stepKey}`}
            data-row={index}
            data-select="instruction"
            data-step={stepKey}
            value={step.Intake || undefined}
            showSearch
            defaultActiveFirstOption={true}
            variant="borderless"
            optionLabelProp="label"
            placeholder={shouldShowFieldError(step, step.Intake) ? "Instruction (Required)" : "Instructions"}
            dropdownRender={(menu) => (
              <>
                {closeDropdownHeader("instruction", stepIndex)}
                {menu}
                {addNewFooter(
                  "instruction",
                  setInstructionChoices,
                  "Intake",
                  stepIndex,
                )}
              </>
            )}
            onInputKeyDown={(e) => {
              if (e.key === "Enter")
                handleEnterToAdd(
                  instructionSearchInput,
                  instructionChoices,
                  "instruction",
                  setInstructionChoices,
                  "Intake",
                  stepIndex,
                  e,
                );
            }}
            onSearch={(value) => {
              setInstructionSearchInput(value);
              if (!value) return;
              fetchMedicineSettingCached(doctorId, "instruction", value).then(
                (response) => {
                  setInstructionChoices(response.data.results || []);
                },
              );
            }}
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            onChange={(value) => {
              const selectedObject = instructionChoices.find(
                (item) => item.title === value,
              );
              handlePropertyChange(
                index,
                "Intake",
                value,
                selectedObject,
                stepIndex,
              );
              setDropdownOpen("instruction", stepIndex, false);
              setTimeout(
                () => setDropdownOpen("durationType", stepIndex, true),
                50,
              );
            }}
            open={isDropdownOpen("instruction", stepIndex)}
            onOpenChange={(open) =>
              setDropdownOpen("instruction", stepIndex, open)
            }
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 90 } } }}
          >
            {instructionChoices.map((item) => {
              const score = getConfidenceForInstruction(item);
              return (
                <Option
                  key={`custom-instruction-${item.id}`}
                  value={item.title}
                  label={item.title}
                >
                  {renderDeletableOption(
                    item.title,
                    item,
                    setInstructionChoices,
                    "instruction",
                    <Tag
                      color="green"
                      style={{
                        margin: 0,
                        fontSize: "11px",
                        padding: "0 4px",
                      }}
                    >
                      {score}%
                    </Tag>,
                  )}
                </Option>
              );
            })}
          </Select>
        </div>

        <div
          className={`cell cell-durationtype${getRequiredClass(step, step.duration || step.durationType)}`}
          title={shouldShowFieldError(step, step.duration || step.durationType) ? "Duration type is required" : undefined}
        >
          <Select
            ref={stepIndex === null ? durationTypeRef : null}
            key={`duration-type-${index}-${stepKey}`}
            data-row={index}
            data-select="durationType"
            data-step={stepKey}
            value={normalizeDurationTypeValue(step.durationType)}
            placeholder={shouldShowFieldError(step, step.duration || step.durationType) ? "Select (Required)" : "Select"}
            showSearch
            defaultActiveFirstOption={true}
            variant="borderless"
            optionLabelProp="label"
            dropdownRender={(menu) => {
              const isInvalid = /^\d+$/.test(durationTypeSearchInput?.trim() || "");
              return (
                <>
                  {closeDropdownHeader("durationType", stepIndex)}
                  {isInvalid && (
                    <div
                      style={{
                        padding: "6px 10px",
                        background: "#FEF2F2",
                        borderBottom: "1px solid #FCA5A5",
                        color: "#DC2626",
                        fontSize: "11px",
                        fontWeight: 600,
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <span>⚠️ Numbers are not valid duration types</span>
                    </div>
                  )}
                  {menu}
                  {addNewFooter(
                    "durationType",
                    setDurationTypeChoices,
                    "durationType",
                    stepIndex,
                  )}
                </>
              );
            }}
            onInputKeyDown={(e) => {
              if (e.key === "Enter")
                handleEnterToAdd(
                  durationTypeSearchInput,
                  durationTypeChoices,
                  "durationType",
                  setDurationTypeChoices,
                  "durationType",
                  stepIndex,
                  e,
                );
            }}
            onSearch={(value) => setDurationTypeSearchInput(value)}
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            onChange={(value) => {
              handlePropertyChange(
                index,
                "durationType",
                value,
                null,
                stepIndex,
              );
              setDropdownOpen("durationType", stepIndex, false);
              setTimeout(
                () => setDropdownOpen("duration", stepIndex, true),
                50,
              );
            }}
            open={isDropdownOpen("durationType", stepIndex)}
            onOpenChange={(open) =>
              setDropdownOpen("durationType", stepIndex, open)
            }
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 90 } } }}
          >
            {durationTypes.length > 0 ? (
              durationTypes
                .filter((type) => !/^\d+$/.test(String(type || "").trim()))
                .map((type) => {
                  const score = getConfidenceForDurationType(type);
                  return (
                    <Option
                      key={`duration-type-${type}`}
                      value={type}
                      label={formatDurationLabel(type)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <span>{formatDurationLabel(type)}</span>
                        <Tag color="green" style={{ margin: 0, fontSize: "11px", padding: "0 4px" }}>
                          {score}%
                        </Tag>
                      </div>
                    </Option>
                  );
                })
            ) : (
              <>
                {['days', 'weeks', 'months'].map((type) => {
                  const score = getConfidenceForDurationType(type);
                  return (
                    <Option key={type} value={type} label={formatDurationLabel(type)}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <span>{formatDurationLabel(type)}</span>
                        <Tag color="green" style={{ margin: 0, fontSize: "11px", padding: "0 4px" }}>
                          {score}%
                        </Tag>
                      </div>
                    </Option>
                  );
                })}
              </>
            )}
            {durationTypeChoices
              .filter((type) => !/^\d+$/.test(String(type?.title || "").trim()))
              .map((type) => {
                const score = getConfidenceForDurationType(type);
                return (
                  <Option
                    key={`custom-duration-type-${type.id}`}
                    value={type.title}
                    label={formatDurationLabel(type.title)}
                  >
                    {renderDeletableOption(
                      formatDurationLabel(type.title),
                      type,
                      setDurationTypeChoices,
                      "duration_type",
                      <Tag color="green" style={{ margin: 0, fontSize: "11px", padding: "0 4px" }}>
                        {score}%
                      </Tag>,
                    )}
                  </Option>
                );
              })}
          </Select>
        </div>

        <div
          className={`cell cell-duration${getRequiredClass(step, step.durationNumber)}`}
          title={shouldShowFieldError(step, step.durationNumber) ? "Duration number is required" : undefined}
        >
          <Select
            ref={stepIndex === null ? durationRef : null}
            key={`duration-${index}-${stepKey}`}
            data-row={index}
            data-select="duration"
            data-step={stepKey}
            value={step.durationNumber || undefined}
            showSearch
            defaultActiveFirstOption={true}
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            placeholder={shouldShowFieldError(step, step.durationNumber) ? "Duration (Required)" : "Duration"}
            optionLabelProp="label"
            dropdownRender={(menu) => (
              <>
                {closeDropdownHeader("duration", stepIndex)}
                {menu}
                {addNewFooter(
                  "duration",
                  setDurationChoices,
                  "durationNumber",
                  stepIndex,
                )}
              </>
            )}
            onInputKeyDown={(e) => {
              if (e.key === "Enter")
                handleEnterToAdd(
                  durationSearchInput,
                  durationChoices,
                  "duration",
                  setDurationChoices,
                  "durationNumber",
                  stepIndex,
                  e,
                );
            }}
            onSearch={(value) => setDurationSearchInput(value)}
            onChange={(value) => {
              handlePropertyChange(
                index,
                "durationNumber",
                value,
                null,
                stepIndex,
              );
              setDropdownOpen("duration", stepIndex, false);
            }}
            open={isDropdownOpen("duration", stepIndex)}
            onOpenChange={(open) =>
              setDropdownOpen("duration", stepIndex, open)
            }
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 90 } } }}
          >
            {Array.from({ length: 30 }, (_, idx) => idx + 1).map((each) => {
              const score = getConfidenceForDuration(each);
              return (
                <Option key={each} value={each} label={each}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span>{each}</span>
                    <Tag color="green" style={{ margin: 0, fontSize: "11px", padding: "0 4px" }}>
                      {score}%
                    </Tag>
                  </div>
                </Option>
              );
            })}
            {durationChoices.map((item) => {
              const score = getConfidenceForDuration(item);
              return (
                <Option
                  key={`custom-duration-${item.id}`}
                  value={Number(item.title)}
                  label={item.title}
                >
                  {renderDeletableOption(
                    item.title,
                    item,
                    setDurationChoices,
                    "duration",
                    <Tag color="green" style={{ margin: 0, fontSize: "11px", padding: "0 4px" }}>
                      {score}%
                    </Tag>,
                  )}
                </Option>
              );
            })}
          </Select>
        </div>
      </>
    );
  };

  const totalRows = 1 + (medicine.taperingSteps?.length || 0);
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

  const renderOptionalCells = (record, isTaperStep = false) => {
    return visibleOptionalColumns.map((col) => {
      if (isTaperStep) {
        return (
          <div
            key={`${col.id}-placeholder-${record?.id || index}`}
            className="cell"
          >
            <span style={{ padding: "0 10px", color: "#94A3B8" }}>-</span>
          </div>
        );
      }

      if (col.id === "quantity") {
        return (
          <div key={col.id} className="cell">
            <Select
              variant="borderless"
              suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
              placeholder="Quantity"
              optionLabelProp="label"
              showSearch
              defaultActiveFirstOption={true}
              dropdownRender={(menu) => (
                <>
                  {closeDropdownHeader("quantity", null)}
                  {menu}
                  {addNewFooter("quantity", setQuantityChoices, "quantity")}
                </>
              )}
              onInputKeyDown={(e) => {
                if (e.key === "Enter")
                  handleEnterToAdd(
                    quantitySearchInput,
                    quantityChoices,
                    "quantity",
                    setQuantityChoices,
                    "quantity",
                    null,
                    e,
                  );
              }}
              onSearch={(value) => setQuantitySearchInput(value)}
              value={record?.quantity ?? undefined}
              onChange={(value) =>
                handlePropertyChange(index, "quantity", value ?? "")
              }
              style={{ width: "100%", height: "100%" }}
              listHeight={200}
              popupMatchSelectWidth={false}
            >
              {Array.from({ length: 100 }, (_, idx) => idx + 1).map((each) => (
                <Option key={each} value={each} label={each}>
                  {each}
                </Option>
              ))}
              {quantityChoices.map((item) => (
                <Option
                  key={`custom-qty-${item.id}`}
                  value={Number(item.title)}
                  label={item.title}
                >
                  {renderDeletableOption(
                    item.title,
                    item,
                    setQuantityChoices,
                    "quantity",
                  )}
                </Option>
              ))}
            </Select>
          </div>
        );
      }

      if (col.id === "date_range") {
        const { RangePicker } = DatePicker;
        const dateRangeValue = record?.date_range
          ? record.date_range.split(" to ")
          : null;
        return (
          <div key={col.id} className="cell">
            <RangePicker
              disabledDate={(current) =>
                current && current < dayjs().startOf("day")
              }
              value={
                dateRangeValue
                  ? [dayjs(dateRangeValue[0]), dayjs(dateRangeValue[1])]
                  : null
              }
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  const dateRangeStr = `${dates[0].format("YYYY-MM-DD")} to ${dates[1].format("YYYY-MM-DD")}`;
                  handlePropertyChange(index, "date_range", dateRangeStr);
                } else {
                  handlePropertyChange(index, "date_range", "");
                }
              }}
              style={{ width: "100%", height: "100%" }}
              variant="borderless"
              placeholder={["Start Date", "End Date"]}
            />
          </div>
        );
      }

      if (col.id === "route") {
        return (
          <div key={col.id} className="cell">
            <Select
              showSearch
              defaultActiveFirstOption={true}
              variant="borderless"
              suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
              placeholder="Route"
              optionLabelProp="label"
              onSearch={(val) => setRouteText(val)}
              dropdownRender={(menu) => (
                <>
                  {closeDropdownHeader("route", null)}
                  {menu}
                  {addNewFooter(
                    "route",
                    setRouteChoices,
                    "route_of_administration",
                  )}
                </>
              )}
              onInputKeyDown={(e) => {
                if (e.key === "Enter")
                  handleEnterToAdd(
                    routeText,
                    routeChoices,
                    "route",
                    setRouteChoices,
                    "route_of_administration",
                    null,
                    e,
                  );
              }}
              value={record?.route_of_administration || undefined}
              onChange={(value, obj) => {
                handlePropertyChange(
                  index,
                  "route_of_administration",
                  value,
                  obj,
                );
              }}
              style={{ width: "100%", height: "100%" }}
              listHeight={200}
              popupMatchSelectWidth={false}
            >
              {routeChoices?.map((rt) => (
                <Option
                  obj={rt}
                  value={rt?.label || rt?.title}
                  label={rt?.label || rt?.title}
                  key={rt?.id}
                >
                  {renderDeletableOption(
                    rt?.label || rt?.title,
                    rt,
                    setRouteChoices,
                    "route_of_administration",
                  )}
                </Option>
              ))}
            </Select>
          </div>
        );
      }

      return (
        <div key={col.id} className="cell">
          <Input
            value={record?.[col.id] ?? ""}
            variant="borderless"
            style={{ width: "100%", padding: "0 10px" }}
            onChange={(e) =>
              handlePropertyChange(index, col.id, e.target.value)
            }
          />
        </div>
      );
    });
  };

  return (
    <div
      className={`med-row${isDragOver ? " med-row--drag-over" : ""}`}
      style={{
        gridTemplateColumns,
        width: `${tableMinWidth}px`,
        minWidth: `${tableMinWidth}px`,
      }}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        onDragStart?.(index);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        onDragOver?.(index);
      }}
      onDragLeave={() => onDragOver?.(null)}
      onDrop={(e) => {
        e.preventDefault();
        onDrop?.(index);
      }}
      onDragEnd={() => onDragOver?.(null)}
    >
      <span className="row-bullet row-drag-handle">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="9" cy="6.75" r="1.5" fill="#9CA3AF" />
          <circle cx="15" cy="6.75" r="1.5" fill="#9CA3AF" />
          <circle cx="9" cy="12" r="1.5" fill="#9CA3AF" />
          <circle cx="15" cy="12" r="1.5" fill="#9CA3AF" />
          <circle cx="9" cy="17.25" r="1.5" fill="#9CA3AF" />
          <circle cx="15" cy="17.25" r="1.5" fill="#9CA3AF" />
        </svg>
      </span>

      <div
        className={`cell cell-type${medicine?.isTapering ? " cell-type--taper" : ""}${getRequiredClass(medicine, medicine?.type)}`}
        style={medicine?.isTapering ? { gridRow: `span ${totalRows}` } : {}}
        title={shouldShowFieldError(medicine, medicine?.type) ? "Drug type is required" : undefined}
      >
        <Select
          id={`type-select-row-${index}`}
          data-row={index}
          data-select="type"
          data-step="base"
          ref={typeRef}
          value={medicine?.type || undefined}
          showSearch
          defaultActiveFirstOption={true}
          variant="borderless"
          suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
          onChange={(value) => {
            handlePropertyChange(index, "type", value);
            setDropdownOpen("type", null, false);
          }}
          open={isDropdownOpen("type", null)}
          onOpenChange={(open) => setDropdownOpen("type", null, open)}
          // getPopupContainer={(triggerNode) =>
          //   triggerNode.closest(".emr-med-table") || document.body
          // }
          style={{ width: "100%", height: "100%" }}
          placeholder={shouldShowFieldError(medicine, medicine?.type) ? "Type (Required)" : "Type"}
          listHeight={200}
          popupMatchSelectWidth={false}
          styles={{ popup: { root: { minWidth: 80 } } }}
        >
          {medicineTypeOptions.map((type) => (
            <Option value={type} key={type}>
              {type}
            </Option>
          ))}
        </Select>
      </div>

      <div
        className={`cell cell-drug${medicine?.isTapering ? " cell-drug--taper" : ""}${getRequiredClass(medicine, medicine?.drug_name)}`}
        style={medicine?.isTapering ? { gridRow: `span ${totalRows}` } : {}}
      >
        {medicine?.isTapering ? (
          <div
            style={{ display: "flex", flexDirection: "column", width: "100%" }}
          >
            <div className="med-drug-badge-wrap med-drug-badge-wrap--taper">
              <div className="med-drug-main-row" style={{ display: "flex", alignItems: "center", width: "100%", overflow: "hidden" }}>
                <Tooltip
                  title={medicine?.drug_name || "Drug"}
                  placement="topLeft"
                  mouseEnterDelay={0.25}
                >
                  <span
                    className="med-drug-name med-drug-name--taper"
                    style={{ textAlign: "left", flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                  >
                    {medicine?.drug_name}
                  </span>
                </Tooltip>
              </div>
              <div className="med-drug-sub-badges" style={{ position: "absolute", left: 0, right: 0, bottom: -18, display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
                <span
                  className="med-dose-badge"
                  onClick={() => handleAddTaperStep(index)}
                  role="button"
                  tabIndex={0}
                  style={{ position: "static" }}
                >
                  <PlusCircleOutlined
                    style={{ fontSize: 12, color: "#008A5C" }}
                  />{" "}
                  Dose
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", width: "100%", textAlign: "left", position: "relative" }}
          >
            <div className="med-drug-badge-wrap" style={{ textAlign: "left", justifyContent: "flex-start", width: "100%", position: "relative" }}>
              <div className="med-drug-main-row" style={{ display: "flex", alignItems: "center", width: "100%", overflow: "hidden" }}>
                <Tooltip
                  title={medicine?.drug_name || "Drug"}
                  placement="topLeft"
                  mouseEnterDelay={0.25}
                >
                  <span
                    className="med-drug-name"
                    style={{ textAlign: "left", flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    title=""
                  >
                    {medicine?.drug_name}
                  </span>
                </Tooltip>
              </div>

              <div className="med-drug-sub-badges" style={{ position: "absolute", left: 0, right: 0, bottom: -18, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                {(recommendationsLoading || dosageRecommendations.length > 0) ? (
                  <Popover
                    content={recommendationsPopoverContent}
                    title={
                      <span style={{ fontSize: 13 }}>
                        Suggested dosages
                        {recommendationsLoading
                          ? ""
                          : ` (${dosageRecommendations.length})`}
                      </span>
                    }
                    trigger="click"
                    open={recommendationsOpen}
                    onOpenChange={setRecommendationsOpen}
                    placement="bottomLeft"
                  >
                    <span
                      className="med-suggestions-badge"
                      role="button"
                      tabIndex={0}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 3,
                        padding: "0 6px",
                        borderRadius: 8,
                        fontSize: 10,
                        fontWeight: 500,
                        cursor: "pointer",
                        color: "#B45309",
                        background: "#FEF3C7",
                        border: "1px solid #FDE68A",
                        height: 18,
                        lineHeight: "18px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <BulbOutlined style={{ fontSize: 11 }} />
                      {recommendationsLoading
                        ? "Loading…"
                        : `${dosageRecommendations.length} suggestion${dosageRecommendations.length === 1 ? "" : "s"}`}
                    </span>
                  </Popover>
                ) : <div />}

                <span
                  className="med-dose-badge"
                  onClick={() => handleToggleTapering(index)}
                  role="button"
                  tabIndex={0}
                  style={{ position: "static", marginLeft: "auto" }}
                >
                  <PlusCircleOutlined
                    style={{ fontSize: 12, color: "#008A5C" }}
                  />{" "}
                  Dose
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {renderStepSelects(medicine, null)}
      {renderOptionalCells(medicine)}

      <div className="cell cell-actions">
        <Button
          type="text"
          danger
          onClick={() => handleRemovePrescrip(index)}
          icon={
            <DeleteOutlined style={{ fontSize: "16px", color: "#FF0000" }} />
          }
          className="med-delete-btn"
        />
      </div>

      {medicine.isTapering &&
        medicine.taperingSteps?.map((step, stepIndex) => (
          <React.Fragment key={`taper-${index}-${stepIndex}`}>
            <span
              className="row-bullet row-drag-placeholder"
              title={`Dose ${stepIndex + 2}`}
            >
              <span
                style={{
                  fontSize: "11px",
                  color: "#006CC7",
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ↳
              </span>
            </span>
            {renderStepSelects(step, stepIndex)}
            {renderOptionalCells(step, true)}
            <div className="cell cell-actions">
              <Button
                type="text"
                danger
                onClick={() => handleRemoveTaperStep(index, stepIndex)}
                icon={
                  <DeleteOutlined
                    style={{ fontSize: "16px", color: "#FF0000" }}
                  />
                }
                className="med-delete-btn"
                title="Remove this dose"
              />
            </div>
          </React.Fragment>
        ))}
    </div>
  );
}

export default MedicineMetrics;
