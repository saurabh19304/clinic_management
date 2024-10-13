import React, { useState, useEffect } from "react";
import { ArrowRightOutlined, CheckCircleOutlined } from "@ant-design/icons";
import SubscribeCardDoctorImg from "../../assest/images/dashboard/doctor_img_1.png";
import { Spin } from "antd"; // Ant Design's spinner for loading state

const SubscriptionCard = ({ subscriptionData }) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (subscriptionData) {
      setLoading(false); // Stop loading when data is available
    }
  }, [subscriptionData]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "100%" }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <>
      {!subscriptionData ? (
        <div className="shadow-sm th-bg-primary h-100 th-br-20 detail-card p-3">
          <div className="row align-items-center">
            <div className="col-7 text-white">
              <p className="th-20 th-fw-600 mb-1">Register Now</p>
              <p className="th-fw-600 mb-1">
                Get membership at just ₹999/- with 6-month subscription free*
              </p>
              <p className="th-12 th-fw-600">
                Expand your clinical practice with continuous real-time patient flow.
              </p>
            </div>
            <div className="col-5 overflow-hidden">
              <img
                src={SubscribeCardDoctorImg}
                className="w-100 rounded"
                style={{ maxHeight: "150px", objectFit: "contain" }}
                alt="Doctor"
              />
            </div>
          </div>
          <div className="bg-white p-1 text-center th-primary th-10">
            <small>Limited period offer. *Terms and conditions apply</small>
          </div>
          <div className="text-white d-flex justify-content-between align-items-center mt-2 px-3 py-2 bg-dark th-br-20">
            <div className="th-fw-500">Register now to start getting patients</div>
            <ArrowRightOutlined />
          </div>
        </div>
      ) : (
        <div className="shadow-sm th-bg-white h-100 th-br-20 detail-card p-3">
          <div className="row">
            <div className="col-12 px-3 pt-1">
              <div className="d-flex align-items-center mb-2">
                <CheckCircleOutlined style={{ fontSize: "20px", color: "#52c41a", marginRight: "8px" }} />
                <p className="th-16 th-fw-700 m-0">🎉 Thank You for Subscribing!</p>
              </div>
              <p className="m-0 th-14 th-fw-500 mb-2">
                Welcome to <b>Welldone Health</b>! You’ve subscribed to the <b>{subscriptionData?.[0]?.plan_name}</b> for 
                <b> {subscriptionData?.[0]?.duration}</b> months, unlocking full access to our EMR software and standard features.
              </p>
              <div className="pt-2">
                <p className="th-fw-600">Next Steps:</p>
                <ul className="pl-3">
                  <li className="mb-1">✅ Complete setup (add patients, configure settings, etc.)</li>
                  <li className="mb-1">❓ Need help? Visit our Help Center or contact support. 💪</li>
                </ul>
                <p>We’re excited to support your health management journey!</p>
              </div>
              <p className="mt-2">
                <b>Best regards,</b> <br /> 
                <span className="th-fw-600">The Welldone Health Team 🌟</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SubscriptionCard;
