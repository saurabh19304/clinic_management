import {
  FileOutlined,
  FilePdfOutlined,
  QrcodeOutlined,
} from "@ant-design/icons";
import { Tabs } from "antd";
import React from "react";
import PrescriptionConfig from "./Prescription";
import DoctorQr from "./DoctorQr";
import Billing from "./Billing";
import PaymentQr from "./PaymentQr";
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
  {
    key: "2",
    label: (
      <span>
        <QrcodeOutlined />
        Doctor QR
      </span>
    ),
    children: <DoctorQr />,
  },
  // {
  //   key: "3",
  //   label: <span>₹ Payment QR</span>,
  //   children: <PaymentQr />,
  // },
  // {
  //   key: "3",
  //   label: (
  //     <span>
  //       <FilePdfOutlined />
  //       Billing
  //     </span>
  //   ),
  //   children: <Billing />,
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
