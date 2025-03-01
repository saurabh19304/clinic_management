import React from "react";
import { Tabs } from "antd";
import CommunicationDetails from "./CommunicationDetails";
import ComposeMessage from "./ComposeMessage";

const CampaignManagement = () => {
  return (
    <Tabs defaultActiveKey="1">
      <Tabs.TabPane tab="Communication Details" key="1">
        <CommunicationDetails />
      </Tabs.TabPane>
      <Tabs.TabPane tab="Compose Message" key="2">
        <ComposeMessage />
      </Tabs.TabPane>
    </Tabs>
  );
};

export default CampaignManagement;
