/** @format */

import {
  DashboardOutlined,
  UsergroupAddOutlined,
  InteractionOutlined,
  BookOutlined,
  SettingOutlined,
  HistoryOutlined,
  DollarOutlined,
  UserOutlined,
} from "@ant-design/icons";

export const menu = [
  {
    key: "1",
    icon: <DashboardOutlined />,
    label: "Dashboard",
    route: "/",
    roles: [4],
  },
  {
    key: "2",
    icon: <UsergroupAddOutlined />,
    label: "Doctors",
    route: "/doctors",
    roles: [4],
  },
  {
    key: "3",
    icon: <InteractionOutlined />,
    label: "Manage Equeue",
    route: "/pause-equeue",
    roles: [4],
  },
  // {
  //   key: "4",
  //   icon: <BookOutlined />,
  //   label: "PrescriptionModel",
  //   route: "/prescription",
  //   roles: [4],
  // },
  {
    key: "4",
    icon: <UserOutlined />,
    label: "Patient Profile",
    route: "/patient-profile",
    roles: [4],
  },
  {
    key: "5",
    icon: <DashboardOutlined />,
    label: "Admin Dashboard",
    route: "/admin-dashboard",
    roles: [1],
  },
  {
    key: "6",
    icon: <DashboardOutlined />,
    label: "Drug List",
    route: "/drug-list",
    roles: [1],
  },
  {
    key: "7",
    icon: <SettingOutlined />,
    label: "Config",
    route: "/config",
    roles: [1, 4],
    className: "d-block d-md-none",
  },
  {
    key: "8",
    icon: <HistoryOutlined />,
    label: "Prescription History",
    route: "/prescription-history",
    roles: [4],
  },
  {
    key: "9",
    icon: <DollarOutlined />,
    label: "Billing",
    route: "/billing",
    roles: [4],
  },
  {
    key: "10",
    icon: <DollarOutlined />,
    label: "Pay-out",
    route: "/pay-out",
    roles: [1, 4],
  },
];
