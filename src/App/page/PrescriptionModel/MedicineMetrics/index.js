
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
  EditOutlined,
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
  }, [refreshMedicineCounter]);

  // Close dropdowns on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (Object.values(dropdownVisibility).every((v) => !v)) return;
      setDropdownVisibility({
        type: false,
        dosage: false,
        instruction: false,
        duration: false,
        durationType: false,
      });
    };

    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, [dropdownVisibility]);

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
          duration: med.duration || "Days",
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

  const renderStepSelects = (step, stepIndex) => {
    const stepKey = getStepKey(stepIndex);
    return (
      <>
        <div className="cell cell-dosage">
          <Select
            key={`dosage-${index}-${stepKey}`}
            data-row={index}
            data-select="dosage"
            data-step={stepKey}
            showSearch
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            placeholder="Select Dose"
            onSearch={(value) => {
              setDosageFreqSearchInput(value);
              handlePropertyChange(index, "new_dosage", value, null, stepIndex);
            }}
            filterOption={(input, option) => {
              const dosage = dosageChoices.find(d => d.id === option.value);
              if (!dosage) return false;
              return dosage.title.toLowerCase().includes(input.toLowerCase());
            }}
            value={step.frequency || undefined}
            open={dropdownVisibility.dosage === stepKey}
            onChange={(e, obj) => {
              handlePropertyChange(index, "frequency", e, obj, stepIndex);
              setDropdownVisibility((prev) => ({
                ...prev,
                dosage: false,
                instruction: stepKey,
              }));
              focusNextSelectInRow(index, "instruction", stepIndex);
            }}
            onOpenChange={(open) => {
              setDropdownVisibility((prev) => ({
                ...prev,
                dosage: open ? stepKey : false,
              }));
            }}
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 140 } } }}
          >
            {dosageChoices?.map((dosage) => (
              <Option obj={dosage} value={dosage?.id} key={dosage?.id}>
                {dosage?.title}
              </Option>
            ))}
          </Select>
        </div>

        <div className="cell cell-instruction">
          <Select
            key={`instruction-${index}-${stepKey}`}
            data-row={index}
            data-select="instruction"
            data-step={stepKey}
            showSearch
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            placeholder="Select"
            onSearch={(value) => {
              setInstructionSearchInput(value);
              handlePropertyChange(index, "new_instruction", value, null, stepIndex);
            }}
            filterOption={(input, option) => {
              const instruction = instructionChoices.find(i => i.id === option.value);
              if (!instruction) return false;
              return instruction.title.toLowerCase().includes(input.toLowerCase());
            }}
            value={step.Intake || undefined}
            open={dropdownVisibility.instruction === stepKey}
            onChange={(e, obj) => {
              handlePropertyChange(index, "Intake", e, obj, stepIndex);
              setDropdownVisibility((prev) => ({
                ...prev,
                instruction: false,
                durationType: stepKey,
              }));
              focusNextSelectInRow(index, "durationType", stepIndex);
            }}
            onOpenChange={(open) => {
              setDropdownVisibility((prev) => ({
                ...prev,
                instruction: open ? stepKey : false,
              }));
            }}
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 140 } } }}
          >
            {instructionChoices?.map((instruction) => (
              <Option obj={instruction} value={instruction?.id} key={instruction?.id}>
                {instruction?.title}
              </Option>
            ))}
          </Select>
        </div>

        <div className="cell cell-durationtype">
          <Select
            key={`durationType-${index}-${stepKey}`}
            data-row={index}
            data-select="durationType"
            data-step={stepKey}
            value={step.duration || undefined}
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            placeholder="Daily"
            open={dropdownVisibility.durationType === stepKey}
            onChange={(e) => {
              handlePropertyChange(index, "duration", e, null, stepIndex);
            }}
            onOpenChange={(open) => {
              setDropdownVisibility((prev) => ({
                ...prev,
                durationType: open ? stepKey : false,
              }));
            }}
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 90 } } }}
          >
            <Option value="Days">Daily</Option>
            <Option value="Weeks">Weekly</Option>
            <Option value="Months">Monthly</Option>
          </Select>
        </div>

        <div className="cell cell-duration">
          <Select
            key={`duration-${index}-${stepKey}`}
            data-row={index}
            data-select="duration"
            data-step={stepKey}
            value={step.durationNumber || undefined}
            variant="borderless"
            suffixIcon={<CaretDownOutlined className="med-select-chevron" />}
            open={dropdownVisibility.duration === stepKey}
            onChange={(e) => {
              handlePropertyChange(index, "durationNumber", e, null, stepIndex);
            }}
            onOpenChange={(open) => {
              setDropdownVisibility((prev) => ({
                ...prev,
                duration: open ? stepKey : false,
              }));
            }}
            style={{ width: "100%", height: "100%" }}
            listHeight={200}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { maxWidth: 90 } } }}
            placeholder="Select days"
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
      {/* Base row cells */}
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

      <div
        className={`cell cell-type${medicine?.isTapering ? ' cell-type--taper' : ''}`}
        style={medicine?.isTapering ? { gridRow: `span ${totalRows}` } : {}}
      >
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
          onOpenChange={(open) => {
            setDropdownVisibility((prev) => ({
              ...prev,
              type: open ? 'base' : false,
            }));
          }}
          style={{ width: "100%", height: "100%" }}
          placeholder="Type"
          listHeight={200}
          popupMatchSelectWidth={false}
          styles={{ popup: { root: { maxWidth: 80 } } }}
        >
          {medicineTypeOptions.map((type) => (
            <Option value={type} key={type}>
               {type}
            </Option>
          ))}
        </Select>
      </div>

      <div
        className={`cell cell-drug${medicine?.isTapering ? ' cell-drug--taper' : ''}`}
        style={medicine?.isTapering ? { gridRow: `span ${totalRows}` } : {}}
      >
        {medicine?.isTapering ? (
          <Tooltip title={medicine?.composition_name}>
            <div className="med-drug-badge-wrap med-drug-badge-wrap--taper">
              <span className="med-drug-name med-drug-name--taper">{medicine?.drug_name}</span>
              <div className="med-drug-taper-actions">
                <span
                  className="med-taper-pencil"
                  role="button"
                  tabIndex={0}
                  onClick={focusOnMedicineSearch}
                  title="Change drug"
                >
                  <EditOutlined style={{ fontSize: 14, color: '#01549A' }} />
                </span>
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
          </Tooltip>
        ) : (
          <Tooltip title={medicine?.composition_name}>
            <div className="med-drug-badge-wrap">
              <span className="med-drug-name">{medicine?.drug_name}</span>
              <span
                className="med-drug-edit-icon"
                onClick={focusOnMedicineSearch}
                role="button"
                tabIndex={0}
                title="Edit drug"
              >
                <EditOutlined style={{ fontSize: 12, color: '#01549A' }} />
              </span>
              <span
                className="med-dose-badge"
                onClick={() => handleToggleTapering(index)}
                role="button"
                tabIndex={0}
              >
                <PlusCircleOutlined style={{ fontSize: 12, color: '#008A5C' }} />
                Dose
              </span>
            </div>
          </Tooltip>
        )}
      </div>

      {renderStepSelects(medicine, null)}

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
