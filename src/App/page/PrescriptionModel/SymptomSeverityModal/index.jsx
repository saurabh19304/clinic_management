// import {




// } from "@ant-design/icons";
// import { Button, Form, Modal, Popconfirm, Segmented, Calendar } from "antd";
// import TextArea from "antd/es/input/TextArea";
// import React, { useEffect, useState } from "react";
// import { followupOptions } from "../../../utils/constants";
// import dayjs from "dayjs";
// import { now, subtract, diff } from "../../../utils/timeProvider";

// const SymptomSeverityModal = ({



//   onDeleteSymptom = () => {},
// }) => {
//   const { symptom, symptomData, open, severityData } = modalData;
//   const [selectedSufferingSince, setSelectedSufferingSince] = useState();
//   const [sufferingDateModal, setSufferingDateModal] = useState(false);
//   const [selectedDates, setSelectedDates] = useState([]);
//   const [selectedStartDate, setSelectedStartDate] = useState(null);
//   const [notes, setNotes] = useState("");
  
//   useEffect(() => {
//     if (severityData?.facing_since) {
//       const availableDates = followupOptions?.map((each) => each?.value);
//       if (!availableDates.includes(Number(severityData?.facing_since))) {
//         setSelectedSufferingSince(-1);

//         const startDate = subtract(severityData?.facing_since, "days");
//         setSelectedStartDate(startDate);
//         generateDateRange(startDate);
//       } else {
//         setSelectedSufferingSince(severityData?.facing_since);
//         setSelectedDates([]);
//         setSelectedStartDate(null);
//       }
//     }
    

//     if (severityData?.notes) {
//       setNotes(severityData.notes);
//     }
    

//     setCurrentSeverityData({
//       severity: severityData?.severity || "", // Empty string instead of pre-selecting
//     });
//   }, [severityData]);


//   const generateDateRange = (startDate) => {
//     if (!startDate) return;
    
//     const start = dayjs(startDate);
//     const end = dayjs().startOf('day');
    
//     if (start.isAfter(end)) return;
    
//     const dates = [];
//     let currentDate = start;
    
//     while (currentDate.isBefore(end) || currentDate.isSame(end, 'day')) {
//       dates.push(currentDate);
//       currentDate = currentDate.add(1, 'day');
//     }
    
//     setSelectedDates(dates);
//   };

//   function handleSelectFollowUp(value) {
//     setSelectedSufferingSince(value);
//     if (value == -1) {
//       setSufferingDateModal(true);
//     }
//   }
  
//   const [currentSeverityData, setCurrentSeverityData] = useState({
//     severity: "", // Start with empty severity
//   });

//   const handleAddSeverity = () => {
//     let facingSinceValue;
    
//     if (selectedSufferingSince === -1) {
//       if (selectedDates.length > 0) {

//         const daysCount = selectedDates.length;
        

//         facingSinceValue = daysCount;
//       } else {
//         facingSinceValue = selectedSufferingSince;
//       }
//     } else {

//       facingSinceValue = selectedSufferingSince;
//     }
      
//     const data = {
//       severity: currentSeverityData?.severity ?? "",
//       facing_since: facingSinceValue,
//       notes: notes || "", // Include notes in the data
//     };
    
//     setSymptomSeverityData((prev) => ({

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


//   const handleDateSelect = (date) => {

//     if (date.isBefore(dayjs(), 'day') || date.isSame(dayjs(), 'day')) {
//       setSelectedStartDate(date);
//       generateDateRange(date);
//     }
//   };


//   const dateCellRender = (date) => {
//     const dateStr = date.format('YYYY-MM-DD');
//     const isInRange = selectedDates.some(d => d.format('YYYY-MM-DD') === dateStr);
//     const isPast = date.isBefore(dayjs(), 'day');
//     const isStartDate = selectedStartDate && date.isSame(selectedStartDate, 'day');
//     const isToday = date.isSame(dayjs(), 'day');
    
//     let className = 'ant-picker-cell-inner';
    
//     if (isInRange) {
//       if (isStartDate) {

//       } else if (isToday) {

//       } else {

//       }
//     }
    
//     if (!isPast && !isToday) {

//     }
    
//     return (
//       <div className={className}>
//         {date.date()}
//       </div>

//   };


//   const clearSelectedDates = () => {
//     setSelectedDates([]);
//     setSelectedStartDate(null);
//   };


//   const getDaysCount = () => {
//     if (selectedDates.length === 0) return 0;
//     return selectedDates.length;
//   };


//   const getDateRangeText = () => {
//     if (selectedDates.length === 0) return "Select dates";
    
//     const startDate = selectedDates[0];
//     const endDate = dayjs(); // Today
//     const daysCount = selectedDates.length;
    
//     if (daysCount === 1) {
//       return `1 day (since ${startDate.format('MMM D')})`;
//     } else {
//       return `${daysCount} days (${startDate.format('MMM D')} - ${endDate.format('MMM D')})`;
//     }
//   };


//   const getSubmitButtonText = () => {
//     if (selectedSufferingSince === -1) {
//       if (selectedDates.length > 0) {
//         return `Submit (${selectedDates.length} days)`;
//       }
//       return "Submit";
//     } else {

//       const selectedOption = followupOptions.find(opt => opt.value === selectedSufferingSince);
//       if (selectedOption) {
//         return `Submit (${selectedOption.label})`;
//       }
//       return "Submit";
//     }
//   };

//   return (

//       open={open}
//       onCancel={onClose}
//       title={null}
//       closeIcon={null}
//       footer={

//           onClick={() => {
//             handleAddSeverity();
//           }}
//           className="w-100"
//           type="primary"
//           disabled={!currentSeverityData.severity || (selectedSufferingSince === -1 && selectedDates.length === 0)}

//           {getSubmitButtonText()}
//         </Button>
//       }

//       <div className="d-flex justify-content-between align-items-center">

//           title="Do you want to delete?"
//           okText="Yes"
//           onConfirm={handleDelete}

//           <Button size="small" icon={<DeleteOutlined />} danger />
//         </Popconfirm>
//         <p className="m-0 th-16 th-fw-600">{symptomData?.label}</p>
//         <CloseOutlined onClick={onClose} className="th-pointer" />
//       </div>

//       <Form layout="vertical" className="mt-4">

//           label="Suffering since"
//           extra={
//             <div>
//               <InfoCircleOutlined /> Select one from the above options
//             </div>
//           }


//             onClick={(e) => {

//               if (e?.target?.attributes["1"]?.value) {
//                 const value = parseInt(e?.target?.attributes["1"]?.value);
//                 handleSelectFollowUp(value);
//               }
//             }}
//             className="date-filters d-flex flex-wrap align-items-between mb-1 "

//             {followupOptions?.map(({ label, value }) => (

//                 className={
//                   selectedSufferingSince == value


//                 }
//                 key={value}


//                   className="date-filters__button__content d-flex align-items-center"
//                   value={value}

//                   {value == -1



//                     : label}{" "}
//                   {value == -1 && <i className="mx-2 fas fa-calendar-week"></i>}
//                 </div>
//               </div>
//             ))}
//           </div>
//         </Form.Item>
        
//         <Form.Item label="Severity" required>

//             onChange={(value) => {
//               setCurrentSeverityData((prev) => ({

//                 severity: value,
//               }));
//             }}
//             value={currentSeverityData.severity}
//             options={[
//               { label: "Mild", value: "Mild" },
//               { label: "Moderate", value: "Moderate" },
//               { label: "Severe", value: "Severe" }
//             ]}

//         </Form.Item>
        
//         {}
//         <Form.Item label="Notes (Optional)">

//             rows={3}
//             placeholder="Add any additional notes about this symptom..."
//             value={notes}
//             onChange={(e) => setNotes(e.target.value)}
//             maxLength={500}


//         </Form.Item>
//       </Form>
      
//       {}

//         open={sufferingDateModal}
//         title={
//           <div className="d-flex justify-content-between align-items-center">
//             <div>Select Start Date</div>

//               onClick={() => setSufferingDateModal(false)} 
//               className="th-pointer" 
//               style={{ fontSize: '16px' }}

//           </div>
//         }
//         closable={false}
//         closeIcon={null}
//         footer={
//           <div className="d-flex justify-content-between">
//             <Button onClick={clearSelectedDates} disabled={selectedDates.length === 0}>

//             </Button>
//             <div className="d-flex align-items-center">
//               <span className="mr-2">{getDateRangeText()}</span>

//                 type="primary" 
//                 onClick={() => {
//                   setSufferingDateModal(false);
//                 }}
//                 disabled={selectedDates.length === 0}

//                 Confirm ({selectedDates.length} days)
//               </Button>
//             </div>
//           </div>
//         }

//         <div className="calendar-container">

//             fullscreen={false}
//             onSelect={handleDateSelect}
//             dateFullCellRender={dateCellRender}
//             disabledDate={(current) => {

//               return current && current > dayjs().endOf('day');
//             }}

//           <div className="calendar-info">
//             <p>Select a date to automatically select all dates from that day till today</p>
//             <p>Click on any date to set it as the start date</p>
//             {selectedStartDate && (
//               <p className="selected-range">
//                 <strong>Selected range:</strong> {selectedStartDate.format('MMMM D, YYYY')} - {dayjs().format('MMMM D, YYYY')} 
//                 <br/>({getDaysCount()} day{getDaysCount() !== 1 ? 's' : ''})
//               </p>
//             )}
//           </div>
//         </div>
//       </Modal>
      
//       <style>{`


//           color: white !important;


//         }


//           color: #1890ff !important;
//         }


//           color: white !important;


//         }

//           color: rgba(0, 0, 0, 0.25) !important;

//           cursor: not-allowed;
//         }

//           display: flex;


//         }



//           color: rgba(0, 0, 0, 0.65);

//         }


//           color: #1890ff;

//           background: #f0f8ff;
//           padding: 8px;

//         }

//           display: flex;


//           width: 100%;
//           height: 100%;
//         }
//       `}</style>
//     </Modal>

// };

// export default SymptomSeverityModal;

import {
  CalendarOutlined,
  CloseOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
} from "@ant-design/icons";
import { Button, Form, Modal, Popconfirm, Segmented, Calendar } from "antd";
import TextArea from "antd/es/input/TextArea";
import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { now, subtract, diff } from "../../../utils/timeProvider";

const SymptomSeverityModal = ({
  modalData,
  followupOptions = [],
  onClose,
  setSymptomSeverityData,
  onDeleteSymptom = () => {},
}) => {
  const { symptom, symptomData, open, severityData } = modalData;
  const [selectedSufferingSince, setSelectedSufferingSince] = useState();
  const [sufferingDateModal, setSufferingDateModal] = useState(false);
  const [selectedDates, setSelectedDates] = useState([]);
  const [selectedStartDate, setSelectedStartDate] = useState(null);
  const [notes, setNotes] = useState("");
  
  useEffect(() => {
    if (severityData?.facing_since) {
      // Handle both legacy format (value) and backend format (days)
      const availableDates = followupOptions?.map((each) => each?.days || each?.value);
      if (!availableDates.includes(Number(severityData?.facing_since))) {
        setSelectedSufferingSince(-1);

        const startDate = subtract(severityData?.facing_since, "days");
        setSelectedStartDate(startDate);
        generateDateRange(startDate);
      } else {
        setSelectedSufferingSince(severityData?.facing_since);
        setSelectedDates([]);
        setSelectedStartDate(null);
      }
    }
    

    if (severityData?.note !== undefined) {
      setNotes(severityData.note);
    } else {
      setNotes(""); // Reset if no notes
    }
    

    setCurrentSeverityData({
      severity: severityData?.severity || "", // Empty string instead of pre-selecting
    });
  }, [severityData]);


  const generateDateRange = (startDate) => {
    if (!startDate) return;
    
    const start = dayjs(startDate);
    const end = dayjs().startOf('day');
    
    if (start.isAfter(end)) return;
    
    const dates = [];
    let currentDate = start;
    
    while (currentDate.isBefore(end) || currentDate.isSame(end, 'day')) {
      dates.push(currentDate);
      currentDate = currentDate.add(1, 'day');
    }
    
    setSelectedDates(dates);
  };

  function handleSelectFollowUp(value) {
    setSelectedSufferingSince(value);
    if (value == -1) {
      setSufferingDateModal(true);
    }
  }
  
  const [currentSeverityData, setCurrentSeverityData] = useState({
    severity: "", // Start with empty severity
  });

  const handleAddSeverity = () => {
    let facingSinceValue;
    
    if (selectedSufferingSince === -1) {
      if (selectedDates.length > 0) {

        const daysCount = selectedDates.length;
        

        facingSinceValue = daysCount;
      } else {
        facingSinceValue = selectedSufferingSince;
      }
    } else {

      facingSinceValue = selectedSufferingSince;
    }
      
    const data = {
      severity: currentSeverityData?.severity ?? "",
      facing_since: facingSinceValue,
      note: notes || "",
    };
    
    console.log("Saving symptom data with notes:", data);
    
    setSymptomSeverityData((prev) => ({
      ...prev,
      [symptom]: data,
    }));
    onClose();
  };

  const handleDelete = () => {
    setSymptomSeverityData((prev) => {
      const data = { ...prev };
      if (symptom in data) {
        delete data[symptom];
      }
      return data;
    });
    onDeleteSymptom();
    onClose();
  };


  const handleDateSelect = (date) => {

    if (date.isBefore(dayjs(), 'day') || date.isSame(dayjs(), 'day')) {
      setSelectedStartDate(date);
      generateDateRange(date);
    }
  };


  const dateCellRender = (date) => {
    const dateStr = date.format('YYYY-MM-DD');
    const isInRange = selectedDates.some(d => d.format('YYYY-MM-DD') === dateStr);
    const isPast = date.isBefore(dayjs(), 'day');
    const isStartDate = selectedStartDate && date.isSame(selectedStartDate, 'day');
    const isToday = date.isSame(dayjs(), 'day');
    
    let className = 'calendar-date';
    
    if (isInRange) {
      className += ' in-range';
      if (isStartDate) {
        className += ' range-start';
      } else if (isToday) {
        className += ' range-end';
      }
    }
    
    if (!isPast && !isToday) {
      className += ' disabled';
    }
    
    return (
      <div className={className}>
        {date.date()}
      </div>
    );
  };


  const clearSelectedDates = () => {
    setSelectedDates([]);
    setSelectedStartDate(null);
  };


  const getDaysCount = () => {
    if (selectedDates.length === 0) return 0;
    return selectedDates.length;
  };


  const getDateRangeText = () => {
    if (selectedDates.length === 0) return "Select dates";
    
    const startDate = selectedDates[0];
    const endDate = dayjs(); // Today
    const daysCount = selectedDates.length;
    
    if (daysCount === 1) {
      return `1 day (since ${startDate.format('MMM D')})`;
    } else {
      return `${daysCount} days (${startDate.format('MMM D')} - ${endDate.format('MMM D')})`;
    }
  };


  const getSubmitButtonText = () => {
    if (selectedSufferingSince === -1) {
      if (selectedDates.length > 0) {
        return `Submit (${selectedDates.length} days)`;
      }
      return "Submit";
    } else {

      // Handle both legacy format (value) and backend format (days)
      const selectedOption = followupOptions.find(opt => (opt.days || opt.value) === selectedSufferingSince);
      if (selectedOption) {
        return `Submit (${selectedOption.label})`;
      }
      return "Submit";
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
          disabled={!currentSeverityData.severity || (selectedSufferingSince === -1 && selectedDates.length === 0)}
        >
          {getSubmitButtonText()}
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

              if (e?.target?.attributes["1"]?.value) {
                const value = parseInt(e?.target?.attributes["1"]?.value);
                handleSelectFollowUp(value);
              }
            }}
            className="date-filters d-flex flex-wrap align-items-between mb-1 "
          >
            {followupOptions?.map(({ label, days, value }) => {
              const optionValue = days || value;
              return (
                <div
                  className={
                    selectedSufferingSince == optionValue
                      ? "date-filters__button-selected"
                      : "date-filters__button bg-white"
                  }
                  key={optionValue}
                >
                  <div
                    className="date-filters__button__content d-flex align-items-center"
                    value={optionValue}
                  >
                    {value == -1
                      ? selectedDates.length > 0
                        ? getDateRangeText()
                        : label
                      : label}{" "}
                    {value == -1 && <i className="mx-2 fas fa-calendar-week"></i>}
                  </div>
                </div>
              );
            })}
          </div>
        </Form.Item>
        
        <Form.Item label="Severity" required>
          <Segmented
            onChange={(value) => {
              setCurrentSeverityData((prev) => ({
                ...prev,
                severity: value,
              }));
            }}
            value={currentSeverityData.severity}
            options={[
              { label: "Mild", value: "Mild" },
              { label: "Moderate", value: "Moderate" },
              { label: "Severe", value: "Severe" }
            ]}
          />
        </Form.Item>
        
        {}
        <Form.Item 
          label="Notes (Optional)"
          extra={notes && (
            <div style={{ fontSize: '12px', color: '#52c41a', marginTop: '4px' }}>
              ✓ Notes will be saved with this symptom
            </div>
          )}
        >
          <TextArea
            rows={3}
            placeholder="Add any additional notes about this symptom..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
            showCount
          />
        </Form.Item>
      </Form>
      
      {}
      <Modal
        open={sufferingDateModal}
        title={
          <div className="d-flex justify-content-between align-items-center">
            <div>Select Start Date</div>
            <CloseOutlined 
              onClick={() => setSufferingDateModal(false)} 
              className="th-pointer" 
              style={{ fontSize: '16px' }}
            />
          </div>
        }
        closable={false}
        closeIcon={null}
        footer={
          <div className="d-flex justify-content-between">
            <Button onClick={clearSelectedDates} disabled={selectedDates.length === 0}>
              Clear Selection
            </Button>
            <div className="d-flex align-items-center">
              <span className="mr-2">{getDateRangeText()}</span>
              <Button 
                type="primary" 
                onClick={() => {
                  setSufferingDateModal(false);
                }}
                disabled={selectedDates.length === 0}
              >
                Confirm ({selectedDates.length} days)
              </Button>
            </div>
          </div>
        }
      >
        <div className="calendar-container">
          <Calendar
            fullscreen={false}
            onSelect={handleDateSelect}
            dateFullCellRender={dateCellRender}
            disabledDate={(current) => {

              return current && current > dayjs().endOf('day');
            }}
          />
          <div className="calendar-info">
            <p>Select a date to automatically select all dates from that day till today</p>
            <p>Click on any date to set it as the start date</p>
            {selectedStartDate && (
              <p className="selected-range">
                <strong>Selected range:</strong> {selectedStartDate.format('MMMM D, YYYY')} - {dayjs().format('MMMM D, YYYY')} 
                <br/>({getDaysCount()} day{getDaysCount() !== 1 ? 's' : ''})
              </p>
            )}
          </div>
        </div>
      </Modal>

      <style>{`
        .calendar-date {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          border-radius: 4px;
          transition: all 0.2s ease;
        }

        .calendar-date.in-range {
          background-color: #e6f7ff;
          color: #1890ff;
          border: 1px solid #91d5ff;
        }

        .calendar-date.range-start {
          background-color: #1890ff;
          color: white;
          font-weight: 600;
        }

        .calendar-date.range-end {
          background-color: #52c41a;
          color: white;
          font-weight: 600;
        }

        .calendar-date.disabled {
          color: rgba(0, 0, 0, 0.25);
          background-color: #f5f5f5;
          cursor: not-allowed;
        }

        .calendar-date:hover:not(.disabled) {
          background-color: #f0f8ff;
          border-color: #40a9ff;
        }

        .calendar-container {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .calendar-info {
          margin-top: 16px;
          text-align: center;
          color: rgba(0, 0, 0, 0.65);
          font-size: 14px;
          line-height: 1.5;
        }

        .selected-range {
          font-weight: normal;
          color: #1890ff;
          margin-top: 8px;
          background: #f0f8ff;
          padding: 12px;
          border-radius: 6px;
          border-left: 4px solid #1890ff;
        }

        
        :global(.ant-picker-calendar-header) {
          padding: 8px 0;
        }

        :global(.ant-picker-content th) {
          color: #666;
          font-weight: 500;
        }

        
        :global(.ant-picker-cell-in-view.ant-picker-cell-selected .calendar-date.in-range:not(.range-start):not(.range-end)) {
          background-color: #bae7ff;
          color: #0050b3;
        }
      `}</style>
    </Modal>
  );
};

export default SymptomSeverityModal;