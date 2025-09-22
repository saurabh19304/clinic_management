// import {
//   CalendarOutlined,
//   CloseOutlined,
//   DeleteOutlined,
//   InfoCircleOutlined,
// } from "@ant-design/icons";
// import { Button, Calendar, Form, Modal, Popconfirm, Segmented } from "antd";
// import TextArea from "antd/es/input/TextArea";
// import React, { useEffect, useState } from "react";
// import { followupOptions } from "../../../utils/constants";
// import dayjs from "dayjs";
// import { now, subtract, diff } from "../../../utils/timeProvider";

// const SymptomSeverityModal = ({
//   modalData,
//   onClose,
//   setSymptomSeverityData,
//   onDeleteSymptom = () => {},
// }) => {
//   const { symptom, symptomData, open, severityData } = modalData;
//   const [selectedSufferingSince, setSelectedSufferingSince] = useState();
//   const [sufferingDateModal, setSufferingDateModal] = useState(false);
//   const [selectedDate, setSelectedDate] = useState();
//   useEffect(() => {
//     if (severityData?.facing_since) {
//       const availableDates = followupOptions?.map((each) => each?.value);
//       if (!availableDates.includes(Number(severityData?.facing_since))) {
//         setSelectedSufferingSince(-1);
//         setSelectedDate(subtract(severityData?.facing_since, "days"));
//       } else {
//         setSelectedSufferingSince(severityData?.facing_since);
//       }
//     }
//     setCurrentSeverityData({
//       note: severityData?.note,
//       severity: severityData?.severity,
//     });
//   }, [severityData]);

//   function handleSelectFollowUp(value) {
//     setSelectedSufferingSince(value);
//     if (value == -1) {
//       setSufferingDateModal(true);
//     }
//   }
//   const [currentSeverityData, setCurrentSeverityData] = useState({
//     note: "",
//     severity: "",
//   });

//   const handleAddSeverity = () => {
//     const data = {
//       note: currentSeverityData?.note ?? "",
//       severity: currentSeverityData?.severity ?? "",
//       facing_since:
//         selectedSufferingSince === -1
//           ? diff(dayjs(selectedDate))
//           : selectedSufferingSince,
//     };
//     setSymptomSeverityData((prev) => ({
//       ...prev,
//       [symptom]: data,
//     }));
//     onClose();
//   };

//   const handleDelete = () => {
//     setSymptomSeverityData((prev) => {
//       const data = prev;
//       if (symptom in data) {
//         delete data[symptom];
//       }
//       return data;
//     });
//     onDeleteSymptom();
//     onClose();
//   };

//   return (
//     <Modal
//       open={open}
//       onCancel={onClose}
//       title={null}
//       closeIcon={null}
//       footer={
//         <Button
//           onClick={() => {
//             handleAddSeverity();
//           }}
//           className="w-100"
//           type="primary"
//           disabled={!currentSeverityData.note && !selectedSufferingSince}
//         >
//           Submit
//         </Button>
//       }
//     >
//       <div className="d-flex justify-content-between align-items-center">
//         <Popconfirm
//           title="Do you want to delete?"
//           okText="Yes"
//           onConfirm={handleDelete}
//         >
//           <Button size="small" icon={<DeleteOutlined />} danger />
//         </Popconfirm>
//         <p className="m-0 th-16 th-fw-600">{symptomData?.label}</p>
//         <CloseOutlined onClick={onClose} className="th-pointer" />
//       </div>
//       <Form layout="vertical" className="mt-4">
//         <Form.Item label="Note">
//           <TextArea
//             onChange={(e) => {
//               setCurrentSeverityData((prev) => ({
//                 ...prev,
//                 note: e.target.value,
//               }));
//             }}
//             value={currentSeverityData.note}
//             placeholder="Note"
//             rows={2}
//             className="w-100"
//           />
//         </Form.Item>
//         <Form.Item
//           label="Suffering since"
//           extra={
//             <div>
//               <InfoCircleOutlined /> Select one from the above options
//             </div>
//           }
//         >
//           <div
//             onClick={(e) => {
//               //USING EVENT DELEGATION
//               if (e?.target?.attributes["1"]?.value) {
//                 handleSelectFollowUp(e?.target?.attributes["1"]?.value);
//               }
//             }}
//             className="date-filters d-flex flex-wrap align-items-between mb-1 "
//           >
//             {followupOptions?.map(({ label, value }) => (
//               <div
//                 className={
//                   selectedSufferingSince == value
//                     ? "date-filters__button-selected"
//                     : "date-filters__button bg-white"
//                 }
//                 key={value}
//               >
//                 <div
//                   className="date-filters__button__content d-flex align-items-center"
//                   value={value}
//                 >
//                   {value == -1
//                     ? selectedDate
//                       ? `${dayjs(selectedDate).format("DD MMM YY")}`
//                       : label
//                     : label}{" "}
//                   {value == -1 && <i className="mx-2 fas fa-calendar-week"></i>}
//                 </div>
//               </div>
//             ))}
//           </div>
//         </Form.Item>
//         <Form.Item label="Severity">
//           <Segmented
//             onChange={(value) => {
//               setCurrentSeverityData((prev) => ({
//                 ...prev,
//                 severity: value,
//               }));
//             }}
//             value={currentSeverityData.severity}
//             options={["Mild", "Moderate", "Severe"]}
//           />
//         </Form.Item>
//       </Form>
//       <Modal
//         open={sufferingDateModal}
//         title={
//           <div
//             className="d-flex justify-content-between align-items-center
//           "
//           >
//             <div>Select Follow Up Date</div>
//             <CalendarOutlined />
//           </div>
//         }
//         closable={false}
//         closeIcon={null}
//         footer={null}
//       >
//         <Calendar
//           onChange={(e) => {
//             setSelectedDate(e);
//             setSufferingDateModal(false);
//           }}
//           fullscreen={false}
//         />
//       </Modal>
//     </Modal>
//   );
// };

// export default SymptomSeverityModal;


import {
  CalendarOutlined,
  CloseOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { Button, Form, Modal, Popconfirm, Segmented, DatePicker, Space } from "antd";
import TextArea from "antd/es/input/TextArea";
import React, { useEffect, useState } from "react";
import { followupOptions } from "../../../utils/constants";
import dayjs from "dayjs";
import { now, subtract, diff } from "../../../utils/timeProvider";

const SymptomSeverityModal = ({
  modalData,
  onClose,
  setSymptomSeverityData,
  onDeleteSymptom = () => {},
}) => {
  const { symptom, symptomData, open, severityData } = modalData;
  const [selectedSufferingSince, setSelectedSufferingSince] = useState();
  const [sufferingDateModal, setSufferingDateModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState();
  const [pickerMode, setPickerMode] = useState('date'); // 'date' or 'year'
  
  useEffect(() => {
    if (severityData?.facing_since) {
      const availableDates = followupOptions?.map((each) => each?.value);
      if (!availableDates.includes(Number(severityData?.facing_since))) {
        setSelectedSufferingSince(-1);
        setSelectedDate(subtract(severityData?.facing_since, "days"));
      } else {
        setSelectedSufferingSince(severityData?.facing_since);
      }
    }
    setCurrentSeverityData({
      note: severityData?.note,
      severity: severityData?.severity,
    });
  }, [severityData]);

  function handleSelectFollowUp(value) {
    setSelectedSufferingSince(value);
    if (value == -1) {
      setSufferingDateModal(true);
      setPickerMode('date'); // Reset to date picker when opening
    }
  }
  
  const [currentSeverityData, setCurrentSeverityData] = useState({
    note: "",
    severity: "",
  });

  const handleAddSeverity = () => {
    const data = {
      note: currentSeverityData?.note ?? "",
      severity: currentSeverityData?.severity ?? "",
      facing_since:
        selectedSufferingSince === -1
          ? diff(dayjs(selectedDate))
          : selectedSufferingSince,
    };
    setSymptomSeverityData((prev) => ({
      ...prev,
      [symptom]: data,
    }));
    onClose();
  };

  const handleDelete = () => {
    setSymptomSeverityData((prev) => {
      const data = prev;
      if (symptom in data) {
        delete data[symptom];
      }
      return data;
    });
    onDeleteSymptom();
    onClose();
  };

  // Handle date selection
  const handleDateSelect = (date) => {
    setSelectedDate(date);
    if (pickerMode === 'year') {
      setPickerMode('date'); // Switch back to date picker after selecting year
    } else {
      setSufferingDateModal(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={null}
      closeIcon={null}
      footer={
        <Button
          onClick={() => {
            handleAddSeverity();
          }}
          className="w-100"
          type="primary"
          disabled={!currentSeverityData.note && !selectedSufferingSince}
        >
          Submit
        </Button>
      }
    >
      <div className="d-flex justify-content-between align-items-center">
        <Popconfirm
          title="Do you want to delete?"
          okText="Yes"
          onConfirm={handleDelete}
        >
          <Button size="small" icon={<DeleteOutlined />} danger />
        </Popconfirm>
        <p className="m-0 th-16 th-fw-600">{symptomData?.label}</p>
        <CloseOutlined onClick={onClose} className="th-pointer" />
      </div>
      <Form layout="vertical" className="mt-4">
        <Form.Item label="Note">
          <TextArea
            onChange={(e) => {
              setCurrentSeverityData((prev) => ({
                ...prev,
                note: e.target.value,
              }));
            }}
            value={currentSeverityData.note}
            placeholder="Note"
            rows={2}
            className="w-100"
          />
        </Form.Item>
        <Form.Item
          label="Suffering since"
          extra={
            <div>
              <InfoCircleOutlined /> Select one from the above options
            </div>
          }
        >
          <div
            onClick={(e) => {
              //USING EVENT DELEGATION
              if (e?.target?.attributes["1"]?.value) {
                handleSelectFollowUp(e?.target?.attributes["1"]?.value);
              }
            }}
            className="date-filters d-flex flex-wrap align-items-between mb-1 "
          >
            {followupOptions?.map(({ label, value }) => (
              <div
                className={
                  selectedSufferingSince == value
                    ? "date-filters__button-selected"
                    : "date-filters__button bg-white"
                }
                key={value}
              >
                <div
                  className="date-filters__button__content d-flex align-items-center"
                  value={value}
                >
                  {value == -1
                    ? selectedDate
                      ? `${dayjs(selectedDate).format("DD MMM YY")}`
                      : label
                    : label}{" "}
                  {value == -1 && <i className="mx-2 fas fa-calendar-week"></i>}
                </div>
              </div>
            ))}
          </div>
        </Form.Item>
        <Form.Item label="Severity">
          <Segmented
            onChange={(value) => {
              setCurrentSeverityData((prev) => ({
                ...prev,
                severity: value,
              }));
            }}
            value={currentSeverityData.severity}
            options={["Mild", "Moderate", "Severe"]}
          />
        </Form.Item>
      </Form>
      
      {/* Updated Modal with DatePicker for year selection */}
      <Modal
        open={sufferingDateModal}
        title={
          <div className="d-flex justify-content-between align-items-center">
            <div>Select Follow Up Date</div>
            <CalendarOutlined />
          </div>
        }
        closable={false}
        closeIcon={null}
        footer={null}
      >
        <div className="d-flex flex-column align-items-center">
          <DatePicker
            picker={pickerMode}
            onChange={handleDateSelect}
            style={{ width: '100%' }}
            disabledDate={(current) => {
              // Disable past dates
              return current && current < dayjs().startOf('day');
            }}
          />
          
          <Space className="mt-3">
            {pickerMode === 'date' ? (
              <Button 
                type="dashed" 
                onClick={() => setPickerMode('year')}
                icon={<CalendarOutlined />}
              >
                Select Year
              </Button>
            ) : (
              <Button 
                type="dashed" 
                onClick={() => setPickerMode('date')}
              >
                Select Date
              </Button>
            )}
            
            <Button 
              type="primary" 
              onClick={() => {
                if (selectedDate) {
                  setSufferingDateModal(false);
                }
              }}
              disabled={!selectedDate}
            >
              Confirm
            </Button>
          </Space>
        </div>
      </Modal>
    </Modal>
  );
};

export default SymptomSeverityModal;