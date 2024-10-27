import React from "react";
import ExtraCard from "./ExtraCard";
import FeatureIcon from "../../../assest/images/dashboard/feature-icon.svg";
import { Col, Space, Tag } from "antd";
const features = [
  "Simplify the Booking Process",
  "Real-Time Availability",
  "Set Follow-up Reminders",
  "Promote Online Booking",
  "Encourage Feedback and Reviews",
  "Increase OPD through Welldone Health!",
];
const Features = ({ data }) => {
  if (data?.length == 0) {
    return null;
  }
  return (
    <Col md={8} xs={24}>
      <ExtraCard title={"Features and Quick tips"} icon={FeatureIcon}>
        <Space style={{ gap: 15 }} wrap>
          {data?.map((each) => (
            <Tag color="blue" className="th-14 th-br-15" key={each}>
              {each?.title}
            </Tag>
          ))}
        </Space>
      </ExtraCard>
    </Col>
  );
};

export default Features;
