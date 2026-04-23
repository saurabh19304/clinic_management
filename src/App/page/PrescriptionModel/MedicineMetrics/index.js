
import {
  AutoComplete,
  Button,
  Divider,
  Input,
  InputNumber,
  Select,
  Switch,
  Tooltip,
  message,
} from "antd";
import axios from "axios";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { useData } from "../../../../context/data-context";
import {
  DeleteOutlined,
  UnorderedListOutlined,
  PlusCircleOutlined,
  MinusCircleOutlined,
  CaretDownOutlined,
} from "@ant-design/icons";
import { getTimestamp } from "../../../utils/timeProvider";
import { Cross, X } from "lucide-react";
const { Option } = Select;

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
}) {
  const dataValue = useData();
  const [routeText, setRouteText] = useState(false);
  const [routeChoices, setRouteChoices] = useState([]);
  const [instructionChoices, setInstructionChoices] = useState([]);
  const [dosageChoices, setDosageChoices] = useState([]);
  const [dosageFreqSearchInput, setDosageFreqSearchInput] = useState("");
  const [instructionSearchInput, setInstructionSearchInput] = useState("");

  const medicineTypeOptions = ["Tab", "Liq", "Inj", "Oin", "Cap", "Syr", "Drop", "Powder", "Cream", "Gel"];

  const dosageRef = useRef(null);
  const instructionRef = useRef(null);
  const durationRef = useRef(null);
  const durationTypeRef = useRef(null);
  const typeRef = useRef(null);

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
    
    // Only count as having data if drug_name or frequency is filled (not just type)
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

  const errorStyle = {
    border: '2px solid #ff4d4f',
    borderRadius: '6px',
    boxShadow: '0 0 0 2px rgba(255, 77, 79, 0.2)',
    borderColor: '#ff4d4f'
  };

  const [dropdownVisibility, setDropdownVisibility] = useState({
    type: false,
    dosage: false,
    instruction: false,
    duration: false,
    durationType: false,
  });
  
  const [loading, setLoading] = useState({
    dosage: false,
    instruction: false,
  });
  
  useEffect(() => {
    fetchMedicineSettings();
    if (!medicine?.type) {
      setDropdownVisibility((prev) => ({ ...prev, type: 'base' }));
    } else if (!medicine?.frequency) {
      setDropdownVisibility((prev) => ({ ...prev, dosage: 'base' }));
    }
  }, [refreshMedicineCounter]);

  const handlePropertyChange = useCallback((index, property, value, object, stepIndex = null) => {
    const updatedPrescription = [...prescription];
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

    if (stepIndex !== null) {
      const step = updatedPrescription[index].taperingSteps?.[stepIndex];
      if (step) {
        step[property] = valueToStore;
        if (actualObject) {
          if (property === "frequency") step["frequency_obj"] = actualObject;
          if (property === "Intake") step["Intake_obj"] = actualObject;
        }
      }
    } else {
      updatedPrescription[index][property] = valueToStore;
      if (actualObject) {
        if (property === "route_of_administration") {
          updatedPrescription[index]["route_obj"] = actualObject;
          updatedPrescription[index]["number_of_tablets"] = 1;
        } else if (property === "frequency") {
          updatedPrescription[index]["frequency_obj"] = actualObject;
        } else if (property === "Intake") {
          updatedPrescription[index]["Intake_obj"] = actualObject;
        }
      }
    }
    setPrescription(updatedPrescription);
  }, [prescription, setPrescription]);

  useEffect(() => {
    if (!medicine?.drug_name) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 800);

    const fetchDrugPredictions = async () => {
      try {
        const response = await axios.post(
          "/apiV1/predict-drug-usage/",
          {
            drug_name: medicine.drug_name,
          },
          { signal: controller.signal }
        );

        clearTimeout(timeoutId);

        const data = response.data;
        if (data && data.predicted_usage) {
          const { intake, frequency, route } = data.predicted_usage;
          const currentPrescription = prescriptionRef.current;
          const currentIndex = indexRef.current;
          const currentDosageChoices = dosageChoicesRef.current;
          const currentInstructionChoices = instructionChoicesRef.current;
          const currentRouteChoices = routeChoicesRef.current;

          const updateChoiceList = (setter, list, newItem) => {
            if (newItem && !list.find((item) => item.id === newItem.id)) {
              setter((prev) => [...prev, newItem]);
            }
          };


          if (frequency && !currentPrescription[currentIndex].frequency) {
            updateChoiceList(setDosageChoices, currentDosageChoices, frequency);
            handlePropertyChange(currentIndex, "frequency", frequency.id, { obj: frequency });
          }


          if (intake && !currentPrescription[currentIndex].Intake) {
            updateChoiceList(setInstructionChoices, currentInstructionChoices, intake);
            handlePropertyChange(currentIndex, "Intake", intake.id, { obj: intake });
          }


          if (route && !currentPrescription[currentIndex].route_of_administration) {
            updateChoiceList(setRouteChoices, currentRouteChoices, route);
            handlePropertyChange(currentIndex, "route_of_administration", route.id, { obj: route });
          }
        }
      } catch (error) {
        if (axios.isCancel(error)) {
          console.log("Model API took too long - Falling back to manual/default flow");
        } else {
          console.log("Prediction API error:", error);
        }
      }
    };

    fetchDrugPredictions();

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [medicine?.drug_name, handlePropertyChange, setDosageChoices, setInstructionChoices, setRouteChoices]); 
  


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
          duration: med.duration || "Days(s)",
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
      if (routeText?.length > 2) {
        handleRouteSearch(routeText);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [routeText]);

  useEffect(()=>{
    focusNextSelectInRow(index, "dosage", null);
  }, [])
  
  const handleRouteSearch = (route) => {
    const { selectedDoctor } = dataValue?.dataState;
    axios
      .get(`/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=route_of_administration&search=${route}`)
      .then((res) => {
        setRouteChoices(res.data.results || []);
      })
      .catch((err) => console.log(err));
  };

  const fetchMedicineSettings = () => {
    const { selectedDoctor } = dataValue?.dataState;
    
    axios.get(`/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=dosage_frequency`)
      .then((response) => {
        setDosageChoices(response.data.results || []);
      })
      .catch((err) => console.log(err));
      
    axios.get(`/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=instruction`)
      .then((response) => {
        setInstructionChoices(response.data.results || []);
      })
      .catch((err) => console.log(err));
      
    axios.get(`/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=route_of_administration`)
      .then((response) => {
        setRouteChoices(response.data.results || []);
      })
      .catch((err) => console.log(err));
  };

  const focusNextSelectInRow = (rowIndex, nextSelectType, currentStepIndex = null) => {
    setTimeout(() => {
      const stepAttr = currentStepIndex !== null ? currentStepIndex : 'base';
      const selector = `[data-row="${rowIndex}"][data-select="${nextSelectType}"][data-step="${stepAttr}"] .ant-select-selector .ant-select-selection-search input`;
      
      const nextInput = document.querySelector(selector);
      if (nextInput) {
        nextInput.focus();
        if (nextSelectType === 'dosage') setDropdownVisibility(prev => ({...prev, dosage: stepAttr}));
        if (nextSelectType === 'instruction') setDropdownVisibility(prev => ({...prev, instruction: stepAttr}));
        if (nextSelectType === 'duration') setDropdownVisibility(prev => ({...prev, duration: stepAttr}));
        if (nextSelectType === 'durationType') setDropdownVisibility(prev => ({...prev, durationType: stepAttr}));
      }
    }, 150);
  };

  const getStepKey = (stepIndex) => stepIndex === null ? 'base' : stepIndex;

  const stepsToRender = [
    { data: medicine, isTaperingStep: false, stepIndex: null }, 
    ...(medicine.isTapering && medicine.taperingSteps 
        ? medicine.taperingSteps.map((step, i) => ({ data: step, isTaperingStep: true, stepIndex: i })) 
        : []
    )
  ];

  return (
    <div
      className={`med-row${isDragOver ? ' med-row--drag-over' : ''}`}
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
      {}
      <span className="row-bullet row-drag-handle">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="2" y="2" width="3" height="3" rx="1" fill="#9CA3AF"/>
          <rect x="8" y="2" width="3" height="3" rx="1" fill="#9CA3AF"/>
          <rect x="2" y="7" width="3" height="3" rx="1" fill="#9CA3AF"/>
          <rect x="8" y="7" width="3" height="3" rx="1" fill="#9CA3AF"/>
          <rect x="2" y="12" width="3" height="3" rx="1" fill="#9CA3AF"/>
          <rect x="8" y="12" width="3" height="3" rx="1" fill="#9CA3AF"/>
        </svg>
      </span>

      {}
      <div className="cell cell-type">
        <Select
          id={`type-select-row-${index}`}
          data-row={index}
          data-select="type"
          data-step="base"
          ref={typeRef}
          value={medicine?.type || undefined}
          variant="borderless"
          suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
          open={dropdownVisibility.type === 'base'}
          onChange={(e) => {
            handlePropertyChange(index, "type", e);
            setDropdownVisibility((prev) => ({ ...prev, type: false, dosage: 'base' }));
            focusNextSelectInRow(index, "dosage", null);
          }}
          onDropdownVisibleChange={(open) => {
            setDropdownVisibility((prev) => ({
              ...prev,
              type: open ? 'base' : false,
            }));
          }}
          style={{ width: "100%", height: "100%" }}
          placeholder="Type"
          listHeight={400}
          popupMatchSelectWidth={false}
        >
          {medicineTypeOptions.map((type) => (
            <Option value={type} key={type}>
               {type}
            </Option>
          ))}
        </Select>
      </div>

      {}
      <div className="cell cell-drug">
        <Tooltip title={medicine?.composition_name}>
          <div className="med-drug-badge-wrap">
            <span className="med-drug-name">{medicine?.drug_name}</span>
            <span className="med-dose-badge">
              <PlusCircleOutlined style={{ fontSize: 12, color: '#008A5C' }} />
              Dose
            </span>
          </div>
        </Tooltip>
      </div>
      
      {}
      <div className="cell cell-dosage">
        {stepsToRender.map((step, i) => (
            <Select
                key={`dosage-${step.stepIndex ?? 'base'}`}
                data-row={index}
                data-select="dosage"
                data-step={getStepKey(step.stepIndex)}
                showSearch
                variant="borderless"
                suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
                placeholder="Select Dose"
                onSearch={(value) => {
                    setDosageFreqSearchInput(value);
                    handlePropertyChange(index, "new_dosage", value, null, step.stepIndex);
                }}
                filterOption={(input, option) => {
                    const dosage = dosageChoices.find(d => d.id === option.value);
                    if (!dosage) return false;
                    return dosage.title.toLowerCase().includes(input.toLowerCase());
                }}
                value={step.data?.frequency || undefined}
                open={dropdownVisibility.dosage === getStepKey(step.stepIndex)}
                onChange={(e, obj) => {
                    handlePropertyChange(index, "frequency", e, obj, step.stepIndex);
                    setDropdownVisibility((prev) => ({
                        ...prev,
                        dosage: false,
                        instruction: getStepKey(step.stepIndex),
                    }));
                    focusNextSelectInRow(index, "instruction", step.stepIndex);
                }}
                onDropdownVisibleChange={(open) => {
                    setDropdownVisibility((prev) => ({
                        ...prev,
                        dosage: open ? getStepKey(step.stepIndex) : false,
                    }));
                }}
                style={{ width: "100%", height: "100%" }}
                listHeight={800}
                popupMatchSelectWidth={false}
            >
                {dosageChoices?.map((dosage) => (
                    <Option obj={dosage} value={dosage?.id} key={dosage?.id}>
                        {dosage?.title}
                    </Option>
                ))}
            </Select>
        ))}
      </div>

      {}
      <div className="cell cell-instruction">
        {stepsToRender.map((step, i) => (
            <Select
                key={`instruction-${step.stepIndex ?? 'base'}`}
                data-row={index}
                data-select="instruction"
                data-step={getStepKey(step.stepIndex)}
                showSearch
                variant="borderless"
                suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
                placeholder="Select"
                onSearch={(value) => {
                    setInstructionSearchInput(value);
                    handlePropertyChange(index, "new_instruction", value, null, step.stepIndex);
                }}
                filterOption={(input, option) => {
                    const instruction = instructionChoices.find(i => i.id === option.value);
                    if (!instruction) return false;
                    return instruction.title.toLowerCase().includes(input.toLowerCase());
                }}
                value={step.data?.Intake || undefined}
                open={dropdownVisibility.instruction === getStepKey(step.stepIndex)}
                onChange={(e, obj) => {
                    handlePropertyChange(index, "Intake", e, obj, step.stepIndex);
                    setDropdownVisibility((prev) => ({
                    ...prev,
                    instruction: false,
                    durationType: getStepKey(step.stepIndex),
                    }));
                    focusNextSelectInRow(index, "durationType", step.stepIndex);
                }}
                onDropdownVisibleChange={(open) => {
                    setDropdownVisibility((prev) => ({
                    ...prev,
                    instruction: open ? getStepKey(step.stepIndex) : false,
                    }));
                }}
                style={{ width: "100%", height: "100%" }}
                listHeight={800}
                popupMatchSelectWidth={false}
            >
                {instructionChoices?.map((instruction) => (
                    <Option obj={instruction} value={instruction?.id} key={instruction?.id}>
                    {instruction?.title}
                    </Option>
                ))}
            </Select>
        ))}
      </div>

      {}
      <div className="cell cell-durationtype">
        {stepsToRender.map((step, i) => (
            <Select
                key={`durationType-${step.stepIndex ?? 'base'}`}
                data-row={index}
                data-select="durationType"
                data-step={getStepKey(step.stepIndex)}
                value={step.data?.duration || undefined}
                variant="borderless"
                suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
                placeholder="Daily"
                onChange={(e) => {
                    handlePropertyChange(index, "duration", e, null, step.stepIndex);
                }}
                style={{ width: "100%", height: "100%" }}
                listHeight={800}
                popupMatchSelectWidth={false}
            >
                <Option value="Days">Daily</Option>
                <Option value="Weeks">Weekly</Option>
                <Option value="Months">Monthly</Option>
            </Select>
        ))}
      </div>

      {}
      <div className="cell cell-duration">
        {stepsToRender.map((step, i) => (
            <Select
                key={`duration-${step.stepIndex ?? 'base'}`}
                data-row={index}
                data-select="duration"
                data-step={getStepKey(step.stepIndex)}
                value={step.data?.durationNumber || undefined}
                variant="borderless"
                suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
                onChange={(e) => {
                    handlePropertyChange(index, "durationNumber", e, null, step.stepIndex);
                }}
                style={{ width: "100%", height: "100%" }}
                listHeight={200}
                popupMatchSelectWidth={false}
                placeholder="Select days"
            >
                {Array.from({ length: 30 }, (_, index) => index + 1)?.map((each) => (
                    <Option key={each} value={each}>{each}</Option>
                ))}
            </Select>
        ))}
      </div>

      {}
      <div className="cell cell-actions">
        <Button
            type="text"
            danger
            onClick={() => handleRemovePrescrip(index)}
            icon={<DeleteOutlined style={{ fontSize: '16px', color: '#FF0000' }} />}
            className="med-delete-btn"
        />
      </div>
      
    </div>
  );
}

export default MedicineMetrics;
