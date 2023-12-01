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
    icon: <DashboardOutlined />,
    label: "Dashboard",
    route: "/",
    roles: [4],
  },
  {
    icon: <UsergroupAddOutlined />,
    label: "Doctors",
    route: "/doctors",
    roles: [4],
  },
  {
    icon: <InteractionOutlined />,
    label: "Reception",
    roles: [4],
    children: [
      {
        icon: <InteractionOutlined />,
        label: "Equeue",
        route: "/pause-equeue",
        roles: [4],
      },
      {
        icon: <InteractionOutlined />,
        label: "Manage Equeue",
        route: "/equeue",
        roles: [4],
      },
    ],
  },
  {
    icon: <UserOutlined />,
    label: "OPD",
    roles: [4],
    children: [
      {
        icon: <UserOutlined />,
        label: "Patient Profile",
        route: "/patient-profile",
        roles: [4],
      },
      {
        icon: <HistoryOutlined />,
        label: "OPD Register",
        route: "/prescription-history",
        roles: [4],
      },
    ],
  },
  {
    icon: <DashboardOutlined />,
    label: "Admin Dashboard",
    route: "/admin-dashboard",
    roles: [1],
  },
  {
    icon: <DashboardOutlined />,
    label: "Drug List",
    route: "/drug-list",
    roles: [1],
  },
  {
    icon: <DashboardOutlined />,
    label: "Request Drug",
    route: "/drug-list",
    roles: [4],
  },
  {
    icon: <DashboardOutlined />,
    label: "Requested Drug",
    route: "/requested-drug",
    roles: [1],
  },
  {
    icon: <i className="fas fa-rupee-sign"></i>,
    label: "Payments ",
    roles: [1, 4],
    children: [
      {
        icon: <i className="fas fa-rupee-sign"></i>,
        label: "Transactions",
        route: "/billing",
        roles: [4],
      },
      {
        icon: <i className="fas fa-rupee-sign"></i>,
        label: "Settlements",
        route: "/pay-out",
        roles: [1, 4],
      },
    ],
  },
  {
    icon: <SettingOutlined />,
    label: "Settings",
    route: "/config",
    roles: [1, 4],
    className: "d-block d-md-none",
  },
];
