import {
  LeftOutlined,
  PlusCircleOutlined,
  PrinterOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { Button, Space, Tag } from "antd";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
import { useData } from "../../../context/data-context";

function PrescriptionHistory({ history, patient }) {
  useEffect(() => {
    setPrescriptions(history);
  }, [history]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  let prescriptionDetails = prescriptions[selectedIndex]?.prescription;
  const {
    prescriptionLayout,
    layoutMargin,
    selectedDoctorDetails,
    selectedBranchDetails,
    prescriptionFormat,
    layoutLogo,
  } = storedData;
  return (
    <div className="details_card th-br-8">
      <div className="p-2 d-flex justify-content-between align-items-center">
        <div className="">
          {dayjs(prescriptions[selectedIndex]?.created_at).format(
            "DD MMMM YYYY"
          )}
        </div>
        <div className="">
          <Tag
            className="th-14 py-1"
            color="magenta"
            icon={<PlusCircleOutlined />}
          >
            Template
          </Tag>
          <Button
            icon={<PrinterOutlined />}
            shape="circle"
            size="small"
            type="primary"
            className="mx-3"
          />
          <Space align="center">
            <Button
              icon={<LeftOutlined />}
              shape="circle"
              size="small"
              type="primary"
              disabled={selectedIndex === 0}
              onClick={() => {
                setSelectedIndex((prev) => prev - 1);
              }}
            />
            <p className="m-0">
              {selectedIndex + 1} of {prescriptions?.length}
            </p>
            <Button
              icon={<RightOutlined />}
              shape="circle"
              size="small"
              type="primary"
              disabled={selectedIndex === prescriptions.length - 1}
              onClick={() => {
                setSelectedIndex((prev) => prev + 1);
              }}
            />
          </Space>
        </div>
      </div>
      <hr className="m-0" />
      <div
        className="pb-1 "
        style={{ height: "calc(100vh - 300px)", overflowY: "scroll" }}
      >
        <PrescriptionPreview
          appointment_number={
            prescriptions[selectedIndex]?.appointment__appointment_number
          }
          layoutMargin={layoutMargin}
          patient={patient}
          doctor={selectedDoctorDetails}
          vitalSigns={prescriptionDetails?.vital_sign}
          diagnosis={prescriptionDetails?.diagnosis}
          summary={prescriptionDetails?.summary}
          prescription={prescriptionDetails?.prescription ?? []}
          clinicDetails={selectedBranchDetails}
          selectedFormat={prescriptionFormat}
          instruction={prescriptionDetails?.instruction}
          tests={prescriptionDetails?.lab_test?.map((e) => e.name)}
          revisit={prescriptionDetails?.next_follow_up}
          advice={prescriptionDetails?.advice}
          observation={prescriptionDetails?.observation}
          symptoms={prescriptionDetails?.symptoms}
          date={dayjs(prescriptions[selectedIndex]?.created_at).format(
            "D MMMM, YYYY"
          )}
          image={
            layoutLogo ??
            `https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`
          }
          layout={prescriptionLayout}
        />
      </div>
    </div>
  );
}

export default PrescriptionHistory;
