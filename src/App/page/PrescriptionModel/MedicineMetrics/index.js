import {
  AutoComplete,
  Button,
  Divider,
  Input,
  InputNumber,
  Modal,
  Select,
  Skeleton,
  Switch,
  Tooltip,
  message,
  DatePicker,
} from "antd";
import axios from "axios";
import React, { useEffect, useRef, useState, useCallback } from "react";
import dayjs from "dayjs";
import { useData } from "../../../../context/data-context";
import {
  DeleteOutlined,
  UnorderedListOutlined,
  PlusCircleOutlined,
  MinusCircleOutlined,
  CaretDownOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import { getTimestamp } from "../../../utils/timeProvider";
import { Cross, X } from "lucide-react";
import { fetchMedicineSettingCached } from "../components/medicineSettingsCache";
const { Option } = Select;

const formatDurationLabel = (value) => {
  if (!value) return value;

  const normalized = value.toString().trim().toLowerCase();
  if (normalized === "days") return "Daily";
  if (normalized === "weeks") return "Weekly";
  if (normalized === "months") return "Monthly";
  return value;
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
  { id: 30, label: "Intranasal Spray" }
];

const mapPredictedType = (predictedType, options) => {
  if (!predictedType || typeof predictedType !== 'string') return predictedType;

  const clean = predictedType.toLowerCase().trim();
  const opts = Array.isArray(options) ? options : [];

  // 1. Check direct match (case-insensitive)
  const directMatch = opts.find(opt => typeof opt === 'string' && opt.toLowerCase() === clean);
  if (directMatch) return directMatch;

  // 2. Common mappings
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

  // 3. Fallback: try finding an option that starts with, is contained in, or contains clean
  const partialMatch = opts.find(opt => {
    if (typeof opt !== 'string') return false;
    const optClean = opt.toLowerCase();
    return clean.includes(optClean) || optClean.includes(clean);
  });
  if (partialMatch) return partialMatch;

  return predictedType;
};


const mapPredictedInstruction = (inst, choices) => {
  if (!inst || typeof inst !== 'string') return inst;

  const normalizedInst = inst.replace(/_/g, " ").toLowerCase().trim(); // "after_food" -> "after food"
  const opts = Array.isArray(choices) ? choices : [];

  // 1. Direct matching in choices list (case-insensitive)
  const matched = opts.find(c => typeof c?.title === 'string' && c.title.toLowerCase().trim() === normalizedInst);
  if (matched) return matched.title;

  // 2. Default Title Case fallback
  return inst
    .split("_")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" "); // "after_food" -> "After Food"
};

const normalizeDosageFrequencyLabel = (value) => {
  if (!value) return value;
  return value.toString().replace(/-{2,}/g, "-");
};

function MedicineMetrics({
  medicine,
  prescription,
  setPrescription,
  index,
  handleRemovePrescrip,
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
  // console.log('data is here..', dataValue);

  const [routeText, setRouteText] = useState(false);
  const [routeChoices, setRouteChoices] = useState([]);
  const [instructionChoices, setInstructionChoices] = useState([]);
  const [dosageChoices, setDosageChoices] = useState([]);
  const [dosageFreqSearchInput, setDosageFreqSearchInput] = useState("");
  const [instructionSearchInput, setInstructionSearchInput] = useState("");

  const dosageRef = useRef(null);
  const instructionRef = useRef(null);
  const durationRef = useRef(null);
  const durationTypeRef = useRef(null);
  const typeRef = useRef(null);
  const medicineNameInputRef = useRef(null);

  const [editingMedicineName, setEditingMedicineName] = useState(false);

  // Refs to track latest values for drug prediction useEffect
  const prescriptionRef = useRef(prescription);
  const indexRef = useRef(index);
  const dosageChoicesRef = useRef(dosageChoices);
  const instructionChoicesRef = useRef(instructionChoices);
  const routeChoicesRef = useRef(routeChoices);

  // Update refs when values change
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
      medicine?.duration
    ];

    const filledFields = requiredFields.filter(field => {
      if (field === null || field === undefined) return false;
      const stringValue = field.toString().trim();
      return stringValue.length > 0;
    });

    return filledFields.length > 0 && filledFields.length < requiredFields.length;
  };

  const medicineHasAnyData = (medicine) => {
    if (!medicine) return false;

    const hasData = Boolean(
      (medicine.drug_name && medicine.drug_name.toString().trim()) ||
      (medicine.frequency && medicine.frequency.toString().trim()) ||
      (medicine.Intake && medicine.Intake.toString().trim()) ||
      (medicine.durationNumber && medicine.durationNumber.toString().trim())
    );

    return hasData;
  };

  const shouldShowFieldError = (medicine, fieldValue) => {
    if (!medicine) return false;
    if (!medicineHasAnyData(medicine)) return false;
    if (!fieldValue) return true;

    const stringValue = fieldValue.toString().trim();
    return stringValue.length === 0;
  };

  const getRequiredClass = (record, fieldValue) =>
    shouldShowFieldError(record, fieldValue) ? " cell-required" : "";

  // ---------------------------------------------------------------------
  // FIX: dropdownVisibility is now keyed by BOTH field name AND step index
  // (base row = 'base', tapering steps = their numeric index). Previously
  // a single flag per field (e.g. `dosage`) was shared across the base row
  // and every tapering step's Select for that field, so opening/selecting
  // in one step would force-close the identical dropdown in every other
  // step (and vice-versa). Keying by step fixes the "auto hides after
  // selecting" bug when tapering has 2+ steps.
  // ---------------------------------------------------------------------
  const [dropdownVisibility, setDropdownVisibility] = useState({});

  const getVisKey = (field, stepIndex) =>
    `${field}-${stepIndex === null || stepIndex === undefined ? "base" : stepIndex}`;

  const isDropdownOpen = useCallback(
    (field, stepIndex) => !!dropdownVisibility[getVisKey(field, stepIndex)],
    [dropdownVisibility]
  );

  const setDropdownOpen = useCallback((field, stepIndex, open) => {
    setDropdownVisibility(prev => ({
      ...prev,
      [getVisKey(field, stepIndex)]: open,
    }));
  }, []);

  const closeAllDropdowns = useCallback(() => {
    setDropdownVisibility(prev => {
      if (Object.values(prev).every(v => !v)) return prev;
      const cleared = {};
      Object.keys(prev).forEach(k => { cleared[k] = false; });
      return cleared;
    });
  }, []);

  const [loading, setLoading] = useState({
    dosage: false,
    instruction: false,
  });

  useEffect(() => {
    fetchMedicineSettings();
  }, [refreshMedicineCounter]);

  // FIX: Robust listener for outside interactions and scroll events to frequently/properly close dropdowns
  useEffect(() => {
    const handleInteractionOutside = (e) => {
      // Check if the click/touch is inside any Ant Design Select or its dropdown
      const isInsideSelect = e.target?.closest?.('.ant-select') || e.target?.closest?.('.ant-select-dropdown');
      if (!isInsideSelect) {
        closeAllDropdowns();
      }
    };

    const handleScroll = (e) => {
      // Prevent closing if the user is scrolling inside the dropdown list itself
      if (e.target?.closest?.('.ant-select-dropdown') || e.target?.closest?.('.rc-virtual-list')) {
        return;
      }
      closeAllDropdowns();
    };

    document.addEventListener('mousedown', handleInteractionOutside);
    document.addEventListener('touchstart', handleInteractionOutside);
    window.addEventListener('scroll', handleScroll, true);
    
    return () => {
      document.removeEventListener('mousedown', handleInteractionOutside);
      document.removeEventListener('touchstart', handleInteractionOutside);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [closeAllDropdowns]);

  const handlePropertyChange = useCallback((index, property, value, object, stepIndex = null) => {
    let actualValue = value;
    let actualObject = null;

    if (typeof object === 'object' && object !== null) {
        if (object.obj) {
            actualObject = object.obj;
        } else {
            actualObject = object;
        }
    }

    let valueToStore = actualValue;

    if (actualObject && actualObject.title) {
        valueToStore = actualObject.title;
    }

    if (valueToStore === undefined) {
        valueToStore = "";
    }

    setPrescription(prevPrescription => {
      const updatedPrescription = prevPrescription.map((med, idx) => {
        if (idx !== index) return med;

        const updatedMed = {
          ...med,
          taperingSteps: med.taperingSteps ? med.taperingSteps.map(step => ({ ...step })) : undefined
        };

        if (stepIndex !== null) {
          const step = updatedMed.taperingSteps?.[stepIndex];
          if (step) {
            step[property] = valueToStore;
            if (actualObject) {
              if (property === "frequency") step["frequency_obj"] = actualObject;
              if (property === "Intake") step["Intake_obj"] = actualObject;
            }
            if (property === "durationType") {
              const unitMap = { days: "Days", weeks: "Weeks", months: "Months" };
              step["duration"] = unitMap[valueToStore] || (valueToStore.charAt(0).toUpperCase() + valueToStore.slice(1));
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
            const unitMap = { days: "Days", weeks: "Weeks", months: "Months" };
            updatedMed["duration"] = unitMap[valueToStore] || (valueToStore.charAt(0).toUpperCase() + valueToStore.slice(1));
          }
        }
        return updatedMed;
      });
      return updatedPrescription;
    });

  }, [setPrescription]);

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
    handlePropertyChange(index, 'drug_name', value);
  };

  const handleMedicineNameBlur = () => {
    setEditingMedicineName(false);
  };

  const mlFetchedRef = useRef(false);

  useEffect(() => {
    if (!medicine?.drug_name) return;

    // Prevent fetching ML predictions if we already fetched them
    if (mlFetchedRef.current) return;

    // Prevent fetching if medicine already has dosage information (e.g. loaded from draft/history)
    const isDosageAlreadyFilled = medicine.frequency && medicine.Intake && medicine.durationNumber;
    if (isDosageAlreadyFilled) {
      mlFetchedRef.current = true;
      return;
    }

    // Open dosage dropdown for new medicines without existing data
    if (!medicine.frequency) {
      setTimeout(() => {
        setDropdownOpen('dosage', null, true);
      }, 200);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => { controller.abort(); }, 15000);

    const fetchDrugPredictions = async () => {
      try {
        mlFetchedRef.current = true;
        const response = await axios.post(
          "/apiV1/ml/dosage/",
          {
            product_name: medicine.drug_name,
            composition: medicine.composition || medicine.drug_name,
            patient_id: medicine.patient_id || undefined,
            appointment_id: medicine.appointment_id || undefined,
          },
          { signal: controller.signal }
        );

        clearTimeout(timeoutId);

        const data = response.data?.data;
        if (data && data.ml_available) {
          const currentPrescription = prescriptionRef.current;
          const currentIndex = indexRef.current;

          if (data.dosage && !currentPrescription[currentIndex].frequency) {
            handlePropertyChange(currentIndex, "frequency", data.dosage);
          }

          if (data.instruction && !currentPrescription[currentIndex].Intake) {
            const mappedInstruction = mapPredictedInstruction(data.instruction, instructionChoicesRef.current);
            handlePropertyChange(currentIndex, "Intake", mappedInstruction);
          }

          if (data.route && !currentPrescription[currentIndex].route_of_administration) {
            handlePropertyChange(currentIndex, "route_of_administration", data.route);
          }

          if (data.type && !currentPrescription[currentIndex].type) {
            const mappedType = mapPredictedType(data.type, medicineTypeOptions);
            handlePropertyChange(currentIndex, "type", mappedType);
          }

          if (data.duration && data.duration > 0 && !currentPrescription[currentIndex].durationNumber) {
            handlePropertyChange(currentIndex, "durationNumber", data.duration);
          }
          if (data.duration_type && data.duration_type !== 'ongoing' && !currentPrescription[currentIndex].durationType) {
            handlePropertyChange(currentIndex, "durationType", data.duration_type.toLowerCase());
            handlePropertyChange(currentIndex, "duration", data.duration_type);
          }
        }
      } catch (error) {
        if (axios.isCancel(error)) {
          console.log("ML dosage API took too long - falling back to manual flow");
        } else {
          console.log("ML dosage prediction error:", error);
        }
      }
    };

      fetchDrugPredictions();

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [medicine?.drug_name]);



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
        }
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

    const sourceStep = steps.length > 0
        ? steps[steps.length - 1]
        : med;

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

  const handleAddNewSetting = (
    index,
    property_type,
    property,
    parent,
    description
  ) => {
    const { selectedDoctor } = dataValue?.dataState;
    console.log('the doctor is:',selectedDoctor);

    const updatedPrescription = [...prescription];
    let value = updatedPrescription[index][property];
    setLoading({
      dosage: property_type === "dosage_frequency",
      instruction: property_type === "instruction",
    });
    let formData = new FormData();
    formData.append("title", value);
    formData.append("setting_type", property_type);
    if (property_type === "route_of_administration") {
      formData.append("description", updatedPrescription[index][description]);
      formData.append(
        "description1",
        updatedPrescription[index]["new_route_sub_type"]
      );
    }
    formData.append("status", true);
    formData.append("doctor", selectedDoctor);

    axios
      .post(`/apiV1/doctor-medicine-setting/`, formData)
      .then((res) => {
        fetchMedicineSettings();
        updatedPrescription[index][property] = "";
        updatedPrescription[index][parent] = res.data?.id;
        if (["frequency", "Intake"].includes(parent)) {
          updatedPrescription[index][`${parent}_obj`] = res?.data;
        }
        if (property_type === "route_of_administration") {
          updatedPrescription[index][description] = "";
          updatedPrescription[index]["route_obj"] = res?.data;
          updatedPrescription[index]["new_route_sub_type"] = "";
        }
        setPrescription(updatedPrescription);
        message.success("Medicine setting added successfully");
      })
      .catch((res) => {
        message.error(
          res?.response?.data?.message ??
            "Medicine setting not added successfully"
        );
      })
      .finally(() => {
        setLoading({
          dosage: false,
          instruction: false,
        });
      });
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (routeText?.length > 0) {
        handleRouteSearch(routeText);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [routeText]);

  const handleRouteSearch = (route) => {
    const { selectedDoctor } = dataValue?.dataState;
    fetchMedicineSettingCached(selectedDoctor, 'route_of_administration', route)

      .then((res) => {
        // setRouteChoices(res.data.results || []);
        setRouteChoices(routedata)

      })
      .catch((err) => console.error(err));
  };

  const fetchMedicineSettings = () => {
    const { selectedDoctor } = dataValue?.dataState;

    // Fetch Dosage Frequency
    fetchMedicineSettingCached(selectedDoctor, 'dosage_frequency')
      .then((response) => {
        setDosageChoices(response.data.results || []);
      })
      .catch((err) => console.error(err));

    // Fetch Instruction
    fetchMedicineSettingCached(selectedDoctor, 'instruction')
      .then((response) => {
        setInstructionChoices(response.data.results || []);
      })
      .catch((err) => console.error(err));

    // Fetch Route of Administration
    fetchMedicineSettingCached(selectedDoctor, 'route_of_administration')
      .then((response) => {

        // setRouteChoices(response.data.results || []);
        setRouteChoices(routedata)
        //  console.log("the respose result --- ",response.data.results);
      })
      .catch((err) => console.error(err));


  };

  const getStepKey = (stepIndex) => stepIndex === null ? 'base' : stepIndex;


  const renderStepSelects = (step, stepIndex) => {
    const stepKey = getStepKey(stepIndex);

    return (
      <>
        <div className={`cell cell-dosage${getRequiredClass(step, step.frequency)}`}>
          <Select
            getPopupContainer={(triggerNode) =>  triggerNode.closest(".emr-med-table")}

            ref={stepIndex === null ? dosageRef : null}
            key={`dosage-${index}-${stepKey}`}
            data-row={index}
            data-select="dosage"
            data-step={stepKey}
            showSearch
            defaultActiveFirstOption={true}
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            placeholder="Dose"
            onSearch={(value) => {
              setDosageFreqSearchInput(value);
              handlePropertyChange(index, "new_dosage", value, null, stepIndex);
            }}
            value={normalizeDosageFrequencyLabel(step.frequency) || undefined}
            onChange={(e, obj) => {
              handlePropertyChange(index, "frequency", e, obj, stepIndex);
              // Close this step's dosage dropdown and move focus to its
              // instruction dropdown, without touching any other step.
              setDropdownOpen('dosage', stepIndex, false);
              setTimeout(() => {
                setDropdownOpen('instruction', stepIndex, true);
              }, 50);
            }}
            open={isDropdownOpen('dosage', stepIndex)}
            onOpenChange={(open) => setDropdownOpen('dosage', stepIndex, open)}
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 140 } } }}
          >
            {dosageChoices?.map((dosage) => (
              <Option obj={dosage} value={dosage?.title} key={dosage?.id}>
                {normalizeDosageFrequencyLabel(dosage?.title)}
              </Option>
            ))}
          </Select>
        </div>

        <div className={`cell cell-instruction${getRequiredClass(step, step.Intake)}`}>
          <Select
            ref={stepIndex === null ? instructionRef : null}
            key={`instruction-${index}-${stepKey}`}
            data-row={index}
            data-select="instruction"
            data-step={stepKey}
            showSearch
            defaultActiveFirstOption={true}
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            placeholder="Instruction"
            onSearch={(value) => {
              setInstructionSearchInput(value);
              handlePropertyChange(index, "new_instruction", value, null, stepIndex);
            }}
            value={step.Intake || undefined}
            onChange={(e, obj) => {
              handlePropertyChange(index, "Intake", e, obj, stepIndex);
              setDropdownOpen('instruction', stepIndex, false);
              setTimeout(() => {
                setDropdownOpen('durationType', stepIndex, true);
              }, 50);
            }}
            open={isDropdownOpen('instruction', stepIndex)}
            onOpenChange={(open) => setDropdownOpen('instruction', stepIndex, open)}
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 140 } } }}
          >
            {instructionChoices?.map((instruction) => (
              <Option obj={instruction} value={instruction?.title} key={instruction?.id}>
                {instruction?.title}
              </Option>
            ))}
          </Select>
        </div>

        <div className={`cell cell-durationtype${getRequiredClass(step, step.duration || step.durationType)}`}>
          <Select
            ref={stepIndex === null ? durationTypeRef : null}
            key={`duration-type-${index}-${stepKey}`}
            data-row={index}
            data-select="durationType"
            data-step={stepKey}
            value={step.durationType || undefined}
            placeholder="Select"
            showSearch
            defaultActiveFirstOption={true}
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            onChange={(e) => {
              handlePropertyChange(index, "durationType", e, null, stepIndex);
              setDropdownOpen('durationType', stepIndex, false);
              setTimeout(() => {
                setDropdownOpen('duration', stepIndex, true);
              }, 50);
            }}
            open={isDropdownOpen('durationType', stepIndex)}
            onOpenChange={(open) => setDropdownOpen('durationType', stepIndex, open)}
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 90 } } }}
          >
            {durationTypes.length > 0 ? durationTypes.map((type) => (
              <Option key={type} value={type}>{formatDurationLabel(type)}</Option>
            )) : (
              <>
                <Option value="days">Daily</Option>
                <Option value="weeks">Weekly</Option>
                <Option value="months">Monthly</Option>
              </>
            )}
          </Select>
        </div>

        <div className={`cell cell-duration${getRequiredClass(step, step.durationNumber)}`}>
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
            onChange={(e) => {
              handlePropertyChange(index, "durationNumber", e, null, stepIndex);
              setDropdownOpen('duration', stepIndex, false);
            }}
            open={isDropdownOpen('duration', stepIndex)}
            onOpenChange={(open) => setDropdownOpen('duration', stepIndex, open)}
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 90 } } }}
            placeholder="Duration"
          >
            {Array.from({ length: 30 }, (_, idx) => idx + 1)?.map((each) => (
              <Option key={each} value={each}>{each}</Option>
            ))}
          </Select>
        </div>
      </>
    );
  };

  const totalRows = 1 + (medicine.taperingSteps?.length || 0);
  const gridTemplateColumns = [
    "35px",
    "112px",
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
          <div key={`${col.id}-placeholder-${record?.id || index}`} className="cell">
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
              showSearch
              defaultActiveFirstOption={true}
              value={record?.quantity ?? undefined}
              onChange={(value) => handlePropertyChange(index, "quantity", value ?? "")}
              style={{ width: "100%", height: "100%" }}
              listHeight={200}
              popupMatchSelectWidth={false}
            >
              {Array.from({ length: 100 }, (_, idx) => idx + 1)?.map((each) => (
                <Option key={each} value={each}>{each}</Option>
              ))}
            </Select>
          </div>
        );
      }

      if (col.id === "date_range") {
        const { RangePicker } = DatePicker;
        const dateRangeValue = record?.date_range ? record.date_range.split(' to ') : null;
        return (
          <div key={col.id} className="cell">
            <RangePicker
            disabledDate={(current) => current && current < dayjs().startOf('day')}
              value={dateRangeValue ? [dayjs(dateRangeValue[0]), dayjs(dateRangeValue[1])] : null}
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  const dateRangeStr = `${dates[0].format('YYYY-MM-DD')} to ${dates[1].format('YYYY-MM-DD')}`;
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
              onSearch={(val) => setRouteText(val)}
              value={record?.route_of_administration || undefined}
              onChange={(value, obj) => {
                handlePropertyChange(index, "route_of_administration", value, obj);
              }}
              style={{ width: "100%", height: "100%" }}
              listHeight={200}
              popupMatchSelectWidth={false}
            >
              {routeChoices?.map((rt) => (
                <Option obj={rt} value={rt?.label} key={rt?.id}>
                  {rt?.label}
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
            onChange={(e) => handlePropertyChange(index, col.id, e.target.value)}
          />
        </div>
      );
    });
  };

  return (
    <div
      className={`med-row${isDragOver ? ' med-row--drag-over' : ''}`}
      style={{ gridTemplateColumns, width: `${tableMinWidth}px`, minWidth: `${tableMinWidth}px` }}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        onDragStart?.(index);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        onDragOver?.(index);
      }}
      onDragLeave={() => onDragOver?.(null)}
      onDrop={(e) => {
        e.preventDefault();
        onDrop?.(index);
      }}
      onDragEnd={() => onDragOver?.(null)}
    >
      {/* Base row cells */}
      <span className="row-bullet row-drag-handle">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="9" cy="6.75" r="1.5" fill="#9CA3AF" />
          <circle cx="15" cy="6.75" r="1.5" fill="#9CA3AF" />
          <circle cx="9" cy="12" r="1.5" fill="#9CA3AF" />
          <circle cx="15" cy="12" r="1.5" fill="#9CA3AF" />
          <circle cx="9" cy="17.25" r="1.5" fill="#9CA3AF" />
          <circle cx="15" cy="17.25" r="1.5" fill="#9CA3AF" />
        </svg>
      </span>

      <div
        className={`cell cell-type${medicine?.isTapering ? ' cell-type--taper' : ''}${getRequiredClass(medicine, medicine?.type)}`}
        style={medicine?.isTapering ? { gridRow: `span ${totalRows}` } : {}}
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
          onChange={(e) => {
            handlePropertyChange(index, "type", e);
            setDropdownOpen('type', null, false);
          }}
          open={isDropdownOpen('type', null)}
          onOpenChange={(open) => setDropdownOpen('type', null, open)}
          getPopupContainer={(triggerNode) => triggerNode.closest(".emr-med-table") || document.body} // ✅ FIXES CLIPPING
          style={{ width: "100%", height: "100%" }}
          placeholder="Type"
          listHeight={200}
          popupMatchSelectWidth={false}
          styles={{ popup: { root: { minWidth: 80 } } }} // ✅ ALLOWS PROPER SIZING
        >
          {medicineTypeOptions.map((type) => (
            <Option value={type} key={type}>
               {type}
            </Option>
          ))}
        </Select>
      </div>

      <div
        className={`cell cell-drug${medicine?.isTapering ? ' cell-drug--taper' : ''}${getRequiredClass(medicine, medicine?.drug_name)}`}
        style={medicine?.isTapering ? { gridRow: `span ${totalRows}` } : {}}
      >
        {medicine?.isTapering ? (
          <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            <div className="med-drug-badge-wrap med-drug-badge-wrap--taper">
              {editingMedicineName ? (
                <Input
                  ref={medicineNameInputRef}
                  value={medicine?.drug_name || ''}
                  onChange={(e) => handleMedicineNameChange(e.target.value)}
                  onBlur={handleMedicineNameBlur}
                  onPressEnter={handleMedicineNameBlur}
                  style={{
                    width: '200px',
                    height: '24px',
                    fontSize: '12px',
                    padding: '0 4px',
                    border: '1px solid #01549A',
                    borderRadius: '2px'
                  }}
                />
              ) : (
                <Tooltip
                  title={medicine?.drug_name || "Drug"}
                  placement="top"
                  mouseEnterDelay={0.25}
                >
                  <span className="med-drug-name med-drug-name--taper">{medicine?.drug_name}</span>
                </Tooltip>
              )}
              <div className="med-drug-taper-actions">
                <span
                  className="med-taper-pencil"
                  role="button"
                  tabIndex={0}
                  onClick={handleEditMedicineName}
                >
                  <EditOutlined style={{ fontSize: 14, color: '#01549A' }} />
                </span>
              </div>
              <span
                className="med-dose-badge"
                onClick={() => handleAddTaperStep(index)}
                role="button"
                tabIndex={0}
              >
                <PlusCircleOutlined style={{ fontSize: 12, color: '#008A5C' }} />
                Dose
              </span>
            </div>

          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            <div className="med-drug-badge-wrap">
              <span
                className="med-drug-edit-icon"
                onClick={handleEditMedicineName}
                role="button"
                tabIndex={0}
                style={{ marginRight: '8px' }}
              >
                {/* <EditOutlined style={{ fontSize: 12, color: '#01549A' }} /> */}
              </span>
              {editingMedicineName ? (
                <Input
                  ref={medicineNameInputRef}
                  value={medicine?.drug_name || ''}
                  onChange={(e) => handleMedicineNameChange(e.target.value)}
                  onBlur={handleMedicineNameBlur}
                  onPressEnter={handleMedicineNameBlur}
                  style={{
                    width: '200px',
                    height: '24px',
                    fontSize: '12px',
                    padding: '0 4px',
                    border: '1px solid #01549A',
                    borderRadius: '2px'
                  }}
                />
              ) : (
                <Tooltip
                  title={medicine?.drug_name || "Drug"}
                  placement="top"
                  mouseEnterDelay={0.25}
                >
                  <span className="med-drug-name">{medicine?.drug_name}</span>
                </Tooltip>
              )}
              <span
                className="med-dose-badge"
                onClick={() => handleToggleTapering(index)}
                role="button"
                tabIndex={0}
                style={{ marginLeft: '8px' }}
              >
                <PlusCircleOutlined style={{ fontSize: 12, color: '#008A5C' }} />
                Dose
              </span>
            </div>

          </div>
        )}
      </div>

      {renderStepSelects(medicine, null)}
      {/* FIX: Corrected syntax error caused by pasted prompt text */}
      {renderOptionalCells(medicine)}

      <div className="cell cell-actions">
        <Button
            type="text"
            danger
            onClick={() => handleRemovePrescrip(index)}
            icon={<DeleteOutlined style={{ fontSize: '16px', color: '#FF0000' }} />}
            className="med-delete-btn"
        />
      </div>

      {/* Tapering row cells */}
      {medicine.isTapering && medicine.taperingSteps?.map((step, stepIndex) => (
        <React.Fragment key={`taper-${index}-${stepIndex}`}>
          <span className="row-bullet row-drag-placeholder" />
          {renderStepSelects(step, stepIndex)}
          {renderOptionalCells(step, true)}
          <div className="cell cell-actions">
            <Button
              type="text"
              danger
              onClick={() => handleRemoveTaperStep(index, stepIndex)}
              icon={<DeleteOutlined style={{ fontSize: '16px', color: '#FF0000' }} />}
              className="med-delete-btn"
            />
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

export default MedicineMetrics;