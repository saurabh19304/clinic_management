import { useDispatch, useSelector } from "react-redux";
import { useCallback } from "react";
import {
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
} from "./features/appDataSlice";

export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;

export const useAppDataRedux = () => {
  const dispatch = useDispatch();
  const appData = useSelector((state) => state.appData);

  const updateState = useCallback(
    (key, value, skipPersist = false) => {
      dispatch(setAppData({ key, value, skipPersist }));
    },
    [dispatch]
  );

  const setDoctor = useCallback(
    (doctor) => dispatch(setSelectedDoctor(doctor)),
    [dispatch]
  );

  const setBranch = useCallback(
    (branch) => dispatch(setSelectedBranch(branch)),
    [dispatch]
  );

  const setDoctorDetails = useCallback(
    (details) => dispatch(setSelectedDoctorDetails(details)),
    [dispatch]
  );

  const setBranchDetails = useCallback(
    (details) => dispatch(setSelectedBranchDetails(details)),
    [dispatch]
  );

  const setLoading = useCallback(
    (loading) => dispatch(setGlobalLoading(loading)),
    [dispatch]
  );

  const setPreviewActive = useCallback(
    (active) => dispatch(setPrescriptionPreviewActive(active)),
    [dispatch]
  );

  return {
    ...appData,
    updateState,
    setDoctor,
    setBranch,
    setDoctorDetails,
    setBranchDetails,
    setLoading,
    setPreviewActive,
  };
};

export const useAuthRedux = () => {
  return useSelector((state) => state.auth);
};

export const useEmrRedux = () => {
  return useSelector((state) => state.emr);
};

export const usePatientListRedux = () => {
  return useSelector((state) => state.patientList);
};

export const useEqueueRedux = () => {
  return useSelector((state) => state.equeue);
};
