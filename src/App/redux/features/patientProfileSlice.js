import { createSlice } from "@reduxjs/toolkit";

const patientProfileSlice = createSlice({
  name: "patientProfile",
  initialState: {
    // Dictionary of patientId -> { details, vitals, prescriptionCount, prescriptionHistory, trends, extraFiles, lastFetched }
    cachedProfiles: {},
  },
  reducers: {
    setProfileCache(state, action) {
      const { patientId, data } = action.payload;
      if (!patientId) return;
      const key = String(patientId);
      const existing = state.cachedProfiles[key] || {};
      state.cachedProfiles[key] = {
        ...existing,
        ...data,
        lastFetched: Date.now(),
      };
    },
    updateProfileSection(state, action) {
      const { patientId, section, data } = action.payload;
      if (!patientId || !section) return;
      const key = String(patientId);
      if (!state.cachedProfiles[key]) {
        state.cachedProfiles[key] = { lastFetched: Date.now() };
      }
      state.cachedProfiles[key][section] = data;
    },
    invalidateProfileCache(state, action) {
      const patientId = action.payload;
      if (patientId) {
        delete state.cachedProfiles[String(patientId)];
      } else {
        state.cachedProfiles = {};
      }
    },
  },
});

export const {
  setProfileCache,
  updateProfileSection,
  invalidateProfileCache,
} = patientProfileSlice.actions;

export default patientProfileSlice.reducer;
