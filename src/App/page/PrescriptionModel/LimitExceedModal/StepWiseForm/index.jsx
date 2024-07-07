import {
  CheckCircleOutlined,
  CreditCardOutlined,
  LeftOutlined,
  OrderedListOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons";
import { Steps } from "antd";
import React, { useState } from "react";
import Plan from "./Plan";
import AddOns from "./AddOns";
import Billing from "./Billing";
import End from "./End";
const steps = [
  {
    key: 0,
    title: "Plan",
    icon: <OrderedListOutlined />,
  },
  {
    key: 1,
    title: "Add-Ons",
    icon: <PlusCircleOutlined />,
  },
  {
    key: 2,
    title: "Pay",
    icon: <CreditCardOutlined />,
  },
  {
    key: 3,
    title: "Confirmation",
    icon: <CheckCircleOutlined />,
  },
];
const StepWiseForm = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState();
  const [totalExcludingGst, setTotalExcludingGst] = useState(0);
  const [extraDoctors, setExtraDoctors] = useState(0);
  const [extraReceptionists, setExtraReceptionists] = useState(0);
  const onSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setCurrentStep((prev) => prev + 1);
  };
  const onAddOn = (total) => {
    setTotalExcludingGst(total);
    setCurrentStep((prev) => prev + 1);
  };
  const onPay = () => {
    setCurrentStep((prev) => prev + 1);
  };
  return (
    <React.Fragment>
      {currentStep > 0 && currentStep < 3 && (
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
          onChange={null}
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
          {currentStep == 1 && (
            <AddOns
              selectedPlan={selectedPlan}
              onAddOn={onAddOn}
              extraDoctors={extraDoctors}
              extraReceptionists={extraReceptionists}
              setExtraDoctors={setExtraDoctors}
              setExtraReceptionists={setExtraReceptionists}
            />
          )}
          {currentStep == 2 && (
            <Billing totalPrice={totalExcludingGst} onPay={onPay} />
          )}
          {currentStep == 3 && <End totalPrice={totalExcludingGst} />}
        </div>
      </div>
    </React.Fragment>
  );
};

export default StepWiseForm;
