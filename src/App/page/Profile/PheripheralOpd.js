
// src/App/page/Profile/PheripheralOpd.js

import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  Clock, 
  Plus, 
  Trash2, 
  CheckCircle, 
  X,
  Calendar,
  User,
  Activity,
  Settings,
  RefreshCw,
  LogIn,
  WifiOff,
  AlertTriangle,
  Shield,
  Key,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Info,
  MapPin,
  ChevronDown,
  ArrowLeft
} from 'lucide-react';
import axios from 'axios';
import { message } from 'antd';
// FIX: Add the missing import for MiniOnboardingModal
import MiniOnboardingModal from "../../component/Dashboard/MiniOnboardingModal";
// Import useNavigate for navigation
import { useNavigate } from 'react-router-dom';

// Import the medical facility icon
const medicalIconUrl = "https://z-cdn-media.chatglm.cn/files/d25a540d-6e1d-4681-9313-e9e9ac3860aa.png?auth_key=1866675300-eb21e3d57e014d4cbf72038d6c741c5e-0-c4bc37fb7432603b9e249c9fb79a3bc4";

// Custom TimePicker Component with 12-hour format
const TimePicker = ({ value, onChange, id, disabled = false }) => {
  // Convert 24-hour time string to 12-hour format
  const convert24To12 = (time24) => {
    if (!time24) return { hour: '12', minute: '00', period: 'AM' };
    
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const minute = minutes;
    
    let period = 'AM';
    let hour12 = hour;
    
    if (hour >= 12) {
      period = 'PM';
      if (hour > 12) hour12 = hour - 12;
    }
    
    if (hour12 === 0) hour12 = 12;
    
    return {
      hour: hour12.toString().padStart(2, '0'),
      minute,
      period
    };
  };
  
  // Convert 12-hour format to 24-hour time string
  const convert12To24 = (hour, minute, period) => {
    let hour24 = parseInt(hour, 10);
    
    if (period === 'PM' && hour24 < 12) {
      hour24 += 12;
    } else if (period === 'AM' && hour24 === 12) {
      hour24 = 0;
    }
    
    return `${hour24.toString().padStart(2, '0')}:${minute}`;
  };
  
  // Initialize state from 24-hour value
  const [time12, setTime12] = useState(convert24To12(value));
  
  // Update state when value prop changes
  useEffect(() => {
    setTime12(convert24To12(value));
  }, [value]);
  
  // Handle changes to any part of the time
  const handleChange = (field, newValue) => {
    const newTime12 = { ...time12, [field]: newValue };
    setTime12(newTime12);
    
    // Convert to 24-hour format and call onChange
    const time24 = convert12To24(newTime12.hour, newTime12.minute, newTime12.period);
    onChange(time24);
  };
  
  // Generate hour options (01-12)
  const hourOptions = Array.from({ length: 12 }, (_, i) => {
    const hour = (i + 1).toString().padStart(2, '0');
    return <option key={hour} value={hour}>{hour}</option>;
  });
  
  // Generate minute options (00-59)
  const minuteOptions = Array.from({ length: 60 }, (_, i) => {
    const minute = i.toString().padStart(2, '0');
    return <option key={minute} value={minute}>{minute}</option>;
  });
  
  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      border: '1px solid #d1d5db',
      borderRadius: '20px',
      padding: '6px 12px',
      fontSize: '14px',
      width: '100%',
      outline: 'none'
    }}>
      <span style={{ marginRight: '6px', color: '#64748b' }}>🕐</span>
      <select
        id={`${id}-hour`}
        value={time12.hour}
        onChange={(e) => handleChange('hour', e.target.value)}
        disabled={disabled}
        style={{
          border: 'none',
          outline: 'none',
          fontSize: '14px',
          backgroundColor: 'transparent',
          marginRight: '4px'
        }}
      >
        {hourOptions}
      </select>
      <span style={{ margin: '0 4px', color: '#64748b' }}>:</span>
      <select
        id={`${id}-minute`}
        value={time12.minute}
        onChange={(e) => handleChange('minute', e.target.value)}
        disabled={disabled}
        style={{
          border: 'none',
          outline: 'none',
          fontSize: '14px',
          backgroundColor: 'transparent',
          marginRight: '4px'
        }}
      >
        {minuteOptions}
      </select>
      <select
        id={`${id}-period`}
        value={time12.period}
        onChange={(e) => handleChange('period', e.target.value)}
        disabled={disabled}
        style={{
          border: 'none',
          outline: 'none',
          fontSize: '14px',
          backgroundColor: 'transparent',
          fontWeight: '500'
        }}
      >
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
};

// Main component export
const PheripheralOpd = () => {
  // Initialize navigate for redirection
  const navigate = useNavigate();
  
  // State for managing the onboarding modal
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [branchList, setBranchList] = useState([]);
  const [isLoadingBranches, setIsLoadingBranches] = useState(false);
  const [branchError, setBranchError] = useState(null);
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  
  // State for doctors
  const [doctors, setDoctors] = useState([]);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
  const [doctorsError, setDoctorsError] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  
  // State for doctor schedule
  const [schedule, setSchedule] = useState(null);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
  const [scheduleError, setScheduleError] = useState(null);
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [scheduleNotFound, setScheduleNotFound] = useState(false);
  
  // NEW: State for schedule save error
  const [scheduleSaveError, setScheduleSaveError] = useState(null);
  
  // Get IDs from local storage
  const storedBranchId = localStorage.getItem('selectedBranch');
  const storedDoctorId = localStorage.getItem('selectedDoctor');
  
  // Form state
  const [appointmentType, setAppointmentType] = useState('QUEUE');
  const [cycleDays, setCycleDays] = useState(7);
  const [appointmentLimit, setAppointmentLimit] = useState(100);
  const [avgCheckupTime, setAvgCheckupTime] = useState(15);
  const [isActive, setIsActive] = useState(true);
  
  // Weekday mapping
  const weekdayMap = {
    'Monday': 'MON',
    'Tuesday': 'TUE',
    'Wednesday': 'WED',
    'Thursday': 'THU',
    'Friday': 'FRI',
    'Saturday': 'SAT',
    'Sunday': 'SUN'
  };
  
  // Reverse weekday mapping (API to UI)
  const reverseWeekdayMap = {
    'MON': 'Monday',
    'TUE': 'Tuesday',
    'WED': 'Wednesday',
    'THU': 'Thursday',
    'FRI': 'Friday',
    'SAT': 'Saturday',
    'SUN': 'Sunday'
  };
  
  // State for responsive design
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  
  // Update window width on resize
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Function to get the doctor ID from the registration object
  const getDoctorId = (doctor) => {
    return doctor.registration?.doctor || doctor.id;
  };
  
  // Function to convert 24-hour time to 12-hour format for display
  const formatTime12Hour = (time24) => {
    if (!time24) return '';
    
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const minute = minutes;
    
    let period = 'AM';
    let hour12 = hour;
    
    if (hour >= 12) {
      period = 'PM';
      if (hour > 12) hour12 = hour - 12;
    }
    
    if (hour12 === 0) hour12 = 12;
    
    return `${hour12.toString().padStart(2, '0')}:${minute} ${period}`;
  };
  
  // NEW: Function to check for invalid time range
  const checkValidTimeRange = (startTime, endTime) => {
    // Convert time strings to minutes for easier comparison
    const timeToMinutes = (timeStr) => {
      const [hours, minutes] = timeStr.split(':').map(Number);
      return hours * 60 + minutes;
    };
    
    const start = timeToMinutes(startTime);
    const end = timeToMinutes(endTime);
    
    // Check if the time range is valid (start must be before end)
    return start < end;
  };
  
  // NEW: Function to check for overlapping time ranges
  const checkTimeOverlap = (time1Start, time1End, time2Start, time2End) => {
    // First check if both time ranges are valid
    if (!checkValidTimeRange(time1Start, time1End) || !checkValidTimeRange(time2Start, time2End)) {
      return false; // We'll handle invalid ranges separately
    }
    
    // Convert time strings to minutes for easier comparison
    const timeToMinutes = (timeStr) => {
      const [hours, minutes] = timeStr.split(':').map(Number);
      return hours * 60 + minutes;
    };
    
    const start1 = timeToMinutes(time1Start);
    const end1 = timeToMinutes(time1End);
    const start2 = timeToMinutes(time2Start);
    const end2 = timeToMinutes(time2End);
    
    // Check if the time ranges overlap
    return (start1 < end2 && start2 < end1);
  };
  
  // NEW: Function to validate shifts for invalid time ranges and overlaps
  const validateShiftsForOverlaps = (shifts) => {
    // First check for invalid time ranges
    for (let i = 0; i < shifts.length; i++) {
      if (!checkValidTimeRange(shifts[i].startTime, shifts[i].endTime)) {
        return {
          hasError: true,
          errorType: 'invalid_range',
          shift: shifts[i],
          error: `Invalid time range: ${formatTime12Hour(shifts[i].startTime)} is after ${formatTime12Hour(shifts[i].endTime)}`
        };
      }
    }
    
    // Then check for overlaps between shifts
    for (let i = 0; i < shifts.length; i++) {
      for (let j = i + 1; j < shifts.length; j++) {
        if (checkTimeOverlap(shifts[i].startTime, shifts[i].endTime, shifts[j].startTime, shifts[j].endTime)) {
          return {
            hasError: true,
            errorType: 'overlap',
            shift1: shifts[i],
            shift2: shifts[j],
            error: `Shifts overlap: ${formatTime12Hour(shifts[i].startTime)}-${formatTime12Hour(shifts[i].endTime)} and ${formatTime12Hour(shifts[j].startTime)}-${formatTime12Hour(shifts[j].endTime)}`
          };
        }
      }
    }
    
    return { hasError: false };
  };
  
  // NEW: Function to validate all shifts across all days
  const validateAllShifts = () => {
    // Check common shifts for invalid ranges and overlaps
    const commonShiftsValidation = validateShiftsForOverlaps(commonShifts);
    if (commonShiftsValidation.hasError) {
      return {
        isValid: false,
        error: `Common shifts: ${commonShiftsValidation.error}`
      };
    }
    
    // Check each day's shifts for invalid ranges and overlaps
    for (const day of days) {
      if (daysEnabled[day] && dayShifts[day].length > 0) {
        const dayShiftsValidation = validateShiftsForOverlaps(dayShifts[day]);
        if (dayShiftsValidation.hasError) {
          return {
            isValid: false,
            error: `${day}: ${dayShiftsValidation.error}`
          };
        }
      }
    }
    
    return { isValid: true };
  };
  
  // Fetch branches from API
  const fetchBranches = async () => {
    setIsLoadingBranches(true);
    setBranchError(null);
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setBranchError('No authentication token found');
        setIsLoadingBranches(false);
        return;
      }
      
      const response = await fetch('https://apidemo.welldonehealth.in/apiV1/user-branch/', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          setBranchError('Authentication failed (401 Unauthorized)');
        } else {
          setBranchError(`Failed to fetch branches: ${response.status} ${response.statusText}`);
        }
        setIsLoadingBranches(false);
        return;
      }
      
      const data = await response.json();
      
      // Transform API data to match our component structure
      const transformedBranches = data.map(branch => ({
        id: branch.id,
        name: branch.name || branch.establishment_name,
        branch: branch.branch || branch.name,
        slug: branch.slug || branch.name?.toLowerCase().replace(/\s+/g, '-'),
        state: branch.state || '',
        address: branch.address || '',
        establishment_name: branch.establishment_name || branch.name,
      }));
      
      setBranches(transformedBranches);
      setBranchList(transformedBranches); // Also update branchList for validation
      
      // Set active branch based on stored ID or first available
      if (transformedBranches.length > 0) {
        if (storedBranchId) {
          const storedBranch = transformedBranches.find(b => b.id.toString() === storedBranchId);
          if (storedBranch) {
            setActiveBranch(storedBranch.name);
          } else {
            setActiveBranch(transformedBranches[0].name);
          }
        } else {
          setActiveBranch(transformedBranches[0].name);
        }
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
      setBranchError(`Error fetching branches: ${error.message}`);
    } finally {
      setIsLoadingBranches(false);
    }
  };
  
  // Fetch doctors from API
  const fetchDoctors = async () => {
    setIsLoadingDoctors(true);
    setDoctorsError(null);
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setDoctorsError('No authentication token found');
        setIsLoadingDoctors(false);
        return;
      }
      
      const response = await fetch('https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          setDoctorsError('Authentication failed (401 Unauthorized)');
        } else {
          setDoctorsError(`Failed to fetch doctors: ${response.status} ${response.statusText}`);
        }
        setIsLoadingDoctors(false);
        return;
      }
      
      const data = await response.json();
      setDoctors(data);
      
      // Set selected doctor based on stored ID or first available
      if (data.length > 0) {
        if (storedDoctorId) {
          // Find the doctor by checking the registration.doctor field
          const storedDoctor = data.find(d => getDoctorId(d).toString() === storedDoctorId);
          if (storedDoctor) {
            setSelectedDoctor(getDoctorId(storedDoctor).toString());
          } else {
            setSelectedDoctor(getDoctorId(data[0]).toString());
          }
        } else {
          setSelectedDoctor(getDoctorId(data[0]).toString());
        }
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setDoctorsError(`Error fetching doctors: ${error.message}`);
    } finally {
      setIsLoadingDoctors(false);
    }
  };
  
  // Fetch doctor schedule from API
  const fetchSchedule = async () => {
    // Use stored IDs from local storage
    const doctorId = storedDoctorId || selectedDoctor;
    const branchId = storedBranchId;
    
    if (!doctorId || !branchId) {
      console.log('Missing doctor or branch ID, skipping schedule fetch');
      setScheduleNotFound(false);
      return;
    }
    
    setIsLoadingSchedule(true);
    setScheduleError(null);
    setScheduleNotFound(false);
    // Clear any previous save errors when fetching new schedule
    setScheduleSaveError(null);
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setScheduleError('No authentication token found');
        setIsLoadingSchedule(false);
        return;
      }
      
      const response = await fetch(`https://apidemo.welldonehealth.in/apiV1/doctor-schedule/?doctor=${doctorId}&branch=${branchId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          setScheduleError('Authentication failed (401 Unauthorized)');
        } else if (response.status === 404) {
          // No schedule found yet, which is fine
          console.log('No schedule found for this doctor and branch (404)');
          setSchedule(null);
          setScheduleNotFound(true);
          // Reset form to defaults when no schedule exists
          resetFormToDefaults();
        } else {
          setScheduleError(`Failed to fetch schedule: ${response.status} ${response.statusText}`);
        }
        setIsLoadingSchedule(false);
        return;
      }
      
      // Check if the response is HTML (which would indicate a 404 page)
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('text/html')) {
        console.log('Received HTML response, treating as 404');
        setSchedule(null);
        setScheduleNotFound(true);
        resetFormToDefaults();
        setIsLoadingSchedule(false);
        return;
      }
      
      const data = await response.json();
      setSchedule(data);
      setScheduleNotFound(false);
      
      // Update form state with fetched data
      setAppointmentType(data.appointment_type || 'QUEUE');
      setCycleDays(data.cycle_days || 7);
      setAppointmentLimit(data.appointment_limit_per_day || 100);
      setAvgCheckupTime(data.average_checkup_time || 15); // This sets the average checkup time from API
      setIsActive(data.is_active !== undefined ? data.is_active : true);
      
      // Update shifts in the UI based on the fetched data
      if (data.shifts && data.shifts.length > 0) {
        updateShiftsFromSchedule(data.shifts);
      } else {
        resetShiftsToDefaults();
      }
      
    } catch (error) {
      console.error('Error fetching schedule:', error);
      setScheduleError(`Error fetching schedule: ${error.message}`);
    } finally {
      setIsLoadingSchedule(false);
    }
  };
  
  // Reset form to default values
  const resetFormToDefaults = () => {
    setAppointmentType('QUEUE');
    setCycleDays(7);
    setAppointmentLimit(50);
    setAvgCheckupTime(15);
    setIsActive(true);
    resetShiftsToDefaults();
    // Clear any save errors when resetting form
    setScheduleSaveError(null);
  };
  
  // Reset shifts to default values
  const resetShiftsToDefaults = () => {
    // Initialize all days as enabled with empty shifts (MODIFIED: All days enabled by default)
    const initialDaysEnabled = {};
    const initialDayShifts = {};
    
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].forEach(day => {
      initialDaysEnabled[day] = true; // MODIFIED: Changed from false to true
      initialDayShifts[day] = [];
    });
    
    setDaysEnabled(initialDaysEnabled);
    setDayShifts(initialDayShifts);
    
    // Set common shifts to default values
    setCommonShifts([
      { id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true },
      { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }
    ]);
  };
  
  // Update shifts in the UI based on the fetched schedule
  const updateShiftsFromSchedule = (shifts) => {
    // Create a new dayShifts object
    const newDayShifts = {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
      Sunday: []
    };
    
    // Create a new daysEnabled object (MODIFIED: All days enabled by default)
    const newDaysEnabled = {
      Monday: true, // MODIFIED: Changed from false to true
      Tuesday: true, // MODIFIED: Changed from false to true
      Wednesday: true, // MODIFIED: Changed from false to true
      Thursday: true, // MODIFIED: Changed from false to true
      Friday: true, // MODIFIED: Changed from false to true
      Saturday: true, // MODIFIED: Changed from false to true
      Sunday: true // MODIFIED: Changed from false to true
    };
    
    // Populate the shifts from the API response
    shifts.forEach(shift => {
      const dayName = reverseWeekdayMap[shift.weekday];
      if (dayName) {
        newDaysEnabled[dayName] = true;
        newDayShifts[dayName].push({
          id: shift.id, // Use the actual shift ID from the API
          startTime: shift.start_time.substring(0, 5), // Remove seconds
          endTime: shift.end_time.substring(0, 5), // Remove seconds
          allowOnline: shift.allow_online_booking
        });
      }
    });
    
    setDayShifts(newDayShifts);
    setDaysEnabled(newDaysEnabled);
    
    // Also update common shifts based on the most common pattern
    if (shifts.length > 0) {
      // Find the day with the most shifts to use as a template
      const dayWithMostShifts = Object.keys(newDayShifts).reduce((a, b) => 
        newDayShifts[a].length > newDayShifts[b].length ? a : b
      );
      
      if (newDayShifts[dayWithMostShifts].length > 0) {
        setCommonShifts(newDayShifts[dayWithMostShifts].map(shift => ({
          ...shift,
          id: Date.now() + Math.random() // Generate a unique ID for common shifts
        })));
      }
    }
  };
  
  // Save or update doctor schedule to API
  const saveSchedule = async () => {
    // Use stored IDs from local storage
    const doctorId = storedDoctorId || selectedDoctor;
    const branchId = storedBranchId;
    
    if (!doctorId || !branchId) {
      message.error('Please select a doctor and branch');
      return;
    }
    
    // NEW: Validate shifts for invalid time ranges and overlaps before saving
    const validation = validateAllShifts();
    if (!validation.isValid) {
      setScheduleSaveError(validation.error);
      message.error(validation.error);
      return;
    }
    
    setIsSavingSchedule(true);
    setScheduleSaveError(null); // Clear any previous errors
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        message.error('No authentication token found');
        setIsSavingSchedule(false);
        return;
      }
      
      // Prepare the shifts array for the API
      const apiShifts = [];
      
      // Add all enabled shifts to the API payload
      Object.keys(dayShifts).forEach(day => {
        if (daysEnabled[day]) {
          dayShifts[day].forEach(shift => {
            apiShifts.push({
              weekday: weekdayMap[day],
              start_time: shift.startTime,
              end_time: shift.endTime,
              allow_online_booking: shift.allowOnline
            });
          });
        }
      });
      
      // Check if at least one day has shifts
      if (apiShifts.length === 0) {
        message.error('Please add at least one shift for a working day');
        setIsSavingSchedule(false);
        return;
      }
      
      // Prepare the payload
      const payload = {
        doctor: parseInt(doctorId),
        branch: parseInt(branchId),
        appointment_type: appointmentType,
        cycle_days: cycleDays,
        appointment_limit_per_day: appointmentLimit,
        average_checkup_time: avgCheckupTime,
        shifts: apiShifts
      };
      
      // Determine if we should use POST (create) or PUT (update)
      const isUpdate = schedule !== null && !scheduleNotFound;
      
      // Send the request
      let response;
      if (isUpdate) {
        // Update existing schedule
        response = await axios.put('https://apidemo.welldonehealth.in/apiV1/doctor-schedule/', payload, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        });
        message.success("Doctor schedule updated successfully!");
      } else {
        // Create new schedule
        response = await axios.post('https://apidemo.welldonehealth.in/apiV1/doctor-schedule/', payload, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        });
        message.success("Doctor schedule created successfully!");
      }
      
      setScheduleNotFound(false);
      
      // Navigate to doctor profile page after successful save
      navigate('/config/doctor-profile');
      
    } catch (error) {
      console.error('Error saving schedule:', error);
      
      // Handle the specific error response format
      let errorMessage = "Failed to save doctor schedule.";
      
      if (error.response && error.response.data) {
        // Check if the response is an array with a string message
        if (Array.isArray(error.response.data) && error.response.data.length > 0) {
          errorMessage = error.response.data[0];
        } 
        // Check if the response has a message property
        else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
        // Check for non-field errors
        else if (error.response.data.non_field_errors && Array.isArray(error.response.data.non_field_errors)) {
          errorMessage = error.response.data.non_field_errors.join(', ');
        }
        // Check for field-specific errors
        else if (typeof error.response.data === 'object') {
          const errorFields = Object.keys(error.response.data);
          if (errorFields.length > 0) {
            const firstField = errorFields[0];
            const fieldErrors = error.response.data[firstField];
            if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
              errorMessage = fieldErrors[0];
            } else if (typeof fieldErrors === 'string') {
              errorMessage = fieldErrors;
            }
          }
        }
      }
      
      // Set the error in state to display in UI
      setScheduleSaveError(errorMessage);
      // Also show as a message
      message.error(errorMessage);
    } finally {
      setIsSavingSchedule(false);
    }
  };
  
  // Function to handle branch creation
  const handleBranchCreation = async (values) => {
    const { establishment_name, branch } = values;
    
    // Check for duplicates before submitting
    const existsInBranches = branchList.some(
      b => 
        b.establishment_name?.toLowerCase() === establishment_name.toLowerCase() && 
        b.branch?.toLowerCase() === branch.toLowerCase()
    );
    
    if (existsInBranches) {
      message.error("This hospital branch already exists!");
      return;
    }
    
    // If no duplicates, proceed with API call
    try {
      const token = localStorage.getItem('authToken');
      const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/branch/', values, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      message.success("Hospital branch created successfully!");
      setShowOnboardingModal(false);
      fetchBranches(); // Refresh the list
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.message?.includes("already exists")) {
        message.error("This hospital branch already exists.");
      } else {
        message.error(error.response?.data?.message || "Failed to create hospital branch.");
      }
    }
  };
  
  // Other existing state and functions
  const [isOnline, setIsOnline] = useState(true);
  const [authError, setAuthError] = useState(false);
  const [tokenValidation, setTokenValidation] = useState({ valid: true, reason: '' });
  const [showTokenDetails, setShowTokenDetails] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [activeBranch, setActiveBranch] = useState('');
  const [branches, setBranches] = useState([]);
  const [commonShifts, setCommonShifts] = useState([
    { id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true },
    { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }
  ]);
  const [days, setDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
  // MODIFIED: All days enabled by default
  const [daysEnabled, setDaysEnabled] = useState({
    Monday: true,
    Tuesday: true,
    Wednesday: true,
    Thursday: true,
    Friday: true,
    Saturday: true,
    Sunday: true
  });
  const [dayShifts, setDayShifts] = useState({
    Monday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Tuesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Wednesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Thursday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Friday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Saturday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Sunday: []
  });
  
  // Missing function declarations
  const getAuthToken = () => localStorage.getItem('authToken');
  const setAuthToken = (token) => localStorage.setItem('authToken', token);
  const copyTokenToClipboard = () => {
    const token = getAuthToken();
    if (token) {
      navigator.clipboard.writeText(token);
      alert('Token copied to clipboard!');
    }
  };
  
  // NEW: Function to find the next available time slot for a new shift
  const findNextAvailableTimeSlot = (existingShifts) => {
    // If no shifts exist, return the default time
    if (existingShifts.length === 0) {
      return { startTime: '09:00', endTime: '13:00' };
    }
    
    // Sort shifts by start time
    const sortedShifts = [...existingShifts].sort((a, b) => {
      const timeToMinutes = (timeStr) => {
        const [hours, minutes] = timeStr.split(':').map(Number);
        return hours * 60 + minutes;
      };
      return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
    });
    
    // Try to find a gap between existing shifts
    for (let i = 0; i < sortedShifts.length - 1; i++) {
      const currentEnd = sortedShifts[i].endTime;
      const nextStart = sortedShifts[i + 1].startTime;
      
      // Convert to minutes for easier calculation
      const currentEndMinutes = parseInt(currentEnd.split(':')[0]) * 60 + parseInt(currentEnd.split(':')[1]);
      const nextStartMinutes = parseInt(nextStart.split(':')[0]) * 60 + parseInt(nextStart.split(':')[1]);
      
      // If there's at least a 1-hour gap, use it
      if (nextStartMinutes - currentEndMinutes >= 60) {
        // Create a 4-hour shift in the gap
        const newStart = currentEnd;
        const newEndMinutes = Math.min(currentEndMinutes + 240, nextStartMinutes);
        const newEnd = `${Math.floor(newEndMinutes / 60).toString().padStart(2, '0')}:${(newEndMinutes % 60).toString().padStart(2, '0')}`;
        
        return { startTime: newStart, endTime: newEnd };
      }
    }
    
    // If no gap found, add a shift after the last one
    const lastShift = sortedShifts[sortedShifts.length - 1];
    const lastEndMinutes = parseInt(lastShift.endTime.split(':')[0]) * 60 + parseInt(lastShift.endTime.split(':')[1]);
    
    // Add a 4-hour shift after the last one, but not after 8 PM
    const newStartMinutes = lastEndMinutes;
    const newEndMinutes = Math.min(newStartMinutes + 240, 20 * 60); // 8 PM = 20:00
    
    // If there's not enough time for a 4-hour shift, create a shorter one
    if (newEndMinutes - newStartMinutes < 60) {
      // Not enough time for a proper shift, return a default evening shift
      return { startTime: '18:00', endTime: '20:00' };
    }
    
    const newStart = `${Math.floor(newStartMinutes / 60).toString().padStart(2, '0')}:${(newStartMinutes % 60).toString().padStart(2, '0')}`;
    const newEnd = `${Math.floor(newEndMinutes / 60).toString().padStart(2, '0')}:${(newEndMinutes % 60).toString().padStart(2, '0')}`;
    
    return { startTime: newStart, endTime: newEnd };
  };
  
  // NEW: Function to update common shift time with validation and real-time update to all days
  const updateCommonShiftTime = (shiftId, field, newTime) => {
    // Find the shift to update
    const shiftToUpdate = commonShifts.find(shift => shift.id === shiftId);
    if (!shiftToUpdate) return;
    
    // Create the updated shift
    const updatedShift = { ...shiftToUpdate, [field]: newTime };
    
    // Check if the time range is valid
    if (field === 'startTime' || field === 'endTime') {
      const startTime = field === 'startTime' ? newTime : shiftToUpdate.startTime;
      const endTime = field === 'endTime' ? newTime : shiftToUpdate.endTime;
      
      if (!checkValidTimeRange(startTime, endTime)) {
        setScheduleSaveError(`Invalid time range: ${formatTime12Hour(startTime)} is after ${formatTime12Hour(endTime)}`);
        message.error(`Invalid time range: Start time must be before end time`);
        return;
      }
    }
    
    // Create the updated shifts array
    const updatedCommonShifts = commonShifts.map(shift => 
      shift.id === shiftId ? updatedShift : shift
    );
    
    // Check for overlaps
    const validation = validateShiftsForOverlaps(updatedCommonShifts);
    if (validation.hasError) {
      setScheduleSaveError(validation.error);
      message.error(validation.error);
      return;
    }
    
    // Update common shifts
    setCommonShifts(updatedCommonShifts);
    
    // NEW: Real-time update to all days
    // Find the index of the shift in the common shifts array
    const shiftIndex = commonShifts.findIndex(shift => shift.id === shiftId);
    
    // Update the corresponding shift in each day's shifts
    const updatedDayShifts = { ...dayShifts };
    Object.keys(updatedDayShifts).forEach(day => {
      // Only update if the day has enough shifts and the shift exists
      if (updatedDayShifts[day].length > shiftIndex) {
        updatedDayShifts[day] = updatedDayShifts[day].map((shift, index) => {
          if (index === shiftIndex) {
            return { ...shift, [field]: newTime };
          }
          return shift;
        });
      }
    });
    
    // Update the day shifts state
    setDayShifts(updatedDayShifts);
    
    // Clear any save errors when making changes
    setScheduleSaveError(null);
  };
  
  // NEW: Function to update day shift time with validation
  const updateDayShiftTime = (day, shiftId, field, newTime) => {
    // Find the shift to update
    const shiftToUpdate = dayShifts[day].find(shift => shift.id === shiftId);
    if (!shiftToUpdate) return;
    
    // Create the updated shift
    const updatedShift = { ...shiftToUpdate, [field]: newTime };
    
    // Check if the time range is valid
    if (field === 'startTime' || field === 'endTime') {
      const startTime = field === 'startTime' ? newTime : shiftToUpdate.startTime;
      const endTime = field === 'endTime' ? newTime : shiftToUpdate.endTime;
      
      if (!checkValidTimeRange(startTime, endTime)) {
        setScheduleSaveError(`${day} - Invalid time range: ${formatTime12Hour(startTime)} is after ${formatTime12Hour(endTime)}`);
        message.error(`Invalid time range: Start time must be before end time`);
        return;
      }
    }
    
    // Create the updated shifts array
    const updatedShifts = {
      ...dayShifts,
      [day]: dayShifts[day].map(shift => 
        shift.id === shiftId ? updatedShift : shift
      )
    };
    
    // Check for overlaps
    const validation = validateShiftsForOverlaps(updatedShifts[day]);
    if (validation.hasError) {
      setScheduleSaveError(`${day} - ${validation.error}`);
      message.error(validation.error);
      return;
    }
    
    setDayShifts(updatedShifts);
    // Clear any save errors when making changes
    setScheduleSaveError(null);
  };
  
  // NEW: Function to handle adding common shifts with validation and real-time update
  const handleAddCommonShift = () => {
    // Find the next available time slot
    const { startTime, endTime } = findNextAvailableTimeSlot(commonShifts);
    
    const newShift = {
      id: Date.now(),
      startTime,
      endTime,
      allowOnline: true
    };
    
    // Check if the new shift has a valid time range
    if (!checkValidTimeRange(newShift.startTime, newShift.endTime)) {
      setScheduleSaveError(`Invalid time range: ${formatTime12Hour(newShift.startTime)} is after ${formatTime12Hour(newShift.endTime)}`);
      message.error(`Invalid time range: Start time must be before end time`);
      return;
    }
    
    const updatedCommonShifts = [...commonShifts, newShift];
    
    // Check for overlaps
    const validation = validateShiftsForOverlaps(updatedCommonShifts);
    if (validation.hasError) {
      setScheduleSaveError(validation.error);
      message.error(validation.error);
      return;
    }
    
    // Update common shifts
    setCommonShifts(updatedCommonShifts);
    
    // NEW: Real-time update to all days
    const updatedDayShifts = { ...dayShifts };
    Object.keys(updatedDayShifts).forEach(day => {
      if (daysEnabled[day]) {
        // Add the new shift to each day
        updatedDayShifts[day] = [...updatedDayShifts[day], { ...newShift, id: Date.now() + Math.random() }];
      }
    });
    
    // Update the day shifts state
    setDayShifts(updatedDayShifts);
    
    // Clear any save errors when making changes
    setScheduleSaveError(null);
  };
  
  const handleDeleteCommonShift = (id) => {
    // Find the index of the shift to delete
    const shiftIndex = commonShifts.findIndex(shift => shift.id === id);
    if (shiftIndex === -1) return;
    
    // Update common shifts
    const updatedCommonShifts = commonShifts.filter(shift => shift.id !== id);
    setCommonShifts(updatedCommonShifts);
    
    // NEW: Real-time update to all days
    const updatedDayShifts = { ...dayShifts };
    Object.keys(updatedDayShifts).forEach(day => {
      // Remove the shift at the same index from each day
      if (updatedDayShifts[day].length > shiftIndex) {
        updatedDayShifts[day] = updatedDayShifts[day].filter((shift, index) => index !== shiftIndex);
      }
    });
    
    // Update the day shifts state
    setDayShifts(updatedDayShifts);
    
    // Clear any save errors when making changes
    setScheduleSaveError(null);
  };
  
  // MODIFIED: Removed handleDayToggle function since days can't be toggled anymore
  // const handleDayToggle = (day) => {
  //   setDaysEnabled(prev => ({
  //     ...prev,
  //     [day]: !prev[day]
  //   }));
  //   // Clear any save errors when making changes
  //   setScheduleSaveError(null);
  // };
  
  // NEW: Function to handle adding day shifts with validation
  const handleAddDayShift = (day) => {
    // Find the next available time slot
    const { startTime, endTime } = findNextAvailableTimeSlot(dayShifts[day]);
    
    const newShift = {
      id: Date.now(),
      startTime,
      endTime,
      allowOnline: true
    };
    
    // Check if the new shift has a valid time range
    if (!checkValidTimeRange(newShift.startTime, newShift.endTime)) {
      setScheduleSaveError(`${day} - Invalid time range: ${formatTime12Hour(newShift.startTime)} is after ${formatTime12Hour(newShift.endTime)}`);
      message.error(`Invalid time range: Start time must be before end time`);
      return;
    }
    
    const updatedDayShifts = {
      ...dayShifts,
      [day]: [...dayShifts[day], newShift]
    };
    
    // Check for overlaps
    const validation = validateShiftsForOverlaps(updatedDayShifts[day]);
    if (validation.hasError) {
      setScheduleSaveError(`${day} - ${validation.error}`);
      message.error(validation.error);
      return;
    }
    
    setDayShifts(updatedDayShifts);
    // Clear any save errors when making changes
    setScheduleSaveError(null);
  };
  
  const handleDeleteDayShift = (day, id) => {
    setDayShifts(prev => ({
      ...prev,
      [day]: prev[day].filter(shift => shift.id !== id)
    }));
    // Clear any save errors when making changes
    setScheduleSaveError(null);
  };
  
  // Updated calculateTotalSlots function to use avgCheckupTime instead of hardcoded 10 minutes
  const calculateTotalSlots = (shifts, avgCheckupTime) => {
    return shifts.reduce((total, shift) => {
      const [startHour, startMin] = shift.startTime.split(':').map(Number);
      const [endHour, endMin] = shift.endTime.split(':').map(Number);
      const duration = (endHour * 60 + endMin) - (startHour * 60 + startMin);
      // Use the avgCheckupTime parameter instead of hardcoded 10 minutes
      return total + Math.floor(duration / avgCheckupTime);
    }, 0);
  };
  
  // Apply common shifts to all enabled days
  const applyCommonShiftsToAllDays = () => {
    const newDayShifts = {};
    const newDaysEnabled = { ...daysEnabled };
    
    days.forEach(day => {
      if (newDaysEnabled[day]) {
        newDayShifts[day] = commonShifts.map(shift => ({
          ...shift,
          id: Date.now() + Math.random() // Generate a unique ID
        }));
      } else {
        newDayShifts[day] = [];
      }
    });
    
    setDayShifts(newDayShifts);
    // Clear any save errors when making changes
    setScheduleSaveError(null);
  };
  
  // Handle cancel button - reset form to original state
  const handleCancel = () => {
    // Reset form to default values
    resetFormToDefaults();
    
    // Show confirmation message
    message.info("Form has been reset to default values.");
  };
  
  // Fetch schedule when component mounts or when stored IDs change
  useEffect(() => {
    if (storedDoctorId && storedBranchId) {
      fetchSchedule();
    }
  }, [storedDoctorId, storedBranchId]);
  
  useEffect(() => {
    // Fetch branches and doctors on component mount
    fetchBranches();
    fetchDoctors();
  }, []);
  
  // Responsive breakpoints
  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1024;
  const isDesktop = windowWidth >= 1024;
  
  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f8fafc', 
      padding: isMobile ? '12px' : '16px',
      maxWidth: '100%',
      overflowX: 'hidden'
    }}>
      <div style={{ 
        maxWidth: isDesktop ? '1280px' : '100%', 
        margin: '0 auto',
        width: '100%'
      }}>
        {/* Header Section */}
        <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: isMobile ? 'stretch' : 'center',
              gap: '12px',
              flexDirection: isMobile ? 'column' : 'row',
              marginBottom: '16px'
            }}
          >
            <h1 style={{ 
              fontSize: isMobile ? '20px' : '24px', 
              fontWeight: '700', 
              color: '#1e293b', 
              margin: 0, 
              letterSpacing: '-0.025em',
              textAlign: isMobile ? 'center' : 'left'
            }}>
              Doctor Visiting & OPD Timings
            </h1>
            <button
              type="button"
              onClick={() => navigate('/config/doctor-profile')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                alignSelf: isMobile ? 'center' : 'flex-start',
                padding: '8px 14px',
                backgroundColor: '#1677ff',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <ArrowLeft size={16} />
              Back
            </button>
          </div>
          
          {/* Network Status Indicator */}
          {!isOnline && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              padding: isMobile ? '8px 12px' : '12px 16px', 
              backgroundColor: '#fef2f2', 
              border: '1px solid #fecaca', 
              borderRadius: '8px', 
              marginBottom: '16px',
              flexDirection: isMobile ? 'column' : 'row'
            }}>
              <WifiOff style={{ color: '#ef4444', marginRight: isMobile ? '0' : '12px', marginBottom: isMobile ? '8px' : '0' }} size={20} />
              <div>
                <p style={{ color: '#b91c1c', fontSize: isMobile ? '13px' : '14px', fontWeight: '600', textAlign: 'center' }}>
                  You are offline
                </p>
                <p style={{ color: '#991b1b', fontSize: isMobile ? '11px' : '12px', textAlign: 'center' }}>
                  Please check your internet connection and try again.
                </p>
              </div>
            </div>
          )}
          
          {/* Authentication Error Alert */}
          {authError && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'flex-start', 
              padding: isMobile ? '12px' : '16px', 
              backgroundColor: '#fef3c7', 
              border: '1px solid #fcd34d', 
              borderRadius: '8px', 
              marginBottom: '16px',
              boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
              flexDirection: isMobile ? 'column' : 'row'
            }}>
              <Shield style={{ color: '#d97706', marginRight: isMobile ? '0' : '12px', marginTop: '2px', flexShrink: 0, marginBottom: isMobile ? '8px' : '0' }} size={20} />
              <div style={{ flex: 1 }}>
                <p style={{ color: '#92400e', fontSize: isMobile ? '13px' : '14px', fontWeight: '600', marginBottom: '8px', textAlign: 'center' }}>
                  Authentication Failed (401 Unauthorized)
                </p>
                <p style={{ color: '#78350f', fontSize: isMobile ? '12px' : '13px', lineHeight: '1.5', marginBottom: '12px', textAlign: 'center' }}>
                  The API server is responding but requires a valid authentication token.
                </p>
                
                {tokenValidation && (
                  <div style={{ 
                    backgroundColor: '#fef2f2', 
                    border: '1px solid #fecaca', 
                    borderRadius: '6px', 
                    padding: '8px 12px', 
                    marginBottom: '12px' 
                  }}>
                    <p style={{ color: '#b91c1c', fontSize: '12px', fontWeight: '500', marginBottom: '4px' }}>
                      Token Validation Result:
                    </p>
                    <p style={{ color: '#991b1b', fontSize: '11px' }}>
                      {tokenValidation.valid ? '✓ Token format is valid' : `✗ ${tokenValidation.reason}`}
                    </p>
                  </div>
                )}
                
                <div style={{ 
                  display: 'flex', 
                  gap: '8px', 
                  flexWrap: 'wrap', 
                  marginBottom: '12px',
                  justifyContent: isMobile ? 'center' : 'flex-start'
                }}>
                  <button
                    onClick={() => {
                      const token = prompt('Please enter your valid authentication token:');
                      if (token) {
                        setAuthToken(token);
                        // Retry fetching branches and doctors after setting token
                        fetchBranches();
                        fetchDoctors();
                      }
                    }}
                    style={{
                      padding: isMobile ? '8px 12px' : '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: isMobile ? '12px' : '14px',
                      backgroundColor: '#dc2626',
                      color: '#ffffff'
                    }}
                  >
                    <Key size={14} style={{ marginRight: '6px' }} />
                    Enter Valid Token
                  </button>
                  <button
                    onClick={() => {
                      setShowTokenDetails(!showTokenDetails);
                    }}
                    style={{
                      padding: isMobile ? '8px 12px' : '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: isMobile ? '12px' : '14px',
                      backgroundColor: '#6b7280',
                      color: '#ffffff'
                    }}
                  >
                    {showTokenDetails ? <EyeOff size={14} style={{ marginRight: '6px' }} /> : <Eye size={14} style={{ marginRight: '6px' }} />}
                    {showTokenDetails ? 'Hide' : 'Show'} Token Details
                  </button>
                  <button
                    onClick={copyTokenToClipboard}
                    style={{
                      padding: isMobile ? '8px 12px' : '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: isMobile ? '12px' : '14px',
                      backgroundColor: '#3b82f6',
                      color: '#ffffff'
                    }}
                  >
                    <Copy size={14} style={{ marginRight: '6px' }} />
                    Copy Token
                  </button>
                </div>
                
                {showTokenDetails && (
                  <div style={{ 
                    backgroundColor: '#f3f4f6', 
                    border: '1px solid #d1d5db', 
                    borderRadius: '6px', 
                    padding: '10px', 
                    marginBottom: '12px',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    wordBreak: 'break-all'
                  }}>
                    <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
                      Current Token: {getAuthToken() ? getAuthToken().substring(0, 30) + '...' : 'None'}
                    </p>
                    <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
                      Branch API URL: https://apidemo.welldonehealth.in/apiV1/user-branch/
                    </p>
                    <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
                      Doctors API URL: https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7
                    </p>
                    <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
                      Schedule API URL: https://apidemo.welldonehealth.in/apiV1/doctor-schedule/
                    </p>
                    <p style={{ color: '#059669', fontSize: '11px', fontWeight: '600' }}>
                      ✓ Using stored IDs from local storage
                    </p>
                  </div>
                )}
                
                <div style={{ 
                  display: 'flex', 
                  gap: '8px', 
                  flexWrap: 'wrap',
                  justifyContent: isMobile ? 'center' : 'flex-start'
                }}>
                  <button
                    onClick={() => {
                      localStorage.clear();
                      sessionStorage.clear();
                      setRetryCount(prev => prev + 1);
                    }}
                    style={{
                      padding: isMobile ? '8px 12px' : '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: isMobile ? '12px' : '14px',
                      backgroundColor: '#ef4444',
                      color: '#ffffff'
                    }}
                  >
                    Clear Storage
                  </button>
                  <button
                    onClick={() => {
                      window.open('https://apidemo.welldonehealth.in/apiV1/user-branch/', '_blank');
                    }}
                    style={{
                      padding: isMobile ? '8px 12px' : '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: isMobile ? '12px' : '14px',
                      backgroundColor: '#10b981',
                      color: '#ffffff'
                    }}
                  >
                    <ExternalLink size={14} style={{ marginRight: '6px' }} />
                    Test Branch API
                  </button>
                  <button
                    onClick={() => {
                      window.open('https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7', '_blank');
                    }}
                    style={{
                      padding: isMobile ? '8px 12px' : '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: isMobile ? '12px' : '14px',
                      backgroundColor: '#10b981',
                      color: '#ffffff'
                    }}
                  >
                    <ExternalLink size={14} style={{ marginRight: '6px' }} />
                    Test Doctors API
                  </button>
                  <button
                    onClick={() => {
                      const doctorId = storedDoctorId || 'N/A';
                      const branchId = storedBranchId || 'N/A';
                      window.open(`https://apidemo.welldonehealth.in/apiV1/doctor-schedule/?doctor=${doctorId}&branch=${branchId}`, '_blank');
                    }}
                    style={{
                      padding: isMobile ? '8px 12px' : '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: isMobile ? '12px' : '14px',
                      backgroundColor: '#10b981',
                      color: '#ffffff'
                    }}
                  >
                    <ExternalLink size={14} style={{ marginRight: '6px' }} />
                    Test Schedule API
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Schedule Loading/Error Indicator */}
          {isLoadingSchedule && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              padding: isMobile ? '8px 12px' : '12px 16px', 
              backgroundColor: '#eff6ff', 
              border: '1px solid #bfdbfe', 
              borderRadius: '8px', 
              marginBottom: '16px',
              flexDirection: isMobile ? 'column' : 'row'
            }}>
              <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: isMobile ? '0' : '12px', marginBottom: isMobile ? '8px' : '0' }}>⟳</div>
              <div>
                <p style={{ color: '#1e40af', fontSize: isMobile ? '13px' : '14px', fontWeight: '600', textAlign: 'center' }}>
                  Loading doctor schedule...
                </p>
              </div>
            </div>
          )}
          
          {/* Schedule Not Found Info */}
          {scheduleNotFound && !isLoadingSchedule && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'flex-start', 
              padding: isMobile ? '12px' : '16px', 
              backgroundColor: '#f0fdf4', 
              border: '1px solid #bbf7d0', 
              borderRadius: '8px', 
              marginBottom: '16px',
              boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
              flexDirection: isMobile ? 'column' : 'row'
            }}>
              <Info style={{ color: '#16a34a', marginRight: isMobile ? '0' : '12px', marginTop: '2px', flexShrink: 0, marginBottom: isMobile ? '8px' : '0' }} size={20} />
              <div style={{ flex: 1 }}>
                <p style={{ color: '#15803d', fontSize: isMobile ? '13px' : '14px', fontWeight: '600', marginBottom: '8px', textAlign: 'center' }}>
                  No Schedule Found
                </p>
                <p style={{ color: '#166534', fontSize: isMobile ? '12px' : '13px', lineHeight: '1.5', marginBottom: '12px', textAlign: 'center' }}>
                  No schedule has been created for this doctor at this branch yet. You can create a new schedule by filling out the form below and clicking "Submit".
                </p>
                <p style={{ color: '#166534', fontSize: '12px', textAlign: 'center' }}>
                  The form has been reset to default values for your convenience.
                </p>
              </div>
            </div>
          )}
          
          {scheduleError && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              padding: isMobile ? '8px 12px' : '12px 16px', 
              backgroundColor: '#fef2f2', 
              border: '1px solid #fecaca', 
              borderRadius: '8px', 
              marginBottom: '16px',
              flexDirection: isMobile ? 'column' : 'row'
            }}>
              <AlertCircle style={{ color: '#ef4444', marginRight: isMobile ? '0' : '12px', marginBottom: isMobile ? '8px' : '0' }} size={20} />
              <div style={{ textAlign: 'center' }}>
                <p style={{ color: '#b91c1c', fontSize: isMobile ? '13px' : '14px', fontWeight: '600' }}>
                  {scheduleError}
                </p>
                <button
                  onClick={fetchSchedule}
                  style={{
                    padding: isMobile ? '6px 12px' : '6px 12px',
                    borderRadius: '6px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    marginTop: '8px'
                  }}
                >
                  Retry
                </button>
              </div>
            </div>
          )}
          
          {/* NEW: Schedule Save Error Display */}
          {scheduleSaveError && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              padding: isMobile ? '8px 12px' : '12px 16px', 
              backgroundColor: '#fef2f2', 
              border: '1px solid #fecaca', 
              borderRadius: '8px', 
              marginBottom: '16px',
              flexDirection: isMobile ? 'column' : 'row'
            }}>
              <AlertCircle style={{ color: '#ef4444', marginRight: isMobile ? '0' : '12px', marginBottom: isMobile ? '8px' : '0' }} size={20} />
              <div style={{ flex: 1, textAlign: isMobile ? 'center' : 'left' }}>
                <p style={{ color: '#b91c1c', fontSize: isMobile ? '13px' : '14px', fontWeight: '600' }}>
                  Schedule Validation Error
                </p>
                <p style={{ color: '#991b1b', fontSize: isMobile ? '12px' : '13px', marginBottom: '8px' }}>
                  {scheduleSaveError}
                </p>
                <button
                  onClick={() => setScheduleSaveError(null)}
                  style={{
                    padding: isMobile ? '6px 12px' : '6px 12px',
                    borderRadius: '6px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    backgroundColor: '#ef4444',
                    color: '#ffffff'
                  }}
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
          
          {/* Improved Branch Selector */}
          <div style={{ 
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            border: '1px solid #e2e8f0',
            padding: isMobile ? '12px' : '16px',
            marginBottom: isMobile ? '16px' : '24px',
            transition: 'all 0.2s ease'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '16px',
              flexDirection: isMobile ? 'column' : 'row',
              gap: isMobile ? '12px' : '0'
            }}>
              <h2 style={{ 
                fontSize: isMobile ? '16px' : '18px', 
                fontWeight: '600', 
                color: '#334155', 
                display: 'flex', 
                alignItems: 'center',
                textAlign: 'center'
              }}>
                <img src={medicalIconUrl} alt="Medical Facility" style={{ marginRight: '8px', width: '20px', height: '20px' }} />
                Select Branch
              </h2>
              <button
                onClick={() => setShowOnboardingModal(true)}
                style={{
                  padding: isMobile ? '8px 12px' : '8px 16px',
                  borderRadius: '8px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isMobile ? '12px' : '14px',
                  backgroundColor: '#3b82f6',
                  color: '#ffffff',
                  width: isMobile ? '100%' : 'auto'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
              >
                <Plus size={16} style={{ marginRight: '6px' }} />
                Add New Branch
              </button>
            </div>
            
            {isLoadingBranches ? (
              <div style={{ 
                padding: isMobile ? '16px' : '24px', 
                textAlign: 'center', 
                color: '#64748b', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', fontSize: '24px' }}>⟳</div>
                <span style={{ fontSize: isMobile ? '13px' : '14px' }}>Loading branches...</span>
              </div>
            ) : branchError ? (
              <div style={{ 
                padding: isMobile ? '12px' : '16px', 
                textAlign: 'center', 
                color: '#ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexDirection: isMobile ? 'column' : 'row',
                gap: isMobile ? '12px' : '0'
              }}>
                <span style={{ fontSize: isMobile ? '13px' : '14px' }}>{branchError}</span>
                <button
                  onClick={fetchBranches}
                  style={{
                    padding: isMobile ? '8px 12px' : '8px 16px',
                    borderRadius: '8px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: isMobile ? '12px' : '14px',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    width: isMobile ? '100%' : 'auto'
                  }}
                >
                  <RefreshCw size={14} style={{ marginRight: '6px' }} />
                  Retry
                </button>
              </div>
            ) : (
              <div style={{ position: 'relative' }}>
                {/* Current Selected Branch Display */}
                <div 
                  onClick={() => setShowBranchDropdown(!showBranchDropdown)}
                  style={{
                    padding: isMobile ? '10px 12px' : '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: isMobile ? '13px' : '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#f8fafc',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f1f5f9'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#f8fafc'}
                >
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <img src={medicalIconUrl} alt="Medical Facility" style={{ marginRight: '8px', width: '16px', height: '16px' }} />
                    <span style={{ fontWeight: '500' }}>
                      {activeBranch || 'Select a branch'}
                    </span>
                  </div>
                  <ChevronDown 
                    size={16} 
                    style={{ 
                      transition: 'transform 0.2s ease',
                      transform: showBranchDropdown ? 'rotate(180deg)' : 'rotate(0deg)'
                    }} 
                  />
                </div>
                
                {/* Branch Dropdown */}
                {showBranchDropdown && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: '#ffffff',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    marginTop: '4px',
                    maxHeight: isMobile ? '200px' : '240px',
                    overflowY: 'auto',
                    zIndex: 10,
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                  }}>
                    {branches.map(branch => (
                      <div
                        key={branch.id}
                        onClick={() => {
                          setActiveBranch(branch.name);
                          localStorage.setItem('selectedBranch', branch.id.toString());
                          setShowBranchDropdown(false);
                          // Clear any save errors when changing branch
                          setScheduleSaveError(null);
                        }}
                        style={{
                          padding: isMobile ? '10px 12px' : '12px 16px',
                          borderBottom: '1px solid #f1f5f9',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          backgroundColor: activeBranch === branch.name ? '#eff6ff' : '#ffffff',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (activeBranch !== branch.name) {
                            e.target.style.backgroundColor = '#f8fafc';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (activeBranch !== branch.name) {
                            e.target.style.backgroundColor = '#ffffff';
                          }
                        }}
                      >
                        <img 
                          src={medicalIconUrl} 
                          alt="Medical Facility" 
                          style={{ 
                            marginRight: '12px', 
                            width: '16px', 
                            height: '16px',
                            opacity: activeBranch === branch.name ? 1 : 0.7
                          }} 
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            fontWeight: activeBranch === branch.name ? '600' : '500',
                            color: activeBranch === branch.name ? '#1e40af' : '#334155',
                            fontSize: isMobile ? '13px' : '14px'
                          }}>
                            {branch.name}
                          </div>
                          {branch.address && (
                            <div style={{ 
                              fontSize: isMobile ? '11px' : '12px', 
                              color: '#64748b',
                              display: 'flex',
                              alignItems: 'center',
                              marginTop: '4px'
                            }}>
                              <MapPin size={12} style={{ marginRight: '4px' }} />
                              {branch.address}
                            </div>
                          )}
                          {branch.state && (
                            <div style={{ 
                              fontSize: isMobile ? '11px' : '12px', 
                              color: '#64748b',
                              marginTop: '2px'
                            }}>
                              {branch.state}
                            </div>
                          )}
                        </div>
                        {activeBranch === branch.name && (
                          <CheckCircle size={16} style={{ color: '#3b82f6' }} />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        {/* Configuration Row */}
        <div style={{ 
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #e2e8f0',
          padding: isMobile ? '16px' : '20px',
          marginBottom: isMobile ? '16px' : '24px'
        }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '16px' 
          }}>
            <div>
              <label style={{ fontSize: isMobile ? '13px' : '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Doctor
              </label>
              {isLoadingDoctors ? (
                <div style={{ 
                  padding: '10px 12px', 
                  border: '1px solid #d1d5db', 
                  borderRadius: '8px', 
                  fontSize: isMobile ? '13px' : '14px',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '8px' }}>⟳</div>
                  Loading doctors...
                </div>
              ) : doctorsError ? (
                <div style={{ 
                  padding: '10px 12px', 
                  border: '1px solid #ef4444', 
                  borderRadius: '8px', 
                  fontSize: isMobile ? '13px' : '14px',
                  color: '#ef4444',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <span>{doctorsError}</span>
                  <button
                    onClick={fetchDoctors}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      backgroundColor: '#ef4444',
                      color: '#ffffff',
                      marginLeft: '8px'
                    }}
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <select 
                  value={selectedDoctor}
                  onChange={(e) => {
                    setSelectedDoctor(e.target.value);
                    // Update local storage when doctor is selected
                    localStorage.setItem('selectedDoctor', e.target.value);
                    // Clear any save errors when changing doctor
                    setScheduleSaveError(null);
                  }}
                  style={{
                    padding: '10px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: isMobile ? '13px' : '14px',
                    transition: 'all 0.2s ease',
                    width: '100%',
                    outline: 'none'
                  }}
                >
                  {doctors.map(doctor => (
                    <option key={getDoctorId(doctor)} value={getDoctorId(doctor)}>
                      {doctor.registration?.name || doctor.user?.name}
                      {doctor.registration?.practice_specialty ? ` - ${doctor.registration.practice_specialty}` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label style={{ fontSize: isMobile ? '13px' : '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Appointment Type
              </label>
              <select 
                value={appointmentType}
                onChange={(e) => {
                  setAppointmentType(e.target.value);
                  // Clear any save errors when making changes
                  setScheduleSaveError(null);
                }}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: isMobile ? '13px' : '14px',
                  transition: 'all 0.2s ease',
                  width: '100%',
                  outline: 'none'
                }}
              >
                <option value="QUEUE">Queue</option>
                <option value="SLOT">Slot</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: isMobile ? '13px' : '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Avg. Checkup Time (min)
              </label>
              <input
                type="number"
                value={avgCheckupTime}
                onChange={(e) => {
                  setAvgCheckupTime(parseInt(e.target.value));
                  // Clear any save errors when making changes
                  setScheduleSaveError(null);
                }}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: isMobile ? '13px' : '14px',
                  transition: 'all 0.2s ease',
                  width: '100%',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: isMobile ? '13px' : '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Auto Appointment Cycles (days)
              </label>
              <input
                type="number"
                value={cycleDays}
                onChange={(e) => {
                  setCycleDays(parseInt(e.target.value));
                  // Clear any save errors when making changes
                  setScheduleSaveError(null);
                }}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: isMobile ? '13px' : '14px',
                  transition: 'all 0.2s ease',
                  width: '100%',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: isMobile ? '13px' : '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Appointments Limit Per Day
              </label>
              <input
                type="number"
                value={appointmentLimit}
                onChange={(e) => {
                  setAppointmentLimit(parseInt(e.target.value));
                  // Clear any save errors when making changes
                  setScheduleSaveError(null);
                }}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: isMobile ? '13px' : '14px',
                  transition: 'all 0.2s ease',
                  width: '100%',
                  outline: 'none'
                }}
              />
            </div>
          </div>
        </div>
        
        {/* Manage Your Shifts Section */}
        <div style={{ 
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #e2e8f0',
          padding: isMobile ? '16px' : '24px',
          marginBottom: isMobile ? '16px' : '24px'
        }}>
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '16px', 
            marginBottom: '20px' 
          }}>
            <h2 style={{ 
              fontSize: isMobile ? '16px' : '18px', 
              fontWeight: '600', 
              color: '#334155', 
              display: 'flex', 
              alignItems: 'center',
              textAlign: 'center'
            }}>
              <span style={{ marginRight: '8px', color: '#3b82f6' }}>⏰</span>
              Manage Your Shifts
              <span style={{ 
                marginLeft: '8px', 
                fontSize: isMobile ? '12px' : '13px', 
                fontWeight: '500', 
                color: '#64748b' 
              }}>
                (Changes will be applied to all days in real-time)
              </span>
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {commonShifts.map(shift => (
                <div key={shift.id} style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '12px', 
                  padding: isMobile ? '12px' : '16px', 
                  backgroundColor: '#f8fafc', 
                  borderRadius: '8px',
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <label style={{ fontSize: isMobile ? '12px' : '14px', fontWeight: '500', color: '#64748b', width: '48px' }}>
                      From:
                    </label>
                    <TimePicker
                      id={`common-start-${shift.id}`}
                      value={shift.startTime}
                      onChange={(newTime) => updateCommonShiftTime(shift.id, 'startTime', newTime)}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <label style={{ fontSize: isMobile ? '12px' : '14px', fontWeight: '500', color: '#64748b', width: '48px' }}>
                      To:
                    </label>
                    <TimePicker
                      id={`common-end-${shift.id}`}
                      value={shift.endTime}
                      onChange={(newTime) => updateCommonShiftTime(shift.id, 'endTime', newTime)}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <input
                        type="checkbox"
                        id={`online-${shift.id}`}
                        checked={shift.allowOnline}
                        onChange={() => {
                          const updatedShifts = commonShifts.map(s => 
                            s.id === shift.id ? {...s, allowOnline: !s.allowOnline} : s
                          );
                          setCommonShifts(updatedShifts);
                          
                          // NEW: Real-time update to all days
                          const shiftIndex = commonShifts.findIndex(s => s.id === shift.id);
                          const updatedDayShifts = { ...dayShifts };
                          Object.keys(updatedDayShifts).forEach(day => {
                            if (updatedDayShifts[day].length > shiftIndex) {
                              updatedDayShifts[day] = updatedDayShifts[day].map((s, index) => {
                                if (index === shiftIndex) {
                                  return { ...s, allowOnline: !s.allowOnline };
                                }
                                return s;
                              });
                            }
                          });
                          setDayShifts(updatedDayShifts);
                          
                          // Clear any save errors when making changes
                          setScheduleSaveError(null);
                        }}
                        style={{ 
                          marginRight: '8px', 
                          height: '16px', 
                          width: '16px', 
                          color: '#3b82f6',
                          cursor: 'pointer',
                          display: 'none' // Hide the default checkbox
                        }}
                      />
                      <button
                        onClick={() => {
                          const updatedShifts = commonShifts.map(s => 
                            s.id === shift.id ? {...s, allowOnline: !s.allowOnline} : s
                          );
                          setCommonShifts(updatedShifts);
                          
                          // NEW: Real-time update to all days
                          const shiftIndex = commonShifts.findIndex(s => s.id === shift.id);
                          const updatedDayShifts = { ...dayShifts };
                          Object.keys(updatedDayShifts).forEach(day => {
                            if (updatedDayShifts[day].length > shiftIndex) {
                              updatedDayShifts[day] = updatedDayShifts[day].map((s, index) => {
                                if (index === shiftIndex) {
                                  return { ...s, allowOnline: !s.allowOnline };
                                }
                                return s;
                              });
                            }
                          });
                          setDayShifts(updatedDayShifts);
                          
                          // Clear any save errors when making changes
                          setScheduleSaveError(null);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: '0',
                          marginRight: '6px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'transform 0.2s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                      >
                        {shift.allowOnline ? (
                          <CheckCircle size={16} style={{ color: '#3b82f6' }} />
                        ) : (
                          <div style={{
                            width: '16px',
                            height: '16px',
                            border: '2px solid #d1d5db',
                            borderRadius: '4px',
                            backgroundColor: '#ffffff'
                          }} />
                        )}
                      </button>
                      <label htmlFor={`online-${shift.id}`} style={{ fontSize: isMobile ? '12px' : '14px', fontWeight: '500', color: '#475569', cursor: 'pointer' }}>
                        Allow Online Booking
                      </label>
                    </div>
                    <button
                      onClick={() => handleDeleteCommonShift(shift.id)}
                      style={{
                        padding: '8px',
                        color: '#ef4444',
                        backgroundColor: 'transparent',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#fef2f2';
                        e.target.style.transform = 'scale(1.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                        e.target.style.transform = 'scale(1)';
                      }}
                    >
                      <span style={{ display: 'inline-block', transform: 'rotate(45deg)' }}>🗑</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div style={{ 
              display: 'flex', 
              gap: '12px', 
              marginTop: '20px',
              flexDirection: isMobile ? 'column' : 'row'
            }}>
              <button
                onClick={handleAddCommonShift}
                style={{
                  padding: isMobile ? '10px 16px' : '10px 20px',
                  borderRadius: '8px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isMobile ? '13px' : '14px',
                  backgroundColor: '#eff6ff',
                  color: '#3b82f6',
                  width: isMobile ? '100%' : 'auto'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#dbeafe'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#eff6ff'}
              >
                <span style={{ marginRight: '8px' }}>+</span>
                Add More Shifts
              </button>
              {/* <button
                onClick={applyCommonShiftsToAllDays}
                style={{
                  padding: isMobile ? '10px 16px' : '10px 20px',
                  borderRadius: '8px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isMobile ? '13px' : '14px',
                  backgroundColor: '#f0fdf4',
                  color: '#16a34a',
                  width: isMobile ? '100%' : 'auto'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#dcfce7'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f0fdf4'}
              >
                <span style={{ marginRight: '8px' }}>✓</span>
                Reset All Days to Common Shifts
              </button> */}
            </div>
          </div>
        </div>
        
        {/* Day-wise OPD Shift Timing Section - Updated to match reference exactly */}
        <div style={{ marginBottom: isMobile ? '16px' : '24px' }}>
          <h2 style={{ 
            fontSize: isMobile ? '16px' : '18px', 
            fontWeight: '600', 
            color: '#334155', 
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            Choose day for Doctor OPD Shift Timing
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: isMobile ? '1fr' : isTablet ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', 
            gap: '16px' 
          }}>
            {days.map(day => (
              <div 
                key={day} 
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '8px',
                  boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
                  border: '1px solid #e5e7eb',
                  padding: isMobile ? '12px' : '16px',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  opacity: daysEnabled[day] ? 1 : 0.6,
                  width: '100%'  // Ensure it uses the full width available within its grid cell
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  marginBottom: '16px',
                  flexDirection: isMobile ? 'column' : 'row',
                  gap: isMobile ? '8px' : '0'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    {/* MODIFIED: Changed checkbox to be disabled and checked by default */}
                    <input
                      type="checkbox"
                      id={`enable-${day}`}
                      checked={daysEnabled[day]}
                      disabled={true} // MODIFIED: Added disabled attribute
                      style={{ 
                        marginRight: '8px', 
                        height: '16px', 
                        width: '16px', 
                        color: '#3b82f6',
                        cursor: 'default', // MODIFIED: Changed cursor to default
                        opacity: 0.8 // MODIFIED: Added opacity to indicate disabled state
                      }}
                    />
                    <label htmlFor={`enable-${day}`} style={{ 
                      fontWeight: '600', 
                      color: '#334155', 
                      cursor: 'default', // MODIFIED: Changed cursor to default
                      fontSize: isMobile ? '14px' : '16px'
                    }}>
                      {day}
                    </label>
                  </div>
                  <div style={{ 
                    fontSize: isMobile ? '11px' : '12px', 
                    fontWeight: '500', 
                    color: '#16a34a',
                    textAlign: 'center'
                  }}>
                    {/* Updated to use avgCheckupTime instead of hardcoded 10 minutes */}
                    Total {calculateTotalSlots(dayShifts[day], avgCheckupTime)} slots each of {avgCheckupTime} min.
                  </div>
                </div>
                
                {daysEnabled[day] && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                    {dayShifts[day].length > 0 ? (
                      dayShifts[day].map((shift, index) => (
                        <div key={shift.id} style={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          gap: '8px' 
                        }}>
                          <div style={{ display: 'flex', gap: '12px', flexDirection: isMobile ? 'column' : 'row' }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: isMobile ? '11px' : '12px', fontWeight: '500', color: '#64748b', marginBottom: '4px' }}>
                                    Start
                              </div>
                              <TimePicker
                                id={`${day}-start-${shift.id}`}
                                value={shift.startTime}
                                onChange={(newTime) => updateDayShiftTime(day, shift.id, 'startTime', newTime)}
                              />
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: isMobile ? '11px' : '12px', fontWeight: '500', color: '#64748b', marginBottom: '4px' }}>
                                    End
                              </div>
                              <TimePicker
                                id={`${day}-end-${shift.id}`}
                                value={shift.endTime}
                                onChange={(newTime) => updateDayShiftTime(day, shift.id, 'endTime', newTime)}
                              />
                            </div>
                            {index === 1 && (
                              <button
                                onClick={() => handleDeleteDayShift(day, shift.id)}
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '50%',
                                  backgroundColor: '#ef4444',
                                  color: '#ffffff',
                                  border: 'none',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  alignSelf: isMobile ? 'flex-end' : 'flex-end',
                                  marginTop: isMobile ? '0' : '20px'
                                }}
                              >
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transform: 'rotate(180deg)',
                                  fontWeight: 600,
                                  fontSize: '16px',
                                  lineHeight: 1,
                                  color: '#555',
                                  transition: 'transform 0.2s ease',
                                }}
                              >
                                –
                              </span>

                              </button>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <input
                              type="checkbox"
                              id={`online-${day}-${shift.id}`}
                              checked={shift.allowOnline}
                              onChange={() => {
                                const updatedShifts = {
                                  ...dayShifts,
                                  [day]: dayShifts[day].map(s => 
                                    s.id === shift.id ? {...s, allowOnline: !s.allowOnline} : s
                                  )
                                };
                                setDayShifts(updatedShifts);
                                // Clear any save errors when making changes
                                setScheduleSaveError(null);
                              }}
                              style={{ 
                                marginRight: '6px', 
                                height: '14px', 
                                width: '14px', 
                                color: '#3b82f6',
                                cursor: 'pointer',
                                display: 'none' // Hide the default checkbox
                              }}
                            />
                            <button
                              onClick={() => {
                                const updatedShifts = {
                                  ...dayShifts,
                                  [day]: dayShifts[day].map(s => 
                                    s.id === shift.id ? {...s, allowOnline: !s.allowOnline} : s
                                  )
                                };
                                setDayShifts(updatedShifts);
                                // Clear any save errors when making changes
                                setScheduleSaveError(null);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: '0',
                                marginRight: '6px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'transform 0.2s ease'
                              }}
                              onMouseEnter={(e) => e.target.style.transform = 'scale(1.1)'}
                              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                            >
                              {shift.allowOnline ? (
                                <CheckCircle size={14} style={{ color: '#3b82f6' }} />
                              ) : (
                                <div style={{
                                  width: '14px',
                                  height: '14px',
                                  border: '2px solid #d1d5db',
                                  borderRadius: '3px',
                                  backgroundColor: '#ffffff'
                                }} />
                              )}
                            </button>
                            <label htmlFor={`online-${day}-${shift.id}`} style={{ 
                              fontSize: isMobile ? '11px' : '12px', 
                              fontWeight: '500', 
                              color: '#475569',
                              cursor: 'pointer'
                            }}>
                              Accept online appointments
                            </label>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ 
                        padding: '20px 0', 
                        textAlign: 'center',
                        color: '#94a3b8',
                        fontSize: isMobile ? '13px' : '14px'
                      }}>
                        No shifts configured
                      </div>
                    )}
                    
                    <button
                      onClick={() => handleAddDayShift(day)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        padding: '8px 16px',
                        backgroundColor: 'transparent',
                        color: '#3b82f6',
                        border: '1px solid #3b82f6',
                        borderRadius: '8px',
                        fontSize: isMobile ? '12px' : '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        marginTop: '8px'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#eff6ff'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                      <span style={{ marginRight: '6px' }}>+</span>
                      Add More Shifts
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        {/* Footer Actions */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: '12px',
          marginTop: '32px',
          flexDirection: isMobile ? 'column' : 'row'
        }}>
          <button
            onClick={handleCancel}
            style={{
              padding: isMobile ? '10px 16px' : '10px 20px',
              borderRadius: '8px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              border: '1px solid #d1d5db',
              backgroundColor: '#ffffff',
              color: '#475569',
              width: isMobile ? '100%' : 'auto'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#f8fafc';
              e.target.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#ffffff';
              e.target.style.boxShadow = 'none';
            }}
          >
            Reset
          </button>
          <button
            onClick={saveSchedule}
            disabled={isSavingSchedule}
            style={{
              padding: isMobile ? '10px 16px' : '10px 20px',
              borderRadius: '8px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              border: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: isMobile ? '13px' : '14px',
              backgroundColor: isSavingSchedule ? '#9ca3af' : '#3b82f6',
              color: '#ffffff',
              width: isMobile ? '100%' : 'auto'
            }}
            onMouseEnter={(e) => {
              if (!isSavingSchedule) {
                e.target.style.backgroundColor = '#2563eb';
                e.target.style.boxShadow = '0 4px 6px -1px rgba(59, 130, 246, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSavingSchedule) {
                e.target.style.backgroundColor = '#3b82f6';
                e.target.style.boxShadow = 'none';
              }
            }}
          >
            {isSavingSchedule ? (
              <>
                <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '8px' }}>⟳</div>
                Saving...
              </>
            ) : (
              schedule && !scheduleNotFound ? 'Update Schedule' : 'Create Schedule'
            )}
          </button>
        </div>
      </div>
      
      {/* Onboarding Modal - Conditionally rendered */}
      {showOnboardingModal && (
        <MiniOnboardingModal
          ONBOARDING_NOT_COMPLETE={showOnboardingModal}
          closable={true}
          onClose={() => setShowOnboardingModal(false)}
          onlyClinic={true}
          callBackFunction={handleBranchCreation}
          branchList={branchList}
        />
      )}
      
      {/* Add CSS for spinner animation and modal styles */}
      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .modal-overlay {
          animation: fadeIn 0.3s ease-in-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .form-label {
          display: block;
          margin-bottom: 5px;
          font-weight: 500;
          color: #334155;
        }
        
        .form-input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          font-size: 14px;
          transition: all 0.2s ease;
        }
        
        .form-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .form-select {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          font-size: 14px;
          background-color: white;
        }
        
        .form-group {
          margin-bottom: 15px;
        }
        
        .row {
          display: flex;
          gap: 15px;
        }
        
        .col-md-4 {
          flex: 1;
        }
        
        .registeras-select {
          display: flex;
          align-items: center;
          margin-bottom: 15px;
        }
        
        .registeras-select label {
          margin-right: 10px;
          font-weight: 500;
          color: #334155;
        }
        
        .registeras-select select {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          background-color: white;
        }
        
        .profession-select {
          display: flex;
          margin-bottom: 15px;
        }
        
        .profession-select input[type="radio"] {
          margin-right: 8px;
        }
        
        .profession-select label {
          display: flex;
          align-items: center;
        }
        
        .establishment-type-select {
          display: flex;
          margin-bottom: 15px;
        }
        
        .establishment-type-select input[type="radio"] {
          margin-right: 8px;
        }
        
        .establishment-type-select label {
          display: flex;
          align-items: center;
        }
        
        .establishment-type {
          display: flex;
          align-items: center;
          margin-right: 15px;
        }
        
        .establishment-type i {
          margin-right: 8px;
          color: #3b82f6;
        }
        
        .step {
          padding: 10px;
          cursor: pointer;
          border-radius: 4px;
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          transition: all 0.2s ease;
        }
        
        .step.active {
          background-color: #3b82f6;
          color: white;
        }
        
        .step-number {
          display: inline-block;
          width: 24px;
          height: 24px;
          line-height: 24px;
          text-align: center;
          border-radius: 50%;
          background-color: #e2e8f0;
          color: #888;
          margin-right: 8px;
          font-weight: bold;
        }
        
        .step-title {
          font-weight: 500;
        }
        
        .th-br-8 {
          border-radius: 8px;
        }
        
        .th-primary {
          color: #3b82f6;
          font-weight: 500;
        }
        
        .th-14 {
          font-size: 14px;
        }
        
        .th-fw-600 {
          font-weight: 600;
        }
        
        .th-grey {
          color: #6b7280;
        }
        
        .modal-overlay {
          animation: fadeIn 0.3s ease-in-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default PheripheralOpd;
