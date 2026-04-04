import React, { useEffect, useState } from "react";
import { ArrowRightOutlined, CheckCircleOutlined } from "@ant-design/icons";
import { Spin } from "antd";
import SubscribeCardDoctorImg from "../../assest/images/dashboard/doctor_img_1.png";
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
      <div className="dashboard-promo-card dashboard-promo-card--loading">
        <Spin size="large" />
      </div>
    );
  }

  if (!isSubscriptionActive()) {
    if (data?.length > 0) {
      return (
        <>
          <div className="dashboard-promo-card th-pointer" onClick={openSubscriptionModal}>
            <div className="dashboard-promo-card__top">
              <h3 className="dashboard-promo-card__title">Buy Now</h3>
              <p className="dashboard-promo-card__subtitle">
                Upgrade your clinic setup and unlock tools that help you grow patient engagement faster.
              </p>
            </div>

            <div className="dashboard-promo-card__media">
              <MyDesktop>
                <img
                  className="dashboard-promo-card__image"
                  src={data[0]?.image_url}
                  alt="Promotion"
                />
              </MyDesktop>
              <MyMobile>
                <img
                  className="dashboard-promo-card__image"
                  src={data[0]?.image_url}
                  alt="Promotion"
                />
              </MyMobile>
            </div>

            <div className="dashboard-promo-card__bottom">
              <button type="button" className="dashboard-promo-card__cta">
                Buy Now
                <ArrowRightOutlined />
              </button>
            </div>
          </div>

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
      <div className="dashboard-promo-card th-pointer" onClick={openSubscriptionModal}>
        <div className="dashboard-promo-card__top">
          <h3 className="dashboard-promo-card__title">Buy Now</h3>
          <p className="dashboard-promo-card__subtitle">
            Get membership at just Rs.999 with 6-month subscription free and expand your clinical practice with real-time patient flow.
          </p>
        </div>

        <div className="dashboard-promo-card__media">
          <img
            src={SubscribeCardDoctorImg}
            className="dashboard-promo-card__image"
            alt="Subscription promotion"
          />
        </div>

        <div className="dashboard-promo-card__bottom">
          <button type="button" className="dashboard-promo-card__cta">
            Buy Now
            <ArrowRightOutlined />
          </button>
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
    <div className="dashboard-promo-card dashboard-promo-card--subscribed">
      <div className="dashboard-promo-card__subscribed-body">
        <div className="d-flex align-items-center mb-2">
          <CheckCircleOutlined
            style={{ fontSize: "20px", color: "#52c41a", marginRight: "8px" }}
          />
          <p className="th-16 th-fw-700 m-0">Thank You for Subscribing!</p>
        </div>
        <p className="m-0 th-14 th-fw-500 mb-2">
          Welcome to <b>Welldone Health</b>. You have subscribed to the{" "}
          <b>{subscriptionData?.[0]?.plan_name}</b> plan for
          <b> {subscriptionData?.[0]?.duration}</b> months, unlocking full access to the EMR software and standard features.
        </p>
        <div className="pt-2">
          <p className="th-fw-600">Next Steps:</p>
          <ul className="pl-3 mb-2">
            <li className="mb-1">Complete setup and configure your workspace.</li>
            <li className="mb-1">Visit the Help Center or contact support if needed.</li>
          </ul>
          <p className="m-0">We are excited to support your health management journey.</p>
        </div>
        <p className="mt-3 mb-0">
          <b>Best regards,</b>
          <br />
          <span className="th-fw-600">The Welldone Health Team</span>
        </p>
      </div>
    </div>
  );
};

export default SubscriptionCard;
