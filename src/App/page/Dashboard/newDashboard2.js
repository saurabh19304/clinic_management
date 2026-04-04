import { Card, Col, Row, Typography, Button, Switch, Space, Badge, Avatar, Modal } from "antd";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useData } from "../../../context/data-context";
import { useSubscriptionData } from "../../../context/subscription-data-context";
import ClinicCardBg from "../../assest/images/dashboard/cliniic_card_background.svg";
import ClinicCardArrow from "../../assest/images/dashboard/clinic_card_arrow.svg";
import ClinicCardClinicIcon from "../../assest/images/dashboard/clinic_card_clinic_icon.svg";
import ShortcutCreateEqueue from "../../assest/images/dashboard/shortcuts-create-equeue.svg";
import ShortcutTv from "../../assest/images/dashboard/shortcuts-tv.svg";
import ShortcutDevices from '../../assest/images/dashboard/devices.svg';
import ShortcutsOpdRegister from "../../assest/images/dashboard/shortcuts-opd-register.svg";
import ShortcutAnatomy from "../../assest/images/dashboard/shortcuts-anatomy.svg";
import ShortcutManageEqueue from "../../assest/images/dashboard/shortcuts-manage-equeue.svg";
import TransactionIcon from "../../assest/images/dashboard/transaction-icon.svg";
import "./index.css";
import { useNavigate } from "react-router-dom";
import PerformanceCard from "./PerformanceCard";
import OPDCard from "./OPDCard";
import ReceptionCard from "./ReceptionCard";
import TransactionsCard from "./TransactionsCard";
import AddHealthcareProfessionalsCard from "./AddHealthcareProfessionalsCard";
import SoftwareLinkageCard from "./SoftwareLinkageCard";
import HPIDCreationCard from "./HPIDCreationCard";
import ManagedFacilitiesCard from "./ManagedFacilitiesCard";
import TransferFacilityCard from "./TransferFacilityCard";
import TransferRequestsCard from "./TransferRequestsCard";
import RoleManagementCard from "./RoleManagementCard";
import Features from "./Extras/Features";
import Videos from "./Extras/Videos";
import WhatsNew from "./Extras/WhatsNew";
import SubscriptionCard from "./SubscriptionCard";
import AnatomyDrawer from "../../component/AnatomyDrawer";
import ExplicitEqueueModal from "../../component/ExplicitEqueueModal";
import _ from "lodash";
import EqueueTvModal from "../../component/EqueueTvModal";
import { getCurrentManagerSession, getTransferEligibleManagers, getTransferRequestsForManager, setCurrentManagerSession } from "./nhprWorkflowStore";
import { Crown, Zap, Flame, Sparkles, Star, Calendar, Settings, Moon, Sun } from "lucide-react";

const buildFacilityOptions = (selectedBranchDetails) => {
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const candidateCollections = [
    storedUser?.branches,
    storedUser?.branch_list,
    storedUser?.facilities,
    storedUser?.establishments,
    storedUser?.accessible_branches,
    storedUser?.current_branch ? [storedUser.current_branch] : [],
    storedUser?.default_branch ? [storedUser.default_branch] : [],
    selectedBranchDetails ? [selectedBranchDetails] : [],
  ];

  const facilityMap = new Map();

  candidateCollections.flat().filter(Boolean).forEach((facility) => {
    const value = facility?.id ?? facility?.branch ?? facility?.value;
    const label =
      facility?.establishment_name ??
      facility?.name ??
      facility?.branch_name ??
      facility?.label;

    if (!value || !label || facilityMap.has(String(value))) {
      return;
    }

    facilityMap.set(String(value), {
      value: String(value),
      label,
    });
  });

  if (facilityMap.size === 0) {
    facilityMap.set("default-facility", {
      value: "default-facility",
      label: selectedBranchDetails?.establishment_name || "Krishana Clinic",
    });
  }

  return Array.from(facilityMap.values());
};

// Festival Theme Configuration
const festivalThemes = [
  {
    name: "normal",
    displayName: "Standard",
    colors: {
      primary: "#3b82f6",
      secondary: "#10b981",
      accent: "#8b5cf6",
      gradient: "linear-gradient(135deg, #3b82f6 0%, #10b981 100%)",
      lightGradient: "linear-gradient(135deg, #eff6ff 0%, #ecfdf5 100%)",
      cardBg: "#ffffff",
      text: "#1f2937",
    },
    icon: <Sun className="w-5 h-5" />,
    greeting: "Welcome to your clinic dashboard",
    decorations: []
  },
  {
    name: "ganpati",
    displayName: "Ganpati",
    colors: {
      primary: "#ff6b35",
      secondary: "#ffd700",
      accent: "#ff6b35",
      gradient: "linear-gradient(135deg, #ff6b35 0%, #ffd700 100%)",
      lightGradient: "linear-gradient(135deg, #fff5eb 0%, #fefce8 100%)",
      cardBg: "#fffaf0",
      text: "#78350f",
    },
    icon: <Crown className="w-5 h-5" />,
    greeting: "Ganpati Bappa Morya! 🐘",
    decorations: [
      { type: "element", name: "ganpatiIdol", position: "top-right" },
      { type: "pattern", name: "modak", intensity: "medium" }
    ]
  },
  {
    name: "dasera",
    displayName: "Dasera",
    colors: {
      primary: "#dc2626",
      secondary: "#fbbf24",
      accent: "#dc2626",
      gradient: "linear-gradient(135deg, #dc2626 0%, #fbbf24 100%)",
      lightGradient: "linear-gradient(135deg, #fef2f2 0%, #fefce8 100%)",
      cardBg: "#fef2f2",
      text: "#7f1d1d",
    },
    icon: <Zap className="w-5 h-5" />,
    greeting: "Victory of Good over Evil! 🏹",
    decorations: [
      { type: "element", name: "bowArrow", position: "top-left" },
      { type: "pattern", name: "fort", intensity: "low" }
    ]
  },
  {
    name: "diwali",
    displayName: "Diwali",
    colors: {
      primary: "#ea580c",
      secondary: "#f59e0b",
      accent: "#ea580c",
      gradient: "linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)",
      lightGradient: "linear-gradient(135deg, #fff7ed 0%, #fefce8 100%)",
      cardBg: "#fffbeb",
      text: "#78350f",
    },
    icon: <Flame className="w-5 h-5 diya-icon" />,
    greeting: "Happy Diwali! ✨",
    decorations: [
      { type: "element", name: "diya", position: "bottom-right" },
      { type: "pattern", name: "rangoli", intensity: "high" },
      { type: "animation", name: "fireworks", frequency: "medium" }
    ]
  }
];

// Function to get theme by festival name
const getThemeByFestivalName = (festivalName) => {
  if (!festivalName) return festivalThemes[0]; // Return normal theme if no festival name
  
  const theme = festivalThemes.find(t => 
    t.name.toLowerCase() === festivalName.toLowerCase()
  );
  
  return theme || festivalThemes[0]; // Return found theme or normal theme as fallback
};

const NewDashboard2 = () => {
  const navigate = useNavigate();
  const dataValue = useData();
  const { subscription } = useSubscriptionData();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedBranch, selectedBranchDetails } = storedData;
  const [dashboardData, setDashboardData] = useState({});
  const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
  const [showEqueueModal, setShowEqueueModal] = useState(false);
  const [showEqueueTvModal, setShowEqueueTvModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dashboardLinks, setDashboardLinks] = useState({});
  const [currentTheme, setCurrentTheme] = useState(0);
  const [festivalMode, setFestivalMode] = useState(true);
  const [festivalData, setFestivalData] = useState(null);
  const [festivalLoading, setFestivalLoading] = useState(true);
  const [showAddProfessional, setShowAddProfessional] = useState(false);
  const [showSoftwareLinkage, setShowSoftwareLinkage] = useState(false);
  const [currentManager, setCurrentManager] = useState(getCurrentManagerSession());
  const [managerOptions, setManagerOptions] = useState(getTransferEligibleManagers());
  const [pendingRequests, setPendingRequests] = useState(
    getTransferRequestsForManager(getCurrentManagerSession()?.hpid)
  );
  
  // Fetch festival data from API
  useEffect(() => {
    const fetchFestivalData = async () => {
      try {
        setFestivalLoading(true);
        const response = await axios.get("https://apidemo.welldonehealth.in/apiV1/festival/");
        setFestivalData(response.data);
        
        // Set theme based on API response
        if (response.data.is_festival && response.data.festival_name) {
          const festivalTheme = getThemeByFestivalName(response.data.festival_name);
          const themeIndex = festivalThemes.findIndex(t => t.name === festivalTheme.name);
          setCurrentTheme(themeIndex >= 0 ? themeIndex : 0);
          setFestivalMode(true);
        } else {
          // Case 1: No festival - use normal theme
          setCurrentTheme(0); // normal theme index
          setFestivalMode(false);
        }
      } catch (error) {
        console.error("Error fetching festival data:", error);
        // Fallback to normal theme on error
        setCurrentTheme(0);
        setFestivalMode(false);
      } finally {
        setFestivalLoading(false);
      }
    };

    fetchFestivalData();
  }, []);

  const theme = festivalThemes[currentTheme];
  const isFestivalTheme = theme.name !== "normal" && festivalMode;
  const facilityName = selectedBranchDetails?.establishment_name || "Krishana Clinic";
  const facilityOptions = buildFacilityOptions(selectedBranchDetails);
  const pendingRequestCount = pendingRequests.filter(
    (request) => request.status === "Pending"
  ).length;

  const shortcutItems = [
    {
      title: "Create eQueue",
      icon: ShortcutCreateEqueue,
      onClick: () => {
        setShowEqueueModal(true);
      },
      openInNewTab: false,
    },
    {
      title: "eQueue TV",
      icon: ShortcutTv,
      onClick: () => {
        setShowEqueueTvModal(true);
      },
    },
    {
      title: "Manage Devices",
      icon: ShortcutDevices,
      link: `/manage-devices`,
      openInNewTab: false,
    },
    {
      title: "OPD Register",
      icon: ShortcutsOpdRegister,
      link: `/opd-register`,
      openInNewTab: false,
    },
    {
      title: "Human Anatomy and Physiology (HAP)",
      icon: ShortcutAnatomy,
      onClick: () => {
        setShowAnatomyDrawer(true);
      },
      openInNewTab: false,
    },
    {
      title: "Manage eQueue",
      icon: ShortcutManageEqueue,
      link: `/equeue`,
      openInNewTab: false,
    },
    {
      title: "Office",
      icon: ShortcutTv,
      link: `/manage-office`,
      openInNewTab: false,
    },
    {
      title: "Transaction History",
      icon: TransactionIcon,
      link: `/billing`,
      openInNewTab: false,
    },
  ];

  useEffect(() => {
    fetchDashboardData({
      doctor: selectedDoctor,
      branch: selectedBranch,
    });
  }, []);

  useEffect(() => {
    const syncManagerContext = () => {
      const session = getCurrentManagerSession();
      setCurrentManager(session);
      setManagerOptions(getTransferEligibleManagers());
      setPendingRequests(getTransferRequestsForManager(session?.hpid));
    };

    syncManagerContext();
    window.addEventListener("nhpr-storage-updated", syncManagerContext);
    return () => window.removeEventListener("nhpr-storage-updated", syncManagerContext);
  }, []);

  const fetchDashboardData = (params = {}) => {
    setLoading(true);
    axios
      .get(`/apiV1/dashboard/`, { params: { ...params } })
      .then((res) => {
        setDashboardData(res.data);
        let groupedLinks = _.groupBy(
          res?.data?.dashboard_links,
          (e) => e?.type
        );
        setDashboardLinks(groupedLinks);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  // Render festival decorations based on theme
  const renderDecorations = () => {
    if (!isFestivalTheme || !festivalMode) return null;
    
    return (
      <div className="festival-decorations">
        {theme.decorations.map((decoration, index) => {
          if (decoration.type === "element") {
            return (
              <div key={index} className={`decoration ${decoration.name} ${decoration.position}`}>
                {decoration.name === "diya" && (
                  <div className="diya">
                    <div className="flame"></div>
                  </div>
                )}
                {decoration.name === "ganpatiIdol" && (
                  <div className="ganpati-idol">🐘</div>
                )}
                {decoration.name === "bowArrow" && (
                  <div className="bow-arrow">🏹</div>
                )}
              </div>
            );
          }
          return null;
        })}
      </div>
    );
  };

  // Show loading while fetching festival data
  if (festivalLoading) {
    return (
      <div className="festival-dashboard-container loading">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className={`festival-dashboard-container ${isFestivalTheme ? 'festival-active' : ''}`}>
      {/* Festival decorations */}
      {renderDecorations()}
      
      {/* Header Section */}
      <div className="festival-header">
        <div className="header-content">
          <div className="clinic-info">
            <div 
              className="festival-icon" 
              style={{ 
                background: theme.colors.gradient,
                boxShadow: `0 4px 12px ${theme.colors.primary}40`
              }}
            >
              {theme.icon}
            </div>
            <div>
              <h1 style={{ color: theme.colors.text }}>
                {selectedBranchDetails?.establishment_name || "Medical Clinic"}
              </h1>
              <p 
                className="festival-greeting" 
                style={{ 
                  color: theme.colors.accent,
                  fontWeight: 600
                }}
              >
                {theme.greeting}
              </p>
            </div>
          </div>
          
          <Space>
            {/* <Badge dot={isFestivalTheme} color={theme.colors.primary}>
              <Button 
                icon={<Settings size={16} />} 
                shape="circle" 
                style={{ borderColor: theme.colors.primary }}
              />
            </Badge> */}
            
            {festivalData?.is_festival && (
              <Switch
                checkedChildren="Festival Mode"
                unCheckedChildren="Normal Mode"
                checked={festivalMode}
                onChange={setFestivalMode}
                style={{ 
                  backgroundColor: festivalMode ? theme.colors.primary : '#bfbfbf'
                }}
              />
            )}
          </Space>
        </div>
        
        <div 
          className="festival-divider" 
          style={{ 
            background: theme.colors.gradient,
            opacity: festivalMode ? 1 : 0.7
          }}
        ></div>
      </div>

      <Row gutter={[16, 16]}>
        <Col md={8} xs={24} className="dashboard-top-col">
          <Card
            className="festival-clinic-card festival-clinic-card--compact"
            style={{
              backgroundImage: `url(${ClinicCardBg})`,
              minHeight: `160px`,
              border: `2px solid ${theme.colors.primary}40`,
              boxShadow: `0 10px 30px ${theme.colors.primary}30`,
              backgroundBlendMode: festivalMode ? 'overlay' : 'normal',
              backgroundColor: festivalMode ? `${theme.colors.primary}15` : 'white'
            }}
            onClick={() => {
              navigate(`/patient-profile`);
            }}
          >
            <img
              src={ClinicCardArrow}
              height={50}
              alt="arrow"
              className="clinic-card-arrow"
            />
            <div className="clinic-card-content">
              <img src={ClinicCardClinicIcon} height={40} alt="clinic_icon" />
              <Typography.Title level={3} className="text-white m-0">
                Enter
              </Typography.Title>
              <Typography.Title level={3} className="text-white m-0">
                {selectedBranchDetails?.establishment_name}
              </Typography.Title>
              <div className="clinic-rating">
                <Star className="star-icon" />
                <span className="rating-text">4.8/5.0</span>
              </div>
            </div>
            {festivalMode && <Sparkles className="sparkles-icon" />}
            <div className="pulse-ring"></div>
          </Card>
        </Col>

        <Col md={8} xs={24} className="dashboard-top-col">
          <Card 
            className="festival-shortcuts-card" 
            style={{ 
              background: festivalMode ? theme.colors.lightGradient : 'white',
              boxShadow: `0 10px 30px ${theme.colors.primary}20`,
            }}
          >
            <div className="shortcuts-header">
              <Typography.Title level={4} className="m-0 shortcuts-title">
                Shortcuts
              </Typography.Title>
            </div>
            <div
              className="shortcuts-list"
              style={{ maxHeight: "160px", overflowY: "scroll" }}
            >
              {shortcutItems?.map(
                ({ title, icon, link, onClick, openInNewTab }, index) => (
                  <div
                    key={index}
                    className="shortcut-item"
                    onClick={() => {
                      if (link) {
                        if (openInNewTab) {
                          const a = document.createElement("a");
                          a.href = link;
                          a.target = "__blank";
                          a.click();
                          a.remove();
                        } else navigate(link);
                      } else {
                        onClick();
                      }
                    }}
                  >
                    <div 
                      className="shortcut-icon-container"
                      style={{ 
                        background: festivalMode ? 
                          `linear-gradient(135deg, ${theme.colors.primary}15, ${theme.colors.secondary}15)` : 
                          '#f8f9fa'
                      }}
                    >
                      <img src={icon} height={20} alt={title} />
                    </div>
                    <p className="m-0 shortcut-text">
                      {title}
                    </p>
                  </div>
                )
              )}
            </div>
          </Card>
        </Col>
        
        <Col md={8} xs={24} className="dashboard-top-col">
          <SubscriptionCard
            data={dashboardLinks["subscription"] ?? []}
            subscriptionData={subscription}
            theme={theme}
            festivalMode={festivalMode}
          />
        </Col>

        <Col md={8} xs={24}>
          <PerformanceCard 
            performanceData={dashboardData?.performance} 
            theme={theme} 
            festivalMode={festivalMode}
          />
        </Col>

        <Col md={8} xs={24}>
          <OPDCard 
            opdData={dashboardData?.out_patient_department} 
            theme={theme} 
            festivalMode={festivalMode}
          />
        </Col>
        
        <Col md={8} xs={24}>
          <ReceptionCard 
            receptionData={dashboardData?.reception_status} 
            theme={theme} 
            festivalMode={festivalMode}
          />
        </Col>

        <Col md={8} xs={24}>
          <TransactionsCard
            transactionData={dashboardData?.payment_over_view}
            theme={theme}
            festivalMode={festivalMode}
          />
        </Col>

        <Videos 
          data={dashboardLinks["youtube"] ?? []} 
          theme={theme} 
          festivalMode={festivalMode}
        />
        
        <WhatsNew 
          data={dashboardLinks["whats_new"] ?? []} 
          theme={theme} 
          festivalMode={festivalMode}
        />

        <Col md={8} xs={24}>
          <HPIDCreationCard
            theme={theme}
            festivalMode={festivalMode}
            onManagerSessionChange={(managerSession) => {
              setCurrentManager(managerSession);
              setPendingRequests(getTransferRequestsForManager(managerSession?.hpid));
            }}
          />
        </Col>

        <Col md={8} xs={24}>
          <TransferFacilityCard
            theme={theme}
            festivalMode={festivalMode}
            facilityName={facilityName}
            facilityId={selectedBranch || "default-facility"}
            facilityOptions={facilityOptions}
            currentManager={currentManager}
          />
        </Col>

        <Col md={8} xs={24} className="dashboard-card-col">
          <Card
            className="abd-card software-linkage-launcher-card"
            style={{
              background: festivalMode ? theme?.colors?.lightGradient : "#ffffff",
              boxShadow: `0 10px 28px ${theme?.colors?.primary || "#3b82f6"}18`,
            }}
          >
            <div className="abd-card__header">
              <div>
                <Typography.Title level={4} className="abd-card__title">
                  Software Linkage
                </Typography.Title>
                <Typography.Text className="abd-card__subtitle">
                  Link bridge software and manage QR setup for {facilityName}.
                </Typography.Text>
              </div>
            </div>
            <Space className="abd-card__actions">
              <Button type="primary" size="large" onClick={() => setShowSoftwareLinkage((prev) => !prev)}>
                {showSoftwareLinkage ? "Close" : "Open"}
              </Button>
            </Space>
          </Card>
        </Col>

        <Col md={8} xs={24}>
          <RoleManagementCard
            theme={theme}
            festivalMode={festivalMode}
            facilityId={selectedBranch || "default-facility"}
          />
        </Col>

        <Col md={8} xs={24}>
          <TransferRequestsCard
            theme={theme}
            festivalMode={festivalMode}
            currentManager={currentManager}
          />
        </Col>

        <Col md={8} xs={24}>
          <Card
            className="abd-card add-healthcare-launcher-card"
            style={{
              background: festivalMode ? theme?.colors?.lightGradient : "#ffffff",
              boxShadow: `0 10px 28px ${theme?.colors?.primary || "#3b82f6"}18`,
            }}
          >
            <div className="abd-card__header">
              <div>
                <Typography.Title level={4} className="abd-card__title">
                  Add Healthcare Professional
                </Typography.Title>
                <Typography.Text className="abd-card__subtitle">
                  Search and declare professionals for {facilityName}.
                </Typography.Text>
              </div>
            </div>
            <Space className="abd-card__actions">
              <Button type="primary" size="large" onClick={() => setShowAddProfessional((prev) => !prev)}>
                {showAddProfessional ? "Close" : "Open"}
              </Button>
            </Space>
          </Card>
        </Col>

        <Features 
          data={dashboardLinks["quick_links"] ?? []} 
          theme={theme} 
          festivalMode={festivalMode}
        />

        <Col md={8} xs={24}>
          <ManagedFacilitiesCard
            theme={theme}
            festivalMode={festivalMode}
            currentManager={currentManager}
          />
        </Col>
      </Row>

      <AnatomyDrawer
        showAnatomyDrawer={showAnatomyDrawer}
        setShowAnatomyDrawer={setShowAnatomyDrawer}
      />
      <ExplicitEqueueModal
        open={showEqueueModal}
        onCloseModal={() => {
          setShowEqueueModal(false);
        }}
        callbackFunc={null}
      />
      {showEqueueTvModal && (
        <EqueueTvModal
          open={showEqueueTvModal}
          onClose={() => {
            setShowEqueueTvModal(false);
          }}
        />
      )}
      <Modal
        open={showAddProfessional}
        onCancel={() => setShowAddProfessional(false)}
        footer={null}
        width={640}
        centered
        destroyOnClose
        closable={false}
      >
        <AddHealthcareProfessionalsCard
          theme={theme}
          festivalMode={festivalMode}
          facilityName={facilityName}
          facilityId={selectedBranch || "default-facility"}
          onClose={() => setShowAddProfessional(false)}
        />
      </Modal>
      <Modal
        open={showSoftwareLinkage}
        onCancel={() => setShowSoftwareLinkage(false)}
        footer={null}
        width={640}
        centered
        destroyOnClose
        closable={false}
      >
        <SoftwareLinkageCard
          theme={theme}
          festivalMode={festivalMode}
          facilityId={selectedBranch || ""}
          facilityName={facilityName}
          onClose={() => setShowSoftwareLinkage(false)}
        />
      </Modal>
    </div>
  );
};

export default NewDashboard2;








// import { Card, Col, Row, Typography, Button, Switch, Space, Badge, Avatar } from "antd";
// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useData } from "../../../context/data-context";
// import { useSubscriptionData } from "../../../context/subscription-data-context";
// import ClinicCardBg from "../../assest/images/dashboard/cliniic_card_background.svg";
// import ClinicCardArrow from "../../assest/images/dashboard/clinic_card_arrow.svg";
// import ClinicCardClinicIcon from "../../assest/images/dashboard/clinic_card_clinic_icon.svg";
// import ShortcutCreateEqueue from "../../assest/images/dashboard/shortcuts-create-equeue.svg";
// import ShortcutTv from "../../assest/images/dashboard/shortcuts-tv.svg";
// import ShortcutDevices from '../../assest/images/dashboard/devices.svg';
// import ShortcutsOpdRegister from "../../assest/images/dashboard/shortcuts-opd-register.svg";
// import ShortcutAnatomy from "../../assest/images/dashboard/shortcuts-anatomy.svg";
// import ShortcutManageEqueue from "../../assest/images/dashboard/shortcuts-manage-equeue.svg";
// import TransactionIcon from "../../assest/images/dashboard/transaction-icon.svg";
// import "./index.css";
// import { useNavigate } from "react-router-dom";
// import PerformanceCard from "./PerformanceCard";
// import OPDCard from "./OPDCard";
// import ReceptionCard from "./ReceptionCard";
// import TransactionsCard from "./TransactionsCard";
// import Features from "./Extras/Features";
// import Videos from "./Extras/Videos";
// import WhatsNew from "./Extras/WhatsNew";
// import SubscriptionCard from "./SubscriptionCard";
// import AnatomyDrawer from "../../component/AnatomyDrawer";
// import ExplicitEqueueModal from "../../component/ExplicitEqueueModal";
// import _ from "lodash";
// import EqueueTvModal from "../../component/EqueueTvModal";
// import { Crown, Zap, Flame, Sparkles, Star, Calendar, Settings, Moon, Sun, Sword, Shield } from "lucide-react";

// // Festival Theme Configuration with date ranges
// const festivalThemes = [
//   {
//     name: "normal",
//     displayName: "Standard",
//     colors: {
//       primary: "#3b82f6",
//       secondary: "#10b981",
//       accent: "#8b5cf6",
//       gradient: "linear-gradient(135deg, #3b82f6 0%, #10b981 100%)",
//       lightGradient: "linear-gradient(135deg, #eff6ff 0%, #ecfdf5 100%)",
//       cardBg: "#ffffff",
//       text: "#1f2937",
//     },
//     icon: <Sun className="w-5 h-5" />,
//     greeting: "Welcome to your clinic dashboard",
//     activePeriod: null, // Always available
//     decorations: []
//   },
//   {
//     name: "ganpati",
//     displayName: "Ganpati",
//     colors: {
//       primary: "#ff6b35",
//       secondary: "#ffd700",
//       accent: "#ff6b35",
//       gradient: "linear-gradient(135deg, #ff6b35 0%, #ffd700 100%)",
//       lightGradient: "linear-gradient(135deg, #fff5eb 0%, #fefce8 100%)",
//       cardBg: "#fffaf0",
//       text: "#78350f",
//     },
//     icon: <Crown className="w-5 h-5" />,
//     greeting: "Ganpati Bappa Morya! 🐘",
//     // Example date range: September 1-10
//     activePeriod: {
//       start: new Date(new Date().getFullYear(), 8, 1), // September 1
//       end: new Date(new Date().getFullYear(), 8, 10)   // September 10
//     },
//     decorations: [
//       { type: "element", name: "ganpatiIdol", position: "top-right" },
//       { type: "pattern", name: "modak", intensity: "medium" }
//     ]
//   },
//   {
//     name: "dussehra",
//     displayName: "Dussehra",
//     colors: {
//       primary: "#dc2626",
//       secondary: "#fbbf24",
//       accent: "#b91c1c",
//       gradient: "linear-gradient(135deg, #dc2626 0%, #f59e0b 50%, #fbbf24 100%)",
//       lightGradient: "linear-gradient(135deg, #fef2f2 0%, #fffbeb 50%, #fefce8 100%)",
//       cardBg: "#fff7ed",
//       text: "#7c2d12",
//       border: "#fed7aa",
//       shadow: "0 10px 30px rgba(220, 38, 38, 0.2)"
//     },
//     icon: <Sword className="w-5 h-5" />,
//     greeting: "Happy Dussehra! Victory of Good over Evil! 🏹",
//     // Example date range: October 1-15
//     activePeriod: {
//       start: new Date(new Date().getFullYear(), 9, 1),  // October 1
//       end: new Date(new Date().getFullYear(), 9, 15)    // October 15
//     },
//     decorations: [
//       { type: "element", name: "bowArrow", position: "top-left" },
//       { type: "element", name: "swordShield", position: "top-right" },
//       { type: "pattern", name: "fort", intensity: "medium" },
//       { type: "animation", name: "sparkles", frequency: "low" }
//     ]
//   },
//   {
//     name: "diwali",
//     displayName: "Diwali",
//     colors: {
//       primary: "#ea580c",
//       secondary: "#f59e0b",
//       accent: "#ea580c",
//       gradient: "linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)",
//       lightGradient: "linear-gradient(135deg, #fff7ed 0%, #fefce8 100%)",
//       cardBg: "#fffbeb",
//       text: "#78350f",
//     },
//     icon: <Flame className="w-5 h-5 diya-icon" />,
//     greeting: "Happy Diwali! ✨",
//     // Example date range: October 20 - November 15
//     activePeriod: {
//       start: new Date(new Date().getFullYear(), 9, 20), // October 20
//       end: new Date(new Date().getFullYear(), 10, 15)   // November 15
//     },
//     decorations: [
//       { type: "element", name: "diya", position: "bottom-right" },
//       { type: "pattern", name: "rangoli", intensity: "high" },
//       { type: "animation", name: "fireworks", frequency: "medium" }
//     ]
//   }
// ];

// // Function to check if current date is within festival period
// const isFestivalActive = (festival) => {
//   if (!festival.activePeriod) return true; // Always available themes like "normal"
  
//   const now = new Date();
//   return now >= festival.activePeriod && now <= festival.activePeriod.end;
// };

// // Function to get currently active festivals
// const getActiveFestivals = () => {
//   return festivalThemes.filter(festival => isFestivalActive(festival));
// };

// const NewDashboard2 = () => {
//   const navigate = useNavigate();
//   const dataValue = useData();
//   const { subscription } = useSubscriptionData();
//   const storedData = dataValue?.dataState;
//   const { selectedDoctor, selectedBranch, selectedBranchDetails } = storedData;
//   const [dashboardData, setDashboardData] = useState({});
//   const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
//   const [showEqueueModal, setShowEqueueModal] = useState(false);
//   const [showEqueueTvModal, setShowEqueueTvModal] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [dashboardLinks, setDashboardLinks] = useState({});
//   const [currentTheme, setCurrentTheme] = useState(2); // Set Dussehra as default (index 2)
//   const [festivalMode, setFestivalMode] = useState(true);
//   const [showThemeSelector, setShowThemeSelector] = useState(false);
  
//   // Get active festivals based on current date
//   const activeFestivals = getActiveFestivals();
  
//   // Set initial theme to Dussehra if available, otherwise first active festival
//   useEffect(() => {
//     const dussehraTheme = festivalThemes.find(t => t.name === "dussehra");
//     if (dussehraTheme) {
//       const themeIndex = festivalThemes.findIndex(t => t.name === "dussehra");
//       setCurrentTheme(themeIndex >= 0 ? themeIndex : 0);
//     } else if (activeFestivals.length > 0) {
//       const firstActiveFestival = activeFestivals[0];
//       const themeIndex = festivalThemes.findIndex(
//         t => t.name === firstActiveFestival.name
//       );
//       setCurrentTheme(themeIndex >= 0 ? themeIndex : 0);
//     }
//   }, []);
  
//   const theme = festivalThemes[currentTheme];
//   const isFestivalTheme = theme.name !== "normal";

//   const shortcutItems = [
//     {
//       title: "Create eQueue",
//       icon: ShortcutCreateEqueue,
//       onClick: () => {
//         setShowEqueueModal(true);
//       },
//       openInNewTab: false,
//     },
//     {
//       title: "eQueue TV",
//       icon: ShortcutTv,
//       onClick: () => {
//         setShowEqueueTvModal(true);
//       },
//     },
//     {
//       title: "Manage Devices",
//       icon: ShortcutDevices,
//       link: `/manage-devices`,
//       openInNewTab: false,
//     },
//     {
//       title: "OPD Register",
//       icon: ShortcutsOpdRegister,
//       link: `/opd-register`,
//       openInNewTab: false,
//     },
//     {
//       title: "Human Anatomy and Physiology (HAP)",
//       icon: ShortcutAnatomy,
//       onClick: () => {
//         setShowAnatomyDrawer(true);
//       },
//       openInNewTab: false,
//     },
//     {
//       title: "Manage eQueue",
//       icon: ShortcutManageEqueue,
//       link: `/equeue`,
//       openInNewTab: false,
//     },
//     {
//       title: "Office",
//       icon: ShortcutTv,
//       link: `/manage-office`,
//       openInNewTab: false,
//     },
//     {
//       title: "Transaction History",
//       icon: TransactionIcon,
//       link: `/billing`,
//       openInNewTab: false,
//     },
//   ];

//   useEffect(() => {
//     fetchDashboardData({
//       doctor: selectedDoctor,
//       branch: selectedBranch,
//     });
//   }, []);

//   const fetchDashboardData = (params = {}) => {
//     setLoading(true);
//     axios
//       .get(`/apiV1/dashboard/`, { params: { ...params } })
//       .then((res) => {
//         setDashboardData(res.data);
//         let groupedLinks = _.groupBy(
//           res?.data?.dashboard_links,
//           (e) => e?.type
//         );
//         setDashboardLinks(groupedLinks);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoading(false));
//   };

//   // Render festival decorations based on theme
//   const renderDecorations = () => {
//     if (!isFestivalTheme || !festivalMode) return null;
    
//     return (
//       <div className="festival-decorations">
//         {theme.decorations.map((decoration, index) => {
//           if (decoration.type === "element") {
//             return (
//               <div key={index} className={`decoration ${decoration.name} ${decoration.position}`}>
//                 {decoration.name === "diya" && (
//                   <div className="diya">
//                     <div className="flame"></div>
//                   </div>
//                 )}
//                 {decoration.name === "ganpatiIdol" && (
//                   <div className="ganpati-idol">🐘</div>
//                 )}
//                 {decoration.name === "bowArrow" && (
//                   <div className="bow-arrow">🏹</div>
//                 )}
//                 {decoration.name === "swordShield" && (
//                   <div className="sword-shield">⚔️</div>
//                 )}
//               </div>
//             );
//           }
//           return null;
//         })}
//       </div>
//     );
//   };

//   return (
//     <div className={`festival-dashboard-container ${isFestivalTheme && festivalMode ? 'festival-active dussehra-theme' : ''}`}>
//       {/* Festival decorations */}
//       {renderDecorations()}
      
//       {/* Header Section */}
//       <div className="festival-header" style={{
//         background: festivalMode ? theme.colors.lightGradient : 'transparent',
//         borderBottom: festivalMode ? `2px solid ${theme.colors.border}` : 'none'
//       }}>
//         <div className="header-content">
//           <div className="clinic-info">
//             <div 
//               className="festival-icon" 
//               style={{ 
//                 background: theme.colors.gradient,
//                 boxShadow: `0 4px 12px ${theme.colors.primary}40`,
//                 border: festivalMode ? `2px solid ${theme.colors.secondary}` : 'none'
//               }}
//             >
//               {theme.icon}
//             </div>
//             <div>
//               <h1 style={{ 
//                 color: theme.colors.text,
//                 textShadow: festivalMode ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
//               }}>
//                 {selectedBranchDetails?.establishment_name || "Medical Clinic"}
//               </h1>
//               <p 
//                 className="festival-greeting" 
//                 style={{ 
//                   color: theme.colors.accent,
//                   fontWeight: 700,
//                   fontSize: '16px',
//                   textShadow: festivalMode ? '0 1px 2px rgba(0,0,0,0.1)' : 'none'
//                 }}
//               >
//                 {theme.greeting}
//               </p>
//             </div>
//           </div>
          
//           <Space>
//             <Badge 
//               dot={isFestivalTheme && festivalMode} 
//               color={theme.colors.primary}
//               size="small"
//             >
//               <Button 
//                 icon={<Settings size={16} />} 
//                 shape="circle" 
//                 onClick={() => setShowThemeSelector(!showThemeSelector)}
//                 style={{ 
//                   borderColor: theme.colors.primary,
//                   background: festivalMode ? theme.colors.cardBg : 'white'
//                 }}
//               />
//             </Badge>
            
//             {isFestivalTheme && (
//               <Switch
//                 checkedChildren="🎉 Festival"
//                 unCheckedChildren="Normal"
//                 checked={festivalMode}
//                 onChange={setFestivalMode}
//                 style={{ 
//                   backgroundColor: festivalMode ? theme.colors.primary : '#bfbfbf'
//                 }}
//               />
//             )}
//           </Space>
//         </div>
        
//         {showThemeSelector && (
//           <div className="theme-selector-panel" style={{
//             background: theme.colors.cardBg,
//             border: `1px solid ${theme.colors.border}`,
//             boxShadow: theme.colors.shadow
//           }}>
//             <Typography.Text strong style={{ color: theme.colors.text }}>
//               Select Theme:
//             </Typography.Text>
//             <div className="theme-options">
//               {festivalThemes
//                 .filter(t => !t.activePeriod || isFestivalActive(t))
//                 .map((t, index) => (
//                 <Button
//                   key={t.name}
//                   type={index === currentTheme ? "primary" : "default"}
//                   size="small"
//                   onClick={() => setCurrentTheme(index)}
//                   className="theme-button"
//                   style={index === currentTheme ? { 
//                     backgroundColor: t.colors.primary,
//                     borderColor: t.colors.primary,
//                     fontWeight: 600
//                   } : {
//                     borderColor: theme.colors.border,
//                     background: theme.colors.cardBg
//                   }}
//                 >
//                   <span className="theme-button-content">
//                     {t.icon}
//                     <span>{t.displayName}</span>
//                   </span>
//                 </Button>
//               ))}
//             </div>
//           </div>
//         )}
        
//         <div 
//           className="festival-divider" 
//           style={{ 
//             background: theme.colors.gradient,
//             opacity: festivalMode ? 1 : 0.7,
//             height: '3px',
//             boxShadow: `0 2px 8px ${theme.colors.primary}30`
//           }}
//         ></div>
//       </div>

//       <Row gutter={[16, 16]} style={{ padding: '16px' }}>
//         <Col md={8} xs={24}>
//           <Card
//             className="festival-clinic-card"
//             style={{
//               backgroundImage: `url(${ClinicCardBg})`,
//               minHeight: `200px`,
//               border: festivalMode ? `2px solid ${theme.colors.secondary}` : `2px solid ${theme.colors.primary}40`,
//               boxShadow: festivalMode ? theme.colors.shadow : `0 10px 30px ${theme.colors.primary}30`,
//               backgroundBlendMode: festivalMode ? 'overlay' : 'normal',
//               backgroundColor: festivalMode ? `${theme.colors.primary}10` : 'white',
//               position: 'relative',
//               overflow: 'hidden'
//             }}
//             onClick={() => {
//               navigate(`/patient-profile`);
//             }}
//           >
//             <img
//               src={ClinicCardArrow}
//               height={50}
//               alt="arrow"
//               className="clinic-card-arrow"
//             />
//             <div className="clinic-card-content">
//               <img src={ClinicCardClinicIcon} height={40} alt="clinic_icon" />
//               <Typography.Title level={3} className="text-white m-0">
//                 Enter
//               </Typography.Title>
//               <Typography.Title level={3} className="text-white m-0">
//                 {selectedBranchDetails?.establishment_name}
//               </Typography.Title>
//               <div className="clinic-rating">
//                 <Star className="star-icon" style={{ color: theme.colors.secondary }} />
//                 <span className="rating-text">4.8/5.0</span>
//               </div>
//             </div>
//             {festivalMode && <Sparkles className="sparkles-icon" style={{ color: theme.colors.secondary }} />}
//             <div className="pulse-ring" style={{ borderColor: theme.colors.secondary }}></div>
            
//             {/* Dussehra themed overlay */}
//             {festivalMode && (
//               <div className="festival-overlay" style={{
//                 background: `linear-gradient(45deg, ${theme.colors.primary}20, ${theme.colors.secondary}20)`
//               }}></div>
//             )}
//           </Card>
//         </Col>
        
//         <Col md={8} xs={24}>
//           <Card 
//             className="festival-shortcuts-card" 
//             style={{ 
//               background: festivalMode ? theme.colors.lightGradient : 'white',
//               boxShadow: festivalMode ? theme.colors.shadow : `0 10px 30px ${theme.colors.primary}20`,
//               border: festivalMode ? `1px solid ${theme.colors.border}` : '1px solid #d9d9d9',
//             }}
//           >
//             <div className="shortcuts-header">
//               <Typography.Title level={4} className="m-0 shortcuts-title" style={{
//                 color: theme.colors.text,
//                 background: theme.colors.gradient,
//                 WebkitBackgroundClip: 'text',
//                 WebkitTextFillColor: 'transparent',
//                 backgroundClip: 'text'
//               }}>
//                 Quick Shortcuts
//               </Typography.Title>
//             </div>
//             <div
//               className="shortcuts-list"
//               style={{ maxHeight: "160px", overflowY: "scroll" }}
//             >
//               {shortcutItems?.map(
//                 ({ title, icon, link, onClick, openInNewTab }, index) => (
//                   <div
//                     key={index}
//                     className="shortcut-item"
//                     onClick={() => {
//                       if (link) {
//                         if (openInNewTab) {
//                           const a = document.createElement("a");
//                           a.href = link;
//                           a.target = "__blank";
//                           a.click();
//                           a.remove();
//                         } else navigate(link);
//                       } else {
//                         onClick();
//                       }
//                     }}
//                     style={{
//                       borderBottom: festivalMode ? `1px solid ${theme.colors.border}` : '1px solid #f0f0f0',
//                       padding: '12px 8px'
//                     }}
//                   >
//                     <div 
//                       className="shortcut-icon-container"
//                       style={{ 
//                         background: festivalMode ? 
//                           `linear-gradient(135deg, ${theme.colors.primary}20, ${theme.colors.secondary}20)` : 
//                           '#f8f9fa',
//                         border: festivalMode ? `1px solid ${theme.colors.border}` : '1px solid #e0e0e0',
//                         borderRadius: '10px',
//                         padding: '8px'
//                       }}
//                     >
//                       <img src={icon} height={20} alt={title} />
//                     </div>
//                     <p className="m-0 shortcut-text" style={{
//                       color: theme.colors.text,
//                       fontWeight: 500
//                     }}>
//                       {title}
//                     </p>
//                   </div>
//                 )
//               )}
//             </div>
//           </Card>
//         </Col>
        
//         <Col md={8} xs={24}>
//           <SubscriptionCard
//             data={dashboardLinks["subscription"] ?? []}
//             subscriptionData={subscription}
//             theme={theme}
//             festivalMode={festivalMode}
//           />
//         </Col>
        
//         <Col md={8} xs={24}>
//           <PerformanceCard 
//             performanceData={dashboardData?.performance} 
//             theme={theme} 
//             festivalMode={festivalMode}
//           />
//         </Col>
        
//         <Col md={8} xs={24}>
//           <OPDCard 
//             opdData={dashboardData?.out_patient_department} 
//             theme={theme} 
//             festivalMode={festivalMode}
//           />
//         </Col>
        
//         <Col md={8} xs={24}>
//           <ReceptionCard 
//             receptionData={dashboardData?.reception_status} 
//             theme={theme} 
//             festivalMode={festivalMode}
//           />
//         </Col>
        
//         <Col md={8} xs={24}>
//           <TransactionsCard
//             transactionData={dashboardData?.payment_over_view}
//             theme={theme}
//             festivalMode={festivalMode}
//           />
//         </Col>
        
//         <Features 
//           data={dashboardLinks["quick_links"] ?? []} 
//           theme={theme} 
//           festivalMode={festivalMode}
//         />

//         <Videos 
//           data={dashboardLinks["youtube"] ?? []} 
//           theme={theme} 
//           festivalMode={festivalMode}
//         />

//         <WhatsNew 
//           data={dashboardLinks["whats_new"] ?? []} 
//           theme={theme} 
//           festivalMode={festivalMode}
//         />
//       </Row>

//       <AnatomyDrawer
//         showAnatomyDrawer={showAnatomyDrawer}
//         setShowAnatomyDrawer={setShowAnatomyDrawer}
//       />
//       <ExplicitEqueueModal
//         open={showEqueueModal}
//         onCloseModal={() => {
//           setShowEqueueModal(false);
//         }}
//         callbackFunc={null}
//       />
//       {showEqueueTvModal && (
//         <EqueueTvModal
//           open={showEqueueTvModal}
//           onClose={() => {
//             setShowEqueueTvModal(false);
//           }}
//         />
//       )}
//     </div>
//   );
// };

// export default NewDashboard2;
