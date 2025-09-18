// import {
//   CalendarOutlined,
//   LeftOutlined,
//   MenuFoldOutlined,
//   MenuUnfoldOutlined,
//   ReloadOutlined,
//   RightOutlined,
//   SearchOutlined,
//   YoutubeFilled,
// } from "@ant-design/icons";
// import { Badge, Button, DatePicker, Segmented, Space, message, Input } from "antd";
// import dayjs from "dayjs";
// import { now, createDayjs, diff } from "../../utils/timeProvider";
// import React, { useEffect, useState, useMemo } from "react";
// import ClickBell from "../../assest/images/click_bell.svg";
// import EqueueVector from "../../assest/images/queue_vector.png";
// import ArrowVector from "../../assest/images/arrow.png";
// import { useData } from "../../../context/data-context";
// import axios from "axios";
// import PatientSkeleton from "./PatientSkeleton";
// import PatientList from "./PatientList";
// import PatientDetails from "./PatientDetails";
// import { useLocation, useNavigate } from "react-router-dom";
// import { useAuth } from "../../../context/auth-context";
// import DoctorOnly from "../DoctorOnly";

// function PatientProfile() {
//   const authData = useAuth();
//   const currUserData = authData?.currUser;

//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const location = useLocation();
//   const {
//     todaysEqueueCreated,
//     selectedDoctor,
//     selectedDoctorDetails,
//     appointmentCounter,
//   } = storedData;
//   const [selectedDate, setSelectedDate] = useState(
//     now()
//   );
//   const [selectedTab, setSelectedTab] = useState(
//     location?.state?.selectedTab ?? "Queue"
//   );
//   const [queueData, setQueueData] = useState([]);
//   const [inQueue, setInQueue] = useState([]);
//   const [recent, setRecent] = useState([]);
//   const [delay, setDelay] = useState([]);
//   const [queueLoading, setQueueLoading] = useState(true);
//   const [collapsed, setCollapsed] = useState(false);
//   const [selectedPatient, setSelectedPatient] = useState();
//   const [prescriptionHistory, setPrescriptionHistory] = useState([]);
//   const [fileHistory, setFileHistory] = useState([]);
//   const [vitalTrends, setVitalTrends] = useState([]);
//   const [extraFileList, setExtraFileList] = useState([]);
//   const [extraFileId, setExtraFileId] = useState();
//   const [searchQuery, setSearchQuery] = useState("");
//   const navigate = useNavigate();

//   // URL helper: update query parameters while keeping others intact
//   const updateURLParams = (params) => {
//     const searchParams = new URLSearchParams(location.search);
//     Object.keys(params).forEach((key) => {
//       if (params[key] !== undefined && params[key] !== null) {
//         searchParams.set(key, params[key]);
//       } else {
//         searchParams.delete(key);
//       }
//     });
//     navigate(`${location.pathname}?${searchParams.toString()}`, {
//       replace: true,
//     });
//   };

//   // Filter patients based on search query
//   const getFilteredPatientList = useMemo(() => {
//     const currentList = selectedTab === "Queue" 
//       ? inQueue 
//       : selectedTab === "Recent" 
//         ? recent 
//         : delay;

//     if (!searchQuery.trim()) {
//       return currentList;
//     }

//     const query = searchQuery.toLowerCase().trim();
    
//     return currentList.filter((patient) => {
//       // Combine first name, middle name, and last name for comprehensive search
//       const fullName = [
//         patient?.patient__first_name || "",
//         patient?.patient__middle_name || "",
//         patient?.patient__last_name || ""
//       ].join(" ").toLowerCase();

//       const firstName = (patient?.patient__first_name || "").toLowerCase();
//       const middleName = (patient?.patient__middle_name || "").toLowerCase();
//       const lastName = (patient?.patient__last_name || "").toLowerCase();
      
//       const appointmentNumber = (patient?.appointment_number || "").toString().toLowerCase();

//       const contactNumber = (patient?.patient__contact || "").toString().toLowerCase();

//       return (
//         fullName.includes(query) ||
//         firstName.includes(query) ||
//         middleName.includes(query) ||
//         lastName.includes(query) ||
//         appointmentNumber.includes(query) ||
//         contactNumber.includes(query)
//       );
//     });
//   }, [inQueue, recent, delay, selectedTab, searchQuery]);

//   // Handle search input change
//   const handleSearchChange = (e) => {
//     const value = e.target.value;
//     setSearchQuery(value);
    
//     // Clear selected patient when searching to avoid confusion
//     if (value.trim()) {
//       setSelectedPatient(null);
//       // Clear patient ID from URL when searching
//       const searchParams = new URLSearchParams(location.search);
//       searchParams.delete("patientId");
//       navigate(`${location.pathname}?${searchParams.toString()}`, {
//         replace: true,
//       });
//     }
//   };

//   // Handle search submit (when user presses Enter or clicks search)
//   const handleSearch = (value) => {
//     setSearchQuery(value);
    
//     // Auto-select first result if available
//     const filteredResults = getFilteredPatientList;
//     if (filteredResults.length > 0 && !selectedPatient) {
//       const firstResult = filteredResults[0];
//       if (!firstResult?.is_cancelled) {
//         setCollapsed(false);
//         handleSelectPatient(firstResult);
//       }
//     }
//   };

//   // Clear search
//   const handleClearSearch = () => {
//     setSearchQuery("");
//   };

//   // Read initial values from URL if available
//   useEffect(() => {
//     const searchParams = new URLSearchParams(location.search);
//     const urlTab = searchParams.get("selectedTab");
//     if (urlTab) {
//       setSelectedTab(urlTab);
//       fetchQueue({
//         date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         doctor: selectedDoctor,
//       });
//     }
//   }, [location.search]);

//   useEffect(() => {
//     const { selectedTab, patientId } = location?.state ?? {};
//     if (!!selectedTab && !!patientId) {
//       updateURLParams({ selectedTab, patientId });
//     }
//   }, [location.state]);

//   useEffect(() => {
//     if (selectedDate)
//       fetchQueue({
//         date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//         doctor: selectedDoctor,
//       });
//   }, [selectedDate, appointmentCounter]);

//   // FETCH EQUEUE DATA
//   const fetchQueue = (params = {}) => {
//     setQueueLoading(true);
//     axios
//       .get(`/apiV1/appointment-received/`, {
//         params: { ...params },
//       })
//       .then((res) => {
//         setQueueData(res.data);
//         let in_queue = [
//           ...res.data?.accepted?.filter((e) => !e.is_prescription_generated),
//           ...res.data?.equeue,
//         ];
//         setInQueue([...in_queue]);
//         const searchParams = new URLSearchParams(location.search);
//         const urlPatientId = searchParams.get("patientId");
//         if (selectedTab === "Queue") {
//           let selectedDetail;

//           if (urlPatientId) {
//             selectedDetail = in_queue.find(
//               (patient) => String(patient.patient) === urlPatientId
//             );
//           }
//           // If no valid patient found in URL or no patientId provided, select the first one if available and not cancelled
//           if (
//             !selectedDetail &&
//             in_queue?.length > 0 &&
//             !in_queue[0]?.is_cancelled
//           ) {
//             selectedDetail = in_queue[0];
//           }
//           if (selectedDetail) {
//             setCollapsed(false);
//             handleSelectPatient(selectedDetail);
//           }
//         }
//         const recentList = res?.data?.accepted?.filter(
//           (e) => e.is_prescription_generated
//         );
//         if (selectedTab == "Recent") {
//           let selectedDetail;

//           if (urlPatientId) {
//             selectedDetail = recentList?.find(
//               (patient) => String(patient.patient) === urlPatientId
//             );
//           }
//           // If no valid patient found in URL or no patientId provided, select the first one if available and not cancelled
//           if (
//             !selectedDetail &&
//             in_queue?.length > 0 &&
//             !recentList[0]?.is_cancelled
//           ) {
//             selectedDetail = recentList[0];
//           }
//           if (selectedDetail) {
//             setCollapsed(false);
//             handleSelectPatient(selectedDetail);
//           }
//         }
//         setRecent(recentList);
//         setDelay([...res?.data?.delayed]);
//       })
//       .catch((error) => {
//         console.log(error, error?.response?.data?.message);
//       })
//       .finally(() => setQueueLoading(false));
//   };

//   function fetchPrescriptionHistory(params = {}) {
//     axios
//       .get(`apiV1/prescription/`, { params: { ...params } })
//       .then((res) => {
//         setPrescriptionHistory(res?.data);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something Went Wrong!");
//         console.log(err);
//       });
//   }
//   function fetchPatientTrends(params = {}) {
//     axios
//       .get(`apiV1/patient-trends/`, { params: { ...params } })
//       .then((res) => {
//         console.log("Response from apiV1/patient-trends/", res);
//         let data = res.data;
//         let files = [];
//         let vitals = {};
//         for (let i = 0; i < data.length; i++) {
//           if (data[i]?.files?.length > 0) {
//             let fileList = data[i]?.files;
//             for (let j = 0; j < fileList.length; j++) {
//               files.push({
//                 file: fileList[j],
//                 date: data[i]?.date,
//               });
//             }
//           }
//         }
//         const groupedData = {};
//         data?.forEach((entry) => {
//           const date = entry.date;

//           if (!groupedData[date] && entry?.vitals) {
//             groupedData[date] = {};
//             groupedData[date] = { ...entry?.vitals };
//           }
//         });
//         setFileHistory(files);
//         setVitalTrends(groupedData);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something Went Wrong!");
//         console.log(err);
//       });
//   }
//   function fetchExtraFiles(params = {}) {
//     axios
//       .get(`apiV1/electronics-health-record/`, { params: { ...params } })
//       .then((res) => {
//         setExtraFileId(res?.data[0]?.id);
//         setExtraFileList((prev) => res?.data[0]?.files ?? []);
//       })
//       .catch((err) => {
//         console.error(err);
//       });
//   }

//   function handleCanvas(details) {
//     navigate("/canvas", {
//       state: {
//         ...details,
//         appointment_id: selectedPatient?.id,
//         patient_id: selectedPatient?.patient,
//         appointment_number: selectedPatient?.appointment_number,
//         filter_date: dayjs(selectedDate).format("YYYY-MM-DD"),
//         patientName: [
//           selectedPatient?.patient__first_name,
//           selectedPatient?.patient__last_name,
//         ]?.join(" "),
//         patientList: inQueue,
//       },
//     });
//   }

//   function handleNewCase(templateDetails) {
//     let data = selectedPatient;
//     let obj = {
//       appointment_id: data?.id,
//       appointment_number: data?.appointment_number,
//       id: data?.patient,
//       contact: data?.patient__contact,
//       first_name: data?.patient__first_name,
//       last_name: data?.patient__last_name,
//       middle_name: data?.patient__middle_name,
//       gender: data?.patient__gender,
//       age: data?.patient__age,
//       dob: data?.patient__dob,
//       blood_group: data?.patient__blood_group,
//       weight: data?.patient__weight,
//       high_bp: data?.patient__high_bp,
//       low_bp: data?.patient__low_bp,
//       temperature: data?.patient__temperature,
//       pulse: data?.patient__pulse,
//       respiratory_rate: data?.patient__respiratory_rate,
//       height: data?.patient__height,
//       height_unit: data?.patient__height_unit,
//       menstrual: data?.patient__menstrual,
//       glucose_level: data?.patient__glucose_level,
//       blood_group: data?.patient__blood_group,
//       allergy: data?.patient__allergy,
//       medical_history: data?.patient__medical_history,
//       referred_by: data?.patient__referred_by,
//       prefix: data?.patient__prefix,
//       avatar: data?.patient__avatar,
//     };

//     if (templateDetails) {
//       obj.template = templateDetails;
//     }

//     // Store in session storage before navigating
//     sessionStorage.setItem("patientData", JSON.stringify(obj));
//     sessionStorage.setItem(
//       "appointmentDetails",
//       JSON.stringify(selectedPatient)
//     );
//     sessionStorage.setItem(
//       "filterDate",
//       dayjs(selectedDate).format("YYYY-MM-DD")
//     );

//     navigate(`/prescription`, {
//       state: {
//         patient: obj,
//         filter_date: dayjs(selectedDate).format("YYYY-MM-DD"),
//         appointmentDetails: selectedPatient,
//       },
//     });
//   }

//   function handleSelectTemplate(template) {
//     handleNewCase(template);
//   }

//   const handleSelectPatient = (details) => {
//     navigate(`${location.pathname}?patientId=${details.patient}`, {
//       replace: true,
//     });
//     updateURLParams({ patientId: details.patient });
//     setSelectedPatient(details);
//     fetchPrescriptionHistory({
//       patient: details?.patient,
//       doctor: selectedDoctor,
//     });
//     fetchPatientTrends({
//       patient_id: details?.patient,
//     });
//     fetchExtraFiles({
//       patient: details?.patient,
//     });
//   };

//   if (currUserData?.roles?.id == 8) {
//     return <DoctorOnly />;
//   }
//   return (
//     <div
//       className="d-flex w-100 overflow-hidden "
//       style={{ overflowY: "hidden" }}
//     >
//       <div className="" style={{ width: collapsed ? "90px" : "450px" }}>
//         <div
//           className="th-br-8"
//           style={{
//             background: "#F5F5F5",
//             border: "1px solid #e5e2e2",
//           }}
//         >

//           <div
//             className="px-3 py-2 th-bg-primary text-center th-pointer"
//             style={{ borderRadius: "8px 8px 0px 0px" }}
//             onClick={() => {
//               setCollapsed((prev) => !prev);
//             }}
//           >
//             <Button
//               type="text"
//               icon={
//                 collapsed ? (
//                   <MenuUnfoldOutlined className="text-white th-20" />
//                 ) : (
//                   <MenuFoldOutlined className="text-white th-20" />
//                 )
//               }
//               className="p-0"
//             />
//           </div>

//           {collapsed ? (
//             <div className="text-center p-2 ">
//               <CalendarOutlined className=" th-20" />
//               <p className="m-0 th-10">{selectedDate.format("DD MMM YYYY")}</p>
//             </div>
//           ) : (
//             <Space className="w-100 justify-content-between p-2">
//               <Button
//                 shape="circle"
//                 type="primary"
//                 size="small"
//                 icon={<LeftOutlined />}
//                 disabled={!selectedDate}
//                 onClick={() => {
//                   setSelectedDate(dayjs(selectedDate).subtract(1, "days"));
//                   setSelectedPatient(null);
//                 }}
//               />
//               <DatePicker
//                 value={selectedDate}
//                 onChange={(e) => {
//                   setSelectedDate(e);
//                   setSelectedPatient(null);
//                 }}
//                 style={{ minWidth: "170px" }}
//                 format={"DD MMMM YYYY"}
//                 size="large"
//                 className="text-center"
//                 variant="borderless"
//                 suffixIcon={null}
//               />
//               <Button
//                 shape="circle"
//                 type="primary"
//                 size="small"
//                 disabled={!selectedDate}
//                 icon={<RightOutlined />}
//                 onClick={() => {
//                   setSelectedDate(dayjs(selectedDate).add(1, "days"));
//                   setSelectedPatient(null);
//                 }}
//               />
//             </Space>
//           )}
//         </div>
//         <div
//           className="mt-3 th-br-8 d-flex flex-column position-relative"
//           style={{
//             border: "1px solid #e5e2e2",
//           }}
//         >
//           {!collapsed && (
//             <Button
//               className="position-absolute"
//               shape="circle"
//               type="primary"
//               size="small"
//               icon={<ReloadOutlined spin={queueLoading} />}
//               onClick={() => {
//                 fetchQueue({
//                   date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//                   date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//                   doctor: selectedDoctor,
//                 });
//               }}
//               style={{ top: 15, right: 15, zIndex: 2 }}
//             />
//           )}
//           {collapsed ? (
//             <Segmented
//               options={[
//                 {
//                   label:
//                     selectedTab == "Queue" ? (
//                       <Badge
//                         size="small"
//                         offset={[-3, -2]}
//                         count={getFilteredPatientList?.length}
//                       >
//                         <span className="th-16">{selectedTab}</span>
//                       </Badge>
//                     ) : (
//                       selectedTab
//                     ),
//                   value: selectedTab,
//                 },
//               ]}
//               className="w-100 px-2 py-2  "
//               value={selectedTab}
//               size="large"
//             />
//           ) : (
//             <Segmented
//               options={[
//                 {
//                   label: (
//                     <Badge size="small" count={selectedTab === "Queue" ? getFilteredPatientList?.length : inQueue?.length}>
//                       <span className="th-16">Queue</span>
//                     </Badge>
//                   ),
//                   value: `Queue`,
//                 },
//                 "Recent",
//                 "Delay",
//               ]}
//               className="w-100 px-2 py-2  "
//               onChange={(value) => {
//                 setSelectedTab(value);
//                 setSelectedPatient(null);
//                 setSearchQuery(""); // Clear search when changing tabs
//                 const searchParams = new URLSearchParams(location.search);
//                 searchParams.delete("patientId");
//                 searchParams.set("selectedTab", value);
//                 navigate(`${location.pathname}?${searchParams.toString()}`, {
//                   replace: true,
//                 });
//               }}
//               value={selectedTab}
//               size="large"
//             />
//           )}
//           {!collapsed && (
//             <div className="px-2 pt-2">
//               <Input
//                 placeholder="Search by name, appointment, or contact"
//                 prefix={<SearchOutlined />}
//                 allowClear
//                 value={searchQuery}
//                 size="middle"
//                 onSearch={handleSearch}
//                 onChange={handleSearchChange}
//                 onClear={handleClearSearch}
//                 style={{
//                   marginBottom: 8
//                 }}
//               />
//               {/* Show search results count */}
//               {searchQuery.trim() && (
//                 <div className="px-1 pb-2">
//                   <small className="text-muted">
//                     {getFilteredPatientList.length} result{getFilteredPatientList.length !== 1 ? 's' : ''} found
//                   </small>
//                 </div>
//               )}
//             </div>
//           )}
//           <div className="px-2 pb-2 " style={{ height: "calc(100vh - 280px)" }}>
//             {queueLoading ? (
//               <>
//                 {Array.from({ length: 4 }, (_, index) => index + 1)?.map(
//                   (each, ind) => {
//                     return <PatientSkeleton key={ind} />;
//                   }
//                 )}
//               </>
//             ) : getFilteredPatientList.length === 0 && searchQuery.trim() ? (
//               // No search results
//               <div className="mt-4 text-center">
//                 <div className="th-16 text-muted">
//                   No patients found matching "{searchQuery}"
//                 </div>
//                 <Button 
//                   type="link" 
//                   onClick={handleClearSearch}
//                   className="mt-2"
//                 >
//                   Clear search
//                 </Button>
//               </div>
//             ) : queueData?.accepted_count == 0 &&
//               queueData?.delayed_count == 0 &&
//               queueData?.equeue_count == 0 ? (
//               <div className="mt-4  text-center d-flex flex-column justify-content-between">
//                 {!collapsed &&
//                   <div className=" th-16">
//                     Call the patient into the cabin for consultation and treatment.
//                   </div>
//                 }
//                 <img
//                   src={ClickBell}
//                   height={100}
//                   alt="clickBell"
//                   className=""
//                 />
//                 <div className=" th-16">Ring the bell at reception.</div>
//               </div>
//             ) : (
//               <PatientList
//                 list={getFilteredPatientList}
//                 selectedTab={selectedTab}
//                 selectedPatient={selectedPatient}
//                 setSelectedPatient={handleSelectPatient}
//                 collapsed={collapsed}
//                 setCollapsed={setCollapsed}
//               />
//             )}
//           </div>
//         </div>
//       </div>
//       <div className="h-100 ml-3"
//         style={{
//           width: "calc(100% - 106px)",
//         }}
//       >
//         {selectedPatient ? (
//           <PatientDetails
//             details={selectedPatient}
//             fetchQueue={() => {
//               fetchQueue({
//                 date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//                 date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//                 doctor: selectedDoctor,
//               });
//             }}
//             prescriptionHistory={prescriptionHistory}
//             vitalTrends={vitalTrends}
//             fileHistory={fileHistory}
//             extraFileList={extraFileList}
//             extraFileId={extraFileId}
//             handleNewCase={handleNewCase}
//             handleCanvas={handleCanvas}
//             handleSelectTemplate={handleSelectTemplate}
//             fetchExtraFiles={() => {
//               fetchExtraFiles({
//                 patient: selectedPatient?.patient,
//               });
//             }}
//           />
//         ) : (
//           <div className="d-flex flex-column justify-content-between align-items-center ">
//             <div className="w-100 d-flex justify-content-end pr-2 my-1 ">
//               <a
//                 href="https://www.youtube.com/watch?v=MYh30HDc8uc"
//                 target="__blank"
//                 className=""
//               >
//                 <YoutubeFilled className="mx-1" style={{ color: "#FE0000" }} />
//                 Need Help?
//               </a>
//             </div>
//             <div className="text-center">
//               <h3 className="th-primary th-fw-600 ">
//                 Welcome to Welldone, Dr.{" "}
//                 {[
//                   selectedDoctorDetails?.first_name ?? "",
//                   selectedDoctorDetails?.middle_name ?? "",
//                   selectedDoctorDetails?.last_name ?? "",
//                 ]?.join(" ")}
//               </h3>
//               <div className="mt-2 th-16">
//                 <p>
//                   Start by adding patients to the queue or searching for your
//                   patients on the left sidebar
//                 </p>
//               </div>
//             </div>
//             <img src={EqueueVector} height={400} alt="equeue" />
//             {diff(selectedDate, "days") === 0 && (
//               <Space className="mt-3">
//                 {!todaysEqueueCreated && (
//                   <>
//                     <Button
//                       onClick={() => {
//                         dataValue.dispatch({
//                           type: "SET_STATE",
//                           payload: {
//                             key: "openEqueueModal",
//                             value: true,
//                           },
//                         });
//                       }}
//                       type="primary"
//                     >
//                       Create eQueue
//                     </Button>
//                     <img className="mx-3" width={80} src={ArrowVector} />
//                   </>
//                 )}
//                 {queueData?.accepted_count == 0 &&
//                   queueData?.delayed_count == 0 &&
//                   queueData?.equeue_count == 0 && (
//                     <Button
//                       onClick={() => {
//                         dataValue.dispatch({
//                           type: "SET_STATE",
//                           payload: {
//                             key: "openAppointmentModal",
//                             value: true,
//                           },
//                         });
//                       }}
//                       type="primary"
//                     >
//                       Add Patient
//                     </Button>
//                   )}
//               </Space>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default PatientProfile;


import {
  CalendarOutlined,
  LeftOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ReloadOutlined,
  RightOutlined,
  SearchOutlined,
  YoutubeFilled,
} from "@ant-design/icons";
import { Badge, Button, DatePicker, Segmented, Space, message, Input } from "antd";
import dayjs from "dayjs";
import { now, createDayjs, diff } from "../../utils/timeProvider";
import React, { useEffect, useState, useMemo } from "react";
import ClickBell from "../../assest/images/click_bell.svg";
import EqueueVector from "../../assest/images/queue_vector.png";
import ArrowVector from "../../assest/images/arrow.png";
import { useData } from "../../../context/data-context";
import axios from "axios";
import PatientSkeleton from "./PatientSkeleton";
import PatientList from "./PatientList";
import PatientDetails from "./PatientDetails";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/auth-context";
import DoctorOnly from "../DoctorOnly";

function PatientProfile() {
  const authData = useAuth();
  const currUserData = authData?.currUser;

  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const location = useLocation();
  const {
    todaysEqueueCreated,
    selectedDoctor,
    selectedDoctorDetails,
    appointmentCounter,
  } = storedData;
  const [selectedDate, setSelectedDate] = useState(
    now()
  );
  const [selectedTab, setSelectedTab] = useState(
    location?.state?.selectedTab ?? "Queue"
  );
  const [queueData, setQueueData] = useState([]);
  const [inQueue, setInQueue] = useState([]);
  const [recent, setRecent] = useState([]);
  const [delay, setDelay] = useState([]);
  const [queueLoading, setQueueLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState();
  const [prescriptionHistory, setPrescriptionHistory] = useState([]);
  const [fileHistory, setFileHistory] = useState([]);
  const [vitalTrends, setVitalTrends] = useState([]);
  const [extraFileList, setExtraFileList] = useState([]);
  const [extraFileId, setExtraFileId] = useState();
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  // Function to delete old drafts from localStorage
  const deleteOldLocalStorageDrafts = () => {
    const today = dayjs().format('YYYY-MM-DD');
    const doctorId = dataValue?.dataState?.selectedDoctor;
    if (!doctorId) return;

    // Get all keys in localStorage
    const keys = Object.keys(localStorage);
    
    // Filter keys that are prescription drafts for the current doctor
    const draftKeys = keys.filter(key => key.startsWith(`prescription_draft_${doctorId}_`));
    
    draftKeys.forEach(key => {
      // Extract the date part from the key: format is `prescription_draft_${doctorId}_${patientId}_${date}`
      const parts = key.split('_');
      if (parts.length >= 4) {
        const datePart = parts[parts.length - 1]; // The last part is the date
        // Check if the date is before today
        if (dayjs(datePart).isBefore(today, 'day')) {
          localStorage.removeItem(key);
          console.log(`Deleted old draft from localStorage: ${key}`);
        }
      }
    });
  };

  // Function to delete old drafts from backend
  const deleteOldBackendDrafts = async () => {
    try {
      // Get all drafts for the doctor
      const draftsResponse = await axios.get(`/apiV1/prescription-draft/`, {
        params: {
          doctor: selectedDoctor
        }
      });
      
      if (draftsResponse.data && Array.isArray(draftsResponse.data)) {
        const today = dayjs().format('YYYY-MM-DD');
        const oldDrafts = draftsResponse.data.filter(draft => {
          // Extract date from draft created_at
          const draftDate = draft.created_at ? dayjs(draft.created_at).format('YYYY-MM-DD') : null;
          return draftDate && dayjs(draftDate).isBefore(today, 'day');
        });
        
        // Delete each old draft individually
        for (const draft of oldDrafts) {
          try {
            await axios.delete(`/apiV1/prescription-draft/${draft.id}/`);
            console.log(`Deleted draft ID: ${draft.id}`);
          } catch (deleteError) {
            console.error(`Error deleting draft ${draft.id}:`, deleteError);
          }
        }
      }
    } catch (error) {
      console.error("Error in deleteOldBackendDrafts:", error);
    }
  };

  // Main function to delete old drafts
  const deleteOldDrafts = async () => {
    console.log("Starting deletion of old drafts...");
    
    // Delete localStorage drafts
    deleteOldLocalStorageDrafts();
    
    // Delete backend drafts
    await deleteOldBackendDrafts();
    
    console.log("Draft deletion process completed");
  };

  // Filter drafts to only show those for the selected date
  const filterDraftsBySelectedDate = (data) => {
    if (!data || !Array.isArray(data)) return [];
    
    const selectedDateStr = dayjs(selectedDate).format('YYYY-MM-DD');
    
    return data.filter(item => {
      // Check if it's a draft item
      if (item.is_draft || item.status === "Draft") {
        // For drafts, check if the draft date matches the selected date
        const itemDate = item.created_at ? dayjs(item.created_at).format('YYYY-MM-DD') : null;
        if (itemDate !== selectedDateStr) {
          return false; // Filter out drafts not from the selected date
        }
      }
      // For non-draft items, include them regardless of date
      return true;
    });
  };

  // Delete old drafts when component mounts and when doctor changes
  useEffect(() => {
    if (selectedDoctor) {
      deleteOldDrafts();
    }
  }, [selectedDoctor]);

  // Also delete old drafts when date changes
  useEffect(() => {
    deleteOldDrafts();
  }, [selectedDate]);

  // URL helper: update query parameters while keeping others intact
  const updateURLParams = (params) => {
    const searchParams = new URLSearchParams(location.search);
    Object.keys(params).forEach((key) => {
      if (params[key] !== undefined && params[key] !== null) {
        searchParams.set(key, params[key]);
      } else {
        searchParams.delete(key);
      }
    });
    navigate(`${location.pathname}?${searchParams.toString()}`, {
      replace: true,
    });
  };

  // Filter patients based on search query
  const getFilteredPatientList = useMemo(() => {
    const currentList = selectedTab === "Queue" 
      ? inQueue 
      : selectedTab === "Recent" 
        ? recent 
        : delay;

    if (!searchQuery.trim()) {
      return currentList;
    }

    const query = searchQuery.toLowerCase().trim();
    
    return currentList.filter((patient) => {
      // Combine first name, middle name, and last name for comprehensive search
      const fullName = [
        patient?.patient__first_name || "",
        patient?.patient__middle_name || "",
        patient?.patient__last_name || ""
      ].join(" ").toLowerCase();

      const firstName = (patient?.patient__first_name || "").toLowerCase();
      const middleName = (patient?.patient__middle_name || "").toLowerCase();
      const lastName = (patient?.patient__last_name || "").toLowerCase();
      
      const appointmentNumber = (patient?.appointment_number || "").toString().toLowerCase();

      const contactNumber = (patient?.patient__contact || "").toString().toLowerCase();

      return (
        fullName.includes(query) ||
        firstName.includes(query) ||
        middleName.includes(query) ||
        lastName.includes(query) ||
        appointmentNumber.includes(query) ||
        contactNumber.includes(query)
      );
    });
  }, [inQueue, recent, delay, selectedTab, searchQuery]);

  // Handle search input change
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    // Clear selected patient when searching to avoid confusion
    if (value.trim()) {
      setSelectedPatient(null);
      // Clear patient ID from URL when searching
      const searchParams = new URLSearchParams(location.search);
      searchParams.delete("patientId");
      navigate(`${location.pathname}?${searchParams.toString()}`, {
        replace: true,
      });
    }
  };

  // Handle search submit (when user presses Enter or clicks search)
  const handleSearch = (value) => {
    setSearchQuery(value);
    
    // Auto-select first result if available
    const filteredResults = getFilteredPatientList;
    if (filteredResults.length > 0 && !selectedPatient) {
      const firstResult = filteredResults[0];
      if (!firstResult?.is_cancelled) {
        setCollapsed(false);
        handleSelectPatient(firstResult);
      }
    }
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery("");
  };

  // Read initial values from URL if available
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const urlTab = searchParams.get("selectedTab");
    if (urlTab) {
      setSelectedTab(urlTab);
      fetchQueue({
        date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
        date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
    }
  }, [location.search]);

  useEffect(() => {
    const { selectedTab, patientId } = location?.state ?? {};
    if (!!selectedTab && !!patientId) {
      updateURLParams({ selectedTab, patientId });
    }
  }, [location.state]);

  useEffect(() => {
    if (selectedDate)
      fetchQueue({
        date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
        date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
  }, [selectedDate, appointmentCounter]);

  // FETCH EQUEUE DATA
  const fetchQueue = (params = {}) => {
    setQueueLoading(true);
    axios
      .get(`/apiV1/appointment-received/`, {
        params: { ...params },
      })
      .then((res) => {
        setQueueData(res.data);
        
        // Filter the data to only show drafts for the selected date
        const filteredAccepted = filterDraftsBySelectedDate(res.data?.accepted || []);
        const filteredEqueue = filterDraftsBySelectedDate(res.data?.equeue || []);
        const filteredDelayed = filterDraftsBySelectedDate(res.data?.delayed || []);
        
        let in_queue = [
          ...filteredAccepted?.filter((e) => !e.is_prescription_generated),
          ...filteredEqueue,
        ];
        setInQueue([...in_queue]);
        const searchParams = new URLSearchParams(location.search);
        const urlPatientId = searchParams.get("patientId");
        if (selectedTab === "Queue") {
          let selectedDetail;

          if (urlPatientId) {
            selectedDetail = in_queue.find(
              (patient) => String(patient.patient) === urlPatientId
            );
          }
          // If no valid patient found in URL or no patientId provided, select the first one if available and not cancelled
          if (
            !selectedDetail &&
            in_queue?.length > 0 &&
            !in_queue[0]?.is_cancelled
          ) {
            selectedDetail = in_queue[0];
          }
          if (selectedDetail) {
            setCollapsed(false);
            handleSelectPatient(selectedDetail);
          }
        }
        const recentList = filteredAccepted?.filter(
          (e) => e.is_prescription_generated
        );
        if (selectedTab == "Recent") {
          let selectedDetail;

          if (urlPatientId) {
            selectedDetail = recentList?.find(
              (patient) => String(patient.patient) === urlPatientId
            );
          }
          // If no valid patient found in URL or no patientId provided, select the first one if available and not cancelled
          if (
            !selectedDetail &&
            in_queue?.length > 0 &&
            !recentList[0]?.is_cancelled
          ) {
            selectedDetail = recentList[0];
          }
          if (selectedDetail) {
            setCollapsed(false);
            handleSelectPatient(selectedDetail);
          }
        }
        setRecent(recentList);
        setDelay([...filteredDelayed]);
      })
      .catch((error) => {
        console.log(error, error?.response?.data?.message);
      })
      .finally(() => setQueueLoading(false));
  };

  function fetchPrescriptionHistory(params = {}) {
    axios
      .get(`apiV1/prescription/`, { params: { ...params } })
      .then((res) => {
        setPrescriptionHistory(res?.data);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something Went Wrong!");
        console.log(err);
      });
  }
  function fetchPatientTrends(params = {}) {
    axios
      .get(`apiV1/patient-trends/`, { params: { ...params } })
      .then((res) => {
        console.log("Response from apiV1/patient-trends/", res);
        let data = res.data;
        let files = [];
        let vitals = {};
        for (let i = 0; i < data.length; i++) {
          if (data[i]?.files?.length > 0) {
            let fileList = data[i]?.files;
            for (let j = 0; j < fileList.length; j++) {
              files.push({
                file: fileList[j],
                date: data[i]?.date,
              });
            }
          }
        }
        const groupedData = {};
        data?.forEach((entry) => {
          const date = entry.date;

          if (!groupedData[date] && entry?.vitals) {
            groupedData[date] = {};
            groupedData[date] = { ...entry?.vitals };
          }
        });
        setFileHistory(files);
        setVitalTrends(groupedData);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something Went Wrong!");
        console.log(err);
      });
  }
  function fetchExtraFiles(params = {}) {
    axios
      .get(`apiV1/electronics-health-record/`, { params: { ...params } })
      .then((res) => {
        setExtraFileId(res?.data[0]?.id);
        setExtraFileList((prev) => res?.data[0]?.files ?? []);
      })
      .catch((err) => {
        console.error(err);
      });
  }

  function handleCanvas(details) {
    navigate("/canvas", {
      state: {
        ...details,
        appointment_id: selectedPatient?.id,
        patient_id: selectedPatient?.patient,
        appointment_number: selectedPatient?.appointment_number,
        filter_date: dayjs(selectedDate).format("YYYY-MM-DD"),
        patientName: [
          selectedPatient?.patient__first_name,
          selectedPatient?.patient__last_name,
        ]?.join(" "),
        patientList: inQueue,
      },
    });
  }

  function handleNewCase(templateDetails) {
    let data = selectedPatient;
    let obj = {
      appointment_id: data?.id,
      appointment_number: data?.appointment_number,
      id: data?.patient,
      contact: data?.patient__contact,
      first_name: data?.patient__first_name,
      last_name: data?.patient__last_name,
      middle_name: data?.patient__middle_name,
      gender: data?.patient__gender,
      age: data?.patient__age,
      dob: data?.patient__dob,
      blood_group: data?.patient__blood_group,
      weight: data?.patient__weight,
      high_bp: data?.patient__high_bp,
      low_bp: data?.patient__low_bp,
      temperature: data?.patient__temperature,
      pulse: data?.patient__pulse,
      respiratory_rate: data?.patient__respiratory_rate,
      height: data?.patient__height,
      height_unit: data?.patient__height_unit,
      menstrual: data?.patient__menstrual,
      glucose_level: data?.patient__glucose_level,
      blood_group: data?.patient__blood_group,
      allergy: data?.patient__allergy,
      medical_history: data?.patient__medical_history,
      referred_by: data?.patient__referred_by,
      prefix: data?.patient__prefix,
      avatar: data?.patient__avatar,
    };

    if (templateDetails) {
      obj.template = templateDetails;
    }

    // Store in session storage before navigating
    sessionStorage.setItem("patientData", JSON.stringify(obj));
    sessionStorage.setItem(
      "appointmentDetails",
      JSON.stringify(selectedPatient)
    );
    sessionStorage.setItem(
      "filterDate",
      dayjs(selectedDate).format("YYYY-MM-DD")
    );

    navigate(`/prescription`, {
      state: {
        patient: obj,
        filter_date: dayjs(selectedDate).format("YYYY-MM-DD"),
        appointmentDetails: selectedPatient,
      },
    });
  }

  function handleSelectTemplate(template) {
    handleNewCase(template);
  }

  const handleSelectPatient = (details) => {
    navigate(`${location.pathname}?patientId=${details.patient}`, {
      replace: true,
    });
    updateURLParams({ patientId: details.patient });
    setSelectedPatient(details);
    fetchPrescriptionHistory({
      patient: details?.patient,
      doctor: selectedDoctor,
    });
    fetchPatientTrends({
      patient_id: details?.patient,
    });
    fetchExtraFiles({
      patient: details?.patient,
    });
  };

  // Aggressive cleanup function that runs when component mounts
  useEffect(() => {
    const cleanupAllDrafts = async () => {
      console.log("Running aggressive draft cleanup...");
      
      // Clean localStorage
      deleteOldLocalStorageDrafts();
      
      // Clean backend drafts
      if (selectedDoctor) {
        try {
          // Get all drafts
          const draftsResponse = await axios.get(`/apiV1/prescription-draft/`, {
            params: { doctor: selectedDoctor }
          });
          
          if (draftsResponse.data && Array.isArray(draftsResponse.data)) {
            const today = dayjs().format('YYYY-MM-DD');
            
            // Delete all drafts that are not from today
            for (const draft of draftsResponse.data) {
              const draftDate = draft.created_at ? dayjs(draft.created_at).format('YYYY-MM-DD') : null;
              if (draftDate && draftDate !== today) {
                try {
                  await axios.delete(`/apiV1/prescription-draft/${draft.id}/`);
                  console.log(`Deleted draft ID: ${draft.id} from date: ${draftDate}`);
                } catch (error) {
                  console.error(`Failed to delete draft ${draft.id}:`, error);
                }
              }
            }
          }
        } catch (error) {
          console.error("Error during aggressive cleanup:", error);
        }
      }
      
      console.log("Aggressive cleanup completed");
    };
    
    cleanupAllDrafts();
  }, [selectedDoctor]);

  if (currUserData?.roles?.id == 8) {
    return <DoctorOnly />;
  }
  return (
    <div
      className="d-flex w-100 overflow-hidden "
      style={{ overflowY: "hidden" }}
    >
      <div className="" style={{ width: collapsed ? "90px" : "450px" }}>
        <div
          className="th-br-8"
          style={{
            background: "#F5F5F5",
            border: "1px solid #e5e2e2",
          }}
        >

          <div
            className="px-3 py-2 th-bg-primary text-center th-pointer"
            style={{ borderRadius: "8px 8px 0px 0px" }}
            onClick={() => {
              setCollapsed((prev) => !prev);
            }}
          >
            <Button
              type="text"
              icon={
                collapsed ? (
                  <MenuUnfoldOutlined className="text-white th-20" />
                ) : (
                  <MenuFoldOutlined className="text-white th-20" />
                )
              }
              className="p-0"
            />
          </div>

          {collapsed ? (
            <div className="text-center p-2 ">
              <CalendarOutlined className=" th-20" />
              <p className="m-0 th-10">{selectedDate.format("DD MMM YYYY")}</p>
            </div>
          ) : (
            <Space className="w-100 justify-content-between p-2">
              <Button
                shape="circle"
                type="primary"
                size="small"
                icon={<LeftOutlined />}
                disabled={!selectedDate}
                onClick={() => {
                  setSelectedDate(dayjs(selectedDate).subtract(1, "days"));
                  setSelectedPatient(null);
                }}
              />
              <DatePicker
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e);
                  setSelectedPatient(null);
                }}
                style={{ minWidth: "170px" }}
                format={"DD MMMM YYYY"}
                size="large"
                className="text-center"
                variant="borderless"
                suffixIcon={null}
              />
              <Button
                shape="circle"
                type="primary"
                size="small"
                disabled={!selectedDate}
                icon={<RightOutlined />}
                onClick={() => {
                  setSelectedDate(dayjs(selectedDate).add(1, "days"));
                  setSelectedPatient(null);
                }}
              />
            </Space>
          )}
        </div>
        <div
          className="mt-3 th-br-8 d-flex flex-column position-relative"
          style={{
            border: "1px solid #e5e2e2",
          }}
        >
          {!collapsed && (
            <Button
              className="position-absolute"
              shape="circle"
              type="primary"
              size="small"
              icon={<ReloadOutlined spin={queueLoading} />}
              onClick={() => {
                fetchQueue({
                  date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
                  date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
                  doctor: selectedDoctor,
                });
              }}
              style={{ top: 15, right: 15, zIndex: 2 }}
            />
          )}
          {collapsed ? (
            <Segmented
              options={[
                {
                  label:
                    selectedTab == "Queue" ? (
                      <Badge
                        size="small"
                        offset={[-3, -2]}
                        count={getFilteredPatientList?.length}
                      >
                        <span className="th-16">{selectedTab}</span>
                      </Badge>
                    ) : (
                      selectedTab
                    ),
                  value: selectedTab,
                },
              ]}
              className="w-100 px-2 py-2  "
              value={selectedTab}
              size="large"
            />
          ) : (
            <Segmented
              options={[
                {
                  label: (
                    <Badge size="small" count={selectedTab === "Queue" ? getFilteredPatientList?.length : inQueue?.length}>
                      <span className="th-16">Queue</span>
                    </Badge>
                  ),
                  value: `Queue`,
                },
                "Recent",
                "Delay",
              ]}
              className="w-100 px-2 py-2  "
              onChange={(value) => {
                setSelectedTab(value);
                setSelectedPatient(null);
                setSearchQuery(""); // Clear search when changing tabs
                const searchParams = new URLSearchParams(location.search);
                searchParams.delete("patientId");
                searchParams.set("selectedTab", value);
                navigate(`${location.pathname}?${searchParams.toString()}`, {
                  replace: true,
                });
              }}
              value={selectedTab}
              size="large"
            />
          )}
          {!collapsed && (
            <div className="px-2 pt-2">
              <Input
                placeholder="Search by name, appointment, or contact"
                prefix={<SearchOutlined />}
                allowClear
                value={searchQuery}
                size="middle"
                onSearch={handleSearch}
                onChange={handleSearchChange}
                onClear={handleClearSearch}
                style={{
                  marginBottom: 8
                }}
              />
              {/* Show search results count */}
              {searchQuery.trim() && (
                <div className="px-1 pb-2">
                  <small className="text-muted">
                    {getFilteredPatientList.length} result{getFilteredPatientList.length !== 1 ? 's' : ''} found
                  </small>
                </div>
              )}
            </div>
          )}
          <div className="px-2 pb-2 " style={{ height: "calc(100vh - 280px)" }}>
            {queueLoading ? (
              <>
                {Array.from({ length: 4 }, (_, index) => index + 1)?.map(
                  (each, ind) => {
                    return <PatientSkeleton key={ind} />;
                  }
                )}
              </>
            ) : getFilteredPatientList.length === 0 && searchQuery.trim() ? (
              // No search results
              <div className="mt-4 text-center">
                <div className="th-16 text-muted">
                  No patients found matching "{searchQuery}"
                </div>
                <Button 
                  type="link" 
                  onClick={handleClearSearch}
                  className="mt-2"
                >
                  Clear search
                </Button>
              </div>
            ) : queueData?.accepted_count == 0 &&
              queueData?.delayed_count == 0 &&
              queueData?.equeue_count == 0 ? (
              <div className="mt-4  text-center d-flex flex-column justify-content-between">
                {!collapsed &&
                  <div className=" th-16">
                    Call the patient into the cabin for consultation and treatment.
                  </div>
                }
                <img
                  src={ClickBell}
                  height={100}
                  alt="clickBell"
                  className=""
                />
                <div className=" th-16">Ring the bell at reception.</div>
              </div>
            ) : (
              <PatientList
                list={getFilteredPatientList}
                selectedTab={selectedTab}
                selectedPatient={selectedPatient}
                setSelectedPatient={handleSelectPatient}
                collapsed={collapsed}
                setCollapsed={setCollapsed}
              />
            )}
          </div>
        </div>
      </div>
      <div className="h-100 ml-3"
        style={{
          width: "calc(100% - 106px)",
        }}
      >
        {selectedPatient ? (
          <PatientDetails
            details={selectedPatient}
            fetchQueue={() => {
              fetchQueue({
                date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
                date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
                doctor: selectedDoctor,
              });
            }}
            prescriptionHistory={prescriptionHistory}
            vitalTrends={vitalTrends}
            fileHistory={fileHistory}
            extraFileList={extraFileList}
            extraFileId={extraFileId}
            handleNewCase={handleNewCase}
            handleCanvas={handleCanvas}
            handleSelectTemplate={handleSelectTemplate}
            fetchExtraFiles={() => {
              fetchExtraFiles({
                patient: selectedPatient?.patient,
              });
            }}
          />
        ) : (
          <div className="d-flex flex-column justify-content-between align-items-center ">
            <div className="w-100 d-flex justify-content-end pr-2 my-1 ">
              <a
                href="https://www.youtube.com/watch?v=MYh30HDc8uc"
                target="__blank"
                className=""
              >
                <YoutubeFilled className="mx-1" style={{ color: "#FE0000" }} />
                Need Help?
              </a>
            </div>
            <div className="text-center">
              <h3 className="th-primary th-fw-600 ">
                Welcome to Welldone, Dr.{" "}
                {[
                  selectedDoctorDetails?.first_name ?? "",
                  selectedDoctorDetails?.middle_name ?? "",
                  selectedDoctorDetails?.last_name ?? "",
                ]?.join(" ")}
              </h3>
              <div className="mt-2 th-16">
                <p>
                  Start by adding patients to the queue or searching for your
                  patients on the left sidebar
                </p>
              </div>
            </div>
            <img src={EqueueVector} height={400} alt="equeue" />
            {diff(selectedDate, "days") === 0 && (
              <Space className="mt-3">
                {!todaysEqueueCreated && (
                  <>
                    <Button
                      onClick={() => {
                        dataValue.dispatch({
                          type: "SET_STATE",
                          payload: {
                            key: "openEqueueModal",
                            value: true,
                          },
                        });
                      }}
                      type="primary"
                    >
                      Create eQueue
                    </Button>
                    <img className="mx-3" width={80} src={ArrowVector} />
                  </>
                )}
                {queueData?.accepted_count == 0 &&
                  queueData?.delayed_count == 0 &&
                  queueData?.equeue_count == 0 && (
                    <Button
                      onClick={() => {
                        dataValue.dispatch({
                          type: "SET_STATE",
                          payload: {
                            key: "openAppointmentModal",
                            value: true,
                          },
                        });
                      }}
                      type="primary"
                    >
                      Add Patient
                    </Button>
                  )}
              </Space>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default PatientProfile;