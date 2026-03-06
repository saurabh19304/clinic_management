import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { Empty, Skeleton } from "antd";
import SkeletonAvatar from "antd/es/skeleton/Avatar";
import axios from "axios";
import React, { useEffect, useState } from "react";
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
                "th-plan-card d-flex justify-content-between align-items-center mb-4 position-relative th-pointer "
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
                  "th-plan-card d-flex justify-content-between align-items-center mb-4 position-relative th-pointer " +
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
                <div className="mr-2">
                  <div className="th-16 th-fw-600">{plan?.plan_name}</div>
                  <p className="m-0 mt-1">Validity : {plan?.duration} Month</p>
                  <p className="m-0 mt-1">{planDetails?.description}</p>
                </div>
                <div className="d-flex">
                  <div className="th-16 th-fw-600 pr-2">
                    {`₹${plan?.charge}/-`}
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
