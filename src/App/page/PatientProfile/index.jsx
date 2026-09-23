// import React, { useEffect, useState } from "react";
// import { message, Skeleton, Row, Col, Card } from "antd";
// import dayjs from "dayjs";
// import { now } from "../../utils/timeProvider";
// import { useData } from "../../../context/data-context";
// import axios from "axios";
// import { getPatientCached, getPrescriptionHistoryCached } from "../../services/patientCache";
// import PatientDetails from "./PatientDetails";
// import { useLocation, useNavigate } from "react-router-dom";
// import { useAuth } from "../../../context/auth-context";
// import DoctorOnly from "../DoctorOnly";
// import {  Space } from "antd";
// export function PatientProfileSkeleton() {
//   return (
//     <div
//       style={{
//         padding: 16,
//         height: "calc(100vh - 64px)",
//         overflowY: "auto",
//         background: "#f5f7fb",
//       }}
//     >
//       {/* ================= HEADER ================= */}

//       <Card
//         bordered={false}
//         style={{
//           marginBottom: 16,
//           borderRadius: 10,
//         }}
//       >
//         <div
//           style={{
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "center",
//             flexWrap: "wrap",
//             gap: 16,
//           }}
//         >
//           <div style={{ display: "flex", gap: 16 }}>
//             <Skeleton.Avatar active size={56} />

//             <div>
//               <Skeleton.Input
//                 active
//                 style={{ width: 180, marginBottom: 10 }}
//               />

//               <Space wrap style={{marginLeft:"1rem"}}>
//                 <Skeleton.Button active size="small" style={{ width: 60 }} />
//                 <Skeleton.Button active size="small" style={{ width: 90 }} />
//                 <Skeleton.Button active size="small" style={{ width: 70 }} />
//               </Space>
//             </div>
//           </div>

//           <Skeleton.Button
//             active
//             shape="round"
//             style={{ width: 120, height: 36 }}
//           />
//         </div>
//       </Card>

//       {/* ================= TOP SECTION ================= */}

//       <Row gutter={[16, 16]}>
//         {/* LEFT COLUMN */}

//         <Col xs={24} lg={8}>
//           <Card bordered={false} style={{ borderRadius: 10 }}>
//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 12 }}
//             />

//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 20 }}
//             />

//             <Skeleton.Input
//               active
//               style={{ width: 130, marginBottom: 15 }}
//             />

          
//           </Card>
//         </Col>

//         {/* CENTER COLUMN */}

//         <Col xs={24} lg={8}>
        
//           <Card bordered={false} style={{ borderRadius: 10 }}>
//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 12 }}
//             />

//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 20 }}
//             />

//             <Skeleton.Input
//               active
//               style={{ width: 130, marginBottom: 15 }}
//             />

//             {/* <Skeleton.Image
//               active
//               style={{
//                 width: "100%",
//                 height: 170,
//               }}
//             /> */}
//           </Card>
//         </Col>

//         {/* RIGHT COLUMN */}

//         <Col xs={24} lg={8}>
//          <Card bordered={false} style={{ borderRadius: 10 }}>
//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 12 }}
//             />

//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 20 }}
//             />

//             <Skeleton.Input
//               active
//               style={{ width: 130, marginBottom: 15 }}
//             />

         
//           </Card>
//         </Col>
//       </Row>

//       {/* ================= BOTTOM SECTION ================= */}

//       <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
//         {/* LARGE CHART */}

//         <Col xs={24} lg={18}>
//            <Card bordered={false} style={{ borderRadius: 10 }}>
//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 12 }}
//             />

//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 20 }}
//             />

//             <Skeleton.Input
//               active
//               style={{ width: 130, marginBottom: 15 }}
//             />

         
//           </Card>
//         </Col>

//         {/* VACCINATION CARD */}

//         <Col xs={24} lg={6}>
//           <Card bordered={false} style={{ borderRadius: 10 }}>
//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 12 }}
//             />

//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 20 }}
//             />

//             <Skeleton.Input
//               active
//               style={{ width: 130, marginBottom: 15 }}
//             />

         
//           </Card>
//         </Col>
//       </Row>
//        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
//         {/* LARGE CHART */}

//         <Col xs={24} lg={18}>
//            <Card bordered={false} style={{ borderRadius: 10 }}>
//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 12 }}
//             />

//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 20 }}
//             />

//             <Skeleton.Input
//               active
//               style={{ width: 130, marginBottom: 15 }}
//             />

         
//           </Card>
//         </Col>

//         {/* VACCINATION CARD */}

//         <Col xs={24} lg={6}>
//           <Card bordered={false} style={{ borderRadius: 10 }}>
//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 12 }}
//             />

//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 20 }}
//             />

//             <Skeleton.Input
//               active
//               style={{ width: 130, marginBottom: 15 }}
//             />

         
//           </Card>
//         </Col>
//       </Row>
//        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
//         {/* LARGE CHART */}

//         <Col xs={24} lg={18}>
//            <Card bordered={false} style={{ borderRadius: 10 }}>
//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 12 }}
//             />

//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 20 }}
//             />

//             <Skeleton.Input
//               active
//               style={{ width: 130, marginBottom: 15 }}
//             />

         
//           </Card>
//         </Col>

//         {/* VACCINATION CARD */}

//         <Col xs={24} lg={6}>
//           <Card bordered={false} style={{ borderRadius: 10 }}>
//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 12 }}
//             />

//             <Skeleton.Button
//               active
//               block
//               style={{ height: 40, marginBottom: 20 }}
//             />

//             <Skeleton.Input
//               active
//               style={{ width: 130, marginBottom: 15 }}
//             />

         
//           </Card>
//         </Col>
//       </Row>
      
//     </div>
//   );
// }

// function PatientProfile() {
//   const authData = useAuth();
//   const currUserData = authData?.currUser;

//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const location = useLocation();
//   const { selectedDoctor } = storedData;

//   const [selectedDate] = useState(now());
//   const [selectedPatient, setSelectedPatient] = useState(() => {
//     try {
//       const stored = sessionStorage.getItem("appointmentDetails");
//       if (stored) {
//         const storedAppt = JSON.parse(stored);
//         const searchParams = new URLSearchParams(window.location.search);
//         const urlPatientId = searchParams.get("patientId");
//         if (storedAppt && (String(storedAppt.patient) === String(urlPatientId) || String(storedAppt.id) === String(urlPatientId))) {
//           return storedAppt;
//         }
//       }
//     } catch (_) {}
//     return null;
//   });
//   const [prescriptionHistory, setPrescriptionHistory] = useState([]);
//   const [fileHistory, setFileHistory] = useState([]);
//   const [vitalTrends, setVitalTrends] = useState([]);
//   const [extraFileList, setExtraFileList] = useState([]);
//   const [extraFileId, setExtraFileId] = useState();
//   const [loading, setLoading] = useState(() => {
//     try {
//       const stored = sessionStorage.getItem("appointmentDetails");
//       if (stored) {
//         const storedAppt = JSON.parse(stored);
//         const searchParams = new URLSearchParams(window.location.search);
//         const urlPatientId = searchParams.get("patientId");
//         if (storedAppt && (String(storedAppt.patient) === String(urlPatientId) || String(storedAppt.id) === String(urlPatientId))) {
//           return false;
//         }
//       }
//     } catch (_) {}
//     return true;
//   });

//   const navigate = useNavigate();

//   // On mount / URL change — load patient from URL patientId param
//   useEffect(() => {
//     const searchParams = new URLSearchParams(location.search);
//     const urlPatientId = searchParams.get("patientId");
//     const urlTab = searchParams.get("selectedTab") ?? "Queue";

//     if (urlPatientId) {
//       fetchPatientFromQueue(urlPatientId, urlTab);
//     } else {
//       setLoading(false);
//     }
//   }, [location.search]);

//   function fetchPatientFromQueue(patientId, tab) {
//     // Fast-path: check if patient details are already in sessionStorage
//     let fastFound = false;
//     try {
//       const stored = sessionStorage.getItem("appointmentDetails");
//       if (stored) {
//         const storedAppt = JSON.parse(stored);
//         if (storedAppt && (String(storedAppt.patient) === String(patientId) || String(storedAppt.id) === String(patientId))) {
//           setSelectedPatient(storedAppt);
//           setLoading(false);
//           fastFound = true;
//         }
//       }
//     } catch (err) {
//       console.error("Failed to load patient from sessionStorage:", err);
//     }

//     if (!fastFound && !selectedPatient) {
//       setLoading(true);
//     }

//     // Fire history, trends, and extra files in parallel immediately for patientId
//     fetchPrescriptionHistory({ patient: patientId });
//     fetchPatientTrends({ patient_id: patientId });
//     fetchExtraFiles({ patient: patientId });

//     axios
//       .get(`/apiV1/appointment-received/`, {
//         params: {
//           date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
//           date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
//           doctor: selectedDoctor,
//         },
//       })
//       .then((res) => {
//         const inQueue = [
//           ...(res.data?.accepted || []).filter((e) => !e.is_prescription_generated),
//           ...(res.data?.equeue || []),
//         ];
//         const recentList = (res.data?.accepted || []).filter(
//           (e) => e.is_prescription_generated
//         );
//         const delayList = res.data?.delayed || [];

//         const allPatients = [...inQueue, ...recentList, ...delayList];
//         const found = allPatients.find(
//           (p) => String(p.patient) === String(patientId) || String(p.id) === String(patientId)
//         );

//         if (found) {
//           setSelectedPatient((prev) => ({ ...(prev || {}), ...found }));
//           setLoading(false);
//         } else if (!fastFound) {
//           // Fallback: fetch patient details directly from API so direct URLs always work
//           getPatientCached(patientId)
//             .then((pData) => {
//               if (pData) {
//                 const patientObj = {
//                   ...pData,
//                   patient: pData.id,
//                   id: pData.id,
//                 };
//                 setSelectedPatient(patientObj);
//               }
//             })
//             .catch((err) => {
//               console.warn("Failed to fetch patient fallback:", err);
//             })
//             .finally(() => {
//               setLoading(false);
//             });
//         }
//       })
//       .catch((err) => {
//         console.log(err);
//         if (!fastFound) {
//           setLoading(false);
//         }
//       });
//   }


//   function fetchPrescriptionHistory(params = {}) {
//     const pid = params.patient || selectedPatient?.patient || selectedPatient?.id;
//     let localSubmitted = [];
//     if (pid) {
//       try {
//         const stored = localStorage.getItem(`patient_submitted_prescriptions_${pid}`);
//         if (stored) localSubmitted = JSON.parse(stored) || [];
//       } catch (_e) { }
//     }

//     getPrescriptionHistoryCached(pid, { ordering: '-created_at', limit: 100, ...params })
//       .then((res) => {
//         const items = Array.isArray(res?.results)
//           ? res.results
//           : (Array.isArray(res) ? res : (res?.data?.results || res?.data || []));

//         const combined = new Map();
//         items.forEach(p => {
//           if (p && p.id) combined.set(String(p.id), p);
//         });

//         let localCacheModified = false;
//         localSubmitted.forEach(loc => {
//           if (!loc || !loc.id) return;
//           const locId = String(loc.id);

//           let matchingApiP = null;
//           if (combined.has(locId)) {
//             matchingApiP = combined.get(locId);
//           } else {
//             const locTime = dayjs(loc.submitted_at || loc.created_at || loc.date).valueOf();
//             for (const apiP of items) {
//               const apiTime = dayjs(apiP.created_at || apiP.date).valueOf();
//               if (locTime && apiTime && Math.abs(locTime - apiTime) < 120 * 1000) {
//                 matchingApiP = apiP;
//                 break;
//               }
//             }
//           }

//           if (matchingApiP) {
//             if (!matchingApiP.prescription && loc.prescription) {
//               matchingApiP.prescription = loc.prescription;
//             }
//             if (loc.language) {
//               matchingApiP.language = loc.language;
//             }
//             if (loc.prescription?.language) {
//               if (!matchingApiP.prescription) matchingApiP.prescription = {};
//               matchingApiP.prescription.language = loc.prescription.language;
//             }
//             if (loc.submitted_at) {
//               matchingApiP.submitted_at = loc.submitted_at;
//             }
//             if (!matchingApiP.created_at && (loc.created_at || loc.date)) {
//               matchingApiP.created_at = loc.created_at || loc.date;
//             }
//             if (locId.startsWith('visit_') && matchingApiP.id) {
//               loc.id = matchingApiP.id;
//               localCacheModified = true;
//             }
//           } else {
//             combined.set(locId, loc);
//           }
//         });

//         if (localCacheModified && pid) {
//           try {
//             const uniqueMap = new Map();
//             localSubmitted.forEach(c => { if (c && c.id) uniqueMap.set(String(c.id), c); });
//             localStorage.setItem(`patient_submitted_prescriptions_${pid}`, JSON.stringify(Array.from(uniqueMap.values())));
//           } catch (_e) { }
//         }

//         const allItems = Array.from(combined.values());
//         const dedupedItems = [];
//         allItems.forEach(item => {
//           const itemTime = dayjs(item.submitted_at || item.created_at || item.date).valueOf();
//           const existingIdx = dedupedItems.findIndex(d => {
//             if (String(d.id) === String(item.id)) return true;
//             const dTime = dayjs(d.submitted_at || d.created_at || d.date).valueOf();
//             return itemTime && dTime && Math.abs(itemTime - dTime) < 60 * 1000;
//           });
//           if (existingIdx === -1) {
//             dedupedItems.push(item);
//           } else {
//             if (!String(item.id).startsWith('visit_') && String(dedupedItems[existingIdx].id).startsWith('visit_')) {
//               dedupedItems[existingIdx] = { ...dedupedItems[existingIdx], ...item, id: item.id };
//             }
//           }
//         });

//         const sorted = dedupedItems.sort(
//           (a, b) => dayjs(b.submitted_at || b.created_at || b.date).valueOf() - dayjs(a.submitted_at || a.created_at || a.date).valueOf()
//         );
//         setPrescriptionHistory(sorted);
//       })
//       .catch((err) => {
//         if (localSubmitted.length > 0) {
//           setPrescriptionHistory(localSubmitted);
//         } else {
//           message.error(err?.response?.data?.message ?? "Something Went Wrong!");
//         }
//       })
//       .finally(() => setLoading(false));
//   }

//   function fetchPatientTrends(params = {}) {
//     axios
//       .get(`apiV1/patient-trends/`, { params: { ...params } })
//       .then((res) => {
//         let data = res.data;
//         let files = [];
//         for (let i = 0; i < data.length; i++) {
//           if (data[i]?.files?.length > 0) {
//             let fileList = data[i]?.files;
//             for (let j = 0; j < fileList.length; j++) {
//               files.push({ file: fileList[j], date: data[i]?.date });
//             }
//           }
//         }
//         const groupedData = {};
//         data?.forEach((entry) => {
//           const date = entry.date;
//           if (!groupedData[date] && entry?.vitals) {
//             groupedData[date] = { ...entry?.vitals };
//           }
//         });
//         setFileHistory(files);
//         setVitalTrends(groupedData);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something Went Wrong!");
//       });
//   }

//   function fetchExtraFiles(params = {}) {
//     axios
//       .get(`apiV1/electronics-health-record/`, { params: { ...params } })
//       .then((res) => {
//         const record = res?.data[0];
//         if (record) {
//           setExtraFileId(record.id);
//           const files = record.files || [];
//           let needsUpdate = false;
//           const updatedFiles = files.map((f) => {
//             const fileId = f.id || f.file_id;
//             if (!fileId) {
//               needsUpdate = true;
//               return {
//                 ...f,
//                 id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
//               };
//             }
//             return f;
//           });
//           if (needsUpdate) {
//             axios
//               .put(`apiV1/electronics-health-record/${record.id}/`, { files: updatedFiles })
//               .then(() => setExtraFileList(updatedFiles))
//               .catch((err) => console.error("Failed to update EHR files:", err));
//           } else {
//             setExtraFileList(updatedFiles);
//           }
//         } else {
//           setExtraFileList([]);
//         }
//       })
//       .catch((err) => console.error(err));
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
//       },
//     });
//   }

//   function handleNewCase(templateDetails, options = {}) {
//     let data = selectedPatient;
//     const isNewCaseStudy = Boolean(options?.isNewCase && options?.source !== 'last-case');
//     const currentTab = new URLSearchParams(location.search).get("selectedTab") || "";
//     const isRecentPatient = currentTab.toLowerCase() === "recent" || currentTab.toLowerCase() === "completed" || Boolean(options?.fromRecentTab);
//     const hasVitalsToday = Boolean(
//       (data?.patient__vital_updated_date && dayjs(data.patient__vital_updated_date).isSame(dayjs(), "day")) ||
//       (data?.vital_updated_date && dayjs(data.vital_updated_date).isSame(dayjs(), "day")) ||
//       (prescriptionHistory?.some(p => dayjs(p?.created_at).isSame(dayjs(), "day")))
//     );
//     const keepTodayVitals = Boolean(isRecentPatient || hasVitalsToday);
//     const clearVitals = Boolean(isNewCaseStudy && !keepTodayVitals);

//     let obj = {
//       appointment_id: isNewCaseStudy ? null : data?.id,
//       appointment_number: isNewCaseStudy ? null : data?.appointment_number,
//       id: data?.patient,
//       contact: data?.patient__contact,
//       first_name: data?.patient__first_name,
//       last_name: data?.patient__last_name,
//       middle_name: data?.patient__middle_name,
//       gender: data?.patient__gender,
//       age: data?.patient__age,
//       dob: data?.patient__dob,
//       blood_group: data?.patient__blood_group,
//       isRecentPatient: keepTodayVitals,
//       weight: clearVitals ? '' : (data?.patient__weight || ''),
//       high_bp: clearVitals ? '' : (data?.patient__high_bp || ''),
//       low_bp: clearVitals ? '' : (data?.patient__low_bp || ''),
//       temperature: clearVitals ? '' : (data?.patient__temperature || ''),
//       pulse: clearVitals ? '' : (data?.patient__pulse || ''),
//       respiratory_rate: clearVitals ? '' : (data?.patient__respiratory_rate || ''),
//       height: clearVitals ? '' : (data?.patient__height || ''),
//       height_unit: clearVitals ? '' : (data?.patient__height_unit || 'cm'),
//       menstrual: clearVitals ? '' : (data?.patient__menstrual || ''),
//       glucose_level: clearVitals ? '' : (data?.patient__glucose_level || ''),
//       allergy: data?.patient__allergy,
//       medical_history: data?.patient__medical_history,
//       referred_by: data?.patient__referred_by,
//       prefix: data?.patient__prefix,
//       avatar: data?.patient__avatar,
//       uhid: data?.patient__uhid,
//       abha_number: data?.patient__abha_number,
//       abha: data?.patient__abha,
//       address: [
//         data?.patient__address,
//         data?.patient__city,
//         data?.patient__state,
//         data?.patient__pincode,
//       ].filter(Boolean).join(', ') || data?.patient__address,
//     };
//     if (templateDetails) {
//       obj.template = templateDetails;
//     }
//     sessionStorage.setItem("patientData", JSON.stringify(obj));
//     sessionStorage.setItem("appointmentDetails", JSON.stringify(selectedPatient));
//     sessionStorage.setItem("filterDate", dayjs(selectedDate).format("YYYY-MM-DD"));
//     sessionStorage.setItem("selectedTab", currentTab || "Recent");
//     if (options?.lastVisit) {
//       try {
//         sessionStorage.setItem("lastCaseData", JSON.stringify(options.lastVisit));
//       } catch (e) {
//         console.warn("Failed to store lastCaseData in sessionStorage:", e);
//       }
//     }
//     if (isNewCaseStudy) {
//       sessionStorage.setItem("isNewCase", "true");
//     } else {
//       sessionStorage.removeItem("isNewCase");
//     }
//     if (options?.isNewCase) {
//       const doctorId = dataValue?.dataState?.selectedDoctor || localStorage.getItem('selectedDoctor');
//       const patientId = data?.patient;
//       const appointmentId = selectedPatient?.id || data?.appointment_id || data?.appointment;
//       if (doctorId && patientId) {
//         localStorage.removeItem(`prescription-draft-${doctorId}-${patientId}-${appointmentId || 'no-appointment'}`);
//         localStorage.removeItem(`prescription-draft-${doctorId}-${patientId}-no-appointment`);
//       }
//     }

//     navigate(`/prescription`, {
//       state: {
//         patient: obj,
//         filter_date: dayjs(selectedDate).format("YYYY-MM-DD"),
//         appointmentDetails: selectedPatient,
//         isNewCase: options?.isNewCase || false,
//         source: options?.source || 'auto',
//         selectedTab: currentTab,
//         lastVisit: options?.lastVisit || null,
//       },
//     });
//   }

//   function handleSelectTemplate(template, options = {}) {
//     handleNewCase(template, { isNewCase: true, ...options });
//   }

//   if (currUserData?.roles?.id == 8) {
//     return <DoctorOnly />;
//   }

//   if (loading) {
//     return <PatientProfileSkeleton />;
//   }

//   return (
//     <div style={{ height: "calc(100vh - 64px)", overflowY: "auto" }}>
//       {selectedPatient ? (
//         <PatientDetails
//           details={selectedPatient}
//           fetchQueue={() =>
//             fetchPatientFromQueue(
//               selectedPatient?.patient,
//               new URLSearchParams(location.search).get("selectedTab") ?? "Queue"
//             )
//           }
//           prescriptionHistory={prescriptionHistory}
//           vitalTrends={vitalTrends}
//           fileHistory={fileHistory}
//           extraFileList={extraFileList}
//           extraFileId={extraFileId}
//           handleNewCase={handleNewCase}
//           handleCanvas={handleCanvas}
//           handleSelectTemplate={handleSelectTemplate}
//           fetchExtraFiles={() => fetchExtraFiles({ patient: selectedPatient?.patient })}
//         />
//       ) : (
//         <div
//           className="d-flex flex-column align-items-center justify-content-center"
//           style={{ height: "100%", color: "#94a3b8" }}
//         >
//           <p style={{ fontSize: 15, color: "#94a3b8" }}>
//             No patient selected. Go back to{" "}
//             <a href="/patient-profile/patients" style={{ color: "#01549A" }}>
//               Patient List
//             </a>{" "}
//             to select a patient.
//           </p>
//         </div>
//       )}
//     </div>
//   );
// }

// export default PatientProfile;




import React, { useEffect, useState } from "react";
import { message, Skeleton, Row, Col, Card } from "antd";
import dayjs from "dayjs";
import { now } from "../../utils/timeProvider";
import { useData } from "../../../context/data-context";
import axios from "axios";
import PatientDetails from "./PatientDetails";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/auth-context";
import DoctorOnly from "../DoctorOnly";
import {  Space } from "antd";
export function PatientProfileSkeleton() {
  return (
    <div
      style={{
        padding: 16,
        height: "calc(100vh - 64px)",
        overflowY: "auto",
        background: "#f5f7fb",
      }}
    >
      {/* ================= HEADER ================= */}

      <Card
        bordered={false}
        style={{
          marginBottom: 16,
          borderRadius: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", gap: 16 }}>
            <Skeleton.Avatar active size={56} />

            <div>
              <Skeleton.Input
                active
                style={{ width: 180, marginBottom: 10 }}
              />

              <Space wrap style={{marginLeft:"1rem"}}>
                <Skeleton.Button active size="small" style={{ width: 60 }} />
                <Skeleton.Button active size="small" style={{ width: 90 }} />
                <Skeleton.Button active size="small" style={{ width: 70 }} />
              </Space>
            </div>
          </div>

          <Skeleton.Button
            active
            shape="round"
            style={{ width: 120, height: 36 }}
          />
        </div>
      </Card>

      {/* ================= TOP SECTION ================= */}

      <Row gutter={[16, 16]}>
        {/* LEFT COLUMN */}

        <Col xs={24} lg={8}>
          <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

          
          </Card>
        </Col>

        {/* CENTER COLUMN */}

        <Col xs={24} lg={8}>
        
          <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

            {/* <Skeleton.Image
              active
              style={{
                width: "100%",
                height: 170,
              }}
            /> */}
          </Card>
        </Col>

        {/* RIGHT COLUMN */}

        <Col xs={24} lg={8}>
         <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>
      </Row>

      {/* ================= BOTTOM SECTION ================= */}

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* LARGE CHART */}

        <Col xs={24} lg={18}>
           <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>

        {/* VACCINATION CARD */}

        <Col xs={24} lg={6}>
          <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>
      </Row>
       <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* LARGE CHART */}

        <Col xs={24} lg={18}>
           <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>

        {/* VACCINATION CARD */}

        <Col xs={24} lg={6}>
          <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>
      </Row>
       <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* LARGE CHART */}

        <Col xs={24} lg={18}>
           <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>

        {/* VACCINATION CARD */}

        <Col xs={24} lg={6}>
          <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>
      </Row>
      
    </div>
  );
}

function PatientProfile() {
  const authData = useAuth();
  const currUserData = authData?.currUser;

  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const location = useLocation();
  const { selectedDoctor } = storedData;

  const [selectedDate] = useState(now());
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [prescriptionHistory, setPrescriptionHistory] = useState([]);
  const [fileHistory, setFileHistory] = useState([]);
  const [vitalTrends, setVitalTrends] = useState([]);
  const [extraFileList, setExtraFileList] = useState([]);
  const [extraFileId, setExtraFileId] = useState();
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const lastLoadedPatientIdRef = React.useRef(null);

  // On mount / URL change — load patient from URL patientId param
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const urlPatientId = searchParams.get("patientId");
    const urlTab = searchParams.get("selectedTab") ?? "Queue";

    if (urlPatientId) {
      if (lastLoadedPatientIdRef.current === urlPatientId && selectedPatient) {
        // Patient already loaded; skip redundant API calls
        return;
      }
      lastLoadedPatientIdRef.current = urlPatientId;
      fetchPatientFromQueue(urlPatientId, urlTab);
    } else {
      setLoading(false);
    }
  }, [location.search, selectedPatient]);

  function fetchPatientFromQueue(patientId, tab) {
    setLoading(true);
    axios
      .get(`/apiV1/appointment-received/`, {
        params: {
          date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
          date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
          doctor: selectedDoctor,
        },
      })
      .then((res) => {
        const inQueue = [
          ...(res.data?.accepted || []).filter((e) => !e.is_prescription_generated),
          ...(res.data?.equeue || []),
        ];
        const recentList = (res.data?.accepted || []).filter(
          (e) => e.is_prescription_generated
        );
        const delayList = res.data?.delayed || [];

        const allPatients = [...inQueue, ...recentList, ...delayList];
        const found = allPatients.find(
          (p) => String(p.patient) === String(patientId)
        );

        if (found) {
          setSelectedPatient(found);
          fetchPrescriptionHistory({ patient: found.patient, doctor: selectedDoctor });
          fetchPatientTrends({ patient_id: found.patient });
          fetchExtraFiles({ patient: found.patient });
        } else {
          // Patient not in today's queue — try sessionStorage (e.g. navigated from dashboard/clinic)
          try {
            const stored = sessionStorage.getItem("appointmentDetails");
            if (stored) {
              const storedAppt = JSON.parse(stored);
              if (storedAppt && String(storedAppt.patient) === String(patientId)) {
                setSelectedPatient(storedAppt);
                fetchPrescriptionHistory({ patient: storedAppt.patient, doctor: selectedDoctor });
                fetchPatientTrends({ patient_id: storedAppt.patient });
                fetchExtraFiles({ patient: storedAppt.patient });
                return;
              }
            }
          } catch (err) {
            console.error("Failed to load patient from sessionStorage:", err);
          }
          setLoading(false);
        }
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });
  }


  function fetchPrescriptionHistory(params = {}) {
    axios
      .get(`apiV1/prescription/`, { params: { ...params } })
      .then((res) => {
        const items = Array.isArray(res?.data)
          ? res.data
          : (res?.data?.results ?? []);
        setPrescriptionHistory(items);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something Went Wrong!");
      })
      .finally(() => setLoading(false));
  }

  function fetchPatientTrends(params = {}) {
    axios
      .get(`apiV1/patient-trends/`, { params: { ...params } })
      .then((res) => {
        let data = res.data;
        let files = [];
        for (let i = 0; i < data.length; i++) {
          if (data[i]?.files?.length > 0) {
            let fileList = data[i]?.files;
            for (let j = 0; j < fileList.length; j++) {
              files.push({ file: fileList[j], date: data[i]?.date });
            }
          }
        }
        const groupedData = {};
        data?.forEach((entry) => {
          const date = entry.date;
          if (!groupedData[date] && entry?.vitals) {
            groupedData[date] = { ...entry?.vitals };
          }
        });
        setFileHistory(files);
        setVitalTrends(groupedData);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something Went Wrong!");
      });
  }

  function fetchExtraFiles(params = {}) {
    axios
      .get(`apiV1/electronics-health-record/`, { params: { ...params } })
      .then((res) => {
        const record = res?.data[0];
        if (record) {
          setExtraFileId(record.id);
          const files = record.files || [];
          let needsUpdate = false;
          const updatedFiles = files.map((f) => {
            const fileId = f.id || f.file_id;
            if (!fileId) {
              needsUpdate = true;
              return {
                ...f,
                id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              };
            }
            return f;
          });
          if (needsUpdate) {
            axios
              .put(`apiV1/electronics-health-record/${record.id}/`, { files: updatedFiles })
              .then(() => setExtraFileList(updatedFiles))
              .catch((err) => console.error("Failed to update EHR files:", err));
          } else {
            setExtraFileList(updatedFiles);
          }
        } else {
          setExtraFileList([]);
        }
      })
      .catch((err) => console.error(err));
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
      },
    });
  }

  function handleNewCase(templateDetails, options = {}) {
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
      allergy: data?.patient__allergy,
      medical_history: data?.patient__medical_history,
      referred_by: data?.patient__referred_by,
      prefix: data?.patient__prefix,
      avatar: data?.patient__avatar,
      uhid: data?.patient__uhid || data?.uhid || data?.patient?.uhid || data?.patient_uhid || '',
      abha_number: data?.patient__abha_number,
      abha: data?.patient__abha,
      address: [
        data?.patient__address,
        data?.patient__city,
        data?.patient__state,
        data?.patient__pincode,
      ].filter(Boolean).join(', ') || data?.patient__address,
    };
    if (templateDetails) {
      obj.template = templateDetails;
    }
    sessionStorage.setItem("patientData", JSON.stringify(obj));
    sessionStorage.setItem("appointmentDetails", JSON.stringify(selectedPatient));
    sessionStorage.setItem("filterDate", dayjs(selectedDate).format("YYYY-MM-DD"));
    if (options?.isNewCase) {
      const doctorId = dataValue?.dataState?.selectedDoctor || localStorage.getItem('selectedDoctor');
      const patientId = data?.patient;
      const appointmentId = selectedPatient?.id || data?.appointment_id || data?.appointment;
      if (doctorId && patientId) {
        localStorage.removeItem(`prescription-draft-${doctorId}-${patientId}-${appointmentId || 'no-appointment'}`);
      }
    }

    navigate(`/prescription`, {
      state: {
        patient: obj,
        filter_date: dayjs(selectedDate).format("YYYY-MM-DD"),
        appointmentDetails: selectedPatient,
        isNewCase: options?.isNewCase || false,
        source: options?.source || 'auto',
      },
    });
  }

  function handleSelectTemplate(template, options = {}) {
    handleNewCase(template, { isNewCase: true, ...options });
  }

  if (currUserData?.roles?.id == 8) {
    return <DoctorOnly />;
  }

  if (loading) {
    return <PatientProfileSkeleton />;
  }

  return (
    <div style={{ height: "calc(100vh - 64px)", overflowY: "auto" }}>
      {selectedPatient ? (
        <PatientDetails
          details={selectedPatient}
          fetchQueue={() =>
            fetchPatientFromQueue(
              selectedPatient?.patient,
              new URLSearchParams(location.search).get("selectedTab") ?? "Queue"
            )
          }
          prescriptionHistory={prescriptionHistory}
          vitalTrends={vitalTrends}
          fileHistory={fileHistory}
          extraFileList={extraFileList}
          extraFileId={extraFileId}
          handleNewCase={handleNewCase}
          handleCanvas={handleCanvas}
          handleSelectTemplate={handleSelectTemplate}
          fetchExtraFiles={() => fetchExtraFiles({ patient: selectedPatient?.patient })}
        />
      ) : (
        <div
          className="d-flex flex-column align-items-center justify-content-center"
          style={{ height: "100%", color: "#94a3b8" }}
        >
          <p style={{ fontSize: 15, color: "#94a3b8" }}>
            No patient selected. Go back to{" "}
            <span
              onClick={() => navigate("/patient-profile/patients")}
              style={{ color: "#01549A", cursor: "pointer", textDecoration: "underline" }}
            >
              Patient List
            </span>{" "}
            to select a patient.
          </p>
        </div>
      )}
    </div>
  );
}

export default PatientProfile;