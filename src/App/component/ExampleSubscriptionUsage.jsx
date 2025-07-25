// Example component showing how to use the subscription context anywhere in the app
import React, { useEffect } from "react";
import { useSubscriptionData } from "../../../context/subscription-data-context";
import { useData } from "../../../context/data-context";

const ExampleSubscriptionUsage = () => {
  const { subscription, loading, error, fetchSubscriptionData } = useSubscriptionData();
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedBranch } = storedData;

  useEffect(() => {
    // Fetch subscription data when component mounts
    if (selectedDoctor && selectedBranch) {
      fetchSubscriptionData({
        doctor: selectedDoctor,
        branch: selectedBranch,
      });
    }
  }, [selectedDoctor, selectedBranch, fetchSubscriptionData]);

  if (loading) {
    return <div>Loading subscription data...</div>;
  }

  if (error) {
    return <div>Error loading subscription: {error.message}</div>;
  }

  if (!subscription) {
    return <div>No subscription data available</div>;
  }

  return (
    <div>
      <h3>Subscription Information</h3>
      <pre>{JSON.stringify(subscription, null, 2)}</pre>
    </div>
  );
};

export default ExampleSubscriptionUsage;
