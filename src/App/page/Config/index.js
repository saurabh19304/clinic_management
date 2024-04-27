import {
  FileOutlined,
  FilePdfOutlined,
  QrcodeOutlined,
} from "@ant-design/icons";
import { Tabs } from "antd";
import React from "react";
import PrescriptionConfig from "./Prescription";
import DoctorQr from "./DoctorQr";
import Billing from "../Billing";
import PaymentQr from "./PaymentQr";
import Profile from "../Profile";
import OfficeDetails from "./OfficeDetails";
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
  {
    key: "3",
    label: (
      <span>
        <QrcodeOutlined />
        Office Profile
      </span>
    ),
    children: <DoctorQr />,
  },
  {
    key: "4",
    label: (
      <span>
        <QrcodeOutlined />
        Office Details
      </span>
    ),
    children: <OfficeDetails />,
  },
  {
    key: "5",
    label: (
      <span>
        <QrcodeOutlined />
        Basic Details
      </span>
    ),
    children: <DoctorQr />,
  },
  {
    key: "6",
    label: (
      <span>
        <QrcodeOutlined />
        Doctor Profile
      </span>
    ),
    children: <Profile />,
  },
  {
    key: "7",
    label: (
      <span>
        <QrcodeOutlined />
        Practice Details
      </span>
    ),
    children: <DoctorQr />,
  },

];

const Config = () => {
  return (
    <React.Fragment>
      <Tabs defaultActiveKey="1" items={items} onChange={onChange} />
    </React.Fragment>
  );
};

export default Config;
