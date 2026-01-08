// import {
//   LeftOutlined,
//   PlusCircleOutlined,
//   PrinterOutlined,
//   RightOutlined,
// } from "@ant-design/icons";
// import { Button, Empty, Space, Spin, Tag, Image } from "antd";
// import dayjs from "dayjs";
// import React, { useEffect, useState } from "react";
// import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
// import { useData } from "../../../context/data-context";
// import printPrescription from "../../utils/printPrescription";
// import { getAllTranslated } from "../../utils/getTranslations";

// // Inline styles
// const styles = {
//   container: {
//     width: "100%",
//     overflow: "hidden",
//   },
//   header: {
//     padding: "8px 16px",
//     minHeight: "60px",
//     display: "flex",
//     alignItems: "center",
//   },
//   headerContent: {
//     width: "100%",
//     display: "flex",
//     flexDirection: "column",
//     gap: "12px",
//   },
//   prescriptionDate: {
//     whiteSpace: "nowrap",
//     fontWeight: "500",
//     fontSize: "14px",
//     color: "#333",
//     textAlign: "center",
//   },
//   controlsContainer: {
//     display: "flex",
//     flexWrap: "wrap",
//     alignItems: "center",
//     gap: "12px",
//     width: "100%",
//     justifyContent: "center",
//   },
//   navigationContainer: {
//     flexShrink: 0,
//     display: "flex",
//     alignItems: "center",
//     gap: "8px",
//   },
//   navigationText: {
//     whiteSpace: "nowrap",
//     fontSize: "14px",
//     color: "#666",
//     margin: 0,
//     minWidth: "60px",
//     textAlign: "center",
//   },
//   contentContainer: {
//     height: "calc(100vh - 300px)",
//     overflowY: "auto",
//     overflowX: "hidden",
//   },
//   analogWrapper: {
//     display: "flex",
//     justifyContent: "center",
//     alignItems: "center",
//     height: "100%",
//     padding: "16px",
//   },
//   previewWrapper: {
//     width: "100%",
//     overflowX: "auto",
//   },
//   emptyState: {
//     height: "100%",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//   },
// };

// // Media query styles
// const getResponsiveStyles = () => {
//   if (typeof window === 'undefined') return {};
  
//   const width = window.innerWidth;
  
//   if (width >= 768) {
//     return {
//       headerContent: { ...styles.headerContent, flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: "16px" },
//       controlsContainer: { ...styles.controlsContainer, width: "auto", justifyContent: "flex-end" },
//       prescriptionDate: { ...styles.prescriptionDate, fontSize: "15px", textAlign: "left" },
//       navigationText: { ...styles.navigationText, fontSize: "15px" },
//     };
//   }
  
//   if (width <= 767) {
//     return {
//       header: { ...styles.header, padding: "12px 8px" },
//       controlsContainer: { ...styles.controlsContainer, justifyContent: "space-between", gap: "8px" },
//       prescriptionDate: { ...styles.prescriptionDate, fontSize: "13px", width: "100%" },
//       navigationText: { ...styles.navigationText, fontSize: "12px", minWidth: "50px" },
//     };
//   }
  
//   if (width <= 480) {
//     return {
//       controlsContainer: { ...styles.controlsContainer, flexDirection: "column", alignItems: "stretch", gap: "12px" },
//       navigationContainer: { ...styles.navigationContainer, justifyContent: "center", order: -1 },
//       contentContainer: { ...styles.contentContainer, height: "calc(100vh - 350px)" },
//     };
//   }
  
//   if (width <= 360) {
//     return {
//       navigationContainer: { ...styles.navigationContainer, gap: "4px" },
//       navigationText: { ...styles.navigationText, fontSize: "11px", minWidth: "45px" },
//     };
//   }
  
//   return {};
// };

// function PrescriptionHistory({
//   history,
//   patient,
//   templateModal,
//   setTemplateModal,
//   setTemplateDetails,
// }) {
//   const [responsiveStyles, setResponsiveStyles] = useState({});
  
//   useEffect(() => {
//     setResponsiveStyles(getResponsiveStyles());
    
//     const handleResize = () => {
//       setResponsiveStyles(getResponsiveStyles());
//     };
    
//     window.addEventListener('resize', handleResize);
//     return () => window.removeEventListener('resize', handleResize);
//   }, []);

//   useEffect(() => {
//     setPrescriptions(history);
//   }, [history]);
//   const [prescriptions, setPrescriptions] = useState([]);
//   const [selectedIndex, setSelectedIndex] = useState(0);
//   const [prescriptionDetails, setPrescriptionDetails] = useState();
//   const [translating, setTranslating] = useState(true);

//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const { selectedDoctorDetails, selectedBranchDetails, settings } = storedData;

//   useEffect(() => {
//     let prescriptionInitial = prescriptions[selectedIndex]?.prescription;
//     if (!prescriptions[selectedIndex]?.analog_prescription) {
//       getPrescriptionDetails(prescriptionInitial);
//     }
//   }, [selectedIndex, prescriptions]);

//   const getPrescriptionDetails = async (prescriptionInitial) => {
//     setTranslating(true);
//     try {
//       const {
//         prescription: translatedPrescription,
//         advice: translatedAdvice,
//         instruction: translatedInstruction,
//       } = await getAllTranslated(
//         prescriptionInitial.prescription,
//         prescriptionInitial?.instruction,
//         prescriptionInitial?.advice,
//         settings?.language ?? "en"
//       );
//       setPrescriptionDetails({
//         ...prescriptionInitial,
//         prescription: translatedPrescription,
//         advice: translatedAdvice,
//         instruction: translatedInstruction,
//       });
//     } catch (e) {
//       console.log(e);
//     } finally {
//       setTranslating(false);
//     }
//   };

//   const printImage = (imageUrl) => {
//     const printWindow = window.open("", "_blank");
//     printWindow.document.write(`
//       <html>
//         <head>
//           <title>Print Image</title>
//           <style>
//             img {
//               max-width: 100%;
//               height: auto;
//             }
//           </style>
//         </head>
//         <body>
//           <img src="${imageUrl}" onload="window.print();" />
//         </body>
//       </html>
//     `);
//     printWindow.document.close();
//     setTimeout(() => {
//       printWindow.close();
//     }, 200);
//   };

//   const mergedStyles = {
//     header: { ...styles.header, ...responsiveStyles.header },
//     headerContent: { ...styles.headerContent, ...responsiveStyles.headerContent },
//     prescriptionDate: { ...styles.prescriptionDate, ...responsiveStyles.prescriptionDate },
//     controlsContainer: { ...styles.controlsContainer, ...responsiveStyles.controlsContainer },
//     navigationContainer: { ...styles.navigationContainer, ...responsiveStyles.navigationContainer },
//     navigationText: { ...styles.navigationText, ...responsiveStyles.navigationText },
//     contentContainer: { ...styles.contentContainer, ...responsiveStyles.contentContainer },
//   };

//   return (
//     <div className="details_card" style={styles.container}>
//       <Spin spinning={translating} style={{ width: "100%" }}>
//         <div style={mergedStyles.header}>
//           {history?.length > 0 ? (
//             <div style={mergedStyles.headerContent}>
//               <div style={mergedStyles.prescriptionDate}>
//                 {dayjs(prescriptions[selectedIndex]?.created_at).format(
//                   "DD MMMM YYYY"
//                 )}
//               </div>
//               <div style={mergedStyles.controlsContainer}>
//                 <Tag
//                   className="th-14 py-1 th-pointer"
//                   color="magenta"
//                   icon={<PlusCircleOutlined />}
//                   onClick={() => {
//                     setTemplateModal(true);
//                     setTemplateDetails(prescriptions[selectedIndex]);
//                   }}
//                   style={{ whiteSpace: "nowrap", margin: 0 }}
//                 >
//                   Template
//                 </Tag>
//                 <Button
//                   icon={<PrinterOutlined />}
//                   shape="circle"
//                   size="small"
//                   type="primary"
//                   onClick={() => {
//                     if (prescriptions[selectedIndex]?.analog_prescription) {
//                       printImage(
//                         prescriptions[selectedIndex]?.analog_prescription
//                       );
//                     } else {
//                       printPrescription({
//                         appointment_number:
//                           prescriptions[selectedIndex]
//                             ?.appointment__appointment_number,
//                         patient: patient,
//                         prescriptionDetails: {
//                           ...prescriptionDetails,
//                           symptoms:
//                             prescriptionDetails?.symptom_with_severity ??
//                             prescriptionDetails?.symptoms,
//                           medicinalNote: prescriptionDetails?.medicinalNote,
//                         },
//                         date: dayjs(
//                           prescriptions[selectedIndex]?.created_at
//                         ).format("D MMMM, YYYY"),
//                         selectedDoctorDetails: selectedDoctorDetails,
//                         selectedBranchDetails: selectedBranchDetails,
//                         settings: settings,
//                       });
//                     }
//                   }}
//                 />
//                 <Space align="center" style={mergedStyles.navigationContainer}>
//                   <Button
//                     icon={<LeftOutlined />}
//                     shape="circle"
//                     size="small"
//                     type="primary"
//                     disabled={selectedIndex === 0}
//                     onClick={() => {
//                       setSelectedIndex((prev) => prev - 1);
//                     }}
//                   />
//                   <p style={mergedStyles.navigationText}>
//                     {selectedIndex + 1} of {prescriptions?.length}
//                   </p>
//                   <Button
//                     icon={<RightOutlined />}
//                     shape="circle"
//                     size="small"
//                     type="primary"
//                     disabled={selectedIndex === prescriptions.length - 1}
//                     onClick={() => {
//                       setSelectedIndex((prev) => prev + 1);
//                     }}
//                   />
//                 </Space>
//               </div>
//             </div>
//           ) : (
//             <p className="m-0 th-14 th-fw-500">Prescription History</p>
//           )}
//         </div>
//         <hr className="m-0" />
//         <div style={mergedStyles.contentContainer}>
//           {history?.length > 0 ? (
//             prescriptions[selectedIndex]?.analog_prescription ? (
//               <div style={styles.analogWrapper}>
//                 <Image
//                   src={prescriptions[selectedIndex]?.analog_prescription}
//                   alt="Analog Prescription"
//                   style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
//                   preview={false}
//                 />
//               </div>
//             ) : (
//               <div style={styles.previewWrapper}>
//                 <PrescriptionPreview
//                   appointment_number={
//                     prescriptions[selectedIndex]?.appointment__appointment_number
//                   }
//                   patient={patient}
//                   doctor={selectedDoctorDetails}
//                   vitalSigns={prescriptionDetails?.vital_sign ?? {}}
//                   diagnosis={prescriptionDetails?.diagnosis}
//                   summary={prescriptionDetails?.summary}
//                   prescription={prescriptionDetails?.prescription ?? []}
//                   clinicDetails={selectedBranchDetails}
//                   instruction={prescriptionDetails?.instruction?.filter(
//                     (e) => e?.length > 0
//                   )}
//                   tests={prescriptionDetails?.lab_test?.map((e) => e.name)}
//                   investigations={prescriptionDetails?.investigations || []}
//                   revisit={prescriptionDetails?.next_follow_up || "No Follow Up"}
//                   advice={prescriptionDetails?.advice?.filter(
//                     (e) => e?.length > 0
//                   )}
//                   findings={prescriptionDetails?.findings}
//                   observations={prescriptionDetails?.observations}
//                   symptoms={
//                     prescriptionDetails?.symptom_with_severity ??
//                     prescriptionDetails?.symptoms
//                   }
//                   date={dayjs(prescriptions[selectedIndex]?.created_at).format(
//                     "D MMMM, YYYY"
//                   )}
//                   followupNote={prescriptionDetails?.followup_note}
//                   medicinalNote={prescriptionDetails?.medicinalNote}
//                   {...settings}
//                 />
//               </div>
//             )
//           ) : (
//             <div style={styles.emptyState}>
//               <Empty description={"No Prescriptions"} />
//             </div>
//           )}
//         </div>
//       </Spin>
//     </div>
//   );
// }

// export default PrescriptionHistory;



import {
  LeftOutlined,
  PlusCircleOutlined,
  PrinterOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { Button, Empty, Space, Spin, Tag, Image } from "antd";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
import { useData } from "../../../context/data-context";
import printPrescription from "../../utils/printPrescription";
import { getAllTranslated } from "../../utils/getTranslations";

// Inline styles
const styles = {
  container: {
    width: "100%",
    overflow: "hidden",
  },
  header: {
    padding: "8px 16px",
    minHeight: "60px",
    display: "flex",
    alignItems: "center",
  },
  headerContent: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  prescriptionDate: {
    whiteSpace: "nowrap",
    fontWeight: "500",
    fontSize: "14px",
    color: "#333",
    textAlign: "center",
  },
  controlsContainer: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "12px",
    width: "100%",
    justifyContent: "center",
  },
  navigationContainer: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  navigationText: {
    whiteSpace: "nowrap",
    fontSize: "14px",
    color: "#666",
    margin: 0,
    minWidth: "60px",
    textAlign: "center",
  },
  contentContainer: {
    height: "calc(100vh - 300px)",
    overflowY: "auto",
    overflowX: "hidden",
  },
  analogWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
    padding: "16px",
  },
  previewWrapper: {
    width: "100%",
    overflowX: "auto",
  },
  emptyState: {
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

// Media query styles
const getResponsiveStyles = () => {
  if (typeof window === 'undefined') return {};
  
  const width = window.innerWidth;
  
  if (width >= 768) {
    return {
      headerContent: { ...styles.headerContent, flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: "16px" },
      controlsContainer: { ...styles.controlsContainer, width: "auto", justifyContent: "flex-end" },
      prescriptionDate: { ...styles.prescriptionDate, fontSize: "15px", textAlign: "left" },
      navigationText: { ...styles.navigationText, fontSize: "15px" },
    };
  }
  
  if (width <= 767) {
    return {
      header: { ...styles.header, padding: "12px 8px" },
      controlsContainer: { ...styles.controlsContainer, justifyContent: "space-between", gap: "8px" },
      prescriptionDate: { ...styles.prescriptionDate, fontSize: "13px", width: "100%" },
      navigationText: { ...styles.navigationText, fontSize: "12px", minWidth: "50px" },
    };
  }
  
  if (width <= 480) {
    return {
      controlsContainer: { ...styles.controlsContainer, flexDirection: "column", alignItems: "stretch", gap: "12px" },
      navigationContainer: { ...styles.navigationContainer, justifyContent: "center", order: -1 },
      contentContainer: { ...styles.contentContainer, height: "calc(100vh - 350px)" },
    };
  }
  
  if (width <= 360) {
    return {
      navigationContainer: { ...styles.navigationContainer, gap: "4px" },
      navigationText: { ...styles.navigationText, fontSize: "11px", minWidth: "45px" },
    };
  }
  
  return {};
};

function PrescriptionHistory({
  history,
  patient,
  templateModal,
  setTemplateModal,
  setTemplateDetails,
}) {
  const [responsiveStyles, setResponsiveStyles] = useState({});
  
  useEffect(() => {
    setResponsiveStyles(getResponsiveStyles());
    
    const handleResize = () => {
      setResponsiveStyles(getResponsiveStyles());
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setPrescriptions(history);
  }, [history]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [prescriptionDetails, setPrescriptionDetails] = useState();
  const [translating, setTranslating] = useState(true);

  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctorDetails, selectedBranchDetails, settings } = storedData;

  useEffect(() => {
    let prescriptionInitial = prescriptions[selectedIndex]?.prescription;
    if (!prescriptions[selectedIndex]?.analog_prescription) {
      getPrescriptionDetails(prescriptionInitial);
    }
  }, [selectedIndex, prescriptions]);

  const getPrescriptionDetails = async (prescriptionInitial) => {
    setTranslating(true);
    try {
      const {
        prescription: translatedPrescription,
        advice: translatedAdvice,
        instruction: translatedInstruction,
      } = await getAllTranslated(
        prescriptionInitial.prescription,
        prescriptionInitial?.instruction,
        prescriptionInitial?.advice,
        settings?.language ?? "en"
      );
      setPrescriptionDetails({
        ...prescriptionInitial,
        prescription: translatedPrescription,
        advice: translatedAdvice,
        instruction: translatedInstruction,
      });
    } catch (e) {
      console.log(e);
    } finally {
      setTranslating(false);
    }
  };

  const printImage = (imageUrl) => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Image</title>
          <style>
            img {
              max-width: 100%;
              height: auto;
            }
          </style>
        </head>
        <body>
          <img src="${imageUrl}" onload="window.print();" />
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.close();
    }, 200);
  };

  const mergedStyles = {
    header: { ...styles.header, ...responsiveStyles.header },
    headerContent: { ...styles.headerContent, ...responsiveStyles.headerContent },
    prescriptionDate: { ...styles.prescriptionDate, ...responsiveStyles.prescriptionDate },
    controlsContainer: { ...styles.controlsContainer, ...responsiveStyles.controlsContainer },
    navigationContainer: { ...styles.navigationContainer, ...responsiveStyles.navigationContainer },
    navigationText: { ...styles.navigationText, ...responsiveStyles.navigationText },
    contentContainer: { ...styles.contentContainer, ...responsiveStyles.contentContainer },
  };

  return (
    <div className="details_card" style={styles.container}>
      <Spin spinning={translating} style={{ width: "100%" }}>
        <div style={mergedStyles.header}>
          {history?.length > 0 ? (
            <div style={mergedStyles.headerContent}>
              <div style={mergedStyles.prescriptionDate}>
                {dayjs(prescriptions[selectedIndex]?.created_at).format(
                  "DD MMMM YYYY"
                )}
              </div>
              <div style={mergedStyles.controlsContainer}>
                <Tag
                  className="th-14 py-1 th-pointer"
                  color="magenta"
                  icon={<PlusCircleOutlined />}
                  onClick={() => {
                    setTemplateModal(true);
                    setTemplateDetails(prescriptions[selectedIndex]);
                  }}
                  style={{ whiteSpace: "nowrap", margin: 0 }}
                >
                  Template
                </Tag>
                <Button
                  icon={<PrinterOutlined />}
                  shape="circle"
                  size="small"
                  type="primary"
                  onClick={() => {
                    if (prescriptions[selectedIndex]?.analog_prescription) {
                      printImage(
                        prescriptions[selectedIndex]?.analog_prescription
                      );
                    } else {
                      printPrescription({
                        appointment_number:
                          prescriptions[selectedIndex]
                            ?.appointment__appointment_number,
                        patient: patient,
                        prescriptionDetails: {
                          ...prescriptionDetails,
                          symptoms:
                            prescriptionDetails?.symptom_with_severity ??
                            prescriptionDetails?.symptoms,
                          medicinalNote: prescriptionDetails?.medicinalNote,
                        },
                        date: dayjs(
                          prescriptions[selectedIndex]?.created_at
                        ).format("D MMMM, YYYY"),
                        selectedDoctorDetails: selectedDoctorDetails,
                        selectedBranchDetails: selectedBranchDetails,
                        settings: settings,
                      });
                    }
                  }}
                />
                <Space align="center" style={mergedStyles.navigationContainer}>
                  <Button
                    icon={<LeftOutlined />}
                    shape="circle"
                    size="small"
                    type="primary"
                    disabled={selectedIndex === 0}
                    onClick={() => {
                      setSelectedIndex((prev) => prev - 1);
                    }}
                  />
                  <p style={mergedStyles.navigationText}>
                    {selectedIndex + 1} of {prescriptions?.length}
                  </p>
                  <Button
                    icon={<RightOutlined />}
                    shape="circle"
                    size="small"
                    type="primary"
                    disabled={selectedIndex === prescriptions.length - 1}
                    onClick={() => {
                      setSelectedIndex((prev) => prev + 1);
                    }}
                  />
                </Space>
              </div>
            </div>
          ) : (
            <p className="m-0 th-14 th-fw-500">Prescription History</p>
          )}
        </div>
        <hr className="m-0" />
        <div style={mergedStyles.contentContainer}>
          {history?.length > 0 ? (
            prescriptions[selectedIndex]?.analog_prescription ? (
              <div style={styles.analogWrapper}>
                <Image
                  src={prescriptions[selectedIndex]?.analog_prescription}
                  alt="Analog Prescription"
                  style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                  preview={false}
                />
              </div>
            ) : (
              <div style={styles.previewWrapper}>
                <PrescriptionPreview
                  appointment_number={
                    prescriptions[selectedIndex]?.appointment__appointment_number
                  }
                  patient={patient}
                  doctor={selectedDoctorDetails}
                  vitalSigns={prescriptionDetails?.vital_sign ?? {}}
                  diagnosis={prescriptionDetails?.diagnosis}
                  summary={prescriptionDetails?.summary}
                  prescription={prescriptionDetails?.prescription ?? []}
                  clinicDetails={selectedBranchDetails}
                  // --- OPTIMAL FIX 1 ---
                  // Safely filter instructions, ensuring it's an array first.
                  instruction={
                    Array.isArray(prescriptionDetails?.instruction)
                      ? prescriptionDetails.instruction.filter((e) => e?.length > 0)
                      : []
                  }
                  tests={prescriptionDetails?.lab_test?.map((e) => e.name)}
                  investigations={prescriptionDetails?.investigations || []}
                  revisit={prescriptionDetails?.next_follow_up || "No Follow Up"}
                  // --- OPTIMAL FIX 2 ---
                  // Safely filter advice, ensuring it's an array first.
                  advice={
                    Array.isArray(prescriptionDetails?.advice)
                      ? prescriptionDetails.advice.filter((e) => e?.length > 0)
                      : []
                  }
                  findings={prescriptionDetails?.findings}
                  observations={prescriptionDetails?.observations}
                  symptoms={
                    prescriptionDetails?.symptom_with_severity ??
                    prescriptionDetails?.symptoms
                  }
                  date={dayjs(prescriptions[selectedIndex]?.created_at).format(
                    "D MMMM, YYYY"
                  )}
                  followupNote={prescriptionDetails?.followup_note}
                  medicinalNote={prescriptionDetails?.medicinalNote}
                  {...settings}
                />
              </div>
            )
          ) : (
            <div style={styles.emptyState}>
              <Empty description={"No Prescriptions"} />
            </div>
          )}
        </div>
      </Spin>
    </div>
  );
}

export default PrescriptionHistory;