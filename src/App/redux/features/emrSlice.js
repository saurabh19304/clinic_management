import { createSlice } from "@reduxjs/toolkit";

const emrSlice = createSlice({
  name: "emr",
  initialState: {
    emrSettings: null,
    emrSettingsLastFetched: null,
    doctorDetails: {},
    clinicDetails: {},
    investigationTemplates: [],
    investigationTemplatesLastFetched: null,
    symptomsList: [],
    diagnosisList: [],
    dosageFrequencies: [],
  },
  reducers: {
    setEmrSettings(state, action) {
      state.emrSettings = action.payload;
      state.emrSettingsLastFetched = Date.now();
    },
    setDoctorDetail(state, action) {
      const { doctorId, details } = action.payload;
      if (doctorId) {
        state.doctorDetails[String(doctorId)] = details;
      }
    },
    setClinicDetail(state, action) {
      const { branchId, details } = action.payload;
      if (branchId) {
        state.clinicDetails[String(branchId)] = details;
      }
    },
    setInvestigationTemplates(state, action) {
      state.investigationTemplates = action.payload || [];
      state.investigationTemplatesLastFetched = Date.now();
    },
    setSymptomsList(state, action) {
      state.symptomsList = action.payload || [];
    },
    setDiagnosisList(state, action) {
      state.diagnosisList = action.payload || [];
    },
    setDosageFrequencies(state, action) {
      state.dosageFrequencies = action.payload || [];
    },
    clearEmrCache(state) {
      state.emrSettings = null;
      state.emrSettingsLastFetched = null;
      state.investigationTemplates = [];
      state.investigationTemplatesLastFetched = null;
    },
  },
});

export const {
  setEmrSettings,
  setDoctorDetail,
  setClinicDetail,
  setInvestigationTemplates,
  setSymptomsList,
  setDiagnosisList,
  setDosageFrequencies,
  clearEmrCache,
} = emrSlice.actions;

export default emrSlice.reducer;
