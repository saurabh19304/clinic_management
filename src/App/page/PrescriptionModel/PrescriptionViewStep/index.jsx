
// import React, { useEffect, useState } from "react";
// import PrescriptionPreview from "../PrescriptionPreview";
// import "../index.css";
// import { Avatar, Button, Form, Input, Modal, Space, Tag } from "antd";
// import {
//   HeatMapOutlined,
//   LeftOutlined,
//   PhoneOutlined,
//   PlusOutlined,
//   PrinterOutlined,
//   SaveOutlined,
//   YoutubeFilled,
// } from "@ant-design/icons";
// import getRandomColor from "../../../component/UtilComponents/getRandomColor";
// import { useForm } from "antd/es/form/Form";
// import DoctorReferral from "../DoctorReferral";
// import {
//   getTranslatedAdvice,
//   getTranslatedInstruction,
//   getTranslatedPrescription,
// } from "../../../utils/getTranslations";
// import { useData } from "../../../../context/data-context";

// function PrescriptionViewStep({
//   appointment_number,
//   patient,
//   doctor,
//   vitalSigns,
//   diagnosis,
//   summary,
//   prescription,
//   clinicDetails,
//   instruction,
//   tests,
//   observations, // Observations data from the new subsection
//   findings, // Findings data (previously called observation)
//   symptoms,
//   revisit,
//   advice,
//   date,
//   editAgain,
//   saveAsTemplate,
//   nameModal,
//   setNameModal,
//   templateLoading,
//   templateAdded,
//   handlePrintAndSave,
//   onSubmit,
//   settings,
//   followupNote,
//   submitLoading,
//   referredDoctor,
//   setReferredDoctor,
//   medicinalNote,
//   investigations = [],
// }) {
//   const [form] = useForm();
//   const dataValue = useData();
//   const { settings: config } = dataValue?.dataState;

//   function saveTemplate(value) {
//     saveAsTemplate(value?.title);
//   }

//   const [translatedData, setTranslatedData] = useState({
//     prescription: prescription,
//     instruction: instruction,
//     advice: advice,
//   });

//   // Add debug logs to see what's happening with advice
//   console.log('=== PRESCRIPTION VIEW STEP DEBUG ===');
//   console.log('Original advice prop:', advice);
//   console.log('Type of advice:', typeof advice);
//   console.log('Is array:', Array.isArray(advice));
//   console.log('Translated advice state:', translatedData.advice);
//   console.log('=== END DEBUG ===');
//   console.log('Findings data:', findings);
//   console.log('Observations data:', observations);

//   useEffect(() => {
//     // Translate prescription
//     getTranslatedPrescription(
//       translatedData.prescription,
//       config?.language ?? "en"
//     )
//       .then((data) => {
//         setTranslatedData((prev) => ({
//           ...prev,
//           prescription: data,
//         }));
//       })
//       .catch((err) => {
//         // Translation error - silently continue with original data
//         console.log("Prescription translation failed, using original data");
//       });

//     // Translate instructions
//     getTranslatedInstruction(
//       translatedData.instruction,
//       config?.language ?? "en"
//     )
//       .then((data) => {
//         setTranslatedData((prev) => ({
//           ...prev,
//           instruction: data,
//         }));
//       })
//       .catch((err) => {
//         // Translation error - silently continue with original data
//         console.log("Instruction translation failed, using original data");
//       });

//     // Translate advice - UNCOMMENT THIS
//     getTranslatedAdvice(translatedData.advice, config?.language ?? "en")
//       .then((data) => {
//         setTranslatedData((prev) => ({
//           ...prev,
//           advice: data,
//         }));
//       })
//       .catch((err) => {
//         console.log("Advice translation failed, using original data");
//       });
//   }, [config?.language]);

//   // Helper function to safely process advice data
//   const getProcessedAdvice = () => {
//     // Use the original advice prop directly to avoid translation issues
//     const currentAdvice = advice;
    
//     console.log('Processing advice:', currentAdvice);
    
//     if (!currentAdvice) {
//       console.log('No advice data found');
//       return [];
//     }
    
//     if (Array.isArray(currentAdvice)) {
//       // Filter out empty strings but keep the array structure
//       const filtered = currentAdvice.filter(each => each && each.toString().trim().length > 0);
//       console.log('Filtered advice array:', filtered);
//       return filtered;
//     }
    
//     if (typeof currentAdvice === 'string') {
//       // If it's a string, split by commas and filter
//       const splitAdvice = currentAdvice.split(',').map(item => item.trim()).filter(item => item.length > 0);
//       console.log('Split advice from string:', splitAdvice);
//       return splitAdvice;
//     }
    
//     console.log('Unknown advice format, returning empty array');
//     return [];
//   };

//   const processedAdvice = getProcessedAdvice();
//   console.log('Final processed advice for preview:', processedAdvice);

//   return (
//     <>
//       <div className="d-flex justify-content-between px-2">
//         <Space className="">
//           <Button onClick={editAgain} icon={<LeftOutlined />}>
//             Edit Again
//           </Button>
//           {!templateAdded && (
//             <Button
//               onClick={() => {
//                 setNameModal(true);
//               }}
//               icon={<SaveOutlined />}
//             >
//               Save as Template
//             </Button>
//           )}
//         </Space>
//         <Space className="">
//           <Button
//             loading={submitLoading}
//             icon={<PrinterOutlined />}
//             onClick={() => {
//               onSubmit(false);
//             }}
//           >
//             Submit
//           </Button>
//           <Button
//             icon={<PrinterOutlined />}
//             onClick={handlePrintAndSave}
//             type="primary"
//             loading={submitLoading}
//           >
//             Print & Submit
//           </Button>
//         </Space>
//       </div>
//       <div className="row px-3">
//         <div className="col-md-8 p-2">
//           <div
//             className="th-br-8 card th-hidden-scrollbar shadow-sm"
//             style={{ maxHeight: "77vh", overflowY: "scroll" }}
//           >
//             <PrescriptionPreview
//               appointment_number={appointment_number}
//               patient={patient}
//               doctor={doctor}
//               vitalSigns={vitalSigns}
//               diagnosis={diagnosis}
//               summary={summary}
//               prescription={translatedData?.prescription}
//               medicinalNote={medicinalNote}
//               clinicDetails={clinicDetails}
//               instruction={translatedData?.instruction?.filter(
//                 (each) => each?.length > 0
//               )}
//               tests={tests}
//               investigations={investigations}
//               findings={findings} // Pass findings data
//               observations={observations} // Pass observations data
//               symptoms={symptoms}
//               revisit={revisit}
//                advice={Array.isArray(advice) ? advice : (typeof advice === 'string' ? [advice] : [])} // Simple direct approach // Use the processed advice instead of filtered translated data
//               date={date}
//               {...settings}
//               followupNote={followupNote}
//             />
//           </div>
//         </div>
//         <div className="p-2 col-md-4">
//           <DoctorReferral
//             doctorName={`Dr. ${[
//               doctor?.first_name || "",
//               doctor?.middle_name || "",
//               doctor?.last_name || "",
//             ]
//               .filter(Boolean)
//               .join(" ")}`}
//             patientName={[
//               patient?.first_name ?? "",
//               patient?.middle_name ?? "",
//               patient?.last_name ?? "",
//             ]?.join(" ")}
//             selectedCard={referredDoctor}
//             setSelectedCard={setReferredDoctor}
//           />
//         </div>
//       </div>
//       <Modal
//         open={nameModal}
//         onCancel={() => {
//           setNameModal(false);
//         }}
//         title={
//           <div className="pr-5 d-flex justify-content-between align-items-center">
//             <div className="mr-3">Save Template</div>
//             <div className="">
//               <a
//                 href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
//                 target="__blank"
//                 className=""
//                 rel="noopener noreferrer"
//               >
//                 <YoutubeFilled className="" style={{ color: "#FE0000" }} /> Need
//                 Help?
//               </a>
//             </div>
//           </div>
//         }
//         okText="Save"
//         okButtonProps={{
//           htmlType: "submit",
//           form: "templateForm",
//           type: "primary",
//           loading: templateLoading,
//         }}
//         cancelButtonProps={{
//           disabled: templateLoading,
//         }}
//       >
//         <Form
//           layout="vertical"
//           form={form}
//           id="templateForm"
//           onFinish={saveTemplate}
//           disabled={templateLoading}
//         >
//           <Form.Item
//             name="title"
//             label="Save As"
//             rules={[{ required: true, message: "Title is required" }]}
//           >
//             <Input 
//               placeholder="Name of the Complaint, Symptoms, Disease, Disorder" 
//               className="w-100"
//               disabled={templateLoading}
//             />
//           </Form.Item>
//         </Form>
//       </Modal>
//     </>
//   );
// }

// export default PrescriptionViewStep;



import React, { useEffect, useState } from "react";
import PrescriptionPreview from "../PrescriptionPreview";
import "../index.css";
import { Avatar, Button, Form, Input, Modal, Space, Tag } from "antd";
import {
  HeatMapOutlined,
  LeftOutlined,
  PhoneOutlined,
  PlusOutlined,
  PrinterOutlined,
  SaveOutlined,
  YoutubeFilled,
} from "@ant-design/icons";
import getRandomColor from "../../../component/UtilComponents/getRandomColor";
import { useForm } from "antd/es/form/Form";
import DoctorReferral from "../DoctorReferral";
import {
  getTranslatedAdvice,
  getTranslatedInstruction,
  getTranslatedPrescription,
} from "../../../utils/getTranslations";
import { useData } from "../../../../context/data-context";

function PrescriptionViewStep({
  appointment_number,
  patient,
  doctor,
  vitalSigns,
  diagnosis,
  summary,
  prescription,
  clinicDetails,
  instruction,
  tests,
  observations, // Observations data from the new subsection
  findings, // Findings data (previously called observation)
  symptoms,
  revisit,
  advice,
  date,
  editAgain,
  saveAsTemplate,
  nameModal,
  setNameModal,
  templateLoading,
  templateAdded,
  handlePrintAndSave,
  onSubmit,
  settings,
  followupNote,
  submitLoading,
  referredDoctor,
  setReferredDoctor,
  medicinalNote,
  investigations = [],
}) {
  const [form] = useForm();
  const dataValue = useData();
  const { settings: config } = dataValue?.dataState;

  function saveTemplate(value) {
    saveAsTemplate(value?.title);
  }

  const [translatedData, setTranslatedData] = useState({
    prescription: prescription,
    instruction: instruction,
    advice: advice,
  });

  // Helper function to check if medicine has base data
  const medicineHasBaseData = (medicine) => {
    if (!medicine) return false;
    return medicine?.frequency || medicine?.Intake || medicine?.durationNumber;
  };

  // Transform prescription data to include both base and tapering data for preview
  const transformPrescriptionForPreview = (prescriptionData) => {
    if (!Array.isArray(prescriptionData)) return prescriptionData;
    
    return prescriptionData.map((med, index) => {
      // Create a copy of the medicine
      const transformedMed = { ...med };
      
      // Check for Tapering
      const isTapering = med.isTapering || med.is_tapering;
      const steps = isTapering ? (med.taperingSteps || med.taper_schedule) : null;
      const hasBaseData = medicineHasBaseData(med);
      
      // Add flag to indicate this medicine should show both base and tapering in preview
      if (isTapering && steps && steps.length > 0 && hasBaseData) {
        transformedMed.showBaseAndTapering = true;
        transformedMed.taperingSteps = steps;
      }
      
      return transformedMed;
    });
  };

  // Transform prescription before translation
  const transformedPrescription = transformPrescriptionForPreview(prescription);

  useEffect(() => {
    // Translate prescription - use transformed data
    getTranslatedPrescription(
      transformedPrescription,
      config?.language ?? "en"
    )
      .then((data) => {
        setTranslatedData((prev) => ({
          ...prev,
          prescription: data,
        }));
      })
      .catch((err) => {
        // Translation error - use original transformed data
        console.log("Prescription translation failed, using original data");
        setTranslatedData((prev) => ({
          ...prev,
          prescription: transformedPrescription,
        }));
      });

    // Translate instructions
    getTranslatedInstruction(
      instruction,
      config?.language ?? "en"
    )
      .then((data) => {
        setTranslatedData((prev) => ({
          ...prev,
          instruction: data,
        }));
      })
      .catch((err) => {
        // Translation error - silently continue with original data
        console.log("Instruction translation failed, using original data");
      });

    // Translate advice
    getTranslatedAdvice(advice, config?.language ?? "en")
      .then((data) => {
        setTranslatedData((prev) => ({
          ...prev,
          advice: data,
        }));
      })
      .catch((err) => {
        console.log("Advice translation failed, using original data");
      });
  }, [config?.language, prescription]);

  // Helper function to safely process advice data
  const getProcessedAdvice = () => {
    // Use the original advice prop directly to avoid translation issues
    const currentAdvice = advice;
    
    if (!currentAdvice) {
      return [];
    }
    
    if (Array.isArray(currentAdvice)) {
      // Filter out empty strings but keep the array structure
      return currentAdvice.filter(each => each && each.toString().trim().length > 0);
    }
    
    if (typeof currentAdvice === 'string') {
      // If it's a string, split by commas and filter
      return currentAdvice.split(',').map(item => item.trim()).filter(item => item.length > 0);
    }
    
    return [];
  };

  const processedAdvice = getProcessedAdvice();

  // Add debug logs for prescription data
  console.log('=== PRESCRIPTION VIEW STEP DEBUG ===');
  console.log('Original prescription:', prescription);
  console.log('Transformed prescription:', transformedPrescription);
  console.log('Translated prescription:', translatedData.prescription);
  
  prescription?.forEach((med, index) => {
    console.log(`Medicine ${index}:`, {
      name: med.drug_name,
      isTapering: med.isTapering || med.is_tapering,
      hasBaseData: medicineHasBaseData(med),
      frequency: med.frequency,
      Intake: med.Intake,
      durationNumber: med.durationNumber,
      taperingSteps: med.taperingSteps || med.taper_schedule
    });
  });
  console.log('=== END DEBUG ===');

  return (
    <>
      <div className="d-flex justify-content-between px-2">
        <Space className="">
          <Button onClick={editAgain} icon={<LeftOutlined />}>
            Edit Again
          </Button>
          {!templateAdded && (
            <Button
              onClick={() => {
                setNameModal(true);
              }}
              icon={<SaveOutlined />}
            >
              Save as Template
            </Button>
          )}
        </Space>
        <Space className="">
          <Button
            loading={submitLoading}
            icon={<PrinterOutlined />}
            onClick={() => {
              onSubmit(false);
            }}
          >
            Submit
          </Button>
          <Button
            icon={<PrinterOutlined />}
            onClick={handlePrintAndSave}
            type="primary"
            loading={submitLoading}
          >
            Print & Submit
          </Button>
        </Space>
      </div>
      <div className="row px-3">
        <div className="col-md-8 p-2">
          <div
            className="th-br-8 card th-hidden-scrollbar shadow-sm"
            style={{ maxHeight: "77vh", overflowY: "scroll" }}
          >
            <PrescriptionPreview
              appointment_number={appointment_number}
              patient={patient}
              doctor={doctor}
              vitalSigns={vitalSigns}
              diagnosis={diagnosis}
              summary={summary}
              prescription={translatedData.prescription} // Pass the transformed prescription
              medicinalNote={medicinalNote}
              clinicDetails={clinicDetails}
              instruction={translatedData.instruction?.filter(
                (each) => each?.length > 0
              )}
              tests={tests}
              investigations={investigations}
              findings={findings} // Pass findings data
              observations={observations} // Pass observations data
              symptoms={symptoms}
              revisit={revisit}
              advice={Array.isArray(advice) ? advice : (typeof advice === 'string' ? [advice] : [])}
              date={date}
              {...settings}
              followupNote={followupNote}
            />
          </div>
        </div>
        <div className="p-2 col-md-4">
          <DoctorReferral
            doctorName={`Dr. ${[
              doctor?.first_name || "",
              doctor?.middle_name || "",
              doctor?.last_name || "",
            ]
              .filter(Boolean)
              .join(" ")}`}
            patientName={[
              patient?.first_name ?? "",
              patient?.middle_name ?? "",
              patient?.last_name ?? "",
            ]?.join(" ")}
            selectedCard={referredDoctor}
            setSelectedCard={setReferredDoctor}
          />
        </div>
      </div>
      <Modal
        open={nameModal}
        onCancel={() => {
          setNameModal(false);
        }}
        title={
          <div className="pr-5 d-flex justify-content-between align-items-center">
            <div className="mr-3">Save Template</div>
            <div className="">
              <a
                href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
                target="__blank"
                className=""
                rel="noopener noreferrer"
              >
                <YoutubeFilled className="" style={{ color: "#FE0000" }} /> Need
                Help?
              </a>
            </div>
          </div>
        }
        okText="Save"
        okButtonProps={{
          htmlType: "submit",
          form: "templateForm",
          type: "primary",
          loading: templateLoading,
        }}
        cancelButtonProps={{
          disabled: templateLoading,
        }}
      >
        <Form
          layout="vertical"
          form={form}
          id="templateForm"
          onFinish={saveTemplate}
          disabled={templateLoading}
        >
          <Form.Item
            name="title"
            label="Save As"
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Input 
              placeholder="Name of the Complaint, Symptoms, Disease, Disorder" 
              className="w-100"
              disabled={templateLoading}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default PrescriptionViewStep;