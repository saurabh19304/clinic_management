import React, { createContext, useContext, useState, useCallback } from "react";
import axios from "axios";
import timeProvider from "../App/utils/timeProvider";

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

  // Get subscription remaining days
  const getSubscriptionRemainingDays = () => {
    if (subscription && subscription.length > 0) {
      const endDate = new Date(subscription[0].end_date);
      // Calculate days from now until end date (positive for future dates)
      const remainingTime = Math.max(0, -timeProvider.diff(endDate,'days'));
      return remainingTime; // Ensure non-negative days
    }
    return 0; // Default to 0 if no subscription data
  };

  const isSubscriptionActive = () => {
    if (subscription && subscription.length > 0) {
      const t = getSubscriptionRemainingDays();
      if (t > 0) {
        return true; // Subscription is active
      } else {
        return false; // Subscription is inactive
      }
    } 
    return false; // No subscription data available
  };

  const value = {
    subscription,
    loading,
    error,
    fetchSubscriptionData,
    clearSubscription,
    getSubscriptionRemainingDays,
    isSubscriptionActive
  };

  return (
    <SubscriptionDataContext.Provider value={value}>
      {children}
    </SubscriptionDataContext.Provider>
  );
};

export default SubscriptionDataContext;
