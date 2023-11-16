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
    label: "Reception",
    route: "",
    roles: [4],
    children: [
      {
        key: "3.1",
        icon: <InteractionOutlined />,
        label: "Equeue",
        route: "/equeue",
        roles: [4],
      },
      {
        key: "3.2",
        icon: <InteractionOutlined />,
        label: "Manage Equeue",
        route: "/pause-equeue",
        roles: [4],
      },
    ],
  },
  {
    key: "4",
    icon: <UserOutlined />,
    label: "OPD",
    route: "/",
    roles: [4],
    children: [
      {
        key: "4.1",
        icon: <UserOutlined />,
        label: "Patient Profile",
        route: "/patient-profile",
        roles: [4],
      },
      {
        key: "4.2",
        icon: <HistoryOutlined />,
        label: "Prescription History",
        route: "/prescription-history",
        roles: [4],
      },
    ],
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
    icon: <DashboardOutlined />,
    label: "Request Drug",
    route: "/drug-list",
    roles: [4],
  },
  {
    key: "9",
    icon: <DashboardOutlined />,
    label: "Requested Drug",
    route: "/requested-drug",
    roles: [1],
  },
  {
    key: "8",
    icon: <DollarOutlined />,
    label: "Payments ",
    route: "/",
    roles: [1, 4],
    children: [
      {
        key: "8.1",
        icon: <DollarOutlined />,
        label: "Transactions",
        route: "/billing",
        roles: [4],
      },
      {
        key: "8.2",
        icon: <DollarOutlined />,
        label: "Settlements",
        route: "/pay-out",
        roles: [1, 4],
      },
    ],
  },
  {
    key: "10",
    icon: <SettingOutlined />,
    label: "Settings",
    route: "/config",
    roles: [1, 4],
    className: "d-block d-md-none",
  },
];
