
// import React, { useEffect, useRef, useState } from "react";
// import { useData } from "../../../../context/data-context";
// import { useAuth } from "../../../../context/auth-context";
// import dayjs from "dayjs";
// import { now, diff, format, isAfter, isSame } from "../../../utils/timeProvider";
// import axios from "axios";
// import {
//   Avatar,
//   Button,
//   Col,
//   Empty,
//   Form,
//   Input,
//   Radio,
//   Row,
//   Select,
//   Skeleton,
//   Space,
//   message,
// } from "antd";
// import {
//   CheckCircleOutlined,
//   DownOutlined,
//   SyncOutlined,
//   UpOutlined,
// } from "@ant-design/icons";
// import ExplicitEqueueModal from "../../ExplicitEqueueModal";

// export default function AppointmentForm({
//   patientDetails,
//   closeModal,
//   contact,
//   selectedDoctor,
// }) {
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const [loading, setLoading] = useState(false);
//   const [equeueData, setEqueueData] = useState([]);
//   const [equeueLoading, setEqueueLoading] = useState(false);
//   const [selectedEqueue, setSelectedEqueue] = useState();
//   const {
//     selectedBranch,
//     selectedDoctorDetails,
//     appointmentCounter,
//     equeueLastFetched,
//   } = storedData;
//   const [showAll, setShowAll] = useState(false);
//   const [returningExpired, setReturningExpired] = useState(false);
//   const [showEqueueModal, setShowEqueueModal] = useState(false);
//   const [form] = Form.useForm();

//   useEffect(() => {
//     if (selectedDoctor) {
//       const patientLastAppointment = patientDetails?.last_appointment;
//       if (patientLastAppointment) {
//         const isExpired =
//           diff(dayjs(patientLastAppointment), "day") >
//           selectedDoctor?.returning_expire_duration;
//         setReturningExpired(isExpired);
//       }
//       fetchEqueueInfo({
//         doctor: selectedDoctor?.registration?.doctor,
//         branch: selectedBranch,
//       });
//     }
//   }, [selectedDoctor]);
  
//   const fetchEqueueInfo = (params = {}) => {
//     setEqueueLoading(true);
//     axios
//       .get(`/apiV1/e-queue/`, { params: { ...params } })
//       .then((res) => {
//         setEqueueData(res?.data);
//         setSelectedEqueue(res?.data[0]?.id);
//         dataValue.dispatch({
//           type: "SET_STATE",
//           payload: {
//             key: "equeueLastFetched",
//             value: format("DD/MM/YYYY, h:mm A"),
//           },
//         });
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setEqueueLoading(false);
//       });
//   };

//   const formatExpectedTime = (expectedTime, date) => {
//     const time = dayjs(expectedTime, "HH:mm:ss");
//     const appointmentDate = dayjs(date);
//     const isToday = isSame(appointmentDate, "day");
    
//     // Check if time is within reasonable clinic hours (8 AM to 8 PM)
//     if (time.hour() < 8 || time.hour() >= 20) {
//       // Adjust to clinic working hours (9 AM to 7 PM)
//       const clinicStartTime = dayjs().set('hour', 9).set('minute', 0);
//       const adjustedTime = clinicStartTime.add(time.minute(), 'minute');
//       return adjustedTime.format("hh:mm A");
//     }
    
//     if (isToday && isAfter(time)) {
//       return format("hh:mm A");
//     }
    
//     return time.format("hh:mm A");
//   };

//   const onSubmit = (values) => {
//     // Additional validation for e-queue selection
//     if (equeueData?.length > 0 && !selectedEqueue) {
//       message.error("Please select an e-queue!");
//       return;
//     }
    
//     setLoading(true);
//     let payload = {
//       doctor: selectedDoctor?.registration?.doctor,
//       slot: null,
//       reason: values?.reason,
//       other_reason: values?.other_reason,
//       is_equeue: true,
//       amount: returningExpired
//         ? selectedDoctor?.first_time_charge
//         : values?.is_first_visit
//         ? selectedDoctor?.first_time_charge
//         : selectedDoctor?.returning_charge,
//       branch: selectedBranch,
//       payment_method: "cash",
//       date: equeueData?.find((i) => i.id == selectedEqueue)?.date,
//       appointment_date: equeueData?.find((i) => i.id == selectedEqueue)?.date,
//       patient: patientDetails?.id,
//       is_clinic_booking: true,
//     };
//     axios
//       .post(`apiV1/appointment/`, payload)
//       .then(() => {
//         message.success("Appointment Booked Successfully!");
//         form.resetFields();
//         closeModal();
//         const newAppointmentCounter = appointmentCounter + 1;
//         dataValue.dispatch({
//           type: "SET_STATE",
//           payload: {
//             key: "appointmentCounter",
//             value: newAppointmentCounter,
//           },
//         });
//       })
//       .catch((err) => {
//         console.log({ err });
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };
  
//   const displayedData = showAll ? equeueData : equeueData.slice(0, 2);
  
//   return (
//     <React.Fragment>
//       <Row
//         className="mb-2 p-2 border th-br-5 th-pointer w-100 "
//         justify={"space-between"}
//         align={"middle"}
//         style={{
//           background: "#F0F5FF",
//           border: "1px solid #3F96FE !important",
//         }}
//       >
//         <Space>
//           <Avatar className="mr-2" src={selectedDoctor?.user?.avatar}>
//             {!selectedDoctor?.user?.avatar &&
//               [
//                 selectedDoctor?.user?.name
//                   ?.split(" ")[0]
//                   ?.substring(0, 1)
//                   ?.toUpperCase(),
//                 selectedDoctor?.user?.name
//                   ?.split(" ")[1]
//                   ?.substring(0, 1)
//                   ?.toUpperCase() ?? "",
//               ]?.join("")}
//           </Avatar>
//           <div className="">
//             <div className="">Dr. {selectedDoctor?.registration?.name}</div>
//             <div className="th-12">{selectedDoctor?.user?.contact}</div>
//           </div>
//         </Space>
//       </Row>
//       {returningExpired && (
//         <div className="text-danger">
//           *Note :{" "}
//           <i>
//             The returning consultation period has expired, and the consultation
//             fee will now be the same as the initial consultation fee.
//           </i>
//         </div>
//       )}
//       <Form
//         onFinish={onSubmit}
//         form={form}
//         id="appointmentForm"
//         layout="vertical"
//         className="mt-4"
//       >
//         <Row gutter={24}>
//           <Col md={12}>
//             <Form.Item
//               label="What's The Reason for Your Visit?"
//               name="other_reason"
//               rules={[{ required: true, message: "Reason is required!" }]}
//             >
//               <Input placeholder="Enter reason" className="w-100" />
//             </Form.Item>
//           </Col>
//           <Col md={12}>
//             <Form.Item
//               label="Have the patient seen these Doctors?"
//               name="reason"
//               rules={[{ required: true, message: "Please select an option!" }]}
//             >
//               <Radio.Group>
//                 <Radio value={"general_consultation"}>First Time</Radio>
//                 <Radio value={"follow_up"}>Returning</Radio>
//               </Radio.Group>
//             </Form.Item>
//           </Col>
//         </Row>
//         <Row gutter={24}>
//           <Col md={24}>
//             <Space>
//               <div>
//                 <h5>Select e-Queue</h5>
//                 <p className="m-0 th-12">{`Last fetched on ${equeueLastFetched}`}</p>
//               </div>

//               <Button
//                 size="small"
//                 type="primary"
//                 shape="circle"
//                 onClick={() => {
//                   fetchEqueueInfo({
//                     doctor: selectedDoctor?.registration?.doctor,
//                     branch: selectedBranch,
//                   });
//                 }}
//                 icon={<SyncOutlined spin={equeueLoading} />}
//               />
//             </Space>
//             <div className="mt-1 col-md-12">
//               {equeueLoading ? (
//                 <Skeleton className="mt-3" />
//               ) : equeueData?.length > 0 ? (
//                 <>
//                   <Row gutter={24}>
//                     {displayedData.map((item, index) => {
//                       const isToday = isSame(dayjs(item?.date), "day");
//                       return (
//                         <Col
//                           key={index}
//                           md={12}
//                           className="p-1 mb-1"
//                           onClick={() => setSelectedEqueue(item?.id)}
//                         >
//                           <div
//                             style={{
//                               background:
//                                 selectedEqueue === item?.id
//                                   ? "#F7FFF6"
//                                   : "#fff",
//                               borderLeft:
//                                 selectedEqueue === item?.id &&
//                                 "4px solid #01A400",
//                             }}
//                             className="card p-2 shadow-sm"
//                           >
//                             <div className="th-16">
//                               {isToday
//                                 ? "Today"
//                                 : dayjs(item?.date).format("Do MMM, YYYY")}
//                             </div>
//                             <hr className="m-0" />
//                             <div style={{width: "100%"}} className="mt-2 d-flex align-items-center gap-2">
//                               <div style={{width: "50%"}} className="py-1 px-3 th-26 th-fw-600 card shadow-sm text-danger th-br-10">
//                                 {item?.waiting_no}
//                               </div>
//                               <div className="ml-2" style={{width: "50%"}}>
//                                 <div className="th-fw-400">Waiting Number</div>
//                                 <div className="th-18 th-primary th-fw-500">
//                                   {formatExpectedTime(item?.expected_time, item?.date)}
//                                 </div>
//                               </div>
//                             </div>
//                             <div className="mt-2">
//                               <p className="th-12 m-0">
//                                 *Given Time is approximate can vary by +/-{" "}
//                                 {item?.average_time} Min
//                               </p>
//                             </div>
//                           </div>
//                         </Col>
//                       );
//                     })}
//                   </Row>
//                   {equeueData.length > 2 && (
//                     <div className="text-center mt-2">
//                       <Button
//                         icon={showAll ? <UpOutlined /> : <DownOutlined />}
//                         onClick={() => setShowAll(!showAll)}
//                       >
//                         {showAll ? "Show Less" : "Show More"}
//                       </Button>
//                     </div>
//                   )}
//                 </>
//               ) : (
//                 <div className="mx-auto mt-2">
//                   <Empty description="E-Queues not available for this clinic!" />
//                   <div className="th-12 text-center">
//                     Appointment cannot be booked until e-Queue is not created!
//                   </div>
//                   <div className="text-center mt-2">
//                     <Button
//                       onClick={() => {
//                         setShowEqueueModal(true);
//                       }}
//                       type="primary"
//                     >
//                       Create e-Queue
//                     </Button>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </Col>
//         </Row>
//       </Form>
//       {equeueData?.length > 0 && (
//         <div className="d-flex justify-content-end">
//           <Button
//             form="appointmentForm"
//             loading={loading}
//             htmlType="submit"
//             type="primary"
//           >
//             Submit
//           </Button>
//         </div>
//       )}
//       <ExplicitEqueueModal
//         open={showEqueueModal}
//         onCloseModal={() => {
//           setShowEqueueModal(false);
//         }}
//         preSelectedDoctor={selectedDoctor?.registration?.doctor}
//         callbackFunc={() => {
//           fetchEqueueInfo({
//             doctor: selectedDoctor?.registration?.doctor,
//             branch: selectedBranch,
//           });
//         }}
//       />
//     </React.Fragment>
//   );
// }



import React, { useEffect, useRef, useState } from "react";
import { useData } from "../../../../context/data-context";
import { useAuth } from "../../../../context/auth-context";
import dayjs from "dayjs";
import { now, diff, format, isAfter, isSame } from "../../../utils/timeProvider";
import axios from "axios";
import {
  Avatar,
  Button,
  Col,
  Empty,
  Form,
  Input,
  Radio,
  Row,
  Select,
  Skeleton,
  Space,
  message,
  Tag,
} from "antd";
import {
  CheckCircleOutlined,
  DownOutlined,
  SyncOutlined,
  UpOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import ExplicitEqueueModal from "../../ExplicitEqueueModal";

const { Option } = Select;

export default function AppointmentForm({
  patientDetails,
  closeModal,
  contact,
  selectedDoctor,
}) {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const [loading, setLoading] = useState(false);
  const [equeueData, setEqueueData] = useState([]);
  const [equeueLoading, setEqueueLoading] = useState(false);
  const [selectedEqueue, setSelectedEqueue] = useState();
  const [symptoms, setSymptoms] = useState([]);
  const [symptomsLoading, setSymptomsLoading] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [customSymptoms, setCustomSymptoms] = useState([]);
  const [inputVisible, setInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef(null);
  const {
    selectedBranch,
    selectedDoctorDetails,
    appointmentCounter,
    equeueLastFetched,
  } = storedData;
  const [showAll, setShowAll] = useState(false);
  const [returningExpired, setReturningExpired] = useState(false);
  const [showEqueueModal, setShowEqueueModal] = useState(false);
  const [form] = Form.useForm();

  // Default options that should always appear at the top
  const defaultOptions = [
    { id: 'default-1', symptomes: 'General Consultation' },
    { id: 'default-2', symptomes: 'Follow-up' }
  ];

  useEffect(() => {
    if (selectedDoctor) {
      const patientLastAppointment = patientDetails?.last_appointment;
      if (patientLastAppointment) {
        const isExpired =
          diff(dayjs(patientLastAppointment), "day") >
          selectedDoctor?.returning_expire_duration;
        setReturningExpired(isExpired);
      }
      fetchEqueueInfo({
        doctor: selectedDoctor?.registration?.doctor,
        branch: selectedBranch,
      });
      
      // Fetch symptoms when doctor is selected
      fetchSymptoms();
    }
  }, [selectedDoctor]);

  // Fetch symptoms from API
  const fetchSymptoms = (searchTerm = "") => {
    if (!selectedDoctor?.registration?.doctor) return;
    
    setSymptomsLoading(true);
    axios
      .get(`https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/`, {
        params: {
          frequent: true,
          doctor_id: selectedDoctor.registration.doctor,
          search: searchTerm,
          branch: selectedBranch
        }
      })
      .then((res) => {
        setSymptoms(res?.data || []);
      })
      .catch((err) => {
        console.error("Error fetching symptoms:", err);
        message.error("Failed to load symptoms");
      })
      .finally(() => {
        setSymptomsLoading(false);
      });
  };

  // Add new symptom to the catalog
  const addNewSymptom = async (symptomText) => {
    try {
      const payload = {
        status: true,
        branch: selectedBranch,
        symptomes: symptomText,
        is_diagnosis: false
      };
      
      const response = await axios.post(
        `https://apidemo.welldonehealth.in/apiV1/symptomes-catlog/`, 
        payload
      );
      
      if (response.data) {
        message.success("New symptom added successfully!");
        // Refresh the symptoms list to include the new one
        fetchSymptoms();
        return response.data;
      }
    } catch (err) {
      console.error("Error adding new symptom:", err);
      message.error("Failed to add new symptom");
      throw err;
    }
  };

  // Handle search with debounce
  const handleSearch = (value) => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }
    
    const timeout = setTimeout(() => {
      fetchSymptoms(value);
    }, 500);
    
    setSearchTimeout(timeout);
  };

  // Handle custom symptom input
  const handleInputConfirm = async () => {
    if (inputValue && !symptoms.find(s => s.symptomes === inputValue) && !customSymptoms.includes(inputValue)) {
      try {
        // Add the new symptom to the backend
        const newSymptom = await addNewSymptom(inputValue);
        
        // Set the form value
        form.setFieldValue('other_reason', inputValue);
        
        // Close input
        setInputVisible(false);
        setInputValue("");
      } catch (error) {
        // If adding fails, still allow the custom symptom locally
        setCustomSymptoms([...customSymptoms, inputValue]);
        form.setFieldValue('other_reason', inputValue);
        setInputVisible(false);
        setInputValue("");
      }
    } else {
      setInputVisible(false);
      setInputValue("");
    }
  };

  const showInput = () => {
    setInputVisible(true);
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 100);
  };

  // Alternative solution using mode="tags" - simpler approach
  const handleSelectChange = async (value) => {
    if (value && !symptoms.find(s => s.symptomes === value) && !defaultOptions.find(o => o.symptomes === value)) {
      // This is a custom value not in the options
      try {
        await addNewSymptom(value);
        form.setFieldValue('other_reason', value);
      } catch (error) {
        // Even if API fails, keep the value in the form
        form.setFieldValue('other_reason', value);
      }
    }
  };

  const fetchEqueueInfo = (params = {}) => {
    setEqueueLoading(true);
    axios
      .get(`/apiV1/e-queue/`, { params: { ...params } })
      .then((res) => {
        setEqueueData(res?.data);
        setSelectedEqueue(res?.data[0]?.id);
        dataValue.dispatch({
          type: "SET_STATE",
          payload: {
            key: "equeueLastFetched",
            value: format("DD/MM/YYYY, h:mm A"),
          },
        });
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setEqueueLoading(false);
      });
  };

  const formatExpectedTime = (expectedTime, date) => {
    const time = dayjs(expectedTime, "HH:mm:ss");
    const appointmentDate = dayjs(date);
    const isToday = isSame(appointmentDate, "day");
    
    if (time.hour() < 8 || time.hour() >= 20) {
      const clinicStartTime = dayjs().set('hour', 9).set('minute', 0);
      const adjustedTime = clinicStartTime.add(time.minute(), 'minute');
      return adjustedTime.format("hh:mm A");
    }
    
    if (isToday && isAfter(time)) {
      return format("hh:mm A");
    }
    
    return time.format("hh:mm A");
  };

  const onSubmit = (values) => {
    if (equeueData?.length > 0 && !selectedEqueue) {
      message.error("Please select an e-queue!");
      return;
    }
    
    setLoading(true);
    let payload = {
      doctor: selectedDoctor?.registration?.doctor,
      slot: null,
      reason: values?.reason,
      other_reason: values?.other_reason,
      is_equeue: true,
      amount: returningExpired
        ? selectedDoctor?.first_time_charge
        : values?.is_first_visit
        ? selectedDoctor?.first_time_charge
        : selectedDoctor?.returning_charge,
      branch: selectedBranch,
      payment_method: "cash",
      date: equeueData?.find((i) => i.id == selectedEqueue)?.date,
      appointment_date: equeueData?.find((i) => i.id == selectedEqueue)?.date,
      patient: patientDetails?.id,
      is_clinic_booking: true,
    };
    axios
      .post(`apiV1/appointment/`, payload)
      .then(() => {
        message.success("Appointment Booked Successfully!");
        form.resetFields();
        closeModal();
        const newAppointmentCounter = appointmentCounter + 1;
        dataValue.dispatch({
          type: "SET_STATE",
          payload: {
            key: "appointmentCounter",
            value: newAppointmentCounter,
          },
        });
      })
      .catch((err) => {
        console.log({ err });
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setLoading(false);
      });
  };
  
  const displayedData = showAll ? equeueData : equeueData.slice(0, 2);

  return (
    <React.Fragment>
      <Row
        className="mb-2 p-2 border th-br-5 th-pointer w-100 "
        justify={"space-between"}
        align={"middle"}
        style={{
          background: "#F0F5FF",
          border: "1px solid #3F96FE !important",
        }}
      >
        <Space>
          <Avatar className="mr-2" src={selectedDoctor?.user?.avatar}>
            {!selectedDoctor?.user?.avatar &&
              [
                selectedDoctor?.user?.name
                  ?.split(" ")[0]
                  ?.substring(0, 1)
                  ?.toUpperCase(),
                selectedDoctor?.user?.name
                  ?.split(" ")[1]
                  ?.substring(0, 1)
                  ?.toUpperCase() ?? "",
              ]?.join("")}
          </Avatar>
          <div className="">
            <div className="">Dr. {selectedDoctor?.registration?.name}</div>
            <div className="th-12">{selectedDoctor?.user?.contact}</div>
          </div>
        </Space>
      </Row>
      {returningExpired && (
        <div className="text-danger">
          *Note :{" "}
          <i>
            The returning consultation period has expired, and the consultation
            fee will now be the same as the initial consultation fee.
          </i>
        </div>
      )}
      <Form
        onFinish={onSubmit}
        form={form}
        id="appointmentForm"
        layout="vertical"
        className="mt-4"
      >
        <Row gutter={24}>
          <Col md={12}>
            <Form.Item
              label="What's The Reason for Your Visit?"
              name="other_reason"
              rules={[{ required: false, message: "Reason is required!" }]}
            >
              <Select
                showSearch
                placeholder="Select or type to add new reason..."
                loading={symptomsLoading}
                filterOption={false}
                onSearch={handleSearch}
                onChange={handleSelectChange}
                notFoundContent={null}
                allowClear
                dropdownRender={(menu) => (
                  <>
                    {menu}
                    {inputVisible && (
                      <div style={{ padding: 8 }}>
                        <Input
                          ref={inputRef}
                          placeholder="Type new reason..."
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          onPressEnter={handleInputConfirm}
                          onBlur={handleInputConfirm}
                        />
                      </div>
                    )}
                    {!inputVisible && (
                      <Button
                        type="text"
                        icon={<PlusOutlined />}
                        style={{ width: '100%', textAlign: 'left' }}
                        onClick={showInput}
                      >
                        Add new reason
                      </Button>
                    )}
                  </>
                )}
              >
                {/* Always show default options at the top */}
                {defaultOptions.map((option) => (
                  <Option key={option.id} value={option.symptomes}>
                    {option.symptomes}
                  </Option>
                ))}
                
                {/* Add a divider to separate default options from symptoms */}
                <Option disabled className="select-divider">
                  ───────────
                </Option>
                
                {/* Show symptoms from API */}
                {symptoms.map((symptom) => (
                  <Option key={symptom.id} value={symptom.symptomes}>
                    {symptom.symptomes}
                  </Option>
                ))}
                
                {/* Show custom symptoms */}
                {customSymptoms.map((symptom, index) => (
                  <Option key={`custom-${index}`} value={symptom}>
                    {symptom} (new)
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col md={12}>
            <Form.Item
              label="Have the patient seen these Doctors?"
              name="reason"
              rules={[{ required: false, message: "Please select an option!" }]}
            >
              <Radio.Group>
                <Radio value={"general_consultation"}>First Time</Radio>
                <Radio value={"follow_up"}>Returning</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
        </Row>
        {/* Rest of the component remains the same */}
        <Row gutter={24}>
          <Col md={24}>
            <Space>
              <div>
                <h5>Select e-Queue</h5>
                <p className="m-0 th-12">{`Last fetched on ${equeueLastFetched}`}</p>
              </div>

              <Button
                size="small"
                type="primary"
                shape="circle"
                onClick={() => {
                  fetchEqueueInfo({
                    doctor: selectedDoctor?.registration?.doctor,
                    branch: selectedBranch,
                  });
                }}
                icon={<SyncOutlined spin={equeueLoading} />}
              />
            </Space>
            <div className="mt-1 col-md-12">
              {equeueLoading ? (
                <Skeleton className="mt-3" />
              ) : equeueData?.length > 0 ? (
                <>
                  <Row gutter={24}>
                    {displayedData.map((item, index) => {
                      const isToday = isSame(dayjs(item?.date), "day");
                      return (
                        <Col
                          key={index}
                          md={12}
                          className="p-1 mb-1"
                          onClick={() => setSelectedEqueue(item?.id)}
                        >
                          <div
                            style={{
                              background:
                                selectedEqueue === item?.id
                                  ? "#F7FFF6"
                                  : "#fff",
                              borderLeft:
                                selectedEqueue === item?.id &&
                                "4px solid #01A400",
                            }}
                            className="card p-2 shadow-sm"
                          >
                            <div className="th-16">
                              {isToday
                                ? "Today"
                                : dayjs(item?.date).format("Do MMM, YYYY")}
                            </div>
                            <hr className="m-0" />
                            <div style={{width: "100%"}} className="mt-2 d-flex align-items-center gap-2">
                              <div style={{width: "50%"}} className="py-1 px-3 th-26 th-fw-600 card shadow-sm text-danger th-br-10">
                                {item?.waiting_no}
                              </div>
                              <div className="ml-2" style={{width: "50%"}}>
                                <div className="th-fw-400">Waiting Number</div>
                                <div className="th-18 th-primary th-fw-500">
                                  {formatExpectedTime(item?.expected_time, item?.date)}
                                </div>
                              </div>
                            </div>
                            <div className="mt-2">
                              <p className="th-12 m-0">
                                *Given Time is approximate can vary by +/-{" "}
                                {item?.average_time} Min
                              </p>
                            </div>
                          </div>
                        </Col>
                      );
                    })}
                  </Row>
                  {equeueData.length > 2 && (
                    <div className="text-center mt-2">
                      <Button
                        icon={showAll ? <UpOutlined /> : <DownOutlined />}
                        onClick={() => setShowAll(!showAll)}
                      >
                        {showAll ? "Show Less" : "Show More"}
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="mx-auto mt-2">
                  <Empty description="E-Queues not available for this clinic!" />
                  <div className="th-12 text-center">
                    Appointment cannot be booked until e-Queue is not created!
                  </div>
                  <div className="text-center mt-2">
                    <Button
                      onClick={() => {
                        setShowEqueueModal(true);
                      }}
                      type="primary"
                    >
                      Create e-Queue
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Col>
        </Row>
      </Form>
      {equeueData?.length > 0 && (
        <div className="d-flex justify-content-end">
          <Button
            form="appointmentForm"
            loading={loading}
            htmlType="submit"
            type="primary"
          >
            Submit
          </Button>
        </div>
      )}
      <ExplicitEqueueModal
        open={showEqueueModal}
        onCloseModal={() => {
          setShowEqueueModal(false);
        }}
        preSelectedDoctor={selectedDoctor?.registration?.doctor}
        callbackFunc={() => {
          fetchEqueueInfo({
            doctor: selectedDoctor?.registration?.doctor,
            branch: selectedBranch,
          });
        }}
      />
    </React.Fragment>
  );
}