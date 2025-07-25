import { Card, Col, Row, Typography } from "antd";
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
import { useNavigate, Link } from "react-router-dom";
import PerformanceCard from "./PerformanceCard";
import OPDCard from "./OPDCard";
import ReceptionCard from "./ReceptionCard";
import TransactionsCard from "./TransactionsCard";
import Features from "./Extras/Features";
import Videos from "./Extras/Videos";
import WhatsNew from "./Extras/WhatsNew";
import SubscriptionCard from "./SubscriptionCard";
import AnatomyDrawer from "../../component/AnatomyDrawer";
import ExplicitEqueueModal from "../../component/ExplicitEqueueModal";
import _ from "lodash";
import EqueueTvModal from "../../component/EqueueTvModal";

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

  return (
    <div>
      <Row gutter={[10, 20]}>
        <Col md={8} xs={24}>
          <Card
            className=" d-flex align-items-center th-pointer th-bg-img position-relative th-br-20 h-100"
            style={{
              backgroundImage: `url(${ClinicCardBg})`,
              minHeight: `200px`,
            }}
            onClick={() => {
              navigate(`/patient-profile`);
            }}
          >
            <img
              src={ClinicCardArrow}
              height={50}
              alt="arrow"
              style={{
                right: 20,
                top: 20,
              }}
              className="position-absolute"
            />
            <div className="">
              <img src={ClinicCardClinicIcon} height={40} alt="clinic_icon" />
              <Typography.Title level={3} className="text-white m-0">
                Enter
              </Typography.Title>
              <Typography.Title level={3} className="text-white m-0">
                {selectedBranchDetails?.establishment_name}
              </Typography.Title>
            </div>
          </Card>
        </Col>
        <Col md={8} xs={24}>
          <div className="shadow-sm px-2 py-2 th-br-20 detail-card ">
            <div className=" ">
              <div className="m-0 th-fw-500 th-16">Shortcuts</div>
              <div
                className=" mt-3 d-flex flex-column"
                style={{ maxHeight: "160px", overflowY: "scroll" }}
              >
                {shortcutItems?.map(
                  ({ title, icon, link, onClick, openInNewTab }, index) => (
                    <div
                      key={index}
                      className="shortcut-item px-2"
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
                        style={{ gap: 8 }}
                        className="d-flex align-items-center mb-1 py-1 text-dark"
                      >
                        <img src={icon} height={20} alt={title} />
                        <p className="m-0" style={{ textDecoration: "none" }}>
                          {title}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </Col>
        <Col md={8} xs={24}>
          <SubscriptionCard
            data={dashboardLinks["subscription"] ?? []}
            subscriptionData={subscription}
          />
        </Col>
        <Col md={8} xs={24}>
          <PerformanceCard performanceData={dashboardData?.performance} />
        </Col>
        <Col md={8} xs={24}>
          <OPDCard opdData={dashboardData?.out_patient_department} />
        </Col>
        <Col md={8} xs={24}>
          <ReceptionCard receptionData={dashboardData?.reception_status} />
        </Col>
        <Col md={8} xs={24}>
          <TransactionsCard
            transactionData={dashboardData?.payment_over_view}
          />
        </Col>
        <Features data={dashboardLinks["quick_links"] ?? []} />

        <Videos data={dashboardLinks["youtube"] ?? []} />

        <WhatsNew data={dashboardLinks["whats_new"] ?? []} />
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
    </div>
  );
};

export default NewDashboard2;
