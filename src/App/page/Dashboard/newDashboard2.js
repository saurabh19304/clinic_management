import { Card, Col, Row, Typography } from "antd";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useData } from "../../../context/data-context";
import ClinicCardBg from "../../assest/images/dashboard/cliniic_card_background.svg";
import ClinicCardArrow from "../../assest/images/dashboard/clinic_card_arrow.svg";
import ClinicCardClinicIcon from "../../assest/images/dashboard/clinic_card_clinic_icon.svg";
import ShortcutCreateEqueue from "../../assest/images/dashboard/shortcuts-create-equeue.svg";
import ShortcutTv from "../../assest/images/dashboard/shortcuts-tv.svg";
import ShortcutsOpdRegister from "../../assest/images/dashboard/shortcuts-opd-register.svg";
import ShortcutAnatomy from "../../assest/images/dashboard/shortcuts-anatomy.svg";
import ShortcutManageEqueue from "../../assest/images/dashboard/shortcuts-manage-equeue.svg";
import SubscribeCardDoctorImg from "../../assest/images/dashboard/doctor_img_1.png";
import "./index.css";
import { useNavigate } from "react-router-dom";
import { ArrowRightOutlined } from "@ant-design/icons";
import PerformanceCard from "./PerformanceCard";
import OPDCard from "./OPDCard";
import ReceptionCard from "./ReceptionCard";
import TransactionsCard from "./TransactionsCard";
import Features from "./Extras/Features";
import Videos from "./Extras/Videos";
import WhatsNew from "./Extras/WhatsNew";

const shortcutItems = [
  {
    title: "Create eQueue",
    icon: ShortcutCreateEqueue,
    link: ``,
  },
  {
    title: "eQueue TV",
    icon: ShortcutTv,
    link: ``,
  },
  {
    title: "OPD Register",
    icon: ShortcutsOpdRegister,
    link: ``,
  },
  {
    title: "Human Anatomy and Physiology (HAP)",
    icon: ShortcutAnatomy,
    link: ``,
  },
  {
    title: "Manage eQueue",
    icon: ShortcutManageEqueue,
    link: ``,
  },
];

const NewDashboard2 = () => {
  const navigate = useNavigate();
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedBranch, selectedBranchDetails } = storedData;
  const [dashboardData, setDashboardData] = useState({});
  const [loading, setLoading] = useState(true);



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
              height: "200px",
              backgroundImage: `url(${ClinicCardBg})`,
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
          <div className="shadow-sm px-2 py-2  th-br-20 detail-card h-100">
            <div className="d-flex flex-column justify-content-between h-100">
              <div className="m-0 th-fw-500 th-16">Shortcuts</div>
              <div className="">
                {shortcutItems?.map(({ title, icon, link }) => (
                  <div className="shortcut-item px-2">
                    <div
                      style={{ gap: 8 }}
                      className="d-flex align-items-center mb-1 py-1 "
                    >
                      <img src={icon} height={20} />{" "}
                      <p className="m-0">{title}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Col>
        <Col md={8} xs={24}>
          <div className="shadow-sm th-bg-primary h-100  th-br-20 detail-card ">
            <div className="row ">
              <div className="col-8 text-center text-white px-4 pt-2">
                <p className="m-0 th-26 th-fw-600 ">Register now</p>
                <p className="m-0 th-fw-600">
                  & get membership at just ₹999/- with 6-month subscription
                  free*
                </p>
                <p className="m-0 mt-2 th-12 th-fw-600">
                  Expand your clinical practice from waiting for patients to
                  continuous Real-time patient flow.
                </p>
              </div>
              <div className="col-4 overflow-hidden">
                <img
                  src={SubscribeCardDoctorImg}
                  className="w-100"
                  style={{ maxHeight: "200px", objectFit: "contain" }}
                />
              </div>
            </div>
            <div className="px-2 th-primary th-10 bg-white">
              Limited period offer. *Terms and conditions apply
            </div>
            <div className="text-white m-0 px-3 py-2 d-flex justify-content-between align-items-center">
              <div className="">Register now to start getting patients</div>
              <ArrowRightOutlined />
            </div>
          </div>
        </Col>
        <Col md={8} xs={24}>
          <PerformanceCard performanceData={dashboardData?.performance}/>
        </Col>
        <Col md={8} xs={24}>
          <OPDCard opdData={dashboardData?.out_patient_department}/>
        </Col>
        <Col md={8} xs={24}>
          <ReceptionCard receptionData={dashboardData?.reception_status}/>
        </Col>
        <Col md={24} xs={24}>
          <TransactionsCard transactionData={dashboardData?.payment_over_view}/>
        </Col>
      </Row>
      <Row className="mt-3" gutter={[10, 20]}>
        <Col md={8} xs={24}>
          <Features />
        </Col>
        <Col md={8} xs={24}>
          <Videos />
        </Col>
        <Col md={8} xs={24}>
          <WhatsNew />
        </Col>
      </Row>
    </div>
  );
};

export default NewDashboard2;
