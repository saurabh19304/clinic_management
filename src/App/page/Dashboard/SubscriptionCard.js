import React, { useEffect, useState } from "react";
import { ArrowRightOutlined, CheckCircleOutlined } from "@ant-design/icons";
import SubscribeCardDoctorImg from "../../assest/images/dashboard/doctor_img_1.png";
import { Spin } from "antd";
import LimitExceedModal from "../PrescriptionModel/LimitExceedModal";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import MyMobile from "../../component/UtilComponents/MyMobile";
import { useSubscriptionData } from "../../../context/subscription-data-context";

const SubscriptionCard = ({ subscriptionData, data }) => {
  const [loading, setLoading] = useState(true);
  const [subscriptionModal, setSubscriptionModal] = useState(false);
  const { isSubscriptionActive } = useSubscriptionData();

  useEffect(() => {
    if (Array.isArray(subscriptionData)) {
      setLoading(false);
    }
  }, [subscriptionData]);

  const openSubscriptionModal = () => {
    setSubscriptionModal(true);
  };

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "100%" }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (!isSubscriptionActive()) {
    if (data?.length > 0) {
      return (
        <>
          <MyDesktop>
            <img
              className="th-br-20 shadow-sm th-pointer"
              src={data[0]?.image_url}
              height={215}
              width={"100%"}
              onClick={openSubscriptionModal}
              alt="Subscription banner"
            />
          </MyDesktop>
          <MyMobile>
            <img
              className="th-br-20 shadow-sm th-pointer"
              src={data[0]?.image_url}
              width={"100%"}
              onClick={openSubscriptionModal}
              alt="Subscription banner"
            />
          </MyMobile>
          <LimitExceedModal
            open={subscriptionModal}
            onClose={() => {
              setSubscriptionModal(false);
            }}
          />
        </>
      );
    }

    return (
      <div
        className="shadow-sm th-bg-primary th-br-20 detail-card th-pointer"
        style={{ overflow: "hidden" }}
        onClick={openSubscriptionModal}
      >
        <div className="row">
          <div className="col-8 text-center text-white px-4 pt-2">
            <p className="m-0 th-26 th-fw-600">Register now</p>
            <p className="m-0 th-fw-600">
              Get membership at just INR 999/- with a free 6-month subscription*
            </p>
            <p className="m-0 mt-2 th-12 th-fw-600">
              Expand your clinical practice from waiting for patients to continuous real-time patient flow.
            </p>
          </div>
          <div className="col-4 overflow-hidden">
            <img
              src={SubscribeCardDoctorImg}
              className="w-100"
              style={{ maxHeight: "200px", objectFit: "contain" }}
              alt="Doctor"
            />
          </div>
        </div>
        <div className="px-2 th-primary th-10 bg-white">
          Limited period offer. *Terms and conditions apply
        </div>
        <div className="text-white m-0 px-3 py-2 d-flex justify-content-between align-items-center">
          <div>Register now to start getting patients</div>
          <ArrowRightOutlined />
        </div>
        <LimitExceedModal
          open={subscriptionModal}
          onClose={() => {
            setSubscriptionModal(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="shadow-sm th-bg-white h-100 th-br-20 detail-card p-3">
      <div className="row" style={{ maxHeight: "180px", overflowY: "scroll" }}>
        <div className="col-12 px-3 pt-1">
          <div className="d-flex align-items-center mb-2">
            <CheckCircleOutlined
              style={{ fontSize: "20px", color: "#52c41a", marginRight: "8px" }}
            />
            <p className="th-16 th-fw-700 m-0">Thank you for subscribing!</p>
          </div>
          <p className="m-0 th-14 th-fw-500 mb-2">
            Welcome to <b>Welldone Health</b>! You have subscribed to the{" "}
            <b>{subscriptionData?.[0]?.plan_name}</b> for
            <b> {subscriptionData?.[0]?.duration}</b> months, unlocking full
            access to our EMR software and standard features.
          </p>
          <div className="pt-2">
            <p className="th-fw-600">Next steps:</p>
            <ul className="pl-3">
              <li className="mb-1">
                Complete setup (add patients, configure settings, etc.).
              </li>
              <li className="mb-1">
                Need help? Visit our Help Center or contact support.
              </li>
            </ul>
            <p>We are excited to support your health management journey.</p>
          </div>
          <p className="mt-2">
            <b>Best regards,</b> <br />
            <span className="th-fw-600">The Welldone Health Team</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionCard;
