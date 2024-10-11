import React from "react";
import ExtraCard from "./ExtraCard";
import FeatureIcon from "../../../assest/images/dashboard/feature-icon.svg";
import { Space, Tag } from "antd";
const features = [
  "Simplify the Booking Process",
  "Real-Time Availability",
  "Set Follow-up Reminders",
  "Promote Online Booking",
  "Encourage Feedback and Reviews",
  "Increase OPD through Welldone Health!",
];
const Features = () => {
  return (
    <ExtraCard title={"Features and Quick tips"} icon={FeatureIcon}>
      <Space style={{ gap: 15 }} wrap>
        {features?.map((each) => (
          <Tag color="blue" className="th-14 th-br-15" key={each}>
            {each}
          </Tag>
        ))}
      </Space>
    </ExtraCard>
  );
};

export default Features;
