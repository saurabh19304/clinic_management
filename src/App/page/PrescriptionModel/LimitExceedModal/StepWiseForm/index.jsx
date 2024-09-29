import {
  CheckCircleOutlined,
  CreditCardOutlined,
  LeftOutlined,
  LoadingOutlined,
  OrderedListOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons";
import { Spin, Steps, message } from "antd";
import React, { useEffect, useState } from "react";
import Plan from "./Plan";
import AddOns from "./AddOns";
import Billing from "./Billing";
import End from "./End";
import { useData } from "../../../../../context/data-context";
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
  const [paymentButton, setPaymentButton] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  // const [extraDoctors, setExtraDoctors] = useState(0);
  // const [extraReceptionists, setExtraReceptionists] = useState(0);
  const onSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setTotalExcludingGst(Number(plan?.charge));
    setCurrentStep((prev) => prev + 1);
  };

  const [subscriptionStatus, setSubscriptionStatus] = useState(
    localStorage.getItem("react_subscriptionPaymentStatus") || ""
  );

  useEffect(() => {
    const checkStorage = () => {
      const status = localStorage.getItem("react_subscriptionPaymentStatus");
      if (status !== subscriptionStatus) {
        setSubscriptionStatus(status);
        let parsedStatus = JSON.parse(status);
        console.log({ parsedStatus, status });
        if (parsedStatus?.success == true) {
          setStatusLoading(false);
          message.success("Payment completed!");
          setCurrentStep((prev) => prev + 1);
        }
        // Perform any other actions you need here
      }
    };

    // Check immediately
    checkStorage();

    // Then set up an interval to check periodically
    const intervalId = setInterval(checkStorage, 1000); // Check every second

    return () => clearInterval(intervalId);
  }, [subscriptionStatus]);

  // const onAddOn = (total) => {
  //   setTotalExcludingGst(total);
  //   setCurrentStep((prev) => prev + 1);
  // };

  function injectPaymentGateway(htmlContent) {
    // Create a temporary div to parse the HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, "text/html");

    // Extract the button and script
    const button = doc.getElementById("rzp-button1");
    setPaymentButton(button);
    const script = doc.querySelector("script:not([src])");
    console.log({ button, script });
    // Inject the button into your page
    document.body.appendChild(button);

    // Create and execute the script
    const newScript = document.createElement("script");
    newScript.textContent = script.textContent;
    document.body.appendChild(newScript);
  }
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
    console.log(formData);
    axios
      .post(`/apiV1/rzp/rzp-payment-gateway/`, formData)
      .then((res) => {
        message.success("Click to pay!");
        injectPaymentGateway(res.data);
      })
      .catch((err) => {
        console.log({ err });
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setPaymentLoading(false);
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
                Don't press/go back, we are processing you payment!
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
          Subscribe to Welldone Health in 4 easy steps
        </h5>
        <div className="mt-4 px-5 ">
          <Steps
            size="small"
            items={steps}
            current={currentStep}
            onChange={(e) => setCurrentStep(e)}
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
                paymentButton={paymentButton}
                setStatusLoading={setStatusLoading}
              />
            )}
            {currentStep == 2 && (
              <End onClose={onClose} totalPrice={totalExcludingGst} />
            )}
          </div>
        </div>
      </Spin>
    </React.Fragment>
  );
};

export default StepWiseForm;
