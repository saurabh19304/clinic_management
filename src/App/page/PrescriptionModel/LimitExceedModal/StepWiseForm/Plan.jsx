import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import React from "react";
const plans = [
  {
    id: 1,
    title: "Welcome offer package",
    price: 999,
    validity: "6 month",
    description:
      "Available with all features except online payment option for the patient side.",
    recommended: true,
  },
  {
    id: 2,
    title: "Regular plan",
    price: 399,
    validity: "1 month",
    description:
      "Available with all features except online payment option for the patient side.",
    recommended: false,
  },
];
const Plan = ({ onSelectPlan }) => {
  return (
    <React.Fragment>
      <div className="mt-4">
        {plans?.map(
          ({ id, title, price, validity, description, recommended }) => (
            <div
              key={id}
              className={
                "th-plan-card d-flex justify-content-between align-items-center mb-4 position-relative th-pointer " +
                (recommended ? "mt-5" : "")
              }
              onClick={() => {
                onSelectPlan({
                  id,
                  title,
                  price,
                  validity,
                  description,
                  recommended,
                });
              }}
            >
              {recommended && (
                <div className="position-absolute th-recommended-badge th-fw-500">
                  Recommended for you
                </div>
              )}
              <div className="">
                <div className="th-16 th-fw-600">{title}</div>
                <p className="m-0 mt-1">Validity : {validity}</p>
                <p className="m-0 mt-1">{description}</p>
              </div>
              <div className="d-flex">
                <div className="th-16 th-fw-600 pr-2">₹ {price}/-</div>
                <RightOutlined />
              </div>
            </div>
          )
        )}
      </div>
    </React.Fragment>
  );
};

export default Plan;
