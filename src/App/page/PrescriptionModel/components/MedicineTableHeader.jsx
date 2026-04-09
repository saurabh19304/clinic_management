import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useData } from "../../../../context/data-context";
import { Select, Button, Input, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";


const objectMap1 = {
  dosage: "frequency",
  instruction: "Intake",
  duration: "durationNumber",
  durationType: "duration",
};

const objectMap2 = {
  dosage: "dosage_frequency",
  instruction: "instruction",
};

const MedicineTableHeader = ({
  setPrescription,
  prescription,
  setRefreshMedicineCounter,
}) => {
  const dataValue = useData();
  const selectedDoctor = dataValue?.dataState?.selectedDoctor;

  const headers = {
    dosage: useRef(null),
    instruction: useRef(null),
    duration: useRef(null),
    durationType: useRef(null),
  };

  const [activeSelect, setActiveSelect] = useState(null);
  const [selectPosition, setSelectPosition] = useState({ top: 0, left: 0 });
  const [selectOpen, setSelectOpen] = useState(false);

  const [optionsMap, setOptionsMap] = useState({
    dosage: [],
    instruction: [],
    duration: [],
    durationType: [],
  });

  useEffect(() => {
    if (selectedDoctor) {
      fetchAllOptions();

      setOptionsMap((prev) => ({
        ...prev,
        duration: Array.from({ length: 30 }, (_, index) => ({
          label: index + 1,
          value: index + 1,
        })),
        durationType: [
          { label: "Day(s)", value: "Day(s)" },
          { label: "Week(s)", value: "Week(s)" },
          { label: "Month(s)", value: "Month(s)" },
        ],
      }));
    }
  }, [selectedDoctor]);

  const fetchAllOptions = async () => {
    try {
      // Fetch dosage_frequency options
      const dosageResponse = await axios.get(`/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=dosage_frequency`);
      const dosageOptions = dosageResponse.data.results.map((opt) => ({ 
        label: opt.title, 
        value: opt.id, 
        object: opt 
      }));

      // Fetch instruction options
      const instructionResponse = await axios.get(`/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=instruction`);
      const instructionOptions = instructionResponse.data.results.map((opt) => ({ 
        label: opt.title, 
        value: opt.id, 
        object: opt 
      }));

      setOptionsMap((prev) => ({
        ...prev,
        instruction: instructionOptions,
        dosage: dosageOptions,
      }));
    } catch (error) {
      console.error("Failed to fetch medicine settings:", error);
    }
  };

  const handlePropertyChange = (property, value, object) => {
    const updatedPrescription = [...prescription];
    updatedPrescription?.forEach((eachPres) => {
      eachPres[property] = value;
      if (object) {
        if (property === "frequency") {
          eachPres["frequency_obj"] = object?.obj;
        } else if (property === "Intake") {
          eachPres["Intake_obj"] = object?.obj;
        }
      }
    });

    setPrescription(updatedPrescription);
    setActiveSelect(null);
  };

  useEffect(() => {
    if (activeSelect && headers[activeSelect]?.current) {
      const rect = headers[activeSelect].current.getBoundingClientRect();
      setSelectPosition({
        top: rect.top - 35,
        left: rect.left,
      });
      setSelectOpen(true);
    } else {
      setSelectOpen(false);
    }
  }, [activeSelect]);

  const [newOptionTitle, setNewOptionTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAddNew = async () => {
    if (!newOptionTitle.trim()) return;
    setIsAdding(true);

    try {
      const setting_type = objectMap2[activeSelect];

      const res = await axios.post(`/apiV1/doctor-medicine-setting/`, {
        title: newOptionTitle.trim(),
        setting_type,
        doctor: selectedDoctor,
        status: true,
      });

      if (res) {
        fetchAllOptions();
        handlePropertyChange(objectMap1[activeSelect], res.data?.id, res.data);
        setRefreshMedicineCounter((prev) => prev + 1);
        setActiveSelect(null);
      }

      setNewOptionTitle("");
      setActiveSelect(null);
    } catch (error) {
      console.error("Failed to add new option:", error);
    } finally {
      setIsAdding(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!activeSelect) return;

      const dropdown = document.getElementById("custom-select-dropdown");
      const headerCell = headers[activeSelect]?.current;
      
      // Check if click is on Ant Design dropdown elements
      const isAntDropdown = e.target.closest('.ant-select-dropdown') || 
                           e.target.closest('.ant-select-selector') ||
                           e.target.closest('.ant-select-item') ||
                           e.target.closest('.ant-input') ||
                           e.target.closest('.ant-btn');

      if (
        dropdown &&
        !dropdown.contains(e.target) &&
        headerCell &&
        !headerCell.contains(e.target) &&
        !isAntDropdown
      ) {
        setActiveSelect(null);
        setSelectOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeSelect]);

  const renderSelect = () => {
    if (!activeSelect) return null;

    const options = optionsMap[activeSelect] || [];

    return (
      <div
        id="custom-select-dropdown"
        style={{
          position: "fixed",
          top: `${selectPosition.top}px`,
          left: `${selectPosition.left}px`,
          zIndex: 1000,
          width: 250,
        }}
      >
        <Select
          showSearch
          style={{ width: "100%" }}
          placeholder={`Select ${activeSelect}`}
          open={selectOpen}
          onChange={(e, obj) => {
            handlePropertyChange(objectMap1[activeSelect], e, obj);
          }}
          autoFocus
          popupRender={(menu) => (
            <>
              {menu}
              {(activeSelect === "dosage" ||
                activeSelect === "instruction") && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    padding: 8,
                    borderTop: "1px solid #eee",
                    gap: 8,
                  }}
                >
                  <Input
                    placeholder={`Add new ${activeSelect}`}
                    value={newOptionTitle}
                    onChange={(e) => setNewOptionTitle(e.target.value)}
                    style={{
                      padding: 6,
                      border: "1px solid #d9d9d9",
                      borderRadius: 4,
                    }}
                  />
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    loading={isAdding}
                    onClick={handleAddNew}
                    onMouseDown={(e) => e.preventDefault()}
                    disabled={!newOptionTitle.trim()}
                  >
                    Add {activeSelect}
                  </Button>
                </div>
              )}
            </>
          )}
        >
          {options?.map((option) => (
            <Select.Option
              obj={option.object}
              value={option?.value}
              key={option?.value}
            >
              {option?.label}
            </Select.Option>
          ))}
        </Select>
      </div>
    );
  };

  return (
    <>
      {renderSelect()}

      <thead className="emr-med-table-head">
        <tr className="emr-med-table-head-row">
          <th className="emr-med-table-head-cell" style={{ width: "10%"}}>Type</th>
          <th className="emr-med-table-head-cell" style={{ width: "20%" }}>Drug & Composition</th>

          <th
            ref={headers.dosage}
            onClick={() =>
              setActiveSelect((prev) => (prev === "dosage" ? null : "dosage"))
            }
            className="emr-med-table-head-cell"
            style={{ width: "10%", cursor: "pointer" }}
          >
            Dosage Frequency
          </th>

          <th
            ref={headers.instruction}
            onClick={() =>
              setActiveSelect((prev) =>
                prev === "instruction" ? null : "instruction"
              )
            }
            className="emr-med-table-head-cell"
            style={{ width: "25%", cursor: "pointer" }}
          >
            Instruction
          </th>

          <th
            ref={headers.duration}
            onClick={() =>
              setActiveSelect((prev) =>
                prev === "duration" ? null : "duration"
              )
            }
            className="emr-med-table-head-cell"
            style={{ width: "15%", cursor: "pointer" }}
          >
            Duration
          </th>

          <th
            ref={headers.durationType}
            onClick={() =>
              setActiveSelect((prev) =>
                prev === "durationType" ? null : "durationType"
              )
            }
            className="emr-med-table-head-cell"
            style={{ width: "15%", cursor: "pointer" }}
          >
            Duration Type
          </th>
        </tr>
      </thead>
    </>
  );
};

export default MedicineTableHeader;
