import { createSlice } from "@reduxjs/toolkit";

const getStoredJson = (key, fallback = null) => {
  try {
    const item = localStorage.getItem(key);
    return item !== null ? JSON.parse(item) : fallback;
  } catch (_) {
    return fallback;
  }
};

const persistKey = (key, value) => {
  try {
    if (
      key !== "openEqueueModal" &&
      key !== "openAppointmentModal" &&
      key !== "prescriptionPreviewActive"
    ) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch (_) {}
};

const initialState = {
  globalLoading: getStoredJson("globalLoading", false),
  openEqueueModal: false,
  todaysEqueueCreated: getStoredJson("todaysEqueueCreated", false),
  openAppointmentModal: false,
  currentAddress: getStoredJson("currentAddress", null),
  selectedBranch: getStoredJson("selectedBranch", null),
  selectedDoctor: getStoredJson("selectedDoctor", null),
  prescriptionLayout: getStoredJson("prescriptionLayout", true),
  selectedDoctorDetails: getStoredJson("selectedDoctorDetails", null),
  selectedBranchDetails: getStoredJson("selectedBranchDetails", null),
  settings: getStoredJson("settings", null),
  appointmentCounter: getStoredJson("appointmentCounter", 0),
  equeueLastFetched: getStoredJson("equeueLastFetched", null),
  prescriptionPreviewActive: false,
};

const appDataSlice = createSlice({
  name: "appData",
  initialState,
  reducers: {
    setAppData(state, action) {
      const { key, value, skipPersist } = action.payload || {};
      if (!key) return;
      if (!skipPersist) {
        persistKey(key, value);
      }
      state[key] = value;
    },
    setMultipleAppData(state, action) {
      const entries = action.payload || {};
      Object.entries(entries).forEach(([key, value]) => {
        persistKey(key, value);
        state[key] = value;
      });
    },
    setSelectedDoctor(state, action) {
      const value = action.payload;
      persistKey("selectedDoctor", value);
      state.selectedDoctor = value;
    },
    setSelectedBranch(state, action) {
      const value = action.payload;
      persistKey("selectedBranch", value);
      state.selectedBranch = value;
    },
    setSelectedDoctorDetails(state, action) {
      const value = action.payload;
      persistKey("selectedDoctorDetails", value);
      state.selectedDoctorDetails = value;
    },
    setSelectedBranchDetails(state, action) {
      const value = action.payload;
      persistKey("selectedBranchDetails", value);
      state.selectedBranchDetails = value;
    },
    setGlobalLoading(state, action) {
      state.globalLoading = Boolean(action.payload);
    },
    setSettings(state, action) {
      const value = action.payload;
      persistKey("settings", value);
      state.settings = value;
    },
    setPrescriptionPreviewActive(state, action) {
      state.prescriptionPreviewActive = Boolean(action.payload);
    },
    setOpenEqueueModal(state, action) {
      state.openEqueueModal = Boolean(action.payload);
    },
    setOpenAppointmentModal(state, action) {
      state.openAppointmentModal = Boolean(action.payload);
    },
    setTodaysEqueueCreated(state, action) {
      const value = Boolean(action.payload);
      persistKey("todaysEqueueCreated", value);
      state.todaysEqueueCreated = value;
    },
    setAppointmentCounter(state, action) {
      const value = Number(action.payload) || 0;
      persistKey("appointmentCounter", value);
      state.appointmentCounter = value;
    },
    resetAppData(state) {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setAppData,
  setMultipleAppData,
  setSelectedDoctor,
  setSelectedBranch,
  setSelectedDoctorDetails,
  setSelectedBranchDetails,
  setGlobalLoading,
  setSettings,
  setPrescriptionPreviewActive,
  setOpenEqueueModal,
  setOpenAppointmentModal,
  setTodaysEqueueCreated,
  setAppointmentCounter,
  resetAppData,
} = appDataSlice.actions;

export default appDataSlice.reducer;
