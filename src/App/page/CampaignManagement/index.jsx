import React from "react";
import { Tabs } from "antd";
import { useSearchParams } from "react-router-dom";
import CommunicationDetails from "./CommunicationDetails";
import ComposeMessage from "./ComposeMessage";
import Campaigns from "./Campaigns";
import CommunicationLogs from "./CommunicationLogs";

const CampaignManagement = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  // Get the active tab key from URL query parameter, defaulting to "1"
  const activeKey = searchParams.get("tab") || "1";

  const onTabChange = (key) => {
    // Update the URL with the active tab key
    setSearchParams({ tab: key });
  };

  return (
    <Tabs activeKey={activeKey} onChange={onTabChange}>
      <Tabs.TabPane tab="Communication Details" key="1">
        <CommunicationDetails />
      </Tabs.TabPane>
      <Tabs.TabPane tab="Compose Message" key="2">
        <ComposeMessage />
      </Tabs.TabPane>
      <Tabs.TabPane tab="Campaigns" key="3">
        <Campaigns />
      </Tabs.TabPane>
      <Tabs.TabPane tab="Communication Logs" key="4">
        <CommunicationLogs />
      </Tabs.TabPane>
    </Tabs>
  );
};

export default CampaignManagement;
