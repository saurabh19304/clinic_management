import React from "react";
import { Tabs } from "antd";
import MedicineList from "./MedicineList";
import OtherMedicineConfigs from "./OtherMedicineConfigs";
import RxColumnSettings from "./RxColumnSettings";

// Main component with Tabs
const MedicineSetting = () => {
  return (
    <div>
      <Tabs defaultActiveKey="1" size="large">
        <Tabs.TabPane tab="Medicine List" key="1">
          <MedicineList />
        </Tabs.TabPane>
        <Tabs.TabPane tab="Other Medicine Settings" key="2">
          <OtherMedicineConfigs />
        </Tabs.TabPane>
        <Tabs.TabPane tab="Rx Column Settings" key="3">
          <RxColumnSettings />
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
};

export default MedicineSetting;
