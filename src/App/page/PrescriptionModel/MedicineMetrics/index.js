
// import {
//   AutoComplete,
//   Button,
//   Divider,
//   Input,
//   InputNumber,
//   Select,
//   Space,
//   Tooltip,
//   message,
// } from "antd";
// import axios from "axios";
// import React, { useEffect, useRef, useState } from "react";
// import { useData } from "../../../../context/data-context";
// import {
//   DeleteOutlined,
//   PlusOutlined,
//   UnorderedListOutlined,
// } from "@ant-design/icons";
// import { Draggable } from "react-beautiful-dnd";
// import { getTimestamp } from "../../../utils/timeProvider";
// const { Option } = Select;

// function MedicineMetrics({
//   medicine,
//   prescription,
//   setPrescription,
//   index,
//   handleRemovePrescrip,
//   providedProps,
//   refreshMedicineCounter,
//   focusOnMedicineSearch = () => {},
// }) {
//   const dataValue = useData();
//   const [routeText, setRouteText] = useState(false);
//   const [routeChoices, setRouteChoices] = useState([]);
//   const [instructionChoices, setInstructionChoices] = useState([]);
//   const [dosageChoices, setDosageChoices] = useState([]);
//   const [dosageFreqSearchInput, setDosageFreqSearchInput] = useState("");
//   const [instructionSearchInput, setInstructionSearchInput] = useState("");

//   // Medicine type options
//   const medicineTypeOptions = ["TAB", "LIQ", "INJ", "OIN", "CAP", "SYR", "DROP", "POWDER", "CREAM", "GEL"];

//   const dosageRef = useRef(null);
//   const instructionRef = useRef(null);
//   const durationRef = useRef(null);
//   const durationTypeRef = useRef(null);
//   const typeRef = useRef(null);

//   // Medicine validation function
//   const isMedicineIncomplete = (medicine) => {
//     const requiredFields = [
//       medicine?.drug_name,
//       medicine?.type,
//       medicine?.frequency,
//       medicine?.Intake,
//       medicine?.durationNumber,
//       medicine?.duration
//     ];
    
//     const filledFields = requiredFields.filter(field => {
//       if (field === null || field === undefined) return false;
//       const stringValue = field.toString().trim();
//       return stringValue.length > 0;
//     });
    
//     return filledFields.length > 0 && filledFields.length < requiredFields.length;
//   };

//   const medicineHasAnyData = (medicine) => {
//     if (!medicine) return false;
    
//     const hasData = Boolean(
//       (medicine.drug_name && medicine.drug_name.toString().trim()) ||
//       (medicine.type && medicine.type.toString().trim()) ||
//       (medicine.frequency && medicine.frequency.toString().trim()) ||
//       (medicine.Intake && medicine.Intake.toString().trim()) ||
//       (medicine.durationNumber && medicine.durationNumber.toString().trim()) ||
//       (medicine.duration && medicine.duration.toString().trim())
//     );
    
//     return hasData;
//   };

//   const shouldShowFieldError = (medicine, fieldValue) => {
//     if (!medicine) return false;
//     if (!medicineHasAnyData(medicine)) return false;
//     if (!fieldValue) return true;
    
//     const stringValue = fieldValue.toString().trim();
//     return stringValue.length === 0;
//   };

//   const errorStyle = {
//     border: '2px solid #ff4d4f',
//     borderRadius: '6px',
//     boxShadow: '0 0 0 2px rgba(255, 77, 79, 0.2)',
//     borderColor: '#ff4d4f'
//   };

//   const [dropdownVisibility, setDropdownVisibility] = useState({
//     type: false,
//     dosage: false,
//     instruction: false,
//     duration: false,
//     durationType: false,
//   });
//   const [loading, setLoading] = useState({
//     dosage: false,
//     instruction: false,
//   });
  
//   useEffect(() => {
//     fetchMedicineSettings();
//     if (!medicine?.type) {
//       setDropdownVisibility((prev) => ({ ...prev, type: true }));
//     } else if (!medicine?.frequency) {
//       setDropdownVisibility((prev) => ({ ...prev, dosage: true }));
//     }
//   }, [refreshMedicineCounter]);

//   // Logic to fetch from Model API with Fallback/Timeout
//   useEffect(() => {
//     const fetchDrugPredictions = async () => {
//       // Only fetch if we have a drug name and fields are currently empty
//       if (!medicine?.drug_name) return;
      
//       // Optional: Don't overwrite if user already filled fields manually
//       // if (medicine.frequency && medicine.Intake) return;

//       // Setup AbortController for timeout
//       const controller = new AbortController();
//       const timeoutId = setTimeout(() => {
//         controller.abort(); // Abort request if it takes too long
//       }, 800); // 800ms Timeout: If API doesn't respond by this time, fallback to existing behavior

//       try {
//         const response = await axios.post(
//           "https://apidemo.welldonehealth.in/apiV1/predict-drug-usage/",
//           {
//             drug_name: medicine.drug_name,
//           },
//           { signal: controller.signal } // Link the abort signal
//         );

//         // If we got here, the API was fast enough (< 800ms)
//         clearTimeout(timeoutId); // Clear the timeout since we succeeded

//         const data = response.data;
//         if (data && data.predicted_usage) {
//           const { intake, frequency, route } = data.predicted_usage;
//           const updatedPrescription = [...prescription];

//           // Helper to update choice lists if item doesn't exist
//           const updateChoiceList = (setter, list, newItem) => {
//             if (newItem && !list.find((item) => item.id === newItem.id)) {
//               setter((prev) => [...prev, newItem]);
//             }
//           };

//           // 1. Handle Frequency (Dosage)
//           if (frequency && !updatedPrescription[index].frequency) {
//             updateChoiceList(setDosageChoices, dosageChoices, frequency);
//             handlePropertyChange(index, "frequency", frequency.id, {
//               obj: frequency,
//             });
//           }

//           // 2. Handle Intake (Instruction)
//           if (intake && !updatedPrescription[index].Intake) {
//             updateChoiceList(setInstructionChoices, instructionChoices, intake);
//             handlePropertyChange(index, "Intake", intake.id, {
//               obj: intake,
//             });
//           }

//           // 3. Handle Route
//           if (route && !updatedPrescription[index].route_of_administration) {
//             updateChoiceList(setRouteChoices, routeChoices, route);
//             handlePropertyChange(index, "route_of_administration", route.id, {
//               obj: route,
//             });
//           }
//         }
//       } catch (error) {
//         if (axios.isCancel(error)) {
//           console.log("Model API took too long - Falling back to manual/default flow");
//           // No action needed here; simply do not update state. 
//           // The UI remains in its current state (Existing Behavior).
//         } else {
//           console.log("Prediction API error:", error);
//         }
//       }

//       // Cleanup
//       return () => {
//         clearTimeout(timeoutId);
//         controller.abort();
//       };
//     };

//     fetchDrugPredictions();
//   }, [medicine?.drug_name]); // Trigger on drug name change
  
//   const handlePropertyChange = (index, property, value, object) => {
//     const updatedPrescription = [...prescription];
//     updatedPrescription[index][property] = value;
//     if (object) {
//       if (property === "route_of_administration") {
//         updatedPrescription[index]["route_obj"] = object?.obj;
//         updatedPrescription[index]["number_of_tablets"] = 1;
//       } else if (property === "frequency") {
//         updatedPrescription[index]["frequency_obj"] = object?.obj;
//       } else if (property === "Intake") {
//         updatedPrescription[index]["Intake_obj"] = object?.obj;
//       }
//     }
//     setPrescription(updatedPrescription);
//   };
  
//   const handleAddNewSetting = (
//     index,
//     property_type,
//     property,
//     parent,
//     description
//   ) => {
//     const { selectedDoctor } = dataValue?.dataState;
//     const updatedPrescription = [...prescription];
//     let value = updatedPrescription[index][property];
//     setLoading({
//       dosage: property_type === "dosage_frequency",
//       instruction: property_type === "instruction",
//     });
//     let formData = new FormData();
//     formData.append("title", value);
//     formData.append("setting_type", property_type);
//     if (property_type === "route_of_administration") {
//       formData.append("description", updatedPrescription[index][description]);
//       formData.append(
//         "description1",
//         updatedPrescription[index]["new_route_sub_type"]
//       );
//     }
//     formData.append("status", true);
//     formData.append("doctor", selectedDoctor);
    
//     axios
//       .post(`/apiV1/doctor-medicine-setting/`, formData)
//       .then((res) => {
//         fetchMedicineSettings(); 
//         updatedPrescription[index][property] = "";
//         updatedPrescription[index][parent] = res.data?.id;
//         if (["frequency", "Intake"].includes(parent)) {
//           updatedPrescription[index][`${parent}_obj`] = res?.data;
//         }
//         if (property_type === "route_of_administration") {
//           updatedPrescription[index][description] = "";
//           updatedPrescription[index]["route_obj"] = res?.data;
//           updatedPrescription[index]["new_route_sub_type"] = "";
//         }
//         setPrescription(updatedPrescription);
//         message.success("Medicine setting added successfully");
//       })
//       .catch((res) => {
//         message.error(
//           res?.response?.data?.message ??
//             "Medicine setting not added successfully"
//         );
//       })
//       .finally(() => {
//         setLoading({
//           dosage: false,
//           instruction: false,
//         });
//       });
//   };
  
//   useEffect(() => {
//     const debounceTimer = setTimeout(() => {
//       if (routeText?.length > 2) {
//         handleRouteSearch(routeText);
//       }
//     }, 300);

//     return () => clearTimeout(debounceTimer);
//   }, [routeText]);

//   useEffect(()=>{
//     focusNextSelectInRow(index, "dosage");
//   }, [])
  
//   const handleRouteSearch = (route) => {
//     const { selectedDoctor } = dataValue?.dataState;
//     axios
//       .get(`/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=route_of_administration&search=${route}`)
//       .then((res) => {
//         setRouteChoices(res.data.results || []);
//       })
//       .catch((err) => console.log(err));
//   };

//   const fetchMedicineSettings = () => {
//     const { selectedDoctor } = dataValue?.dataState;
    
//     // Fetch dosage_frequency settings
//     axios.get(`/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=dosage_frequency`)
//       .then((response) => {
//         setDosageChoices(response.data.results || []);
//       })
//       .catch((err) => console.log(err));
      
//     // Fetch instruction settings
//     axios.get(`/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=instruction`)
//       .then((response) => {
//         setInstructionChoices(response.data.results || []);
//       })
//       .catch((err) => console.log(err));
      
//     // Fetch route_of_administration settings
//     axios.get(`/apiV1/doctor-medicine-setting/?doctor=${selectedDoctor}&setting_type=route_of_administration`)
//       .then((response) => {
//         setRouteChoices(response.data.results || []);
//       })
//       .catch((err) => console.log(err));
//   };

//   const focusNextSelectInRow = (rowIndex, nextSelectType) => {
//     setTimeout(() => {
//       const nextInput = document.querySelector(
//         `[data-row="${rowIndex}"][data-select="${nextSelectType}"] .ant-select-selector .ant-select-selection-search input`
//       );
//       if (nextInput) {
//         nextInput.focus();
//       }
//     }, 150);
//   };

//   return (
//     <tr
//       className=""
//       style={{fontSize: "2rem"}}
//       ref={providedProps.innerRef}
//       {...providedProps.draggableProps}
//       {...providedProps.dragHandleProps}
//     >
//       <td className="th-12 " style={{ width: "10%"}}>
//         <HolderOutlined className="pr-2" />
//         <Select
//           id={`type-select-row-${index}`}
//           data-row={index}
//           data-select="type"
//           ref={typeRef}
//           value={medicine?.type}
//           open={dropdownVisibility.type}
//           onChange={(e) => {
//             handlePropertyChange(index, "type", e);
//             setDropdownVisibility((prev) => ({
//               ...prev,
//               type: false,
//               dosage: true,
//             }));
//             focusNextSelectInRow(index, "dosage");
//           }}
//           onDropdownVisibleChange={(open) => {
//             setDropdownVisibility((prev) => ({
//               ...prev,
//               type: open,
//             }));
//           }}
//           className={shouldShowFieldError(medicine, medicine?.type) ? 'medicine-field-error' : ''}
//           style={{ width: "calc(100%-20px)" }}
//           placeholder="Type"
//         >
//           {medicineTypeOptions.map((type) => (
//             <Option value={type} key={type}>
//                {type}
//             </Option>
//           ))}
//         </Select>
//       </div>
//       <td className="th-12" style={{ width: "20%" }}>
//         <div style={{fontWeight: "bold", fontSize: "1.3em"}}>{medicine?.drug_name}</div>
//         <div
//           className="th-10 truncate-lines"
//           style={{
//             maxWidth: "200px",
//             whiteSpace: "normal",
//           }}
//         >
//           <Tooltip title={medicine?.composition_name}>
//             <span style={{fontSize: '1.2em'}}>{medicine?.composition_name}</span>
//           </Tooltip>
//         </div>
//       </div>
//       <td className="th-12" style={{ color: "#0997FF", width: "10%" }}>
//         <Select
//           id={`dosage-select-row-${index}`}
//           data-row={index}
//           data-select="dosage"
//           ref={dosageRef}
//           showSearch
//           onSearch={(value) => {
//             setDosageFreqSearchInput(value); 
//             handlePropertyChange(index, "new_dosage", value);
//           }}
//           open={dropdownVisibility.dosage}
//           filterOption={(input, option) => {
//             const dosage = dosageChoices.find(d => d.id === option.value);
//             if (!dosage) return false;
//             return dosage.title.toLowerCase().includes(input.toLowerCase());
//           }}
//           onDropdownVisibleChange={(open) => {
//             setDropdownVisibility((prev) => ({
//               ...prev,
//               dosage: open,
//             }));
//           }}
//           value={medicine?.frequency}
//           onChange={(e, obj) => {
//             handlePropertyChange(index, "frequency", e, obj);
//             setDropdownVisibility((prev) => ({
//               ...prev,
//               dosage: false,
//               instruction: true,
//             }));
//             focusNextSelectInRow(index, "instruction");
//           }}
//           className={shouldShowFieldError(medicine, medicine?.frequency) ? 'medicine-field-error' : ''}
//           onKeyDown={(e) => {
//             if (e.key === "Enter" && dosageFreqSearchInput) {
//               const exists = dosageChoices.some(
//                 (item) => item.title.toLowerCase() === dosageFreqSearchInput.toLowerCase()
//               );
//               if (!exists) {
//                 const newId = `temp-${getTimestamp()}`;
//                 const newOption = { id: newId, title: dosageFreqSearchInput };
//                 const newOptionForSelect = {
//                   key: newId,
//                   value: newId,
//                   obj: newOption,
//                 };
//                 setDosageChoices((prev) => [...prev, newOption]);
//                 handlePropertyChange(index, "frequency", newId, newOptionForSelect);
//                 handleAddNewSetting( index, "dosage_frequency", "new_dosage", "frequency")
//                 setDosageFreqSearchInput("");
//                 setDropdownVisibility((prev) => ({
//                   ...prev,
//                   dosage: false,
//                   instruction: true,
//                 }));
//                 focusNextSelectInRow(index, "instruction");
//               }
//             }
//           }}
//           style={{ width: 210 }}
//           dropdownRender={(menu) => (
//             <>
//               {menu}
//               <Divider style={{ margin: "8px 0" }} />
//               <Space className="w-100" direction="vertical">
//                 <Input
//                   placeholder="Please enter dosage"
//                   value={medicine?.new_dosage}
//                   onChange={(e) =>
//                     handlePropertyChange(index, "new_dosage", e.target.value)
//                   }
//                 />
//                 <Button
//                   className="w-100"
//                   icon={<PlusOutlined />}
//                   onClick={(e) =>
//                     handleAddNewSetting(
//                       index,
//                       "dosage_frequency",
//                       "new_dosage",
//                       "frequency"
//                     )
//                   }
//                   loading={loading.dosage}
//                 >
//                   Add item
//                 </Button>
//               </Space>
//             </>
//           )}
//         >
//           {dosageChoices?.map((dosage) => (
//             <Option obj={dosage} value={dosage?.id} key={dosage?.id}>
//               {dosage?.title.split('-').map((part, index, array) => (
//                 <React.Fragment key={index}>
//                   {part}
//                   {index < array.length - 1 && (
//                     <span style={{ 
//                       display: 'inline-block', 
//                       margin: '0 4px', 
//                       fontSize: '1.2em',
//                       fontWeight: 'bold'
//                     }}>—</span>
//                   )}
//                 </React.Fragment>
//               ))}
//             </Option>
//           ))}
//         </Select>
//       </div>
//       <td
//         className="th-12"
//         style={{
//           color: "#0997FF",
//           width: "25%",
//         }}
//       >
//         <Select
//           id={`instruction-select-row-${index}`}
//           data-row={index}
//           data-select="instruction"
//           ref={instructionRef}
//           className={`w-100 ${shouldShowFieldError(medicine, medicine?.Intake) ? 'medicine-field-error' : ''}`}
//           showSearch
//           onSearch={(value) => {
//             setInstructionSearchInput(value);
//             handlePropertyChange(index, "new_instruction", value);
//           }}
//           filterOption={(input, option) => {
//             const instruction = instructionChoices.find(i => i.id === option.value);
//             if (!instruction) return false;
//             return instruction.title.toLowerCase().includes(input.toLowerCase());
//           }}
//           value={medicine?.Intake}
//           open={dropdownVisibility.instruction}
//           onChange={(e, obj) => {
//             handlePropertyChange(index, "Intake", e, obj);
//             setDropdownVisibility((prev) => ({
//               ...prev,
//               instruction: false,
//               duration: true,
//             }));
//             focusNextSelectInRow(index, "duration");
//           }}
//           onDropdownVisibleChange={(open) => {
//             setDropdownVisibility((prev) => ({
//               ...prev,
//               instruction: open,
//             }));

//           }}
//           onKeyDown={(e) => {
//             if (e.key === "Enter" && instructionSearchInput) {
//               const exists = instructionChoices.some(
//                 (item) =>
//                   item.title.toLowerCase() === instructionSearchInput.toLowerCase()
//               );
//               if (!exists) {
//                 const newId = `temp-${getTimestamp()}`;
//                 const newOption = { id: newId, title: instructionSearchInput };
//                 const newOptionForSelect = {
//                   key: newId,
//                   value: newId,
//                   obj: newOption,
//                 };

//                 setInstructionChoices((prev) => [...prev, newOption]);

//                 handlePropertyChange(index, "Intake", newId, newOptionForSelect);
//                 handleAddNewSetting(index, "instruction", "new_instruction", "Intake")
//                 setInstructionSearchInput("");
//                 setDropdownVisibility((prev) => ({
//                   ...prev,
//                   instruction: false,
//                   duration: true,
//                 }));
//                 focusNextSelectInRow(index, "duration");
//               }
//             }
//           }}
//           style={{ width: 120 }}
//           dropdownRender={(menu) => (
//             <>
//               {menu}
//               <div
//                 className="my-2 w-100"
//                 style={{
//                   height: "4px",
//                   background: "#f4f4f4",
//                 }}
//               ></div>
//               <Space className="w-100" direction="vertical">
//                 <Input
//                   placeholder="Add Instruction"
//                   value={medicine?.new_instruction}
//                   onChange={(e) =>
//                     handlePropertyChange(index, "new_instruction", e.target.value)
//                   }
//                 />
//                 <Button
//                   className="w-100"
//                   icon={<PlusOutlined />}
//                   onClick={() =>
//                     handleAddNewSetting(
//                       index,
//                       "instruction",
//                       "new_instruction",
//                       "Intake"
//                     )
//                   }
//                   loading={loading.instruction}
//                 >
//                   Add
//                 </Button>
//               </Space>
//             </>
//           )}
//         >
//           {instructionChoices?.map((instruction) => (
//             <Option obj={instruction} value={instruction?.id} key={instruction?.id}>
//               {instruction?.title}
//             </Option>
//           ))}
//         </Select>

//       </div>
//       <td className="th-12" style={{ color: "#0997FF", width: "10%" }}>
//         <Select
//           id={`duration-select-row-${index}`}
//           data-row={index}
//           data-select="duration"
//           ref={durationRef}
//           className={`w-100 ${shouldShowFieldError(medicine, medicine?.durationNumber) ? 'medicine-field-error' : ''}`}
//           value={medicine?.durationNumber}
//           open={dropdownVisibility.duration}
//           onChange={(e) => {
//             handlePropertyChange(index, "durationNumber", e);
//             setDropdownVisibility((prev) => ({
//               ...prev,
//               duration: false,
//               durationType: true,
//             }));
//             focusNextSelectInRow(index, "durationType");
//           }}
//           onDropdownVisibleChange={(open) => {
//             setDropdownVisibility((prev) => ({
//               ...prev,
//               duration: open,
//             }));
//           }}
//           showSearch
//           optionFilterProp="children"
//           filterOption={(input, option) => {
//             return option?.value?.toString()?.includes(input?.toString());
//           }}
//         >
//           {Array.from({ length: 30 }, (_, index) => index + 1)?.map((each) => (
//             <Select.Option key={each} value={each}>
//               {each}
//             </Select.Option>
//           ))}
//         </Select>
//       </div>
//       <td className="th-12" style={{ color: "#0997FF", width: "10%" }}>
//         <Select
//           id={`duration-type-select-row-${index}`}
//           data-row={index}
//           data-select="durationType"
//           ref={durationTypeRef}
//           className={`w-100 ${shouldShowFieldError(medicine, medicine?.duration) ? 'medicine-field-error' : ''}`}
//           value={medicine?.duration}
//           open={dropdownVisibility.durationType}
//           onChange={(e) => {
//             handlePropertyChange(index, "duration", e);
//             setDropdownVisibility((prev) => ({
//               ...prev,
//               durationType: false,
//             }));
//             focusOnMedicineSearch()
//           }}
//           onDropdownVisibleChange={(open) => {
//             setDropdownVisibility((prev) => ({
//               ...prev,
//               durationType: open,
//             }));
//           }}
//           style={{ width: 120 }}
//         >
//           <Option value="Days(s)">Days(s)</Option>
//           <Option value="Week(s)">Week(s)</Option>
//           <Option value="Month(s)">Month(s)</Option>
//         </Select>
//       </div>
//       <td>
//         <Tooltip title="Delete">
//           <Button
//             shape="square"
//             onClick={() => handleRemovePrescrip(index)}
//             danger
//             icon={<DeleteOutlined />}
//           />
//         </Tooltip>
//       </div>
//     </div>
//   );
// }

// export default MedicineMetrics;


import {
  AutoComplete,
  Button,
  Divider,
  Input,
  InputNumber,
  Select,
  Space,
  Switch,
  Tooltip,
  message,
} from "antd";
import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { useData } from "../../../../context/data-context";
import {
  DeleteOutlined,
  PlusOutlined,
  UnorderedListOutlined,
  PlusCircleOutlined,
  MinusCircleOutlined,
  CalendarOutlined,
  HolderOutlined,
} from "@ant-design/icons";
import { Draggable } from "react-beautiful-dnd";
import { getTimestamp } from "../../../utils/timeProvider";
import { Cross, X } from "lucide-react";
import DateRangePopup from '../components/DateRangePopup';
const { Option } = Select;

function MedicineMetrics({
  medicine,
  prescription,
  setPrescription,
  index,
  handleRemovePrescrip,
  providedProps,
  refreshMedicineCounter,
  focusOnMedicineSearch = () => {},
}) {
  const dataValue = useData();
  const [routeText, setRouteText] = useState(false);
  const [routeChoices, setRouteChoices] = useState([]);
  const [instructionChoices, setInstructionChoices] = useState([]);
  const [dosageChoices, setDosageChoices] = useState([]);
  const [dosageFreqSearchInput, setDosageFreqSearchInput] = useState("");
  const [instructionSearchInput, setInstructionSearchInput] = useState("");
  const [dateRangeModal, setDateRangeModal] = useState({ open: false, stepIndex: null, initialDate: null });

  const medicineTypeOptions = ["TAB", "LIQ", "INJ", "OIN", "CAP", "SYR", "DROP", "POWDER", "CREAM", "GEL"];

  const dosageRef = useRef(null);
  const instructionRef = useRef(null);
  const durationRef = useRef(null);
  const durationTypeRef = useRef(null);
  const typeRef = useRef(null);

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
      (medicine.type && medicine.type.toString().trim()) ||
      (medicine.frequency && medicine.frequency.toString().trim()) ||
      (medicine.Intake && medicine.Intake.toString().trim()) ||
      (medicine.durationNumber && medicine.durationNumber.toString().trim()) ||
      (medicine.duration && medicine.duration.toString().trim())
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

  useEffect(() => {
    const fetchDrugPredictions = async () => {
      if (!medicine?.drug_name) return;
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
      }, 800);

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
          const updatedPrescription = [...prescription];

          const updateChoiceList = (setter, list, newItem) => {
            if (newItem && !list.find((item) => item.id === newItem.id)) {
              setter((prev) => [...prev, newItem]);
            }
          };

          // 1. Handle Frequency (Dosage) - Only update if not already filled (simple check)
          if (frequency && !updatedPrescription[index].frequency) {
            updateChoiceList(setDosageChoices, dosageChoices, frequency);
            handlePropertyChange(index, "frequency", frequency.id, { obj: frequency });
          }

          // 2. Handle Intake (Instruction)
          if (intake && !updatedPrescription[index].Intake) {
            updateChoiceList(setInstructionChoices, instructionChoices, intake);
            handlePropertyChange(index, "Intake", intake.id, { obj: intake });
          }

          // 3. Handle Route
          if (route && !updatedPrescription[index].route_of_administration) {
            updateChoiceList(setRouteChoices, routeChoices, route);
            handlePropertyChange(index, "route_of_administration", route.id, { obj: route });
          }
        }
      } catch (error) {
        if (axios.isCancel(error)) {
          console.log("Model API took too long - Falling back to manual/default flow");
        } else {
          console.log("Prediction API error:", error);
        }
      }

      return () => {
        clearTimeout(timeoutId);
        controller.abort();
      };
    };

    fetchDrugPredictions();
  }, [medicine?.drug_name]); 
  
  const handlePropertyChange = (index, property, value, object, stepIndex = null) => {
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
      const step = updatedPrescription[index].taperingSteps[stepIndex];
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
            frequency: sourceStep.frequency,
            frequency_obj: sourceStep.frequency_obj,
            Intake: sourceStep.Intake,
            Intake_obj: sourceStep.Intake_obj,
            durationNumber: sourceStep.durationNumber,
            duration: sourceStep.duration,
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
      className="med-row"
      ref={providedProps.innerRef}
      {...providedProps.draggableProps}
    >
      {/* 1. Handle */}
      <span className="drag-handle" {...providedProps.dragHandleProps}>
        <HolderOutlined style={{ color: "#9CA3AF", fontSize: 16 }} />
      </span>

      {/* 2. Type */}
      <div className="cell cell-type">
        <Select
          id={`type-select-row-${index}`}
          data-row={index}
          data-select="type"
          data-step="base"
          ref={typeRef}
          value={medicine?.type}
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
          className=""
          style={{ width: "100%"}}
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

      {/* 3. Drug & Composition */}
      <div className="cell cell-drug">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="med-drug-box" style={{ ...(shouldShowFieldError(medicine, medicine?.drug_name) ? { borderColor: '#fca5a5', boxShadow: '0 0 0 1px #fee2e2' } : {}) }}>
            <span className="med-drug-name">{medicine?.drug_name}</span>
            <Tooltip title={medicine?.composition_name}>
              <span className="med-drug-composition">{medicine?.composition_name}</span>
            </Tooltip>
          </div>
          {shouldShowFieldError(medicine, medicine?.drug_name) && (
            <span style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px', marginLeft: '4px' }}>These fields are required</span>
          )}
        </div>
      </div>
      
      {/* 4. Dosage Frequency */}
      <div className="cell cell-dosage">
        <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {stepsToRender.map((step, i) => {
                let freqString = step.data?.frequency || "1-1-1-1";
                if (dosageChoices && dosageChoices.length > 0) {
                    const dosageObj = dosageChoices.find(d => d.id === step.data?.frequency);
                    if (dosageObj) freqString = dosageObj.title;
                }
                const parts = freqString.includes('-') ? freqString.split('-') : [freqString, "1", "1", "1"];
                return (
                    <div key={step.stepIndex ?? 'base'} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {[0, 1, 2, 3].map((idx) => (
                            <Input
                                key={idx}
                                className="dosage-input"
                                style={{ width: '38px', height: '38px', textAlign: 'center', borderRadius: '10px', borderColor: '#E5E7EB', color: '#374151', fontSize: '14px', padding: '0' }}
                                value={parts[idx] || ""}
                                onChange={(e) => {
                                    const newParts = [...parts];
                                    newParts[idx] = e.target.value.replace(/[^0-9]/g, '') || "0";
                                    const newTitle = newParts.join('-');
                                    const existing = dosageChoices?.find(d => d.title === newTitle);
                                    if (existing) {
                                        handlePropertyChange(index, "frequency", existing.id, null, step.stepIndex);
                                    } else {
                                        const newId = `temp-${Date.now()}`;
                                        setDosageChoices(prev => [...(prev || []), { id: newId, title: newTitle }]);
                                        handlePropertyChange(index, "frequency", newId, null, step.stepIndex);
                                    }
                                }}
                            />
                        ))}
                    </div>
                );
            })}
        </Space>
      </div>

      {/* 5. Unit */}
      <div className="cell cell-unit">
        <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {stepsToRender.map((step, i) => (
                <Input 
                   key={step.stepIndex ?? 'base'}
                   style={{ width: "100%", height: '38px', borderRadius: '10px', borderColor: '#E5E7EB', textAlign: 'center' }} 
                   value={step.data?.unit} 
                   onChange={(e) => handlePropertyChange(index, "unit", e.target.value, null, step.stepIndex)} 
                   placeholder="0"
                />
            ))}
        </Space>
      </div>

      {/* 6. Instruction */}
      <div className="cell cell-instruction">
        <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {stepsToRender.map((step, i) => (
                <div key={step.stepIndex ?? 'base'}>
                    <Select
                        data-row={index}
                        data-select="instruction"
                        data-step={getStepKey(step.stepIndex)}
                        showSearch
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
                        value={step.data?.Intake}
                        open={dropdownVisibility.instruction === getStepKey(step.stepIndex)}
                        onChange={(e, obj) => {
                            handlePropertyChange(index, "Intake", e, obj, step.stepIndex);
                            setDropdownVisibility((prev) => ({
                            ...prev,
                            instruction: false,
                            duration: getStepKey(step.stepIndex),
                            }));
                            focusNextSelectInRow(index, "duration", step.stepIndex);
                        }}
                        onDropdownVisibleChange={(open) => {
                            setDropdownVisibility((prev) => ({
                            ...prev,
                            instruction: open ? getStepKey(step.stepIndex) : false,
                            }));
                        }}
                        className="w-100"
                        listHeight={800}
                        popupMatchSelectWidth={false}
                    >
                        {instructionChoices?.map((instruction) => (
                            <Option obj={instruction} value={instruction?.id} key={instruction?.id}>
                            {instruction?.title}
                            </Option>
                        ))}
                    </Select>
                </div>
            ))}
        </Space>
      </div>

      {/* 7. Date Range */}
      <div className="cell cell-daterange">
        <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {stepsToRender.map((step, i) => (
                <Input
                   key={step.stepIndex ?? 'base'}
                   style={{ width: "100%", height: '38px', borderRadius: '10px', borderColor: '#E5E7EB', cursor: 'pointer' }} 
                   value={step.data?.dateRange}
                   placeholder="Set Dates"
                   suffix={<CalendarOutlined style={{ color: "#9ca3af" }} />}
                   readOnly
                   onClick={() => setDateRangeModal({ open: true, stepIndex: step.stepIndex, initialDate: step.data?.dateRange })}
                />
            ))}
        </Space>
      </div>

      {/* 8. Duration */}
      <div className="cell cell-duration">
        <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {stepsToRender.map((step, i) => {
                const isDurationError = shouldShowFieldError(medicine, step.data?.durationNumber);
                return (
                 <div key={step.stepIndex ?? 'base'} style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', gap: "4px", ...(isDurationError ? { border: '1px solid #fca5a5', borderRadius: '10px', boxShadow: '0 0 0 1px #fee2e2' } : {}) }}>
                      <Select
                          data-row={index}
                          data-select="duration"
                          data-step={getStepKey(step.stepIndex)}
                          style={{ width: "50%" }}
                          value={step.data?.durationNumber}
                          onChange={(e) => {
                              handlePropertyChange(index, "durationNumber", e, null, step.stepIndex);
                              focusNextSelectInRow(index, "durationType", step.stepIndex);
                          }}
                          bordered={!isDurationError}
                          listHeight={800}
                          popupMatchSelectWidth={false}
                      >
                          {Array.from({ length: 30 }, (_, index) => index + 1)?.map((each) => (
                              <Option key={each} value={each}>{each}</Option>
                          ))}
                      </Select>
                      <Select
                          data-row={index}
                          data-select="durationType"
                          data-step={getStepKey(step.stepIndex)}
                          style={{ width: "50%", minWidth: '60px' }}
                          value={step.data?.duration || "Days"}
                          onChange={(e) => {
                              handlePropertyChange(index, "duration", e, null, step.stepIndex);
                          }}
                          bordered={!isDurationError}
                          listHeight={800}
                          popupMatchSelectWidth={false}
                      >
                          <Option value="Days(s)">Days</Option>
                          <Option value="Week(s)">Wks</Option>
                          <Option value="Month(s)">Mos</Option>
                      </Select>
                  </div>
                  {isDurationError && (
                      <span style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px', marginLeft: '4px', whiteSpace: 'nowrap' }}>This field is required</span>
                  )}
                 </div>
                );
            })}
        </Space>
      </div>

      {/* 9. Quantity */}
      <div className="cell cell-quantity">
        <Space direction="vertical" style={{ width: '100%' }} size={4}>
            {stepsToRender.map((step, i) => (
                <Input 
                   key={step.stepIndex ?? 'base'}
                   style={{  width: "100%", height: '38px', borderRadius: '10px', borderColor: '#E5E7EB', textAlign: 'center' }} 
                   value={step.data?.quantity} 
                   onChange={(e) => handlePropertyChange(index, "quantity", e.target.value, null, step.stepIndex)} 
                   placeholder="1"
                />
            ))}
        </Space>
      </div>

      {/* 10. Actions */}
      <div className="cell cell-actions">
        <Space direction="horizontal" size={8} style={{ display: 'flex', justifyContent: 'center', height: '38px', alignItems: 'center' }}>
            <Button
                type="text"
                danger
                onClick={() => handleRemovePrescrip(index)}
                icon={<DeleteOutlined style={{ fontSize: '18px', color: '#ef4444' }} />}
                style={{ padding: '0', minWidth: '24px', height: '24px', border: 'none', background: 'transparent' }}
            />
            {medicine.isTapering ? (
                <Button 
                    type="text" 
                    onClick={() => handleAddTaperStep(index)} 
                    icon={<PlusOutlined style={{ color: '#3b82f6', fontSize: '18px' }} />} 
                    style={{ padding: '0', minWidth: '24px', height: '24px', border: 'none', background: 'transparent' }}
                />
            ) : (
                <Button 
                    type="text" 
                    onClick={() => handleToggleTapering(index)} 
                    icon={<PlusOutlined style={{ color: '#3b82f6', fontSize: '18px' }} />} 
                    style={{ padding: '0', minWidth: '24px', height: '24px', border: 'none', background: 'transparent' }}
                />
            )}
        </Space>
      </div>
      
      <DateRangePopup
        open={dateRangeModal.open}
        initialDate={dateRangeModal.initialDate}
        onCancel={() => setDateRangeModal({ open: false, stepIndex: null, initialDate: null })}
        onSave={(dateString) => {
          handlePropertyChange(index, "dateRange", dateString, null, dateRangeModal.stepIndex);
          setDateRangeModal({ open: false, stepIndex: null, initialDate: null });
        }}
      />
    </div>
  );
}

export default MedicineMetrics;
