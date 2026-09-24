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
import { loadRazorpay } from "../../../../utils/loadRazorpay";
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
  // const [extraDoctors, setExtraDoctors] = useState(0);
  // const [extraReceptionists, setExtraReceptionists] = useState(0);
  const onSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setTotalExcludingGst(Number(plan?.charge));
    setCurrentStep((prev) => prev + 1);
  };

  // const onAddOn = (total) => {
  //   setTotalExcludingGst(total);
  //   setCurrentStep((prev) => prev + 1);
  // };

  const onPay = (price, billing_data) => {
    setPaymentLoading(true);
    const serviceJson = [
      {
        charge: selectedPlan?.charge,
        service: selectedPlan?.plan_name,
        gst: (price - totalExcludingGst).toFixed(2),
      },
    ];
    const formData = {
      plan: selectedPlan?.id,
      amount: price,
      service_json: JSON.stringify(serviceJson),
      billing_address_json: JSON.stringify(billing_data),
    };
    axios
      .post(`/apiV1/rzp/rzp-payment-gateway/`, formData)
      .then((res) => {
        // message.success("Click to pay!");
        openRazorPay(res.data?.order_id, res?.data?.plan, selectedPlan);
      })
      .catch((err) => {
        console.log({ err });
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setPaymentLoading(false);
      });
  };

  const openRazorPay = async (orderId, planUserMappingId, plan) => {
    const Razorpay = await loadRazorpay();
    if (!Razorpay) {
      setPaymentLoading(false);
      message.error("Payment SDK could not be loaded. Please check your internet connection.");
      return;
    }
    const RZP_KEY = process.env.RZP_KEY;

    var options = {
      key: RZP_KEY,
      amount: plan?.charge, // Amount is in currency subunits. Default currency is INR. Hence, 50000 refers to 50000 paise
      currency: "INR",
      name: "Welldone Health",
      description: plan?.service,
      image:
        "https://clinic.welldonehealth.in/static/media/favIcon.212454f12da9c0677c76.png",
      order_id: orderId, //This is a sample Order ID. Pass the `id` obtained in the response of Step 1
      handler: function (response) {
        checkPaymentStatus({ ...response, plan: planUserMappingId });
      },
      retry: false,
      theme: {
        color: "#42BAF8",
      },
    };
    var rzp1 = new Razorpay(options);

    rzp1.on("payment.failed", function (response) {
      const responseObj = {
        razorpay_order_id: response.error.data.error.metadata.order_id,
        razorpay_payment_id: response.error.data.error.metadata.payment_id,
      };
      checkPaymentStatus(responseObj);
    });
    rzp1.open();
  };

  const checkPaymentStatus = (response) => {
    setStatusLoading(true);
    const formData = {
      razorpay_order_id: response?.razorpay_order_id,
      razorpay_payment_id: response?.razorpay_payment_id,
      razorpay_signature: response?.razorpay_signature,
      plan: response?.plan,
    };
    // if (!response?.razorpay_signature) delete formData.razorpay_signature;
    axios
      .post(`/apiV1/rzp/rzp-verify-gateway/`, formData)
      .then((res) => {
        if (res?.data?.success == true) {
          message.success("Payment completed!");
          setPaymentDetails({
            success: true,
            invoiceLink: res?.data?.invoice,
          });
        }
        setCurrentStep((prev) => prev + 1);
      })
      .catch(() => {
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
                Do not press back or refresh. We are processing your payment.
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
        <div className="mt-4 px-5 ">
          <Steps
            size="small"
            items={steps}
            current={currentStep}
            // onChange={(e) => setCurrentStep(e)}
          />
          <div
            className="th-hidden-scrollbar"
            style={{
              height: "420px",
              overflowY: "scroll",
              overflowX: "hidden",
            }}
          >
            {currentStep == 0 && <Plan onSelectPlan={onSelectPlan} />}
            {/* {currentStep == 1 && (
            <AddOns
              selectedPlan={selectedPlan}
              onAddOn={onAddOn}
              extraDoctors={extraDoctors}
              extraReceptionists={extraReceptionists}
              setExtraDoctors={setExtraDoctors}
              setExtraReceptionists={setExtraReceptionists}
            />
          )} */}
            {currentStep == 1 && (
              <Billing
                totalPrice={totalExcludingGst}
                onPay={onPay}
                paymentLoading={paymentLoading}
                setStatusLoading={setStatusLoading}
              />
            )}
            {currentStep == 2 && (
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
