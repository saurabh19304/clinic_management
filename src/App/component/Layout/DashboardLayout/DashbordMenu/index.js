
/** @format */

import { Icon } from "@iconify/react";
import abhaIcon from "../../../../assest/images/dashboard/Abha_icon.png";


const SidebarIcon = ({ icon }) => (
  <Icon className="th-sidebar-icon" icon={icon} width={20} height={20} />
);

export const menu = [
  {
    icon: <SidebarIcon icon="ph:squares-four" />,
    label: "Dashboard",
    route: "/",
    key: 1,
    roles: [4, 7, 8],
  },
  {
    icon: <SidebarIcon icon="ph:buildings" />,
    label: "Office",
    route: "/manage-office",
    key: 2,
    roles: [4, 7, 8],
  },
  {
    icon: <SidebarIcon icon="ph:users-three" />,
    label: "Reception",
    roles: [4, 6, 7, 8],
    key: 3,
    children: [
      {
        icon: <SidebarIcon icon="ph:users-three" />,
        label: "Equeue",
        route: "/pause-equeue",
        key: 3.1,
        roles: [4, 6, 7, 8],
      },
      {
        icon: <SidebarIcon icon="ph:sliders-horizontal" />,
        label: "Manage Equeue",
        route: "/equeue",
        key: 3.2,
        roles: [4, 6, 7, 8],
      },
    ],
  },
  {
    icon: <SidebarIcon icon="ph:prescription" />,
    label: "OPD",
    roles: [4, 6, 7, 8],
    key: 4,
    children: [
      {
        icon: <SidebarIcon icon="ph:prescription" />,
        label: "Patient Profile",
        route: "/patient-profile",
        roles: [4, 7, 8],
        key: 4.1,
      },
      {
        icon: <SidebarIcon icon="ph:clock" />,
        label: "OPD Register",
        route: "/opd-register",
        roles: [4, 6, 7, 8],
        key: 4.2,
      },
    ],
  },
  {
    icon: <SidebarIcon icon="ph:squares-four" />,
    label: "Admin Dashboard",
    route: "/admin-dashboard",
    roles: [1],
    key: 5,
  },
  {
    icon: <SidebarIcon icon="ph:pill" />,
    label: "Drug List",
    route: "/drug-list",
    roles: [1],
    key: 6,
  },
  {
    icon: <SidebarIcon icon="ph:file-plus" />,
    label: "Requested Drug",
    route: "/requested-drug",
    roles: [1],
    key: 8,
  },
  {
    icon: <SidebarIcon icon="ph:currency-inr" />,
    label: "Payments ",
    roles: [4, 6, 7, 8],
    key: 9,
    children: [
      {
        icon: <SidebarIcon icon="ph:currency-inr" />,
        label: "Transactions",
        route: "/billing",
        roles: [4, 6, 7, 8],
        key: 9.1,
      },
      {
        icon: <SidebarIcon icon="ph:receipt" />,
        label: "Settlements",
        route: "/settlements",
        roles: [4, 7, 8],
        key: 9.2,
      },
    ],
  },
  {
    icon: <SidebarIcon icon="ph:users" />,
    label: "Patient List ",
    roles: [4, 6, 7, 8],
    key: 10,
    route: "/patient-list",
  },
  {
    icon: <SidebarIcon icon="ph:file-text" />,
    label: "Consent Management",
    route: "/abha/consent-management",
    roles: [4, 6, 7, 8],
    key: 10.5,
  },


  {
    icon: <SidebarIcon icon="ph:wallet" />,
    label: "Wallet ",
    roles: [4, 7],
    key: 11,
    route: "/wallet",
  },
  {
    icon: <SidebarIcon icon="ph:megaphone" />,
    label: "Campaign Management",
    roles: [4, 7],
    key: 12,
    route: "/campaign",
  },
  {
    icon: <SidebarIcon icon="ph:chat-circle-dots" />,
    label: "Feedback Manager",
    roles: [4, 7],
    key: 13,
    route: "/Feedback",
  },
  {
  icon:  (
    <img
      src={abhaIcon}
      alt="ABHA"
      width={90}
      height={60}
      style={{ objectFit: "contain" }}
    />
  ),
  label: "ABHA",
  route: "/abha/settings",
  roles: [4, 6, 7, 8],
  key: 10.6,
},
  {
    icon: <SidebarIcon icon="ph:gear" />,
    label: "Settings",
    route: "/config/doctor-profile",
    roles: [4, 7, 8],
    className: "d-block d-md-none",
    key: 14,
  },
];

export const settingsMenu = [
  {
    icon: <SidebarIcon icon="ph:arrow-left" />,
    label: "Go to Dashboard",
    route: "/",
    roles: [4, 6, 7, 8],
    key: 1,
  },
  {
    icon: <SidebarIcon icon="ph:buildings" />,
    label: "Office",
    roles: [4, 6, 7, 8],
    key: 11,
    children: [
      {
        icon: <SidebarIcon icon="ph:buildings" />,
        label: "Office Profile",
        route: "/config/office-profile",
        roles: [4, 7, 8],
        key: 11.1,
      },
      {
        icon: <SidebarIcon icon="ph:building-office" />,
        label: "Office Details",
        route: "/config/office-details",
        roles: [4, 7, 8],
        key: 11.2,
      },
      {
        icon: <SidebarIcon icon="ph:identification-card" />,
        label: "Basic Details",
        route: "/config/basic-details",
        roles: [4, 6, 7, 8],
        key: 11.3,
      },
    ],
  },
  {
    icon: <SidebarIcon icon="ph:user-circle" />,
    label: "Doctor Profile",
    route: "/config/doctor-profile",
    roles: [4, 6, 7],
    key: 12,
  },
  {
    icon: <SidebarIcon icon="ph:prescription" />,
    label: "RX Settings",
    route: "/config/prescription",
    roles: [4, 7],
    key: 13,
  },
  {
    icon: <SidebarIcon icon="ph:shield-plus" />,
    label: "Vaccination Settings",
    route: "/config/vaccination-chart",
    roles: [4, 7],
    key: 13.1,
  },
  {
    icon: <SidebarIcon icon="ph:chart-line-up" />,
    label: "Growth Chart Settings",
    route: "/config/growth-chart",
    roles: [4, 7],
    key: 13.2,
  },
  {
    icon: <SidebarIcon icon="ph:pill" />,
    label: "Medicine Settings",
    route: "/config/medicine",
    roles: [4, 7],
    key: 14,
  },
  {
    icon: <SidebarIcon icon="ph:sliders-horizontal" />,
    label: "Queue Settings",
    route: "/config/equeue",
    roles: [4, 7],
    key: 15,
  },
  {
    icon: <SidebarIcon icon="ph:hospital" />,
    label: "OPD Settings",
    route: "/config/opd-settings",
    roles: [4, 7],
    key: 16,
  },
  {
    icon: <SidebarIcon icon="ph:device-tablet" />,
    label: "EMR Settings",
    route: "/config/emr",
    roles: [4, 7],
    key: 17,
  },
  {
    icon: <SidebarIcon icon="ph:users-four" />,
    label: "Invite User",
    route: "/config/office-invites",
    roles: [4, 7, 8],
    key: 18,
  },
];
