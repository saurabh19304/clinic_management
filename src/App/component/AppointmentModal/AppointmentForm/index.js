import React, { useEffect, useRef, useState } from 'react';
import { useData } from '../../../../context/data-context';
import { useAuth } from '../../../../context/auth-context';
import dayjs from 'dayjs';
import {
  now,
  diff,
  format,
  isAfter,
  isSame,
} from '../../../utils/timeProvider';
import axios from 'axios';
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
  DatePicker,
  Modal,
  Divider,
  Alert,
} from 'antd';
import {
  CheckCircleOutlined,
  DownOutlined,
  SyncOutlined,
  UpOutlined,
  PlusOutlined,
  CalendarOutlined,
  PrinterOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import ExplicitEqueueModal from '../../ExplicitEqueueModal';

const { Option } = Select;

export default function AppointmentForm({
  patientDetails,
  closeModal,
  contact,
  selectedDoctor,
}) {
  const closeAfterSuccess = () => {
    closeModal({ historyMode: 'replace' });
  };
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const [loading, setLoading] = useState(false);
  const [printLoading, setPrintLoading] = useState(false);
  const [equeueData, setEqueueData] = useState([]);
  const [equeueLoading, setEqueueLoading] = useState(false);
  const [selectedEqueue, setSelectedEqueue] = useState();
  const [symptoms, setSymptoms] = useState([]);
  const [symptomsLoading, setSymptomsLoading] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const abortControllerRef = useRef(null);
  const [customSymptoms, setCustomSymptoms] = useState([]);
  const [inputVisible, setInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef(null);
  const reasonSelectRef = useRef(null);
  const {
    selectedBranch,
    selectedDoctorDetails,
    appointmentCounter,
    equeueLastFetched,
  } = storedData;
  const [showAll, setShowAll] = useState(false);
  const [returningExpired, setReturningExpired] = useState(false);
  const [showEqueueModal, setShowEqueueModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [appointmentData, setAppointmentData] = useState(null);
  const [tokenData, setTokenData] = useState(null);
  const [form] = Form.useForm();

  const [slotsData, setSlotsData] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState();
  const [bookingType, setBookingType] = useState('equeue'); // 'equeue' or 'slot'
  const [selectedDate, setSelectedDate] = useState(null);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [availableDates, setAvailableDates] = useState([]);
  const [tempSelectedDate, setTempSelectedDate] = useState(null);
  const [timeWarning, setTimeWarning] = useState(null);
  const [clinicClosedWarning, setClinicClosedWarning] = useState(null);

  const defaultOptions = [
    { id: 'default-1', symptomes: 'General Consultation' },
    { id: 'default-2', symptomes: 'Follow-up' },
  ];

  const checkTimeWarning = (equeueItem) => {
    if (
      !equeueItem ||
      !equeueItem.expected_time ||
      !equeueItem.doctor_closing_time ||
      !equeueItem.date
    ) {
      return null;
    }

    const appointmentDate = dayjs(equeueItem.date);
    const expectedTime = dayjs(equeueItem.expected_time, 'HH:mm:ss');
    const closingTime = dayjs(equeueItem.doctor_closing_time, 'HH:mm:ss');

    let expectedDateTime = appointmentDate
      .hour(expectedTime.hour())
      .minute(expectedTime.minute())
      .second(expectedTime.second());
    let closingDateTime = appointmentDate
      .hour(closingTime.hour())
      .minute(closingTime.minute())
      .second(closingTime.second());

    if (expectedTime.hour() < 8) {
      expectedDateTime = expectedDateTime.add(1, 'day');
    }

    if (expectedDateTime.isAfter(closingDateTime)) {
      return {
        type: 'error',
        message: `Warning: Expected time (${expectedDateTime.format('hh:mm A')}) is after doctor's closing time (${closingDateTime.format('hh:mm A')})`,
      };
    }

    const thirtyMinutesBeforeClosing = closingDateTime.subtract(30, 'minutes');
    if (expectedDateTime.isAfter(thirtyMinutesBeforeClosing)) {
      return {
        type: 'warning',
        message: `Note: Expected time (${expectedDateTime.format('hh:mm A')}) is close to doctor's closing time (${closingDateTime.format('hh:mm A')})`,
      };
    }

    return null;
  };

  const checkClinicClosed = (equeueItem) => {
    if (!equeueItem || !equeueItem.expected_time || !equeueItem.date) {
      return null;
    }

    const appointmentDate = dayjs(equeueItem.date);
    const expectedTime = dayjs(equeueItem.expected_time, 'HH:mm:ss');

    let expectedDateTime = appointmentDate
      .hour(expectedTime.hour())
      .minute(expectedTime.minute())
      .second(expectedTime.second());

    if (expectedTime.hour() < 8) {
      expectedDateTime = expectedDateTime.add(1, 'day');
    }

    if (
      expectedTime.hour() >= 23 ||
      (expectedTime.hour() === 22 && expectedTime.minute() >= 45)
    ) {
      return {
        type: 'error',
        message:
          "It is recommended to book your appointment tomorrow as it's too late now",
      };
    }

    return null;
  };

  const selectNextAvailableSlot = (slots, date) => {
    if (!slots || slots.length === 0) return null;

    const currentNow = dayjs();
    const today = dayjs().format('YYYY-MM-DD');
    const isToday = date === today;

    const availableSlots = slots.filter(
      (slot) => !slot.is_booked && !slot.is_expired,
    );

    if (availableSlots.length === 0) return null;

    if (isToday) {
      const futureSlots = availableSlots.filter((slot) => {
        const [hours, minutes] = slot.start_time.split(':');
        const slotTime = dayjs().hour(hours).minute(minutes);
        return slotTime.isAfter(currentNow);
      });

      if (futureSlots.length > 0) {
        futureSlots.sort((a, b) => {
          const timeA = dayjs(a.start_time, 'HH:mm:ss');
          const timeB = dayjs(b.start_time, 'HH:mm:ss');
          return timeA.diff(timeB);
        });

        return futureSlots[0].id;
      }
    }

    const sortedSlots = [...availableSlots].sort((a, b) => {
      const timeA = dayjs(a.start_time, 'HH:mm:ss');
      const timeB = dayjs(b.start_time, 'HH:mm:ss');
      return timeA.diff(timeB);
    });

    return sortedSlots[0].id;
  };

  useEffect(() => {
    if (selectedDoctor) {
      const patientLastAppointment = patientDetails?.last_appointment;
      if (patientLastAppointment) {
        const isExpired =
          diff(dayjs(patientLastAppointment), 'day') >
          selectedDoctor?.returning_expire_duration;
        setReturningExpired(isExpired);
      }

      fetchDoctorAvailability();

      fetchSymptoms();
    }
  }, [selectedDoctor]);

  // Cleanup search timeout and abort pending requests on unmount
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [searchTimeout]);

  const fetchDoctorAvailability = () => {
    if (!selectedDoctor?.registration?.doctor || !selectedBranch) return;

    setSlotsLoading(true);
    setEqueueLoading(true);

    axios
      .get(`/apiV1/doctor-availability/`, {
        params: {
          doctor: selectedDoctor.registration.doctor,
          branch: selectedBranch,
        },
      })
      .then((res) => {
        const response = res?.data;
        let hasSlots = false;
        let hasEqueue = false;
        let slotsData = [];
        let equeueData = [];

        // Check if response is an array or an object with appointment_type
        if (Array.isArray(response)) {
          // If it's an array, it might contain both slot and queue data
          slotsData =
            response.find((item) => item.appointment_type === 'SLOT')?.data ||
            [];
          equeueData =
            response.find((item) => item.appointment_type === 'QUEUE')?.data ||
            [];

          setSlotsData(slotsData);
          setEqueueData(equeueData);

          hasSlots = slotsData.length > 0;
          hasEqueue = equeueData.length > 0;

          // Extract unique dates from slots
          const dates = [...new Set(slotsData.map((slot) => slot.date))].sort();
          setAvailableDates(dates);

          // Set first available date as selected by default
          if (dates.length > 0) {
            setSelectedDate(dates[0]);

            // Auto-select the next available slot for the first date
            const firstDateSlots = slotsData.filter(
              (slot) => slot.date === dates[0],
            );
            const nextSlotId = selectNextAvailableSlot(
              firstDateSlots,
              dates[0],
            );
            if (nextSlotId) {
              setSelectedSlot(nextSlotId);
            }
          }

          // Set first equeue as selected by default
          if (equeueData.length > 0) {
            setSelectedEqueue(equeueData[0].id);
            // Check for time warning for the first equeue
            setTimeWarning(checkTimeWarning(equeueData[0]));
            // Check if clinic is closed for the first equeue
            setClinicClosedWarning(checkClinicClosed(equeueData[0]));
          }
        } else if (response && response.appointment_type) {
          // If it's a single object with appointment_type
          if (response.appointment_type === 'SLOT') {
            slotsData = response.data || [];
            setSlotsData(slotsData);
            hasSlots = slotsData.length > 0;

            // Extract unique dates from slots
            const dates = [
              ...new Set(slotsData.map((slot) => slot.date)),
            ].sort();
            setAvailableDates(dates);

            // Set first available date as selected by default
            if (dates.length > 0) {
              setSelectedDate(dates[0]);

              // Auto-select the next available slot for the first date
              const firstDateSlots = slotsData.filter(
                (slot) => slot.date === dates[0],
              );
              const nextSlotId = selectNextAvailableSlot(
                firstDateSlots,
                dates[0],
              );
              if (nextSlotId) {
                setSelectedSlot(nextSlotId);
              }
            }
          } else if (response.appointment_type === 'QUEUE') {
            equeueData = response.data || [];
            setEqueueData(equeueData);
            hasEqueue = equeueData.length > 0;

            // Set first equeue as selected by default
            if (equeueData.length > 0) {
              setSelectedEqueue(equeueData[0].id);
              // Check for time warning for the first equeue
              setTimeWarning(checkTimeWarning(equeueData[0]));
              // Check if clinic is closed for the first equeue
              setClinicClosedWarning(checkClinicClosed(equeueData[0]));
            }
          }
        }

        // Automatically set booking type based on available data
        if (hasSlots && !hasEqueue) {
          setBookingType('slot');
        } else if (!hasSlots && hasEqueue) {
          setBookingType('equeue');
        } else if (hasSlots && hasEqueue) {
          // If both are available, prioritize slots
          setBookingType('slot');
        }

        // Update the last fetched time
        dataValue.dispatch({
          type: 'SET_STATE',
          payload: {
            key: 'equeueLastFetched',
            value: format('DD/MM/YYYY, h:mm A'),
          },
        });
      })
      .catch((err) => {
        console.error('Error fetching doctor availability:', err);
        message.error({
          content: 'Failed to load doctor availability',
          key: 'doctorAvailabilityError',
        });
      })
      .finally(() => {
        setSlotsLoading(false);
        setEqueueLoading(false);
      });
  };

  // Handle date selection - auto-select next available slot for the new date
  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);

    // Auto-select the next available slot for the new date
    if (newDate && slotsData.length > 0) {
      const dateSlots = slotsData.filter((slot) => slot.date === newDate);
      const nextSlotId = selectNextAvailableSlot(dateSlots, newDate);
      if (nextSlotId) {
        setSelectedSlot(nextSlotId);
      } else {
        setSelectedSlot(null); // No available slots for this date
      }
    }
  };

  // Handle equeue selection - check for time warning
  const handleEqueueSelection = (equeueId) => {
    const selectedEqueueData = equeueData.find((item) => item.id === equeueId);

    setSelectedEqueue(equeueId);
    setTimeWarning(checkTimeWarning(selectedEqueueData));
    setClinicClosedWarning(checkClinicClosed(selectedEqueueData));
  };

  // Group slots by date
  const groupSlotsByDate = () => {
    const grouped = {};
    slotsData.forEach((slot) => {
      if (!grouped[slot.date]) {
        grouped[slot.date] = [];
      }
      grouped[slot.date].push(slot);
    });
    return grouped;
  };

  // Group slots by time of day (morning, afternoon, evening, night)
  const groupSlotsByTimeOfDay = (slots) => {
    const morning = [];
    const afternoon = [];
    const evening = [];
    const night = [];

    slots.forEach((slot) => {
      const hour = parseInt(slot.start_time.split(':')[0]);

      if (hour >= 5 && hour < 12) {
        morning.push(slot);
      } else if (hour >= 12 && hour < 17) {
        afternoon.push(slot);
      } else if (hour >= 17 && hour < 21) {
        evening.push(slot);
      } else {
        // Night slots: 21:00-23:59 and 00:00-05:00
        night.push(slot);
      }
    });

    return { morning, afternoon, evening, night };
  };

  // Format time for display
  const formatTime = (timeString) => {
    return dayjs(timeString, 'HH:mm:ss').format('hh:mm A');
  };

  // Get today and tomorrow dates if they have available slots
  const getQuickDates = () => {
    const today = dayjs().format('YYYY-MM-DD');
    const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');
    const quickDates = [];

    if (availableDates.includes(today)) {
      quickDates.push({
        date: today,
        label: `Today, ${dayjs(today).format('D MMM')}`,
      });
    }

    if (availableDates.includes(tomorrow)) {
      quickDates.push({
        date: tomorrow,
        label: `Tomorrow, ${dayjs(tomorrow).format('D MMM')}`,
      });
    }

    return quickDates;
  };

  // Handle date selection from calendar
  const handleCalendarSelect = (date) => {
    if (date) {
      const formattedDate = date.format('YYYY-MM-DD');
      setTempSelectedDate(formattedDate);
    }
  };

  // Apply selected date from calendar
  const handleApplyDate = () => {
    if (tempSelectedDate) {
      handleDateChange(tempSelectedDate);
    }
    setCalendarVisible(false);
    setTempSelectedDate(null);
  };

  // Cancel calendar selection
  const handleCancelCalendar = () => {
    setCalendarVisible(false);
    setTempSelectedDate(null);
  };

  // Fetch symptoms from API with request cancellation
  const fetchSymptoms = (searchTerm = '') => {
    if (!selectedDoctor?.registration?.doctor) return;

    // Cancel previous request if exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller for this request
    abortControllerRef.current = new AbortController();

    setSymptomsLoading(true);
    axios
      .get(`/apiV1/symptomes-catlog/`, {
        params: {
          frequent: true,
          doctor_id: selectedDoctor.registration.doctor,
          search: searchTerm,
          branch: selectedBranch,
        },
        signal: abortControllerRef.current.signal,
      })
      .then((res) => {
        setSymptoms(res?.data || []);
      })
      .catch((err) => {
        // Don't show error for aborted requests
        if (axios.isCancel?.(err) || err.name === 'AbortError') {
          return;
        }
        console.error('Error fetching symptoms:', err);
        message.error({
          content: 'Failed to load symptoms',
          key: 'symptomsError',
        });
      })
      .finally(() => {
        setSymptomsLoading(false);
      });
  };

  // Add new symptom to catalog
  const addNewSymptom = async (symptomText) => {
    try {
      const payload = {
        status: true,
        branch: selectedBranch,
        symptomes: symptomText,
        is_diagnosis: false,
      };

      const response = await axios.post(`/apiV1/symptomes-catlog/`, payload);

      if (response.data) {
        message.success('New symptom added successfully!');
        // Refresh symptoms list to include the new one
        fetchSymptoms();
        return response.data;
      }
    } catch (err) {
      console.error('Error adding new symptom:', err);
      message.error({
        content: 'Failed to add new symptom',
        key: 'addSymptomError',
      });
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
    if (
      inputValue &&
      !symptoms.find((s) => s.symptomes === inputValue) &&
      !customSymptoms.includes(inputValue)
    ) {
      try {
        // Add the new symptom to the backend
        const newSymptom = await addNewSymptom(inputValue);

        // Set the form value
        form.setFieldValue('other_reason', inputValue);

        // Close input
        setInputVisible(false);
        setInputValue('');
      } catch (error) {
        // If adding fails, still allow the custom symptom locally
        setCustomSymptoms([...customSymptoms, inputValue]);
        form.setFieldValue('other_reason', inputValue);
        setInputVisible(false);
        setInputValue('');
      }
    } else {
      setInputVisible(false);
      setInputValue('');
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
    if (
      value &&
      !symptoms.find((s) => s.symptomes === value) &&
      !defaultOptions.find((o) => o.symptomes === value)
    ) {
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

  const handleReasonSelect = (value) => {
    handleSelectChange(value);
    setInputVisible(false);
    setInputValue('');
    reasonSelectRef.current?.blur?.();
  };

  // Refresh equeue data using the new unified API
  const refreshEqueueData = () => {
    if (!selectedDoctor?.registration?.doctor || !selectedBranch) return;

    setEqueueLoading(true);

    axios
      .get(`/apiV1/doctor-availability/`, {
        params: {
          doctor: selectedDoctor.registration.doctor,
          branch: selectedBranch,
        },
      })
      .then((res) => {
        const response = res?.data;

        // Check if response is an array or an object with appointment_type
        if (Array.isArray(response)) {
          // If it's an array, find the queue data
          const equeueData =
            response.find((item) => item.appointment_type === 'QUEUE')?.data ||
            [];
          setEqueueData(equeueData);

          // Set first equeue as selected by default
          if (equeueData.length > 0) {
            setSelectedEqueue(equeueData[0].id);
            // Check for time warning for the first equeue
            setTimeWarning(checkTimeWarning(equeueData[0]));
            // Check if clinic is closed for the first equeue
            setClinicClosedWarning(checkClinicClosed(equeueData[0]));
          }
        } else if (response && response.appointment_type === 'QUEUE') {
          // If it's a single object with appointment_type
          setEqueueData(response.data || []);

          // Set first equeue as selected by default
          if (response.data.length > 0) {
            setSelectedEqueue(response.data[0].id);
            // Check for time warning for the first equeue
            setTimeWarning(checkTimeWarning(response.data[0]));
            // Check if clinic is closed for the first equeue
            setClinicClosedWarning(checkClinicClosed(response.data[0]));
          }
        }

        // Update the last fetched time
        dataValue.dispatch({
          type: 'SET_STATE',
          payload: {
            key: 'equeueLastFetched',
            value: format('DD/MM/YYYY, h:mm A'),
          },
        });
      })
      .catch((err) => {
        message.error({
          content: err?.response?.data?.message ?? 'Something went wrong!',
          key: 'appointmentError',
        });
      })
      .finally(() => {
        setEqueueLoading(false);
      });
  };

  // FIXED: Format expected time with proper cross-midnight handling
  const formatExpectedTime = (expectedTime, date) => {
    if (!expectedTime || !date) return 'N/A';

    // Create a proper datetime object by combining date and time
    const appointmentDate = dayjs(date);
    const time = dayjs(expectedTime, 'HH:mm:ss');

    // Create a full datetime by combining the appointment date with the expected time
    let expectedDateTime = appointmentDate
      .hour(time.hour())
      .minute(time.minute())
      .second(time.second());

    // Check if this is today
    const isToday = isSame(appointmentDate, 'day');

    // Handle special case for times before 8 AM (likely next day) or after 8 PM
    if (time.hour() < 8 || time.hour() >= 20) {
      // If it's before 8 AM, it's likely the next day
      if (time.hour() < 8) {
        expectedDateTime = expectedDateTime.add(1, 'day');
      }

      // Return the formatted time with proper AM/PM
      return expectedDateTime.format('hh:mm A');
    }

    // If it's today and the expected time has already passed, use current time
    if (isToday && isAfter(expectedDateTime)) {
      return format('hh:mm A');
    }

    // Otherwise, return the formatted expected time
    return expectedDateTime.format('hh:mm A');
  };

  // Fetch appointment data for printing with improved retry logic
  const fetchAppointmentData = async (appointmentId, patientId, doctorId) => {
    try {
      const today = dayjs().format('YYYY-MM-DD');

      // Try multiple times with increasing delays
      for (let attempt = 0; attempt < 5; attempt++) {
        // Exponential backoff: 0.5s, 1s, 2s, 4s, 8s
        const delay = Math.pow(2, attempt - 1) * 1000;

        if (attempt > 0) {
          await new Promise((resolve) => setTimeout(resolve, delay));
        }

        const response = await axios.get(`/apiV1/appointment-received/`, {
          params: {
            date_gte: today,
            date_lte: today,
          },
        });

        const allAppointments = response.data;

        // Find the appointment with matching ID
        let appointment = null;

        // All appointments (both equeue and slot) are in the equeue array
        if (allAppointments.equeue) {
          // First try to find by exact ID
          appointment = allAppointments.equeue.find(
            (apt) => apt.id === appointmentId,
          );

          // If not found by ID, try to find by patient and doctor combination
          if (!appointment && patientId && doctorId) {
            appointment = allAppointments.equeue.find(
              (apt) =>
                apt.patient === patientId &&
                apt.doctor === doctorId &&
                apt.appointment_type ===
                  (bookingType === 'slot' ? 'SLOT' : 'QUEUE'),
            );
          }
        }

        if (appointment) {
          setTokenData(appointment);
          return appointment;
        }
      }

      // If we've exhausted all retries and still haven't found the appointment
      console.log('Appointment not found after retries, using fallback data');
      return null;
    } catch (error) {
      console.error('Error fetching appointment data:', error);
      message.error({
        content: 'Failed to fetch appointment data',
        key: 'fetchAppointmentError',
      });
      return null;
    }
  };

  // Handle print button click
  const handlePrint = () => {
    form.validateFields().then((values) => {
      if (
        bookingType === 'equeue' &&
        equeueData?.length > 0 &&
        !selectedEqueue
      ) {
        message.error({
          content: 'Please select an e-queue!',
          key: 'selectEqueueError',
        });
        return;
      }

      if (bookingType === 'slot' && !selectedSlot) {
        message.error({
          content: 'Please select a time slot!',
          key: 'selectSlotError',
        });
        return;
      }

      setPrintLoading(true);

      // Different API endpoints and payloads for different booking types
      if (bookingType === 'slot') {
        // Use the specific slot booking endpoint
        const slotPayload = {
          slot_id: selectedSlot,
          doctor: selectedDoctor?.registration?.doctor,
          patient: patientDetails?.id,
          branch: selectedBranch,
          reason: values?.reason || 'general_consultation',
          payment_method: 'cash',
          amount: returningExpired
            ? selectedDoctor?.first_time_charge
            : values?.is_first_visit
              ? selectedDoctor?.first_time_charge
              : selectedDoctor?.returning_charge,
          is_clinic_booking: true, // Note: using is_clinc_booking as specified in the expected payload
          is_equeue: false,
        };

        axios
          .post(`/apiV1/book-slot-appointment/`, slotPayload)
          .then(async (res) => {
            // Set appointment data for print preview
            setAppointmentData({
              ...res.data,
              ...slotPayload,
              bookingType: 'slot',
            });

            // Fetch real appointment data with patient and doctor info for fallback
            await fetchAppointmentData(
              res.data.id,
              patientDetails?.id,
              selectedDoctor?.registration?.doctor,
            );

            // Show print preview modal
            setShowPrintModal(true);

            // Update appointment counter
            const newAppointmentCounter = appointmentCounter + 1;
            dataValue.dispatch({
              type: 'SET_STATE',
              payload: {
                key: 'appointmentCounter',
                value: newAppointmentCounter,
              },
            });
          })
          .catch((err) => {
            console.log({ err });
            // Display the actual error message from the API response
            const errorMessage =
              err?.response?.data?.error ||
              err?.response?.data?.message ||
              'Something went wrong!';
            message.error({
              content: errorMessage,
              key: 'appointmentError',
            });
          })
          .finally(() => {
            setPrintLoading(false);
          });
      } else {
        // Use the existing e-queue booking logic
        let payload = {
          doctor: selectedDoctor?.registration?.doctor,
          reason: values?.reason,
          other_reason: values?.other_reason,
          amount: returningExpired
            ? selectedDoctor?.first_time_charge
            : values?.is_first_visit
              ? selectedDoctor?.first_time_charge
              : selectedDoctor?.returning_charge,
          branch: selectedBranch,
          payment_method: 'cash',
          patient: patientDetails?.id,
          is_clinic_booking: true,
        };

        payload.is_equeue = true;
        payload.slot = null;
        payload.date = equeueData?.find((i) => i.id == selectedEqueue)?.date;
        payload.appointment_date = equeueData?.find(
          (i) => i.id == selectedEqueue,
        )?.date;

        axios
          .post(`apiV1/appointment/`, payload)
          .then(async (res) => {
            // Set appointment data for print preview
            setAppointmentData({
              ...res.data,
              ...payload,
              bookingType: 'equeue',
            });

            // Fetch real appointment data with patient and doctor info for fallback
            await fetchAppointmentData(
              res.data.id,
              patientDetails?.id,
              selectedDoctor?.registration?.doctor,
            );

            // Show print preview modal
            setShowPrintModal(true);

            // Update appointment counter
            const newAppointmentCounter = appointmentCounter + 1;
            dataValue.dispatch({
              type: 'SET_STATE',
              payload: {
                key: 'appointmentCounter',
                value: newAppointmentCounter,
              },
            });
          })
          .catch((err) => {
            console.log({ err });
            message.error({
              content: err?.response?.data?.message ?? 'Something went wrong!',
              key: 'equeueBookingError',
            });
          })
          .finally(() => {
            setPrintLoading(false);
          });
      }
    });
  };

  const onSubmit = (values) => {
    if (bookingType === 'equeue' && equeueData?.length > 0 && !selectedEqueue) {
      message.error({
        content: 'Please select an e-queue!',
        key: 'submitEqueueError',
      });
      return;
    }

    if (bookingType === 'slot' && !selectedSlot) {
      message.error({
        content: 'Please select a time slot!',
        key: 'submitSlotError',
      });
      return;
    }

    setLoading(true);

    // Different API endpoints and payloads for different booking types
    if (bookingType === 'slot') {
      // Use the specific slot booking endpoint
      const slotPayload = {
        slot_id: selectedSlot,
        doctor: selectedDoctor?.registration?.doctor,
        patient: patientDetails?.id,
        branch: selectedBranch,
        reason: values?.reason || 'general_consultation',
        payment_method: 'cash',
        amount: returningExpired
          ? selectedDoctor?.first_time_charge
          : values?.is_first_visit
            ? selectedDoctor?.first_time_charge
            : selectedDoctor?.returning_charge,
        is_clinic_booking: true, // Note: using is_clinc_booking as specified in the expected payload
        is_equeue: false,
      };

      axios
        .post(`/apiV1/book-slot-appointment/`, slotPayload)
        .then(() => {
          message.success('Slot Appointment Booked Successfully!');
          form.resetFields();
          closeAfterSuccess();
          const newAppointmentCounter = appointmentCounter + 1;
          dataValue.dispatch({
            type: 'SET_STATE',
            payload: {
              key: 'appointmentCounter',
              value: newAppointmentCounter,
            },
          });
        })
        .catch((err) => {
          console.log({ err });
          const errorMessage =
            err?.response?.data?.error ||
            err?.response?.data?.message ||
            'Something went wrong!';

          message.error({
            content: errorMessage,
            key: 'appointmentError',
          });
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      // Use the existing e-queue booking logic
      let payload = {
        doctor: selectedDoctor?.registration?.doctor,
        reason: values?.reason,
        other_reason: values?.other_reason,
        amount: returningExpired
          ? selectedDoctor?.first_time_charge
          : values?.is_first_visit
            ? selectedDoctor?.first_time_charge
            : selectedDoctor?.returning_charge,
        branch: selectedBranch,
        payment_method: 'cash',
        patient: patientDetails?.id,
        is_clinic_booking: true,
      };

      payload.is_equeue = true;
      payload.slot = null;
      payload.date = equeueData?.find((i) => i.id == selectedEqueue)?.date;
      payload.appointment_date = equeueData?.find(
        (i) => i.id == selectedEqueue,
      )?.date;

      axios
        .post(`apiV1/appointment/`, payload)
        .then(() => {
          message.success('Appointment Booked Successfully!');
          form.resetFields();
          closeAfterSuccess();
          const newAppointmentCounter = appointmentCounter + 1;
          dataValue.dispatch({
            type: 'SET_STATE',
            payload: {
              key: 'appointmentCounter',
              value: newAppointmentCounter,
            },
          });
        })
        .catch((err) => {
          console.log({ err });
          message.error({
            content: err?.response?.data?.message ?? 'Something went wrong!',
            key: 'appointmentError',
          });
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  // Handle print action from modal
  const handlePrintAction = () => {
    const printContent = document.getElementById('print-token');
    const printWindow = window.open('', '_blank');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Appointment Token</title>
          <style>
            @page {
              size: auto;
              margin: 2mm;
              width: 30mm;
            }
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 2mm;
              width: 27mm;
              font-size: 10px;
              line-height: 1.2;
            }
            .thermal-receipt {
              width: 100%;
              max-width: 27mm;
              margin: 0 auto;
              background: white;
            }
            .header {
              text-align: center;
              border-bottom: 1px dashed #000;
              padding-bottom: 3px;
              margin-bottom: 5px;
            }
            .clinic-name {
              font-size: 12px;
              font-weight: bold;
              margin-bottom: 1px;
              color: #1890ff;
            }
            .clinic-location {
              font-size: 8px;
              margin-bottom: 3px;
              color: #666;
            }
            .section {
              margin-bottom: 5px;
              padding: 2px 0;
            }
            .section-title {
              font-size: 9px;
              font-weight: bold;
              border-bottom: 1px solid #1890ff;
              padding-bottom: 1px;
              margin-bottom: 2px;
              text-transform: uppercase;
              color: #1890ff;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 2px;
              font-size: 9px;
            }
            .info-label {
              font-weight: bold;
              color: #333;
            }
            .info-value {
              text-align: right;
              color: #000;
            }
            .token-row {
              display: flex;
              justify-content: center;
              align-items: center;
              margin: 5px 0;
              border: 2px solid #f5222d;
              padding: 3px;
              background-color: #fff5f5;
            }
            .token-label {
              font-size: 9px;
              margin-right: 5px;
              color: #333;
            }
            .token-number {
              font-size: 14px;
              font-weight: bold;
              color: #f5222d;
            }
            .qr-section {
              text-align: center;
              margin: 5px 0;
            }
            .qr-code {
              width: 60px;
              height: 60px;
            }
            .footer {
              text-align: center;
              border-top: 1px dashed #000;
              padding-top: 3px;
              margin-top: 5px;
              font-size: 8px;
            }
            .thanks {
              font-weight: bold;
              margin-bottom: 2px;
              color: #52c41a;
            }
            .brand {
              font-weight: bold;
              margin-top: 2px;
              color: #1890ff;
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    // Wait for the content to load before printing
    setTimeout(() => {
      printWindow.print();
      printWindow.close();

      // Close the modal and reset form after printing
      setShowPrintModal(false);
      form.resetFields();
      closeAfterSuccess();
    }, 500);
  };

  // Display all equeue data without filtering
  const displayedData = showAll ? equeueData : equeueData.slice(0, 2);
  const groupedSlots = groupSlotsByDate();
  const slotsForSelectedDate = selectedDate
    ? groupedSlots[selectedDate] || []
    : [];
  const { morning, afternoon, evening, night } =
    groupSlotsByTimeOfDay(slotsForSelectedDate);
  const quickDates = getQuickDates();

  // Check if the selected date is in quick dates
  const isQuickDate = quickDates.some((date) => date.date === selectedDate);

  // Format selected date for display
  const formatSelectedDate = (date) => {
    if (!date) return '';

    const today = dayjs().format('YYYY-MM-DD');
    const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');

    if (date === today) {
      return `Today, ${dayjs(date).format('D MMM')}`;
    } else if (date === tomorrow) {
      return `Tomorrow, ${dayjs(date).format('D MMM')}`;
    } else {
      return dayjs(date).format('dddd, D MMM');
    }
  };

  // Disable dates that don't have available slots
  const disabledDate = (current) => {
    if (!current) return false;
    const formattedDate = current.format('YYYY-MM-DD');
    return !availableDates.includes(formattedDate);
  };

  // Handle slot selection with both click and touch events
  const handleSlotSelection = (slotId) => {
    // Check if the slot is bookable (not booked and not expired)
    const slot = slotsData.find((s) => s.id === slotId);
    if (slot && !slot.is_booked && !slot.is_expired) {
      setSelectedSlot(slotId);
    }
  };

  // Check if a slot is disabled
  const isSlotDisabled = (slot) => {
    return slot.is_booked || slot.is_expired;
  };

  // Check if an equeue is after 11 PM
  const isLateNightEqueue = (item) => {
    if (!item || !item.expected_time) return false;

    const expectedTime = dayjs(item.expected_time, 'HH:mm:ss');
    // Check if time is after 11 PM (23:00) or after 10:45 PM
    return (
      expectedTime.hour() >= 23 ||
      (expectedTime.hour() === 22 && expectedTime.minute() >= 45)
    );
  };

  return (
    <React.Fragment>
      {/* Main Wrapper for Layout Control */}
      <div className='appointment-form-wrapper'>
        {/* Static Header Info */}
        <Row
          className='mb-2 p-2 border th-br-5 th-pointer w-100'
          justify={'space-between'}
          align={'middle'}
          style={{
            background: '#F0F5FF',
            border: '1px solid #3F96FE !important',
            flexShrink: 0,
          }}
        >
          <Space>
            <Avatar className='mr-2' src={selectedDoctor?.user?.avatar}>
              {!selectedDoctor?.user?.avatar &&
                [
                  selectedDoctor?.user?.name
                    ?.split(' ')[0]
                    ?.substring(0, 1)
                    ?.toUpperCase(),
                  selectedDoctor?.user?.name
                    ?.split(' ')[1]
                    ?.substring(0, 1)
                    ?.toUpperCase() ?? '',
                ]?.join('')}
            </Avatar>
            <div className=''>
              <div className=''>Dr. {selectedDoctor?.registration?.name}</div>
              <div className='th-12'>{selectedDoctor?.user?.contact}</div>
            </div>
          </Space>
        </Row>

        {/* Static Warning */}
        {returningExpired && (
          <div className='text-danger mb-3' style={{ flexShrink: 0 }}>
            *Note :{' '}
            <i>
              The returning consultation period has expired, and the
              consultation fee will now be the same as the initial consultation
              fee.
            </i>
          </div>
        )}

        {/* Scrollable Body Section */}
        <div className='appointment-scrollable-body'>
          <Form
            onFinish={onSubmit}
            form={form}
            id='appointmentForm'
            layout='vertical'
            className='mt-2'
          >
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={24} md={12}>
                <Form.Item
                  label="What's The Reason for Your Visit?"
                  name='other_reason'
                  rules={[{ required: false, message: 'Reason is required!' }]}
                >
                  <Select
                    ref={reasonSelectRef}
                    showSearch
                    placeholder='Select or type to add new reason...'
                    loading={symptomsLoading}
                    filterOption={false}
                    onSearch={handleSearch}
                    onChange={handleSelectChange}
                    onSelect={handleReasonSelect}
                    notFoundContent={null}
                    allowClear
                    popupRender={(menu) => (
                      <>
                        {menu}
                        {inputVisible && (
                          <div style={{ padding: 8 }}>
                            <Input
                              ref={inputRef}
                              placeholder='Type new reason...'
                              value={inputValue}
                              onChange={(e) => setInputValue(e.target.value)}
                              onPressEnter={handleInputConfirm}
                              onBlur={handleInputConfirm}
                            />
                          </div>
                        )}
                        {!inputVisible && (
                          <Button
                            type='text'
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
                    <Option disabled className='select-divider'>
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
              <Col xs={24} sm={24} md={12}>
                <Form.Item
                  label='Have the patient seen these Doctors?'
                  name='reason'
                  rules={[
                    { required: false, message: 'Please select an option!' },
                  ]}
                >
                  <Radio.Group>
                    <Radio value={'general_consultation'}>First Time</Radio>
                    <Radio value={'follow_up'}>Returning</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
            </Row>

            {/* E-Queue Section */}
            {bookingType === 'equeue' && (
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Space direction='vertical' className='w-100'>
                    <div className='d-flex justify-content-between align-items-center'>
                      <div>
                        <h5>Select e-Queue</h5>
                        <p className='m-0 th-12'>{`Last fetched on ${equeueLastFetched}`}</p>
                      </div>

                      <Button
                        size='small'
                        type='primary'
                        shape='circle'
                        onClick={refreshEqueueData}
                        icon={<SyncOutlined spin={equeueLoading} />}
                      />
                    </div>

                    {/* Clinic Closed Alert */}
                    {clinicClosedWarning && (
                      <Alert
                        message={clinicClosedWarning.message}
                        type={clinicClosedWarning.type}
                        showIcon
                        icon={<ExclamationCircleOutlined />}
                        closable
                        onClose={() => setClinicClosedWarning(null)}
                        style={{ marginBottom: 16 }}
                      />
                    )}

                    {/* Time Warning Alert */}
                    {timeWarning && (
                      <Alert
                        message={timeWarning.message}
                        type={timeWarning.type}
                        showIcon
                        icon={<ExclamationCircleOutlined />}
                        closable
                        onClose={() => setTimeWarning(null)}
                        style={{ marginBottom: 16 }}
                      />
                    )}

                    <div className='mt-1'>
                      {equeueLoading ? (
                        <Skeleton className='mt-3' />
                      ) : equeueData?.length > 0 ? (
                        <>
                          <Row gutter={[16, 16]}>
                            {displayedData.map((item, index) => {
                              const isToday = isSame(dayjs(item?.date), 'day');
                              const isLateNight = isLateNightEqueue(item);

                              return (
                                <Col
                                  key={index}
                                  xs={24}
                                  sm={12}
                                  md={12}
                                  className='p-1 mb-1'
                                  onClick={() =>
                                    handleEqueueSelection(item?.id)
                                  }
                                >
                                  <div
                                    style={{
                                      background:
                                        selectedEqueue === item?.id
                                          ? '#F7FFF6'
                                          : isLateNight
                                            ? '#fff2e8'
                                            : '#fff',
                                      borderLeft:
                                        selectedEqueue === item?.id &&
                                        '4px solid #01A400',
                                      borderRight:
                                        isLateNight && '4px solid #fa8c16',
                                    }}
                                    className='card p-2 shadow-sm'
                                  >
                                    <div className='th-16'>
                                      {isToday
                                        ? 'Today'
                                        : dayjs(item?.date).format(
                                            'Do MMM, YYYY',
                                          )}
                                      {isLateNight && (
                                        <Tag
                                          color='orange'
                                          style={{ marginLeft: 8 }}
                                        >
                                          Late Night
                                        </Tag>
                                      )}
                                    </div>
                                    <hr className='m-0' />
                                    <div className='mt-2 d-flex align-items-center gap-2'>
                                      <div className='py-1 px-3 th-26 th-fw-600 card shadow-sm text-danger th-br-10'>
                                        {item?.waiting_no}
                                      </div>
                                      <div className='ml-2'>
                                        <div className='th-fw-400'>
                                          Waiting Number
                                        </div>
                                        <div className='th-18 th-primary th-fw-500'>
                                          {formatExpectedTime(
                                            item?.expected_time,
                                            item?.date,
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                    <div className='mt-2'>
                                      <p className='th-12 m-0'>
                                        *Given Time is approximate can vary by
                                        +/- {item?.average_time} Min
                                      </p>
                                      {isLateNight && (
                                        <p className='th-12 m-0 text-warning'>
                                          <strong>Note:</strong> It is
                                          recommended to book your appointment
                                          tomorrow as it's too late now
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </Col>
                              );
                            })}
                          </Row>
                          {equeueData.length > 2 && (
                            <div className='text-center mt-2'>
                              <Button
                                icon={
                                  showAll ? <UpOutlined /> : <DownOutlined />
                                }
                                onClick={() => setShowAll(!showAll)}
                              >
                                {showAll ? 'Show Less' : 'Show More'}
                              </Button>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className='mx-auto mt-2'>
                          <Empty description='E-Queues not available for this clinic!' />
                          <div className='th-12 text-center'>
                            Appointment cannot be booked until e-Queue is not
                            created!
                          </div>
                          <div className='text-center mt-2'>
                            <Button
                              onClick={() => {
                                setShowEqueueModal(true);
                              }}
                              type='primary'
                            >
                              Create e-Queue
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </Space>
                </Col>
              </Row>
            )}

            {/* Time Slots Section */}
            {bookingType === 'slot' && (
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <div className='slot-booking-container'>
                    <div className='d-flex justify-content-between align-items-center mb-3'>
                      <h5 className='m-0'>Book by time slot</h5>
                      <Button
                        size='small'
                        type='primary'
                        shape='circle'
                        onClick={fetchDoctorAvailability}
                        icon={<SyncOutlined spin={slotsLoading} />}
                      />
                    </div>

                    {slotsLoading ? (
                      <Skeleton className='mt-3' />
                    ) : slotsData?.length > 0 ? (
                      <>
                        {/* Date Selector - Always show selected date */}
                        <div className='date-selector mb-4'>
                          <div className='d-flex flex-wrap gap-2'>
                            {quickDates.map((dateItem) => (
                              <Button
                                key={dateItem.date}
                                className={`date-pill ${selectedDate === dateItem.date ? 'active' : ''}`}
                                onClick={() => handleDateChange(dateItem.date)}
                              >
                                {dateItem.label}
                              </Button>
                            ))}

                            {/* Show selected date if it's not in quick dates */}
                            {selectedDate && !isQuickDate && (
                              <Button
                                className={`date-pill active`}
                                onClick={() => handleDateChange(selectedDate)}
                              >
                                {formatSelectedDate(selectedDate)}
                              </Button>
                            )}

                            <Button
                              className='date-pill calendar-btn'
                              onClick={() => {
                                setTempSelectedDate(selectedDate);
                                setCalendarVisible(true);
                              }}
                              icon={<CalendarOutlined />}
                            >
                              Next Available
                            </Button>
                          </div>
                        </div>

                        {/* Time Slots by Period */}
                        <div className='time-slots-container'>
                          {morning.length > 0 && (
                            <div className='time-period mb-4'>
                              <h6 className='time-period-title mb-3'>
                                Morning
                              </h6>
                              <div className='slots-grid'>
                                {morning.map((slot) => (
                                  <div
                                    key={slot.id}
                                    className={`time-slot-wrapper ${selectedSlot === slot.id ? 'selected' : ''} ${isSlotDisabled(slot) ? 'disabled' : ''}`}
                                    onClick={() =>
                                      !isSlotDisabled(slot) &&
                                      handleSlotSelection(slot.id)
                                    }
                                    onTouchStart={() =>
                                      !isSlotDisabled(slot) &&
                                      handleSlotSelection(slot.id)
                                    }
                                  >
                                    <div
                                      className={`time-slot-btn ${selectedSlot === slot.id ? 'selected' : ''} ${isSlotDisabled(slot) ? 'disabled' : ''}`}
                                    >
                                      {formatTime(slot.start_time)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {afternoon.length > 0 && (
                            <div className='time-period mb-4'>
                              <h6 className='time-period-title mb-3'>
                                Afternoon
                              </h6>
                              <div className='slots-grid'>
                                {afternoon.map((slot) => (
                                  <div
                                    key={slot.id}
                                    className={`time-slot-wrapper ${selectedSlot === slot.id ? 'selected' : ''} ${isSlotDisabled(slot) ? 'disabled' : ''}`}
                                    onClick={() =>
                                      !isSlotDisabled(slot) &&
                                      handleSlotSelection(slot.id)
                                    }
                                    onTouchStart={() =>
                                      !isSlotDisabled(slot) &&
                                      handleSlotSelection(slot.id)
                                    }
                                  >
                                    <div
                                      className={`time-slot-btn ${selectedSlot === slot.id ? 'selected' : ''} ${isSlotDisabled(slot) ? 'disabled' : ''}`}
                                    >
                                      {formatTime(slot.start_time)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {evening.length > 0 && (
                            <div className='time-period mb-4'>
                              <h6 className='time-period-title mb-3'>
                                Evening
                              </h6>
                              <div className='slots-grid'>
                                {evening.map((slot) => (
                                  <div
                                    key={slot.id}
                                    className={`time-slot-wrapper ${selectedSlot === slot.id ? 'selected' : ''} ${isSlotDisabled(slot) ? 'disabled' : ''}`}
                                    onClick={() =>
                                      !isSlotDisabled(slot) &&
                                      handleSlotSelection(slot.id)
                                    }
                                    onTouchStart={() =>
                                      !isSlotDisabled(slot) &&
                                      handleSlotSelection(slot.id)
                                    }
                                  >
                                    <div
                                      className={`time-slot-btn ${selectedSlot === slot.id ? 'selected' : ''} ${isSlotDisabled(slot) ? 'disabled' : ''}`}
                                    >
                                      {formatTime(slot.start_time)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {night.length > 0 && (
                            <div className='time-period mb-4'>
                              <h6 className='time-period-title mb-3'>
                                Night
                              </h6>
                              <div className='slots-grid'>
                                {night.map((slot) => (
                                  <div
                                    key={slot.id}
                                    className={`time-slot-wrapper ${selectedSlot === slot.id ? 'selected' : ''} ${isSlotDisabled(slot) ? 'disabled' : ''}`}
                                    onClick={() =>
                                      !isSlotDisabled(slot) &&
                                      handleSlotSelection(slot.id)
                                    }
                                    onTouchStart={() =>
                                      !isSlotDisabled(slot) &&
                                      handleSlotSelection(slot.id)
                                    }
                                  >
                                    <div
                                      className={`time-slot-btn ${selectedSlot === slot.id ? 'selected' : ''} ${isSlotDisabled(slot) ? 'disabled' : ''}`}
                                    >
                                      {formatTime(slot.start_time)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className='mx-auto mt-2'>
                        <Empty description='No slots available for this doctor!' />
                        <div className='th-12 text-center'>
                          Please try selecting a different doctor or check back
                          later.
                        </div>
                      </div>
                    )}
                  </div>
                </Col>
              </Row>
            )}
          </Form>
        </div>

        {/* Fixed Footer */}
        <div className='appointment-fixed-footer'>
          <div className='d-flex justify-content-end flex-wrap'>
            <Button
              form='appointmentForm'
              loading={loading}
              htmlType='submit'
              type='primary'
              disabled={loading}
              style={{ marginRight: 12 }}
            >
              Submit
            </Button>

            <Button
              loading={printLoading}
              type='primary'
              icon={<PrinterOutlined />}
              onClick={handlePrint}
              disabled={printLoading}
            >
              Submit & Print
            </Button>
          </div>
        </div>
      </div>

      <ExplicitEqueueModal
        open={showEqueueModal}
        onCloseModal={() => {
          setShowEqueueModal(false);
        }}
        preSelectedDoctor={selectedDoctor?.registration?.doctor}
        callbackFunc={() => {
          refreshEqueueData();
        }}
      />

      {/* Calendar Modal */}
      <Modal
        title='Select a Date'
        open={calendarVisible}
        onCancel={handleCancelCalendar}
        footer={[
          <Button key='cancel' onClick={handleCancelCalendar}>
            Cancel
          </Button>,
          <Button key='apply' type='primary' onClick={handleApplyDate}>
            Apply
          </Button>,
        ]}
        centered
        destroyOnHidden
        width={320}
      >
        <DatePicker
          style={{ width: '100%' }}
          disabledDate={disabledDate}
          onChange={handleCalendarSelect}
          format='YYYY-MM-DD'
          value={tempSelectedDate ? dayjs(tempSelectedDate) : null}
          size='large'
        />
      </Modal>

      {/* Print Preview Modal - Colored Thermal Receipt Style */}
      <Modal
        title='Thermal Receipt Preview'
        open={showPrintModal}
        onCancel={() => setShowPrintModal(false)}
        footer={[
          <Button key='cancel' onClick={() => setShowPrintModal(false)}>
            Cancel
          </Button>,
          <Button
            key='print'
            type='primary'
            icon={<PrinterOutlined />}
            onClick={handlePrintAction}
          >
            Print
          </Button>,
        ]}
        centered
        width={320}
      >
        <div id='print-token' className='thermal-receipt'>
          {/* Header Section */}
          <div className='header'>
            <div className='clinic-name'>KRISHNA CLINIC</div>
            <div className='clinic-location'>Bhadane 1, Sakri, Dhule</div>
            <div className='clinic-location'>Maharashtra - 713212</div>
          </div>

          {/* Doctor Section */}
          <div className='section'>
            <div className='section-title'>Doctor</div>
            <div className='info-row'>
              <span className='info-label'>Name:</span>
              <span className='info-value'>
                {tokenData
                  ? `${tokenData.doctor__suffix} ${tokenData.doctor__first_name} ${tokenData.doctor__last_name}`
                  : `Dr. ${selectedDoctor?.registration?.name}`}
              </span>
            </div>
            <div className='info-row'>
              <span className='info-label'>Specialty:</span>
              <span className='info-value'>General Physician</span>
            </div>
          </div>

          {/* Patient Section */}
          <div className='section'>
            <div className='section-title'>Patient</div>
            <div className='info-row'>
              <span className='info-label'>Name:</span>
              <span className='info-value'>
                {tokenData
                  ? `${tokenData.patient__first_name} ${tokenData.patient__middle_name || ''} ${tokenData.patient__last_name}`.trim()
                  : patientDetails?.name ||
                    `${patientDetails?.first_name || ''} ${patientDetails?.middle_name || ''} ${patientDetails?.last_name || ''}`.trim() ||
                    'Patient Name'}
              </span>
            </div>
            <div className='info-row'>
              <span className='info-label'>Contact:</span>
              <span className='info-value'>
                {tokenData?.patient__contact ||
                  patientDetails?.contact ||
                  'Contact Number'}
              </span>
            </div>
          </div>

          {/* Appointment Section */}
          <div className='section'>
            <div className='section-title'>Appointment</div>
            <div className='token-row'>
              <span className='token-label'>Token No:</span>
              <span className='token-number'>
                {tokenData?.equeue_no || 'N/A'}
              </span>
            </div>
            <div className='info-row'>
              <span className='info-label'>Date:</span>
              <span className='info-value'>
                {tokenData?.appointment_date
                  ? dayjs(tokenData.appointment_date).format('DD/MM/YYYY')
                  : bookingType === 'equeue'
                    ? dayjs(
                        equeueData?.find((i) => i.id == selectedEqueue)?.date,
                      ).format('DD/MM/YYYY')
                    : dayjs(selectedDate).format('DD/MM/YYYY')}
              </span>
            </div>
            <div className='info-row'>
              <span className='info-label'>Time:</span>
              <span className='info-value'>
                {tokenData?.doctor_expected_visiting_time ||
                  (bookingType === 'slot' &&
                  selectedSlot &&
                  slotsData.find((s) => s.id === selectedSlot)
                    ? formatTime(
                        slotsData.find((s) => s.id === selectedSlot).start_time,
                      )
                    : '02:35 PM')}
              </span>
            </div>
            <div className='info-row'>
              <span className='info-label'>Duration:</span>
              <span className='info-value'>±60 minutes</span>
            </div>
          </div>

          {/* QR Code Section */}
          <div className='qr-section'>
            <img
              src='https://z-cdn-media.chatglm.cn/files/6421185e-fdef-45d2-8fe7-2f9cb69e907b.png?auth_key=1866837258-3810c4709aed4d48a378ba6c9ca8e1ea-0-5e3046cdd651e98f847a42852b12c5da'
              alt='QR Code'
              className='qr-code'
            />
          </div>

          {/* Footer Section */}
          <div className='footer'>
            <div className='thanks'>Thanks for Visiting</div>
            <div>Get Well Soon</div>
            <div className='brand'>Welldone Health</div>
          </div>
        </div>
      </Modal>

      <style>{`
        .appointment-form-wrapper {
          display: flex;
          flex-direction: column;
          height: 100%;
          max-height: 85vh; /* Fallback if parent isn't flex */
        }

        .appointment-scrollable-body {
          flex: 1;
          overflow-y: auto;
          padding-right: 8px; /* Space for scrollbar */
          padding-bottom: 20px; /* Ensure content isn't hidden behind footer shadow */
        }

        .appointment-fixed-footer {
          flex-shrink: 0;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #f0f0f0;
          background-color: #fff;
          position: sticky;
          bottom: 0;
          z-index: 10;
          box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
        }

        .date-pill {
          border-radius: 20px;
          padding: 6px 16px;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .date-pill.active {
          background-color: #1890ff;
          color: white;
          border-color: #1890ff;
        }

        .date-pill:not(.active) {
          background-color: white;
          color: #1890ff;
          border-color: #1890ff;
        }

        .date-pill:not(.active):hover {
          background-color: #f0f8ff;
        }

        .calendar-btn {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .time-period-title {
          font-weight: 500;
          color: #333;
          font-size: 16px;
        }

        .slots-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
          gap: 10px;
        }

        .time-slot-wrapper {
          position: relative;
          cursor: pointer;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          user-select: none;
          -webkit-user-select: none;
          min-height: 44px; /* Minimum touch target size */
        }

        .time-slot-btn {
          border-radius: 8px;
          padding: 8px 12px;
          font-weight: 500;
          border: 1px solid #1890ff;
          background-color: white;
          color: #1890ff;
          transition: all 0.2s ease;
          text-align: center;
          width: 100%;
          height: 100%;
          min-height: 44px; /* Minimum touch target size */
          display: flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
        }

        .time-slot-wrapper:not(.disabled):active .time-slot-btn {
          background-color: #e6f7ff;
          transform: scale(0.98);
        }

        .time-slot-btn.selected {
          background-color: #1890ff;
          color: white;
          border-color: #1890ff;
        }

        .time-slot-btn.disabled {
          background-color: #f5f5f5;
          color: #bfbfbf;
          border-color: #d9d9d9;
          cursor: not-allowed;
        }

        .time-slot-wrapper.disabled {
          cursor: not-allowed;
          pointer-events: none;
        }

        .thermal-receipt {
          width: 100%;
          max-width: 27mm;
          margin: 0 auto;
          background: white;
          font-family: Arial, sans-serif;
          font-size: 10px;
          line-height: 1.2;
        }

        .header {
          text-align: center;
          border-bottom: 1px dashed #000;
          padding-bottom: 3px;
          margin-bottom: 5px;
        }

        .clinic-name {
          font-size: 12px;
          font-weight: bold;
          margin-bottom: 1px;
          color: #1890ff;
        }

        .clinic-location {
          font-size: 8px;
          margin-bottom: 3px;
          color: #666;
        }

        .section {
          margin-bottom: 5px;
          padding: 2px 0;
        }

        .section-title {
          font-size: 9px;
          font-weight: bold;
          border-bottom: 1px solid #1890ff;
          padding-bottom: 1px;
          margin-bottom: 2px;
          text-transform: uppercase;
          color: #1890ff;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 2px;
          font-size: 9px;
        }

        .info-label {
          font-weight: bold;
          color: #333;
        }

        .info-value {
          text-align: right;
          color: #000;
        }

        .token-row {
          display: flex;
          justify-content: center;
          align-items: center;
          margin: 5px 0;
          border: 2px solid #f5222d;
          padding: 3px;
          background-color: #fff5f5;
        }

        .token-label {
          font-size: 9px;
          margin-right: 5px;
          color: #333;
        }

        .token-number {
          font-size: 14px;
          font-weight: bold;
          color: #f5222d;
        }

        .qr-section {
          text-align: center;
          margin: 5px 0;
        }

        .qr-code {
          width: 60px;
          height: 60px;
        }

        .footer {
          text-align: center;
          border-top: 1px dashed #000;
          padding-top: 3px;
          margin-top: 5px;
          font-size: 8px;
        }

        .thanks {
          font-weight: bold;
          margin-bottom: 2px;
          color: #52c41a;
        }

        .brand {
          font-weight: bold;
          margin-top: 2px;
          color: #1890ff;
        }

        @media (max-width: 576px) {
          .slots-grid {
            grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
            gap: 8px;
          }

          .date-pill {
            padding: 4px 12px;
            font-size: 12px;
          }

          .time-slot-btn {
            padding: 6px 8px;
            font-size: 12px;
            min-height: 44px; /* Ensure minimum touch target size */
          }

          .time-period-title {
            font-size: 14px;
          }
        }

        @media (max-width: 400px) {
          .slots-grid {
            grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
            gap: 6px;
          }

          .time-slot-btn {
            font-size: 11px;
            padding: 5px 6px;
          }
        }
      `}</style>
    </React.Fragment>
  );
}
