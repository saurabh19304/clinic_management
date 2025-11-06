// import {
//   Button,
//   Col,
//   DatePicker,
//   Form,
//   InputNumber,
//   Modal,
//   Row,
//   Select,
//   TimePicker,
//   message,
// } from "antd";
// import { useForm } from "antd/es/form/Form";
// import axios from "axios";
// import React, { useEffect, useState } from "react";
// import { useData } from "../../../context/data-context";
// import dayjs from "dayjs";
// import { startOfDay } from "../../utils/timeProvider";
// import {
//   YoutubeFilled,
//   PlusOutlined,
//   MinusCircleOutlined,
// } from "@ant-design/icons";

// const { RangePicker } = DatePicker;

// const ExplicitEqueueModal = ({
//   open,
//   onCloseModal,
//   callbackFunc,
//   preSelectedDoctor,
// }) => {
//   const dataValue = useData();
//   const storedData = dataValue?.dataState;
//   const { selectedDoctor, selectedBranch } = storedData;
//   const [equeueCreatedFor, setEqueueCreatedFor] = useState([]);
//   const [doctors, setDoctors] = useState([]);
//   const [formRef] = useForm();
//   const doctorInputValue = Form.useWatch("doctor", formRef);

//   const [isMobile, setIsMobile] = useState(false);

//   useEffect(() => {
//     const checkMobile = () => setIsMobile(window.innerWidth < 600);
//     checkMobile();
//     window.addEventListener("resize", checkMobile);
//     return () => window.removeEventListener("resize", checkMobile);
//   }, []);

//   useEffect(() => {
//     fetchDoctors({ roles: "4,7" });
//     fecthLastEqueue({ is_last: true });
//   }, []);

//   useEffect(() => {
//     if (doctorInputValue) {
//       formRef.resetFields(["date"]);
//       fetchEQueueInfo();
//     }
//   }, [doctorInputValue]);

//   const fetchEQueueInfo = () => {
//     axios
//       .get(`/apiV1/e-queue/`)
//       .then((res) => {
//         setEqueueCreatedFor(
//           res?.data
//             ?.filter((e) => e?.doctor == doctorInputValue)
//             ?.map((each) => each?.date)
//         );
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       });
//   };

//   const loadStoredFormData = () => {
//     try {
//       const storedData = localStorage.getItem('equeueFormData');
//       if (storedData) {
//         const parsedData = JSON.parse(storedData);
//         // Convert time strings back to dayjs objects
//         if (parsedData.doctor_visiting_time) {
//           parsedData.doctor_visiting_time = dayjs(parsedData.doctor_visiting_time, "HH:mm");
//         }
//         if (parsedData.doctor_closing_time) {
//           parsedData.doctor_closing_time = dayjs(parsedData.doctor_closing_time, "HH:mm");
//         }
//         // Convert break times back to dayjs objects
//         if (parsedData.breaks) {
//           parsedData.breaks = parsedData.breaks.map(breakItem => ({
//             start_time: dayjs(breakItem.start_time, "HH:mm"),
//             end_time: dayjs(breakItem.end_time, "HH:mm"),
//           }));
//         }
//         return parsedData;
//       }
//     } catch (error) {
//       console.error('Error loading stored form data:', error);
//     }
//     return null;
//   };

//   const fecthLastEqueue = (params = {}) => {
//     // First try to load from localStorage
//     const storedData = loadStoredFormData();
    
//     if (storedData) {
//       formRef.setFieldsValue({
//         ...storedData,
//         doctor: preSelectedDoctor ?? storedData.doctor ?? null,
//       });
//     } else {
//       // Fallback to API call if no stored data
//       axios
//         .get(`/apiV1/e-queue/`, { params: { ...params } })
//         .then((res) => {
//           formRef.setFieldsValue({
//             limit: res?.data?.limit,
//             average_time: res?.data?.average_time,
//             doctor_visiting_time: dayjs(
//               res?.data?.doctor_visiting_time ?? "10:00:00",
//               "HH:mm"
//             ),
//             doctor_closing_time: dayjs(
//               res?.data?.doctor_closing_time ?? "22:00:00",
//               "HH:mm"
//             ),
//             doctor: preSelectedDoctor ?? null,
//           });
//         })
//         .catch((err) => {
//           message.error(err?.response?.data?.message ?? "Something went wrong!");
//         });
//     }
//   };

//   const fetchDoctors = (params = {}) => {
//     axios
//       .get(`apiV1/team/`, { params: { ...params } })
//       .then((res) => {
//         setDoctors(res?.data);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       });
//   };

//   const disableDates = (currentDate) => {
//     const today = startOfDay();
//     const maxDate = dayjs().add(15, 'days');
//     return (
//       equeueCreatedFor.some((date) => currentDate.isSame(dayjs(date), "day")) ||
//       currentDate.isBefore(today, "day") ||
//       currentDate.isAfter(maxDate, "day")
//     );
//   };

//   const addEqueue = (values) => {
//     const formValues = {
//       average_time: values?.average_time,
//       doctor_visiting_time: values.doctor_visiting_time?.format("HH:mm"),
//       doctor_closing_time: values.doctor_closing_time?.format("HH:mm"),
//       expected_time: values.doctor_visiting_time?.format("HH:mm"),
//       is_active: true,
//       doctor: values?.doctor,
//       branch: selectedBranch,
//       limit: values?.limit,
//       break_times: values.breaks?.map((slot) => ({
//         start: slot.start_time.format("HH:mm:00"),
//         end: slot.end_time.format("HH:mm:00"),
//       })),
//     };

//     // Save form data to localStorage (excluding date field)
//     const dataToStore = {
//       doctor: values?.doctor,
//       limit: values?.limit,
//       average_time: values?.average_time,
//       doctor_visiting_time: values.doctor_visiting_time?.format("HH:mm"),
//       doctor_closing_time: values.doctor_closing_time?.format("HH:mm"),
//       breaks: values.breaks?.map((slot) => ({
//         start_time: slot.start_time.format("HH:mm"),
//         end_time: slot.end_time.format("HH:mm"),
//       })),
//     };
    
//     try {
//       localStorage.setItem('equeueFormData', JSON.stringify(dataToStore));
//     } catch (error) {
//       console.error('Error saving form data to localStorage:', error);
//     }

//     // ✅ Normalize date to always be [start, end]
//     let dateRange = Array.isArray(values.date)
//       ? values.date
//       : [values.date.start, values.date.end];

//     let startDate = dayjs(dateRange[0]);
//     let endDate = dayjs(dateRange[1]);

//     // Validate date range doesn't exceed 15 days
//     const daysDifference = endDate.diff(startDate, 'days');
//     if (daysDifference > 15) {
//       message.error("Date range cannot exceed 15 days!");
//       return;
//     }

//     const formData = [];

//     for (
//       let currentDate = startDate;
//       currentDate.isBefore(endDate) || currentDate.isSame(endDate);
//       currentDate = currentDate.add(1, "day")
//     ) {
//       formData.push({
//         ...formValues,
//         date: currentDate.format("YYYY-MM-DD"),
//       });
//     }

//     axios
//       .post("apiV1/create-equeue/", formData)
//       .then((res) => {
//         message.success("E-Queue created successfully!");
//         if (callbackFunc) {
//           callbackFunc();
//         }
//         onCloseModal();
//         formRef.resetFields();
//       })
//       .catch((err) => {
//         message.error(err?.response?.data ?? "Something went wrong!");
//       });
//   };

//   return (
//     <Modal
//       open={open}
//       closeIcon={null}
//       title={
//         <Row align={"middle"} justify={"space-between"} gutter={[0, 10]}>
//           <Button
//             size="small"
//             onClick={() => {
//               onCloseModal();
//               formRef.resetFields();
//             }}
//           >
//             Close
//           </Button>
//           <div>Add Equeue</div>
//           <div style={{ fontSize: "14px" }} className="ml-2">
//             <a
//               href="https://www.youtube.com/watch?v=rqVtrgvESj4&t=11s"
//               target="__blank"
//             >
//               <YoutubeFilled style={{ color: "#FE0000" }} /> Need Help?
//             </a>
//           </div>
//         </Row>
//       }
//       footer={
//         <Button size="small" htmlType="submit" form="equeueForm" type="primary">
//           Submit
//         </Button>
//       }
//     >
//       <Form
//         form={formRef}
//         layout="vertical"
//         id="equeueForm"
//         onFinish={addEqueue}
//         className="mt-3"
//       >
//         <Row gutter={24}>
//           {/* Doctor */}
//           <Col md={12} sm={24}>
//             <Form.Item
//               name={"doctor"}
//               label={"Doctor"}
//               rules={[{ required: true, message: "Select Doctor!" }]}
//             >
//               <Select
//                 className="w-100"
//                 placeholder="Select Doctor"
//                 options={doctors?.map((each) => ({
//                   label: each?.registration?.name,
//                   value: each?.registration?.doctor,
//                   key: each?.registration?.doctor,
//                 }))}
//                 showSearch
//               />
//             </Form.Item>
//           </Col>

//           {/* Appointment Limit */}
//           <Col md={12} sm={24}>
//             <Form.Item
//               name={"limit"}
//               label={"Appointment Limit"}
//               rules={[{ required: true, message: "Enter appointment limit!" }]}
//             >
//               <InputNumber className="w-100" min={1} />
//             </Form.Item>
//           </Col>

//           {/* Date Range */}
//           <Col md={24}>
//             <Form.Item
//               label="Select Date Range"
//               required
//               // Add helper text for the 15-day limit
//               extra={
//                 <div style={{ 
//                   color: '#ff4d4f', 
//                   fontSize: '12px', 
//                   marginTop: '4px',
//                   fontStyle: 'italic'
//                 }}>
//                   Note: You can only create E-Queues for up to 15 days at a time
//                 </div>
//               }
//             >
//               {isMobile ? (
//                 <div className="w-100">
//                   <Form.Item
//                     name={["date", "start"]}
//                     rules={[{ required: true, message: "Select start date!" }]}
//                     noStyle
//                   >
//                     <DatePicker
//                       style={{ width: "100%", marginBottom: 8 }}
//                       placeholder="Start Date (15 day limit)"
//                       disabledDate={disableDates}
//                       disabled={!doctorInputValue}
//                     />
//                   </Form.Item>
//                   <Form.Item
//                     name={["date", "end"]}
//                     rules={[{ required: true, message: "Select end date!" }]}
//                     noStyle
//                   >
//                     <DatePicker
//                       style={{ width: "100%" }}
//                       placeholder="End Date (15 day limit)"
//                       disabledDate={disableDates}
//                       disabled={!doctorInputValue}
//                     />
//                   </Form.Item>
//                 </div>
//               ) : (
//                 <Form.Item
//                   name="date"
//                   rules={[{ required: true, message: "Select a range!" }]}
//                   noStyle
//                 >
//                   <RangePicker
//                     className="w-100"
//                     disabledDate={disableDates}
//                     disabled={!doctorInputValue}
//                     placeholder={['Start date (15 day limit)', 'End date (15 day limit)']}
//                   />
//                 </Form.Item>
//               )}
//             </Form.Item>
//           </Col>

//           {/* Average Time */}
//           <Col md={12} sm={24}>
//             <Form.Item
//               name={"average_time"}
//               label={"Average Checkup Time"}
//               rules={[
//                 { required: true, message: "Enter average checkup time!" },
//               ]}
//             >
//               <InputNumber className="w-100" min={1} />
//             </Form.Item>
//           </Col>

//           {/* Visiting Time */}
//           <Col md={12} sm={24}>
//             <Form.Item
//               name={"doctor_visiting_time"}
//               label={"Doctor Visiting Time"}
//               rules={[
//                 { required: true, message: "Enter doctor visiting time!" },
//               ]}
//             >
//               <TimePicker use12Hours format="h:mm a" className="w-100" needConfirm={false} />
//             </Form.Item>
//           </Col>

//           {/* Closing Time */}
//           <Col md={12} sm={24}>
//             <Form.Item
//               name={"doctor_closing_time"}
//               label={"Doctor Closing Time"}
//               rules={[
//                 { required: true, message: "Enter doctor closing time!" },
//               ]}
//             >
//               <TimePicker use12Hours format="h:mm a" className="w-100" needConfirm={false}/>
//             </Form.Item>
//           </Col>

//           {/* Breaks Section */}
//           <Col md={24}>
//             <Form.Item label="Breaks">
//               <Form.List name="breaks">
//                 {(fields, { add, remove }) => (
//                   <>
//                     {fields.map(({ key, name, ...restField }) => (
//                       <Row key={key} gutter={16} align="top">
//                         <Col md={10}>
//                           <Form.Item
//                             {...restField}
//                             name={[name, "start_time"]}
//                             rules={[
//                               { required: true, message: "Enter start time!" },
//                             ]}
//                           >
//                             <TimePicker
//                               use12Hours
//                               format="h:mm a"
//                               className="w-100"
//                               placeholder="Start Time"
//                               needConfirm={false}
//                             />
//                           </Form.Item>
//                         </Col>
//                         <Col md={10}>
//                           <Form.Item
//                             {...restField}
//                             name={[name, "end_time"]}
//                             rules={[
//                               { required: true, message: "Enter end time!" },
//                             ]}
//                           >
//                             <TimePicker
//                               use12Hours
//                               format="h:mm a"
//                               className="w-100"
//                               placeholder="End Time"
//                               needConfirm={false}
//                             />
//                           </Form.Item>
//                         </Col>
//                         <Col md={4}>
//                           <Button
//                             type="danger"
//                             icon={<MinusCircleOutlined />}
//                             onClick={() => remove(name)}
//                           />
//                         </Col>
//                       </Row>
//                     ))}
//                     <Button
//                       type="dashed"
//                       onClick={() => add()}
//                       block
//                       icon={<PlusOutlined />}
//                     >
//                       Add Break
//                     </Button>
//                   </>
//                 )}
//               </Form.List>
//             </Form.Item>
//           </Col>
//         </Row>
//       </Form>
//     </Modal>
//   );
// };

// export default ExplicitEqueueModal;




import {
  Button,
  Col,
  DatePicker,
  Form,
  InputNumber,
  Modal,
  Row,
  Select,
  TimePicker,
  message,
  Tooltip,
  Tag,
} from "antd";
import { useForm } from "antd/es/form/Form";
import axios from "axios";
import React, { useEffect, useState, useRef } from "react";
import { useData } from "../../../context/data-context";
import dayjs from "dayjs";
import { startOfDay } from "../../utils/timeProvider";
import {
  YoutubeFilled,
  PlusOutlined,
  MinusCircleOutlined,
  CalendarOutlined,
} from "@ant-design/icons";

const { RangePicker } = DatePicker;

const ExplicitEqueueModal = ({
  open,
  onCloseModal,
  callbackFunc,
  preSelectedDoctor,
}) => {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedBranch } = storedData;
  const [equeueCreatedFor, setEqueueCreatedFor] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [doctorHolidays, setDoctorHolidays] = useState([]);
  const [formRef] = useForm();
  const doctorInputValue = Form.useWatch("doctor", formRef);
  const [dateRange, setDateRange] = useState([]);
  const [isMobile, setIsMobile] = useState(false);
  const modalInitialized = useRef(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 600);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (open) {
      fetchDoctors({ roles: "4,7" });
      fecthLastEqueue({ is_last: true });
      modalInitialized.current = false;
    }
  }, [open]);

  useEffect(() => {
    if (doctorInputValue) {
      formRef.resetFields(["date"]);
      setDateRange([]);
      fetchEQueueInfo();
      fetchDoctorHolidays(doctorInputValue);
    } else {
      setEqueueCreatedFor([]);
      setDoctorHolidays([]);
    }
  }, [doctorInputValue]);

  // Fetch doctor holidays
  const fetchDoctorHolidays = (doctorId) => {
    axios
      .get(`apiV1/doctor-holiday/`, { params: { doctor: doctorId } })
      .then((res) => {
        setDoctorHolidays(res?.data || []);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Failed to fetch holidays!");
        setDoctorHolidays([]);
      });
  };

  // Check if a date is a holiday
  const isHoliday = (date) => {
    if (!date || !doctorHolidays.length) return false;
    
    const checkDate = dayjs(date).format('YYYY-MM-DD');
    return doctorHolidays.some(holiday => {
      const start = dayjs(holiday.start_date).format('YYYY-MM-DD');
      const end = dayjs(holiday.end_date).format('YYYY-MM-DD');
      return checkDate >= start && checkDate <= end;
    });
  };

  // Get holiday info for a date
  const getHolidayInfo = (date) => {
    if (!date || !doctorHolidays.length) return null;
    
    const checkDate = dayjs(date).format('YYYY-MM-DD');
    return doctorHolidays.find(holiday => {
      const start = dayjs(holiday.start_date).format('YYYY-MM-DD');
      const end = dayjs(holiday.end_date).format('YYYY-MM-DD');
      return checkDate >= start && checkDate <= end;
    });
  };

  // Set default date range when modal opens and doctor is selected
  useEffect(() => {
    if (open && doctorInputValue && !modalInitialized.current) {
      const today = dayjs().startOf('day');
      const endDate = today.add(14, 'day'); // 15 days total (today + 14 days)
      
      // Check if today is already booked or is a holiday
      const isTodayBooked = equeueCreatedFor.some(date => 
        dayjs(date).isSame(today, 'day')
      );
      const isTodayHoliday = isHoliday(today);
      
      // If today is booked or a holiday, find the next available date
      let startDate = today;
      if (isTodayBooked || isTodayHoliday) {
        let foundAvailableDate = false;
        for (let i = 1; i <= 30; i++) { // Extended search to 30 days
          const testDate = today.add(i, 'day');
          const isDateBooked = equeueCreatedFor.some(date => 
            dayjs(date).isSame(testDate, 'day')
          );
          const isDateHoliday = isHoliday(testDate);
          
          if (!isDateBooked && !isDateHoliday) {
            startDate = testDate;
            foundAvailableDate = true;
            break;
          }
        }
        
        if (!foundAvailableDate) {
          message.warning("No available dates in the next 30 days");
          return;
        }
      }
      
      const finalEndDate = startDate.add(14, 'day');
      
      if (isMobile) {
        formRef.setFieldsValue({
          date: {
            start: startDate,
            end: finalEndDate
          }
        });
      } else {
        formRef.setFieldsValue({
          date: [startDate, finalEndDate]
        });
        setDateRange([startDate, finalEndDate]);
      }
      
      modalInitialized.current = true;
    }
  }, [open, doctorInputValue, equeueCreatedFor, doctorHolidays, isMobile, formRef]);

  const fetchEQueueInfo = () => {
    axios
      .get(`/apiV1/e-queue/`, { params: { doctor: doctorInputValue } })
      .then((res) => {
        const dates = res?.data
          ?.filter((e) => e?.doctor == doctorInputValue)
          ?.map((each) => each?.date) || [];
        setEqueueCreatedFor(dates);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
        setEqueueCreatedFor([]);
      });
  };

  const loadStoredFormData = () => {
    try {
      const storedData = localStorage.getItem('equeueFormData');
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        // Convert time strings back to dayjs objects
        if (parsedData.doctor_visiting_time) {
          parsedData.doctor_visiting_time = dayjs(parsedData.doctor_visiting_time, "HH:mm");
        }
        if (parsedData.doctor_closing_time) {
          parsedData.doctor_closing_time = dayjs(parsedData.doctor_closing_time, "HH:mm");
        }
        // Convert break times back to dayjs objects
        if (parsedData.breaks) {
          parsedData.breaks = parsedData.breaks.map(breakItem => ({
            start_time: dayjs(breakItem.start_time, "HH:mm"),
            end_time: dayjs(breakItem.end_time, "HH:mm"),
          }));
        }
        return parsedData;
      }
    } catch (error) {
      console.error('Error loading stored form data:', error);
    }
    return null;
  };

  const fecthLastEqueue = (params = {}) => {
    // First try to load from localStorage
    const storedData = loadStoredFormData();
    
    if (storedData) {
      formRef.setFieldsValue({
        ...storedData,
        doctor: preSelectedDoctor ?? storedData.doctor ?? null,
      });
    } else {
      // Fallback to API call if no stored data
      axios
        .get(`/apiV1/e-queue/`, { params: { ...params } })
        .then((res) => {
          formRef.setFieldsValue({
            limit: res?.data?.limit || 50,
            average_time: res?.data?.average_time || 15,
            doctor_visiting_time: dayjs(
              res?.data?.doctor_visiting_time ?? "10:00:00",
              "HH:mm"
            ),
            doctor_closing_time: dayjs(
              res?.data?.doctor_closing_time ?? "22:00:00",
              "HH:mm"
            ),
            doctor: preSelectedDoctor ?? null,
          });
        })
        .catch((err) => {
          message.error(err?.response?.data?.message ?? "Something went wrong!");
        });
    }
  };

  const fetchDoctors = (params = {}) => {
    axios
      .get(`apiV1/team/`, { params: { ...params } })
      .then((res) => {
        setDoctors(res?.data || []);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      });
  };

  const disableDates = (current) => {
    if (!current) return false;
    
    const today = dayjs().startOf('day');
    
    // Disable dates before today
    if (current.isBefore(today, 'day')) {
      return true;
    }
    
    // Disable dates that already have E-Queue created
    if (equeueCreatedFor.some((date) => current.isSame(dayjs(date), "day"))) {
      return true;
    }
    
    // Disable dates that are holidays
    if (isHoliday(current)) {
      return true;
    }
    
    return false;
  };

  const handleDateRangeChange = (dates) => {
    if (dates && dates[0]) {
      const startDate = dates[0];
      let endDate = dates[1];
      
      // If start date is selected but end date is not, auto-set end date to 14 days after start
      if (startDate && !endDate) {
        endDate = startDate.add(14, 'day');
        setDateRange([startDate, endDate]);
        formRef.setFieldValue('date', [startDate, endDate]);
      } 
      // If both dates are selected but range is not 15 days, auto-correct
      else if (startDate && endDate) {
        const daysDiff = endDate.diff(startDate, 'days') + 1;
        if (daysDiff !== 15) {
          endDate = startDate.add(14, 'day');
          setDateRange([startDate, endDate]);
          formRef.setFieldValue('date', [startDate, endDate]);
          message.info("Date range automatically set to 15 days");
        } else {
          setDateRange(dates);
        }
      }
    } else {
      setDateRange([]);
    }
  };

  const handleMobileStartDateChange = (date) => {
    if (date) {
      // Auto-set end date to 14 days after start date (total 15 days)
      const endDate = date.add(14, 'days');
      formRef.setFieldValue(['date', 'end'], endDate);
      setDateRange([date, endDate]);
    }
  };

  const handleMobileEndDateChange = (date) => {
    const startDate = formRef.getFieldValue(['date', 'start']);
    if (startDate && date) {
      const daysDiff = date.diff(startDate, 'days') + 1;
      if (daysDiff !== 15) {
        message.info("Date range automatically set to 15 days");
        const correctEndDate = startDate.add(14, 'days');
        formRef.setFieldValue(['date', 'end'], correctEndDate);
        setDateRange([startDate, correctEndDate]);
      } else {
        setDateRange([startDate, date]);
      }
    }
  };

  const addEqueue = (values) => {
    // Validate appointment limit
    if (values?.limit > 200) {
      message.error('Appointment limit cannot exceed 200!');
      return;
    }

    const formValues = {
      average_time: values?.average_time,
      doctor_visiting_time: values.doctor_visiting_time?.format("HH:mm"),
      doctor_closing_time: values.doctor_closing_time?.format("HH:mm"),
      expected_time: values.doctor_visiting_time?.format("HH:mm"),
      is_active: true,
      doctor: values?.doctor,
      branch: selectedBranch,
      limit: values?.limit,
      break_times: values.breaks?.map((slot) => ({
        start: slot.start_time.format("HH:mm:00"),
        end: slot.end_time.format("HH:mm:00"),
      })),
    };

    // Save form data to localStorage (excluding date field)
    const dataToStore = {
      doctor: values?.doctor,
      limit: values?.limit,
      average_time: values?.average_time,
      doctor_visiting_time: values.doctor_visiting_time?.format("HH:mm"),
      doctor_closing_time: values.doctor_closing_time?.format("HH:mm"),
      breaks: values.breaks?.map((slot) => ({
        start_time: slot.start_time.format("HH:mm"),
        end_time: slot.end_time.format("HH:mm"),
      })),
    };
    
    try {
      localStorage.setItem('equeueFormData', JSON.stringify(dataToStore));
    } catch (error) {
      console.error('Error saving form data to localStorage:', error);
    }

    // Handle date range - support both mobile and desktop formats
    let startDate, endDate;
    
    if (isMobile) {
      // Mobile format: { start: date, end: date }
      startDate = dayjs(values.date.start);
      endDate = dayjs(values.date.end);
    } else {
      // Desktop format: [date, date]
      startDate = dayjs(values.date[0]);
      endDate = dayjs(values.date[1]);
    }

    // Validate date range exists
    if (!startDate || !endDate) {
      message.error("Please select a valid date range!");
      return;
    }

    // Validate date range is exactly 15 days
    const daysDifference = endDate.diff(startDate, 'days') + 1;
    if (daysDifference !== 15) {
      message.error("Date range must be exactly 15 days!");
      return;
    }

    // Validate start date is not before today
    if (startDate.isBefore(dayjs().startOf('day'), 'day')) {
      message.error("Cannot create E-Queue for past dates!");
      return;
    }

    // Check for holidays in the selected range
    const holidaysInRange = [];
    for (
      let currentDate = startDate;
      currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day');
      currentDate = currentDate.add(1, "day")
    ) {
      const holidayInfo = getHolidayInfo(currentDate);
      if (holidayInfo) {
        holidaysInRange.push({
          date: currentDate.format('DD MMM YYYY'),
          reason: holidayInfo.reason
        });
      }
    }

    if (holidaysInRange.length > 0) {
      message.error(`Cannot create E-Queue for the following holidays: ${holidaysInRange.map(h => `${h.date} (${h.reason})`).join(', ')}`);
      return;
    }

    const formData = [];

    // Generate E-Queue for each date in the range
    for (
      let currentDate = startDate;
      currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day');
      currentDate = currentDate.add(1, "day")
    ) {
      formData.push({
        ...formValues,
        date: currentDate.format("YYYY-MM-DD"),
      });
    }

    axios
      .post("apiV1/create-equeue/", formData)
      .then((res) => {
        message.success(`E-Queue created successfully for ${formData.length} days!`);
        if (callbackFunc) {
          callbackFunc();
        }
        onCloseModal();
        formRef.resetFields();
        setDateRange([]);
        modalInitialized.current = false;
      })
      .catch((err) => {
        message.error(err?.response?.data ?? "Something went wrong!");
      });
  };

  // Custom date cell renderer for RangePicker
  const dateRender = (current) => {
    const holidayInfo = getHolidayInfo(current);
    if (holidayInfo) {
      return (
        <div className="ant-picker-cell-inner">
          <Tooltip title={`Holiday: ${holidayInfo.reason}`}>
            <div className="ant-picker-cell-inner-content" style={{ color: '#ff4d4f' }}>
              {current.date()}
            </div>
          </Tooltip>
        </div>
      );
    }
    return (
      <div className="ant-picker-cell-inner">
        <div className="ant-picker-cell-inner-content">
          {current.date()}
        </div>
      </div>
    );
  };

  return (
    <Modal
      open={open}
      closeIcon={null}
      title={
        <Row align={"middle"} justify={"space-between"} gutter={[0, 10]}>
          <Button
            size="small"
            onClick={() => {
              onCloseModal();
              formRef.resetFields();
              setDateRange([]);
              modalInitialized.current = false;
            }}
          >
            Close
          </Button>
          <div>Add E-Queue</div>
          <div style={{ fontSize: "14px" }} className="ml-2">
            <a
              href="https://www.youtube.com/watch?v=rqVtrgvESj4&t=11s"
              target="__blank"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <YoutubeFilled style={{ color: "#FE0000", marginRight: '4px' }} /> 
              Need Help?
            </a>
          </div>
        </Row>
      }
      footer={
        <Button 
          size="small" 
          htmlType="submit" 
          form="equeueForm" 
          type="primary"
          disabled={!doctorInputValue}
        >
          Create E-Queue ({dateRange[0] && dateRange[1] ? dateRange[1].diff(dateRange[0], 'days') + 1 : 15} days)
        </Button>
      }
      width={isMobile ? "95%" : 600}
    >
      <Form
        form={formRef}
        layout="vertical"
        id="equeueForm"
        onFinish={addEqueue}
        className="mt-3"
      >
        <Row gutter={16}>
          {/* Doctor */}
          <Col md={12} sm={24}>
            <Form.Item
              name={"doctor"}
              label={"Doctor"}
              rules={[{ required: true, message: "Select Doctor!" }]}
            >
              <Select
                className="w-100"
                placeholder="Select Doctor"
                options={doctors?.map((each) => ({
                  label: each?.registration?.name,
                  value: each?.registration?.doctor,
                  key: each?.registration?.doctor,
                }))}
                showSearch
                filterOption={(input, option) =>
                  (option?.label?.toLowerCase() ?? "").includes(input.toLowerCase())
                }
                size={isMobile ? "small" : "middle"}
              />
            </Form.Item>
          </Col>

          {/* Appointment Limit */}
          <Col md={12} sm={24}>
            <Form.Item
              name={"limit"}
              label={"Appointment Limit"}
              rules={[
                { required: true, message: "Enter appointment limit!" },
                {
                  type: 'number',
                  min: 1,
                  max: 200,
                  message: 'Limit must be between 1 and 200!',
                },
              ]}
            >
              <InputNumber 
                className="w-100" 
                min={1} 
                max={200}
                placeholder="Max 200"
                size={isMobile ? "small" : "middle"}
              />
            </Form.Item>
          </Col>

          {/* Date Range */}
          <Col span={24}>
            <Form.Item
              label="Select Date Range"
              required
              extra={
                <div style={{ 
                  color: '#666', 
                  fontSize: '12px', 
                  marginTop: '4px'
                }}>
                  Select any start date, end date will auto-set to 15 days total
                  {dateRange[0] && dateRange[1] && (
                    <span style={{ color: '#52c41a', marginLeft: '8px' }}>
                      Selected: {dateRange[1].diff(dateRange[0], 'days') + 1} days
                    </span>
                  )}
                  {doctorHolidays.length > 0 && (
                    <div style={{ marginTop: '4px' }}>
                      <Tag color="red" icon={<CalendarOutlined />}>
                        {doctorHolidays.length} holiday{doctorHolidays.length > 1 ? 's' : ''} found
                      </Tag>
                    </div>
                  )}
                </div>
              }
            >
              {isMobile ? (
                <div className="w-100">
                  <Form.Item
                    name={["date", "start"]}
                    rules={[{ required: true, message: "Select start date!" }]}
                    noStyle
                  >
                    <DatePicker
                      style={{ width: "100%", marginBottom: 8 }}
                      placeholder="Start Date"
                      disabledDate={disableDates}
                      disabled={!doctorInputValue}
                      size={isMobile ? "small" : "middle"}
                      onChange={handleMobileStartDateChange}
                      defaultPickerValue={dayjs()}
                      dateRender={dateRender}
                    />
                  </Form.Item>
                  <Form.Item
                    name={["date", "end"]}
                    rules={[{ required: true, message: "Select end date!" }]}
                    noStyle
                  >
                    <DatePicker
                      style={{ width: "100%" }}
                      placeholder="End Date (auto-set)"
                      disabledDate={disableDates}
                      disabled={!doctorInputValue}
                      size={isMobile ? "small" : "middle"}
                      onChange={handleMobileEndDateChange}
                      defaultPickerValue={dayjs().add(14, 'day')}
                      dateRender={dateRender}
                    />
                  </Form.Item>
                </div>
              ) : (
                <Form.Item
                  name="date"
                  rules={[{ required: true, message: "Select a date range!" }]}
                  noStyle
                >
                  <RangePicker
                    className="w-100"
                    disabledDate={disableDates}
                    disabled={!doctorInputValue}
                    placeholder={['Start date', 'End date (auto-set)']}
                    onChange={handleDateRangeChange}
                    value={dateRange}
                    size={isMobile ? "small" : "middle"}
                    defaultPickerValue={[dayjs(), dayjs().add(14, 'day')]}
                    dateRender={dateRender}
                  />
                </Form.Item>
              )}
            </Form.Item>
          </Col>

          {/* Rest of the form remains the same */}
          {/* Average Time */}
          <Col md={12} sm={24}>
            <Form.Item
              name={"average_time"}
              label={"Average Checkup Time (minutes)"}
              rules={[
                { required: true, message: "Enter average checkup time!" },
                {
                  type: 'number',
                  min: 1,
                  max: 60,
                  message: 'Time must be between 1 and 60 minutes!',
                },
              ]}
            >
              <InputNumber 
                className="w-100" 
                min={1} 
                max={60}
                placeholder="Minutes"
                size={isMobile ? "small" : "middle"}
              />
            </Form.Item>
          </Col>

          {/* Visiting Time */}
          <Col md={12} sm={24}>
            <Form.Item
              name={"doctor_visiting_time"}
              label={"Doctor Visiting Time"}
              rules={[
                { required: true, message: "Enter doctor visiting time!" },
              ]}
            >
              <TimePicker 
                use12Hours 
                format="h:mm a" 
                className="w-100" 
                needConfirm={false}
                size={isMobile ? "small" : "middle"}
              />
            </Form.Item>
          </Col>

          {/* Closing Time */}
          <Col md={12} sm={24}>
            <Form.Item
              name={"doctor_closing_time"}
              label={"Doctor Closing Time"}
              rules={[
                { required: true, message: "Enter doctor closing time!" },
              ]}
            >
              <TimePicker 
                use12Hours 
                format="h:mm a" 
                className="w-100" 
                needConfirm={false}
                size={isMobile ? "small" : "middle"}
              />
            </Form.Item>
          </Col>

          {/* Breaks Section */}
          <Col span={24}>
            <Form.Item label="Breaks">
              <Form.List name="breaks">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }) => (
                      <Row key={key} gutter={8} align="top">
                        <Col xs={10} sm={10}>
                          <Form.Item
                            {...restField}
                            name={[name, "start_time"]}
                            rules={[
                              { required: true, message: "Enter start time!" },
                            ]}
                          >
                            <TimePicker
                              use12Hours
                              format="h:mm a"
                              className="w-100"
                              placeholder="Start Time"
                              needConfirm={false}
                              size={isMobile ? "small" : "middle"}
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={10} sm={10}>
                          <Form.Item
                            {...restField}
                            name={[name, "end_time"]}
                            rules={[
                              { required: true, message: "Enter end time!" },
                            ]}
                          >
                            <TimePicker
                              use12Hours
                              format="h:mm a"
                              className="w-100"
                              placeholder="End Time"
                              needConfirm={false}
                              size={isMobile ? "small" : "middle"}
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={4} sm={4}>
                          <Button
                            type="danger"
                            icon={<MinusCircleOutlined />}
                            onClick={() => remove(name)}
                            size={isMobile ? "small" : "middle"}
                            block
                          />
                        </Col>
                      </Row>
                    ))}
                    <Button
                      type="dashed"
                      onClick={() => add()}
                      block
                      icon={<PlusOutlined />}
                      size={isMobile ? "small" : "middle"}
                    >
                      Add Break
                    </Button>
                  </>
                )}
              </Form.List>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default ExplicitEqueueModal;