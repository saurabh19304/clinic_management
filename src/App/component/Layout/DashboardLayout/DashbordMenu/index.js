/** @format */

import {
  DashboardOutlined,
  PauseCircleOutlined,
  OrderedListOutlined,
  UsergroupAddOutlined,
  InteractionOutlined,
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
    label: "Pause-Equeue",
    route: "/pause-equeue",
    roles: [4],
  },
];
