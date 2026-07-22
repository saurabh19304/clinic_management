import React from "react";
import { Tabs } from "antd";
import MedicineList from "./MedicineList";
import OtherMedicineConfigs from "./OtherMedicineConfigs";

// Main component with Tabs
const MedicineSetting = () => {
  return (
    <div style={{padding:"2rem"}}>
      <Tabs defaultActiveKey="1" size="large">
        <Tabs.TabPane tab="Medicine List" key="1">
          <MedicineList />
        </Tabs.TabPane>
        <Tabs.TabPane tab="Other Medicine Settings" key="2">
          <OtherMedicineConfigs />
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
};

export default MedicineSetting;
