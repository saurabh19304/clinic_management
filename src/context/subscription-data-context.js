import React, { createContext, useContext, useState, useCallback } from "react";
import axios from "axios";

// Create the context
const SubscriptionDataContext = createContext();

// Custom hook to use the subscription context
export const useSubscriptionData = () => {
  const context = useContext(SubscriptionDataContext);
  if (!context) {
    throw new Error("useSubscriptionData must be used within a SubscriptionDataProvider");
  }
  return context;
};

// Provider component
export const SubscriptionDataProvider = ({ children }) => {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSubscriptionData = useCallback((params = {}) => {
    setLoading(true);
    setError(null);
    
    axios
      .get(`/apiV1/dashboard/`, { params: { ...params } })
      .then((res) => {
        setSubscription(res.data.plan_data);
      })
      .catch((error) => {
        console.log(error);
        setError(error);
      })
      .finally(() => setLoading(false));
  }, []);

  const clearSubscription = useCallback(() => {
    setSubscription(null);
    setError(null);
  }, []);

  const value = {
    subscription,
    loading,
    error,
    fetchSubscriptionData,
    clearSubscription,
  };

  return (
    <SubscriptionDataContext.Provider value={value}>
      {children}
    </SubscriptionDataContext.Provider>
  );
};

export default SubscriptionDataContext;
