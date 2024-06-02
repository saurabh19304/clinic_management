import {
  FilePdfOutlined,
  QrcodeOutlined,
  WalletOutlined,
  IdcardOutlined,
  ReadOutlined,
  ProfileOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Tabs } from "antd";
import React from "react";
import PrescriptionConfig from "./Prescription";
import { useLocation } from 'react-router-dom';
import DoctorQr from "./DoctorQr";
import Profile from "../Profile";
import OfficeDetails from "./OfficeDetails";
import OfficeProfile from "./OfficeProfile";
import Prescription from "./PrescriptionNew";
import BasicDetails from "./BasicDetails";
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
    children: <Prescription />,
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
    children: <BasicDetails />,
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
  const location = useLocation();
  return (
    <React.Fragment>
      <Tabs defaultActiveKey={location?.state ?? "1"} items={items} onChange={onChange} />
    </React.Fragment>
  );
};

export default Config;
