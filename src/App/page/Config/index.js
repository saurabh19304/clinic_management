import {
  FileOutlined,
  FilePdfOutlined,
  QrcodeOutlined,
  WalletOutlined,
  IdcardOutlined,
  ReadOutlined,
  ProfileOutlined,
  UserOutlined
} from "@ant-design/icons";
import { Tabs } from "antd";
import React from "react";
import PrescriptionConfig from "./Prescription";
import DoctorQr from "./DoctorQr";
import Billing from "../Billing";
import PaymentQr from "./PaymentQr";
import Profile from "../Profile";
import OfficeDetails from "./OfficeDetails";
import OfficeProfile from "./OfficeProfile";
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
        <UserOutlined />
        Office Profile
      </span>
    ),
    children: <OfficeProfile />,
  },
  {
    key: "4",
    label: (
      <span>
        <ProfileOutlined />
        Office Details
      </span>
    ),
    children: <OfficeDetails />,
  },
  {
    key: "5",
    label: (
      <span>
        <ReadOutlined />
        Basic Details
      </span>
    ),
    children: <DoctorQr />,
  },
  {
    key: "6",
    label: (
      <span>
        <IdcardOutlined />
        Doctor Profile
      </span>
    ),
    children: <Profile />,
  },
  {
    key: "7",
    label: (
      <span>
        <WalletOutlined />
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
