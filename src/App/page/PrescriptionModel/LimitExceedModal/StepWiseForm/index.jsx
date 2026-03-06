import {
  CheckCircleOutlined,
  CreditCardOutlined,
  LeftOutlined,
  LoadingOutlined,
  OrderedListOutlined,
} from "@ant-design/icons";
import { Spin, Steps, message } from "antd";
import React, { useState } from "react";
import Plan from "./Plan";
import Billing from "./Billing";
import End from "./End";
import axios from "axios";

const steps = [
  {
    key: 0,
    title: "Plan",
    icon: <OrderedListOutlined />,
  },
  {
    key: 1,
    title: "Pay",
    icon: <CreditCardOutlined />,
  },
  {
    key: 2,
    title: "Confirmation",
    icon: <CheckCircleOutlined />,
  },
];

const StepWiseForm = ({ onClose }) => {
  const [statusLoading, setStatusLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState();
  const [totalExcludingGst, setTotalExcludingGst] = useState(0);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState({
    success: false,
    invoiceLink: null,
  });

  const sanitizeBillingData = (data = {}) => ({
    house_no: String(data?.house_no ?? "").trim().replace(/\s+/g, " "),
    area: String(data?.area ?? "").trim().replace(/\s+/g, " "),
    landmark: String(data?.landmark ?? "").trim().replace(/\s+/g, " "),
    town: String(data?.town ?? "").trim().replace(/\s+/g, " "),
    pincode: String(data?.pincode ?? "").trim(),
    state: String(data?.state ?? "").trim().replace(/\s+/g, " "),
  });

  const isValidBillingData = (data) => {
    if (!data?.house_no || data.house_no.length < 3 || data.house_no.length > 120) return false;
    if (!data?.area || data.area.length < 3 || data.area.length > 120) return false;
    if (data?.landmark && data.landmark.length > 80) return false;
    if (!/^[A-Za-z][A-Za-z\s.'-]{1,59}$/.test(data?.town || "")) return false;
    if (!/^\d{6}$/.test(data?.pincode || "")) return false;
    if (!/^[A-Za-z][A-Za-z\s.'-]{1,59}$/.test(data?.state || "")) return false;
    return true;
  };

  const onSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setTotalExcludingGst(Number(plan?.charge));
    setCurrentStep((prev) => prev + 1);
  };

  const onPay = (price, billing_data) => {
    const normalizedBillingData = sanitizeBillingData(billing_data);

    if (!selectedPlan?.id || !Number.isFinite(Number(selectedPlan?.charge)) || Number(selectedPlan?.charge) <= 0) {
      message.error("Invalid plan details. Please reselect your plan and try again.");
      return;
    }

    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      message.error("Invalid payment amount. Please try again.");
      return;
    }

    if (!isValidBillingData(normalizedBillingData)) {
      message.error("Please enter valid billing details.");
      return;
    }

    setPaymentLoading(true);

    const serviceJson = [
      {
        charge: Number(selectedPlan?.charge),
        service: selectedPlan?.plan_name,
        gst: (price - totalExcludingGst).toFixed(2),
      },
    ];

    const formData = {
      plan: selectedPlan?.id,
      amount: Number(Number(price).toFixed(2)),
      service_json: JSON.stringify(serviceJson),
      billing_address_json: JSON.stringify(normalizedBillingData),
    };

    axios
      .post(`/apiV1/rzp/rzp-payment-gateway/`, formData)
      .then((res) => {
        const orderId = res?.data?.order_id;
        const planUserMappingId = res?.data?.plan;

        if (!orderId || !planUserMappingId) {
          message.error("Unable to initiate payment. Please try again.");
          return;
        }

        openRazorPay(orderId, planUserMappingId, selectedPlan);
      })
      .catch((err) => {
        console.error("Payment gateway init error:", err);
        message.error(err?.response?.data?.message ?? "Unable to initialize payment. Please try again.");
      })
      .finally(() => {
        setPaymentLoading(false);
      });
  };

  const openRazorPay = (orderId, planUserMappingId, plan) => {
    if (!window?.Razorpay) {
      message.error("Payment service is unavailable. Please refresh and try again.");
      return;
    }

    const RZP_KEY = process.env.RZP_KEY;
    if (!RZP_KEY) {
      message.error("Payment configuration missing. Please contact support.");
      return;
    }

    if (!orderId || !planUserMappingId || !plan?.charge) {
      message.error("Invalid payment request. Please try again.");
      return;
    }

    const options = {
      key: RZP_KEY,
      amount: plan?.charge,
      currency: "INR",
      name: "Welldone Health",
      description: plan?.service,
      image:
        "https://clinic.welldonehealth.in/static/media/favIcon.212454f12da9c0677c76.png",
      order_id: orderId,
      handler: function (response) {
        checkPaymentStatus({ ...response, plan: planUserMappingId });
      },
      retry: false,
      theme: {
        color: "#42BAF8",
      },
    };

    try {
      const rzp1 = new window.Razorpay(options);

      rzp1.on("payment.failed", function (response) {
        const responseObj = {
          razorpay_order_id: response?.error?.metadata?.order_id,
          razorpay_payment_id: response?.error?.metadata?.payment_id,
          plan: planUserMappingId,
        };
        checkPaymentStatus(responseObj);
      });

      rzp1.open();
    } catch (error) {
      console.error("Razorpay open error:", error);
      message.error("Unable to open payment gateway. Please try again.");
    }
  };

  const checkPaymentStatus = (response) => {
    if (!response?.razorpay_order_id || !response?.razorpay_payment_id) {
      setPaymentDetails({ success: false, invoiceLink: null });
      setCurrentStep((prev) => prev + 1);
      message.error("Payment was not completed. Please try again.");
      return;
    }

    setStatusLoading(true);
    const formData = {
      razorpay_order_id: response?.razorpay_order_id,
      razorpay_payment_id: response?.razorpay_payment_id,
      razorpay_signature: response?.razorpay_signature,
      plan: response?.plan,
    };

    axios
      .post(`/apiV1/rzp/rzp-verify-gateway/`, formData)
      .then((res) => {
        if (res?.data?.success === true) {
          message.success("Payment completed!");
          setPaymentDetails({
            success: true,
            invoiceLink: res?.data?.invoice,
          });
        } else {
          message.error("Payment verification failed.");
          setPaymentDetails({
            success: false,
            invoiceLink: null,
          });
        }
        setCurrentStep((prev) => prev + 1);
      })
      .catch((error) => {
        console.error("Payment verification error:", error);
        message.error("Payment failed!");
        setPaymentDetails({
          success: false,
          invoiceLink: null,
        });
        setCurrentStep((prev) => prev + 1);
      })
      .finally(() => {
        setStatusLoading(false);
      });
  };

  return (
    <React.Fragment>
      <Spin
        spinning={statusLoading}
        indicator={null}
        tip={
          <div className="d-flex justify-content-center">
            <div
              className="bg-white th-br-8 p-2 py-3 shadow-lg"
              style={{ maxWidth: "300px" }}
            >
              <LoadingOutlined className="th-30" />
              <div className="th-black">
                Please do not press Back. We are processing your payment.
              </div>
            </div>
          </div>
        }
      >
        {currentStep > 0 && currentStep < 2 && (
          <div className="position-absolute">
            <LeftOutlined
              onClick={() => {
                setCurrentStep((prev) => prev - 1);
              }}
              className="th-20 th-primary th-pointer"
            />
          </div>
        )}

        <h5 className="text-center th-primary th-fw-600">
          Subscribe to Welldone Health in 3 easy steps
        </h5>

        <div className="mt-4 px-5">
          <Steps size="small" items={steps} current={currentStep} />
          <div
            className="th-hidden-scrollbar"
            style={{
              height: "420px",
              overflowY: "scroll",
              overflowX: "hidden",
            }}
          >
            {currentStep === 0 && <Plan onSelectPlan={onSelectPlan} />}
            {currentStep === 1 && (
              <Billing
                totalPrice={totalExcludingGst}
                onPay={onPay}
                paymentLoading={paymentLoading}
                setStatusLoading={setStatusLoading}
              />
            )}
            {currentStep === 2 && (
              <End
                onClose={onClose}
                totalPrice={totalExcludingGst}
                paymentStatus={paymentDetails?.success}
                invoiceLink={paymentDetails?.invoiceLink}
                selectedPlan={selectedPlan}
                retryPayment={() => {
                  setPaymentDetails({
                    success: false,
                    invoiceLink: null,
                  });
                  setCurrentStep(1);
                }}
              />
            )}
          </div>
        </div>
      </Spin>
    </React.Fragment>
  );
};

export default StepWiseForm;
