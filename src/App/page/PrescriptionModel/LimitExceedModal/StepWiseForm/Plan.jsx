import { RightOutlined } from "@ant-design/icons";
import { Empty, Skeleton } from "antd";
import SkeletonAvatar from "antd/es/skeleton/Avatar";
import axios from "axios";
import React, { useEffect, useState } from "react";

const formatCurrencyInr = (value) => {
  const amount = Number(value) || 0;
  const hasDecimals = !Number.isInteger(amount);
  return `₹ ${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(amount)}`;
};

const formatValidity = (duration) => {
  const months = Number(duration);
  if (!Number.isFinite(months) || months <= 0) {
    return "Validity: N/A";
  }
  return `Validity: ${months} ${months === 1 ? "Month" : "Months"}`;
};

const normalizePlanText = (text = "") =>
  String(text)
    .replace(/\bAppoitmet\b/gi, "Appointment")
    .replace(/\bAppoitment\b/gi, "Appointment")
    .replace(/\bReal[-\s]?time\b/gi, "Real-Time")
    .replace(/\bequeue\b/gi, "eQueue")
    .replace(/\beQueue\s+model\b/gi, "eQueue Model")
    .replace(/\bBooking\s*\/\s*eQueue\b/gi, "Booking / eQueue")
    .replace(
      /(Available with )?Patient physical queue management except online appointment booking option for the patient side\./gi,
      "Includes patient physical queue management but does not include online appointment booking for patients."
    )
    .replace(/\bPatient physical queue management\b/g, "patient physical queue management")
    .replace(/\bfor\s+(\d+)\s*Month\b/gi, (_, num) => {
      const plural = Number(num) === 1 ? "Month" : "Months";
      return `for ${num} ${plural}`;
    })
    .replace(
      /\bValidity\s*:\s*(\d+)\s*Month\b/gi,
      (_, num) =>
        `Validity: ${num} ${Number(num) === 1 ? "Month" : "Months"}`
    )
    .replace(/\s{2,}/g, " ")
    .trim();
// const plans = [
//   {
//     id: 1,
//     title: "Welcome offer package",
//     price: 999,
//     validity: "6 month",
//     description:
//       "Available with all features except online payment option for the patient side.",
//     recommended: true,
//   },
//   {
//     id: 2,
//     title: "Regular plan",
//     price: 399,
//     validity: "1 month",
//     description:
//       "Available with all features except online payment option for the patient side.",
//     recommended: false,
//   },
// ];
const Plan = ({ onSelectPlan }) => {
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = () => {
    setLoading(true);
    axios
      .get(`/apiV1/plan`)
      .then((res) => {
        setPlans(res?.data);
      })
      .catch((err) => {
        console.error(err, "Error in fetching plans!");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <React.Fragment>
      <div className="mt-4 w-100 h-100">
        {loading ? (
          [1, 2, 3]?.map((each) => (
            <div
              key={each}
              className={
                "th-plan-card d-flex justify-content-between align-items-start mb-4 position-relative th-pointer "
              }
            >
              <div className="">
                <div className="th-16 th-fw-600">
                  <Skeleton.Input style={{ minWidth: "200px" }} size="small" />
                </div>
                <p className="m-0 mt-1">
                  <Skeleton.Input size="small" />
                </p>
                <p className="m-0 mt-1">
                  <Skeleton.Input size="small" style={{ minWidth: "260px" }} />
                </p>
              </div>
              <div className="d-flex">
                <div className="th-16 th-fw-600 pr-2">
                  <Skeleton.Input size="small" />
                </div>
                <SkeletonAvatar shape="square" />
              </div>
            </div>
          ))
        ) : plans?.length > 0 ? (
          plans?.map((plan) => {
            const planDetails = plan?.plan_json
              ? JSON.parse(plan?.plan_json) ?? ""
              : "";
            return (
              <div
                key={plan?.id}
                className={
                  "th-plan-card d-flex justify-content-between align-items-start mb-4 position-relative th-pointer " +
                  (plan?.recommended ? "mt-5" : "")
                }
                onClick={() => {
                  onSelectPlan(plan);
                }}
              >
                {plan?.recommended && (
                  <div className="position-absolute th-recommended-badge th-fw-500">
                    Recommended for you
                  </div>
                )}
                <div className="mr-2" style={{ flex: 1, minWidth: 0 }}>
                  <div className="th-16 th-fw-600">
                    {normalizePlanText(plan?.plan_name)}
                  </div>
                  <p className="m-0 mt-1">{formatValidity(plan?.duration)}</p>
                  <p className="m-0 mt-1">
                    {normalizePlanText(planDetails?.description)}
                  </p>
                </div>
                <div
                  className="d-flex align-items-center justify-content-end"
                  style={{ minWidth: "140px", flexShrink: 0 }}
                >
                  <div
                    className="th-16 th-fw-600 pr-2 text-end"
                    style={{ minWidth: "110px" }}
                  >
                    {formatCurrencyInr(plan?.charge)}
                  </div>
                  <RightOutlined />
                </div>
              </div>
            );
          })
        ) : (
          <div
            className="w-100 h-100"
            style={{ display: "grid", placeItems: "center" }}
          >
            <Empty description="No Plans" />
          </div>
        )}
      </div>
    </React.Fragment>
  );
};

export default Plan;

