import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  queueList: [],
  selectedPatient: null,
  activeQueueCount: 0,
  completedQueueCount: 0,
  loading: false,
  error: null,
  lastFetched: null,
};

const equeueSlice = createSlice({
  name: "equeue",
  initialState,
  reducers: {
    setQueueList(state, action) {
      state.queueList = action.payload || [];
      state.lastFetched = Date.now();
      state.loading = false;
      state.error = null;
    },
    setSelectedQueuePatient(state, action) {
      state.selectedPatient = action.payload || null;
    },
    setQueueCounts(state, action) {
      const { active, completed } = action.payload || {};
      if (active !== undefined) state.activeQueueCount = active;
      if (completed !== undefined) state.completedQueueCount = completed;
    },
    setQueueLoading(state, action) {
      state.loading = Boolean(action.payload);
    },
    setQueueError(state, action) {
      state.error = action.payload || null;
      state.loading = false;
    },
    clearQueue(state) {
      state.queueList = [];
      state.selectedPatient = null;
      state.activeQueueCount = 0;
      state.completedQueueCount = 0;
      state.lastFetched = null;
    },
  },
});

export const {
  setQueueList,
  setSelectedQueuePatient,
  setQueueCounts,
  setQueueLoading,
  setQueueError,
  clearQueue,
} = equeueSlice.actions;

export default equeueSlice.reducer;
