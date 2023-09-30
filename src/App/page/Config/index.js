import {
  FileOutlined,
  FilePdfOutlined,
  QrcodeOutlined,
} from "@ant-design/icons";
import { Tabs } from "antd";
import React from "react";
import PrescriptionConfig from "./Prescription";
import DoctorQr from "./DoctorQr";
const onChange = (key) => {
  console.log(key);
};
const items = [
  {
    key: "1",
    label: (
      <span>
        <FilePdfOutlined />
        Prescription Config
      </span>
    ),
    children: <PrescriptionConfig />,
  },
  // {
  //   key: "2",
  //   label: (
  //     <span>
  //       <QrcodeOutlined />
  //       Doctor QR
  //     </span>
  //   ),
  //   children: <DoctorQr />,
  // },
];

const Config = () => {
  return (
    <React.Fragment>
      <Tabs defaultActiveKey="1" items={items} onChange={onChange} />
    </React.Fragment>
  );
};

export default Config;
