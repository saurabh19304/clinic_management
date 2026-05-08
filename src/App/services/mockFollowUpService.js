/**
 * Mock Follow-up Service
 * Aligned with backend requirements from FOLLOWUP_BACKEND_REQUIREMENTS.md
 * Provides fallback functionality while backend APIs are being developed
 */

// Mock follow-up options master catalog (followup_options_master table)
const MOCK_FOLLOWUP_OPTIONS_MASTER = [
  { id: "opt_001", days: 3, label: "3 Days", display_order: 1, is_active: true },
  { id: "opt_002", days: 7, label: "1 Week", display_order: 2, is_active: true },
  { id: "opt_003", days: 14, label: "2 Weeks", display_order: 3, is_active: true },
  { id: "opt_004", days: 21, label: "3 Weeks", display_order: 4, is_active: true },
  { id: "opt_005", days: 30, label: "1 Month", display_order: 5, is_active: true },
  { id: "opt_006", days: 60, label: "2 Months", display_order: 6, is_active: true },
  { id: "opt_007", days: 90, label: "3 Months", display_order: 7, is_active: true },
  { id: "opt_008", days: 180, label: "6 Months", display_order: 8, is_active: true },
  { id: "opt_009", days: 365, label: "1 Year", display_order: 9, is_active: true },
];

// Mock doctor-specific follow-up configurations (doctor_followup_options table)
const MOCK_DOCTOR_FOLLOWUP_OPTIONS = {
  // Default configuration for most doctors
  default: [
    { id: "opt_002", days: 7, label: "1 Week", display_order: 2, is_default: true, is_active: true },
    { id: "opt_003", days: 14, label: "2 Weeks", display_order: 3, is_default: false, is_active: true },
    { id: "opt_005", days: 30, label: "1 Month", display_order: 5, is_default: false, is_active: true },
    { id: "opt_007", days: 90, label: "3 Months", display_order: 7, is_default: false, is_active: true },
    { id: "opt_008", days: 180, label: "6 Months", display_order: 8, is_default: false, is_active: true },
  ],
  // Cardiology-specific configuration
  cardiology: [
    { id: "opt_002", days: 7, label: "1 Week", display_order: 2, is_default: true, is_active: true },
    { id: "opt_005", days: 30, label: "1 Month", display_order: 5, is_default: false, is_active: true },
    { id: "opt_007", days: 90, label: "3 Months", display_order: 7, is_default: false, is_active: true },
    { id: "opt_009", days: 365, label: "1 Year", display_order: 9, is_default: false, is_active: true },
  ],
  // Surgery-specific configuration
  surgery: [
    { id: "opt_003", days: 14, label: "2 Weeks", display_order: 3, is_default: true, is_active: true },
    { id: "opt_004", days: 21, label: "3 Weeks", display_order: 4, is_default: false, is_active: true },
    { id: "opt_005", days: 30, label: "1 Month", display_order: 5, is_default: false, is_active: true },
  ],
};

// Mock clinic timings (clinic_timings table)
const MOCK_CLINIC_TIMINGS = [
  {
    id: 1,
    clinic_id: 1,
    day: "Monday",
    is_open: true,
    opening_time: "09:00",
    closing_time: "18:00",
    lunch_break_start: "13:00",
    lunch_break_end: "14:00",
  },
  {
    id: 2,
    clinic_id: 1,
    day: "Tuesday",
    is_open: true,
    opening_time: "09:00",
    closing_time: "18:00",
    lunch_break_start: "13:00",
    lunch_break_end: "14:00",
  },
  {
    id: 3,
    clinic_id: 1,
    day: "Wednesday",
    is_open: true,
    opening_time: "09:00",
    closing_time: "18:00",
    lunch_break_start: "13:00",
    lunch_break_end: "14:00",
  },
  {
    id: 4,
    clinic_id: 1,
    day: "Thursday",
    is_open: true,
    opening_time: "09:00",
    closing_time: "18:00",
    lunch_break_start: "13:00",
    lunch_break_end: "14:00",
  },
  {
    id: 5,
    clinic_id: 1,
    day: "Friday",
    is_open: true,
    opening_time: "09:00",
    closing_time: "18:00",
    lunch_break_start: "13:00",
    lunch_break_end: "14:00",
  },
  {
    id: 6,
    clinic_id: 1,
    day: "Saturday",
    is_open: true,
    opening_time: "09:00",
    closing_time: "14:00",
    lunch_break_start: null,
    lunch_break_end: null,
  },
  {
    id: 7,
    clinic_id: 1,
    day: "Sunday",
    is_open: false,
    opening_time: null,
    closing_time: null,
    lunch_break_start: null,
    lunch_break_end: null,
  },
];

// Mock clinic holidays (clinic_holidays table)
const MOCK_CLINIC_HOLIDAYS = [
  { id: 1, clinic_id: 1, holiday_date: "2024-12-25", name: "Christmas Day", is_recurring: true, is_active: true },
  { id: 2, clinic_id: 1, holiday_date: "2024-01-26", name: "Republic Day", is_recurring: true, is_active: true },
  { id: 3, clinic_id: 1, holiday_date: "2024-08-15", name: "Independence Day", is_recurring: true, is_active: true },
  { id: 4, clinic_id: 1, holiday_date: "2024-10-02", name: "Gandhi Jayanti", is_recurring: true, is_active: true },
  { id: 5, clinic_id: 1, holiday_date: "2024-11-01", name: "Diwali", is_recurring: false, is_active: true },
];

// Mock follow-up settings (followup_settings table)
const MOCK_FOLLOWUP_SETTINGS = {
  clinic_id: 1,
  allow_sunday: false,
  allow_holidays: false,
  min_advance_days: 1,
  max_advance_days: 365,
  allow_custom_date: true,
  min_custom_days: 1,
  max_custom_days: 730,
};

// Mock specialty-specific defaults
const MOCK_SPECIALTY_DEFAULTS = {
  cardiology: {
    default_options: [
      { days: 7, label: "1 Week", reason: "Standard cardiac review" },
      { days: 30, label: "1 Month", reason: "Monthly medication review" },
      { days: 90, label: "3 Months", reason: "Quarterly cardiac assessment" },
    ],
    recommended_frequency: "monthly",
    conditions: {
      hypertension: { default_days: 30, max_days: 90 },
      diabetes: { default_days: 30, max_days: 60 },
      post_surgery: { default_days: 14, max_days: 30 },
    },
  },
  general: {
    default_options: [
      { days: 7, label: "1 Week", reason: "Standard follow-up" },
      { days: 30, label: "1 Month", reason: "Monthly review" },
    ],
    recommended_frequency: "weekly",
    conditions: {
      fever: { default_days: 3, max_days: 7 },
      infection: { default_days: 7, max_days: 14 },
      chronic_illness: { default_days: 30, max_days: 90 },
    },
  },
};

// Mock patient follow-up history (patient_followup_history table)
const MOCK_PATIENT_FOLLOWUP_HISTORY = {};

/**
 * Get follow-up options for a specific doctor
 * GET /apiV1/followup/{doctor}/options
 */
export const getFollowUpOptions = async (doctorId, specialty = 'general') => {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const doctorConfig = MOCK_DOCTOR_FOLLOWUP_OPTIONS[specialty] || MOCK_DOCTOR_FOLLOWUP_OPTIONS.default;
    
    return {
      success: true,
      data: {
        doctor_id: doctorId,
        specialty: specialty,
        options: doctorConfig.map(option => ({
          id: option.id,
          days: option.days,
          label: option.label,
          display_order: option.display_order,
          is_default: option.is_default,
        })),
        allow_custom_date: MOCK_FOLLOWUP_SETTINGS.allow_custom_date,
        min_custom_days: MOCK_FOLLOWUP_SETTINGS.min_custom_days,
        max_custom_days: MOCK_FOLLOWUP_SETTINGS.max_custom_days,
        default_selection: doctorConfig.find(opt => opt.is_default)?.id || "opt_002",
      }
    };
  } catch (error) {
    console.error('Error fetching follow-up options:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

/**
 * Add custom follow-up option for a doctor
 * POST /apiV1/followup/{doctor}/options
 */
export const createFollowUpOption = async (doctorId, optionData) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const newOption = {
      id: `opt_${Date.now()}`,
      doctor_id: doctorId,
      ...optionData,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    
    return {
      success: true,
      data: newOption,
      message: "Follow-up option created successfully"
    };
  } catch (error) {
    console.error('Error creating follow-up option:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

/**
 * Update follow-up option for a doctor
 * PUT /apiV1/followup/{doctor}/options/{option_id}
 */
export const updateFollowUpOption = async (doctorId, optionId, optionData) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const updatedOption = {
      id: optionId,
      doctor_id: doctorId,
      ...optionData,
      updated_at: new Date().toISOString(),
    };
    
    return {
      success: true,
      data: updatedOption,
      message: "Follow-up option updated successfully"
    };
  } catch (error) {
    console.error('Error updating follow-up option:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

/**
 * Delete follow-up option for a doctor
 * DELETE /apiV1/followup/{doctor}/options/{option_id}
 */
export const deleteFollowUpOption = async (doctorId, optionId) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    return {
      success: true,
      message: "Follow-up option deleted successfully"
    };
  } catch (error) {
    console.error('Error deleting follow-up option:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

/**
 * Get clinic timings and holidays
 * GET /apiV1/clinic/{clinic_id}/timings
 */
export const getClinicTimings = async (clinicId = 1) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      success: true,
      data: {
        clinic_id: clinicId,
        name: "City Medical Center",
        timezone: "Asia/Kolkata",
        working_days: MOCK_CLINIC_TIMINGS,
        holidays: MOCK_CLINIC_HOLIDAYS,
        followup_settings: MOCK_FOLLOWUP_SETTINGS,
      }
    };
  } catch (error) {
    console.error('Error fetching clinic timings:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

/**
 * Validate follow-up date/option
 * POST /apiV1/followup/validate
 */
export const validateFollowUp = async (validationData) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const { clinic_id, doctor_id, follow_up_type, follow_up_date, follow_up_days, current_date } = validationData;
    
    // Get clinic timings
    const clinicTimingsResponse = await getClinicTimings(clinic_id);
    if (!clinicTimingsResponse.success) {
      return { is_valid: false, reason: "Failed to load clinic timings" };
    }
    
    const { working_days, holidays, followup_settings } = clinicTimingsResponse.data;
    
    // Calculate target date
    const targetDate = follow_up_type === 'custom_date' 
      ? new Date(follow_up_date)
      : new Date(new Date(current_date).getTime() + (follow_up_days * 24 * 60 * 60 * 1000));
    
    const dayName = targetDate.toLocaleDateString('en-US', { weekday: 'long' });
    const dateString = targetDate.toISOString().split('T')[0];
    
    // Check if clinic is open on that day
    const dayTiming = working_days.find(day => day.day === dayName);
    if (!dayTiming || !dayTiming.is_open) {
      // Find alternative dates
      const suggestedDates = [];
      let currentDate = new Date(targetDate);
      
      for (let i = 1; i <= 7; i++) {
        currentDate.setDate(currentDate.getDate() + 1);
        const nextDayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
        const nextDayTiming = working_days.find(day => day.day === nextDayName);
        
        if (nextDayTiming && nextDayTiming.is_open) {
          suggestedDates.push({
            date: currentDate.toISOString().split('T')[0],
            day: nextDayName,
            status: "available"
          });
          if (suggestedDates.length >= 3) break;
        }
      }
      
      return {
        is_valid: false,
        reason: `Clinic is closed on ${dayName}s`,
        suggested_dates: suggestedDates,
      };
    }
    
    // Check holidays
    const isHoliday = holidays.some(holiday => {
      if (holiday.is_recurring) {
        const holidayMonthDay = holiday.holiday_date.slice(5); // MM-DD
        const targetMonthDay = dateString.slice(5);
        return holidayMonthDay === targetMonthDay;
      }
      return holiday.holiday_date === dateString;
    });
    
    if (isHoliday && !followup_settings.allow_holidays) {
      return {
        is_valid: false,
        reason: "Clinic is closed on holidays",
        suggested_dates: [],
      };
    }
    
    // Check Sunday restriction
    if (dayName === "Sunday" && !followup_settings.allow_sunday) {
      return {
        is_valid: false,
        reason: "Clinic is closed on Sundays",
        suggested_dates: [],
      };
    }
    
    // Check advance days limits
    const daysDifference = Math.ceil((targetDate - new Date(current_date)) / (1000 * 60 * 60 * 24));
    if (daysDifference < followup_settings.min_advance_days || daysDifference > followup_settings.max_advance_days) {
      return {
        is_valid: false,
        reason: `Follow-up must be between ${followup_settings.min_advance_days} and ${followup_settings.max_advance_days} days in advance`,
        suggested_dates: [],
      };
    }
    
    return {
      is_valid: true,
      reason: null,
      suggested_dates: [],
    };
    
  } catch (error) {
    console.error('Error validating follow-up:', error);
    return {
      is_valid: false,
      reason: "Validation failed",
      suggested_dates: [],
    };
  }
};

/**
 * Get patient follow-up history
 * GET /apiV1/patient/{patient_id}/followup-history
 */
export const getPatientFollowUpHistory = async (patientId, limit = 10, offset = 0) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Generate mock history if not exists
    if (!MOCK_PATIENT_FOLLOWUP_HISTORY[patientId]) {
      MOCK_PATIENT_FOLLOWUP_HISTORY[patientId] = [
        {
          id: "fu_001",
          appointment_id: 456,
          doctor_id: 123,
          doctor_name: "Dr. Yash Chopra",
          follow_up_date: "2024-04-15",
          follow_up_type: "preset",
          days: 7,
          label: "1 Week",
          notes: "Review blood pressure medication",
          status: "completed",
          completed_date: "2024-04-15",
          next_appointment_id: 457,
        },
        {
          id: "fu_002",
          appointment_id: 455,
          doctor_id: 123,
          doctor_name: "Dr. Yash Chopra",
          follow_up_date: "2024-03-20",
          follow_up_type: "custom_date",
          custom_date: "2024-03-27",
          notes: "Follow up after completing antibiotics course",
          status: "completed",
          completed_date: "2024-03-27",
          next_appointment_id: 456,
        },
      ];
    }
    
    const followups = MOCK_PATIENT_FOLLOWUP_HISTORY[patientId];
    const paginatedFollowups = followups.slice(offset, offset + limit);
    
    return {
      success: true,
      data: {
        patient_id: patientId,
        total_records: followups.length,
        followups: paginatedFollowups,
      }
    };
  } catch (error) {
    console.error('Error fetching patient follow-up history:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

/**
 * Get specialty-specific follow-up defaults
 * GET /apiV1/followup/specialty/{specialty}/defaults
 */
export const getSpecialtyDefaults = async (specialty) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const defaults = MOCK_SPECIALTY_DEFAULTS[specialty] || MOCK_SPECIALTY_DEFAULTS.general;
    
    return {
      success: true,
      data: {
        specialty: specialty,
        ...defaults,
      }
    };
  } catch (error) {
    console.error('Error fetching specialty defaults:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

export default {
  getFollowUpOptions,
  createFollowUpOption,
  updateFollowUpOption,
  deleteFollowUpOption,
  getClinicTimings,
  validateFollowUp,
  getPatientFollowUpHistory,
  getSpecialtyDefaults,
};
