import { Button, Result, Spin } from "antd";
import axios from "axios";
import SuccessImg from "../../assest/images/success.jpg";
import FailureImg from "../../assest/images/payment_fail_icon.png";
import PendingImg from "../../assest/images/pending_status.png";
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LoadingOutlined } from "@ant-design/icons";

const SubscriptionPaymentInformation = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState("");
  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = () => {
    setLoading(true);
    const formData = new FormData();
    formData.append("merchant_transaction_id", params.get("transaction"));
    formData.append("branch", params.get("branch"));
    axios
      .post("apiV1/subscription-verify/", formData)
      .then((res) => {
        console.log(res, "res of verified payment");
        if (res?.data?.code === "PAYMENT_SUCCESS") {
          setPaymentStatus(res?.data?.code);
        } else if (res?.data?.code === "PAYMENT_ERROR") {
          setPaymentStatus(res?.data?.code);
        } else if (res?.data?.code === "PAYMENT_PENDING") {
          setPaymentStatus(res?.data?.code);
        }
        // setTimeout(() => {
        //   navigate("/");
        // }, 3000);
        setLoading(false);
      })
      .catch((err) => {
        console.log("error", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };
  return (
    <div
      className="d-flex flex-column justify-content-center align-items-center"
      style={{ height: "100vh" }}
    >
      {loading ? (
        <div className="d-flex flex-column justify-content-center align-items-center my-5">
          <Result
            icon={<LoadingOutlined />}
            title="Great, we have done all the operations!"
            extra={
              <Button onClick={() => navigate("/")} type="primary">
                Go to dashboard
              </Button>
            }
          />
        </div>
      ) : paymentStatus === "PAYMENT_SUCCESS" ? (
        <div className="d-flex flex-column h-100 justify-content-center align-items-center">
          <Result
            status="success"
            title="Payment Successfull!"
            subTitle={`Transaction number: ${params.get("transaction")}.`}
            extra={[
              <Button onClick={() => navigate("/")} type="primary">
                Go to dashboard
              </Button>,
            ]}
          />
        </div>
      ) : paymentStatus === "PAYMENT_ERROR" ? (
        <Result
          status="error"
          title="Payment Failed"
          subTitle="Something went wrong, please try again."
          extra={[
            <Button onClick={() => navigate("/")} type="primary">
              Go to dashboard
            </Button>,
          ]}
        />
      ) : (
        <Result
          status="warning"
          title="Payment status is pending."
          subTitle="Please check after sometime. This may take time."
          extra={
            <Button onClick={() => navigate("/")} type="primary">
              Go to dashboard
            </Button>
          }
        />
      )}
    </div>
  );
};

export default SubscriptionPaymentInformation;
