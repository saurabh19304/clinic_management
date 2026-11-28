import React, { createContext, useContext, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setAppData } from "../App/redux/features/appDataSlice";

const DataContext = createContext(null);

const DataProvider = ({ children }) => {
  const dataState = useSelector((state) => state?.appData);
  const reduxDispatch = useDispatch();

  const dispatch = useCallback(
    (action) => {
      if (action?.type === "SET_STATE" && action?.payload) {
        reduxDispatch(setAppData(action.payload));
      } else if (action) {
        reduxDispatch(action);
      }
    },
    [reduxDispatch]
  );

  return (
    <DataContext.Provider value={{ dispatch, dataState }}>
      {children}
    </DataContext.Provider>
  );
};

const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};

export { useData, DataProvider };