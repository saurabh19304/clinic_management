import React from "react";
import OPDIcon from "../../assest/images/dashboard/opd-icon.svg";
import FirstTimeIcon from "../../assest/images/dashboard/opd-first-time.svg";
import ReturningIcon from "../../assest/images/dashboard/opd-returning.svg";
import { Tooltip } from "antd";
const colors = {
  open: "orange",
  completed: "#8E72EF",
  cancelled: "#348FFD",
  delayed: "grey",
};
const OPDCard = ({ opdData }) => {
  return (
    <div className="shadow-sm px-3 py-3  th-br-20 detail-card h-100">
      <div className="d-flex align-items-center">
        <img className="mr-2" src={OPDIcon} height={18} />
        <p className="m-0 th-18 th-fw-500">Out-Patient Department</p>
      </div>
      <div className="mt-3 w-100 th-10 th-fw-600  d-flex">
        <Tooltip
          color="orange"
          title={`Open : ${opdData?.today_open_count_percentage}%`}
        >
          <div
            className="text-center p-2"
            style={{
              width: `${opdData?.today_open_count_percentage}%`,
              background: colors["open"],
              borderRadius: "10px 0px 0px 10px",
            }}
          ></div>
        </Tooltip>
        <Tooltip
          color="purple"
          title={`Completed : ${opdData?.today_completed_percentage}%`}
        >
          <div
            className="text-center p-2"
            style={{
              width: `${opdData?.today_completed_percentage}%`,
              background: colors["completed"],
            }}
          ></div>
        </Tooltip>
        <Tooltip
          color="blue"
          title={`Cancelled : ${opdData?.today_cancelled_percentage}%`}
        >
          <div
            className="text-center p-2"
            style={{
              width: `${opdData?.today_cancelled_percentage}%`,
              background: colors["cancelled"],
            }}
          ></div>
        </Tooltip>
        <Tooltip
          color="red"
          title={`Delayed : ${opdData?.today_delayed_percentage}%`}
        >
          <div
            className="text-center p-2"
            style={{
              width: `${opdData?.today_delayed_percentage}%`,
              background: colors["delayed"],
              borderRadius: "0px 10px 10px 0px",
            }}
          ></div>
        </Tooltip>
      </div>

      {/* <div className=" w-100 th-14  d-flex">
        <div
          className="text-center"
          style={{
            width: `${opdData?.today_open_count_percentage}%`,
          }}
        >
          {opdData?.today_open_count_percentage}%
        </div>

        <div
          className="text-center"
          style={{
            width: `${opdData?.today_completed_percentage}%`,
          }}
        >
          {opdData?.today_completed_percentage}%
        </div>

        <div
          className="text-center"
          style={{
            width: `${opdData?.today_cancelled_percentage}%`,
          }}
        >
          {opdData?.today_cancelled_percentage}%
        </div>

        <div
          className="text-center"
          style={{
            width: `${opdData?.today_delayed_percentage}%`,
          }}
        >
          {opdData?.today_delayed_percentage}%
        </div>
      </div> */}
      <hr className="mt-3" />
      <div className="d-flex justify-content-between align-items-center th-fw-500">
        <div className="">Total</div>
        <div className="">{opdData?.today_total_count}</div>
      </div>
      <div className="mt-3 d-flex flex-column" style={{ gap: "10px" }}>
        <div
          className="detail-card shadow-sm p-2 d-flex justify-content-between align-items-center"
          style={{ borderRadius: "8px" }}
        >
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <div
              className="th-br-50 p-1"
              style={{ background: colors["open"] }}
            />
            <div className="">Open</div>
          </div>
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <div className="">{opdData?.today_open_count}</div>
            <div className="vertical-grey-hr"></div>
            <div className="">{opdData?.today_open_count_percentage}%</div>
          </div>
        </div>
        <div
          className="detail-card shadow-sm p-2 d-flex justify-content-between align-items-center"
          style={{ borderRadius: "8px" }}
        >
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <div
              className="th-br-50 p-1"
              style={{ background: colors["completed"] }}
            />
            <div className="">Completed</div>
          </div>
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <div className="">{opdData?.today_completed_count}</div>
            <div className="vertical-grey-hr"></div>
            <div className="">{opdData?.today_completed_percentage}%</div>
          </div>
        </div>
        <div
          className="detail-card shadow-sm p-2 d-flex justify-content-between align-items-center"
          style={{ borderRadius: "8px" }}
        >
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <div
              className="th-br-50 p-1"
              style={{ background: colors["cancelled"] }}
            />
            <div className="">Cancelled</div>
          </div>
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <div className="">{opdData?.today_cancelled_count}</div>
            <div className="vertical-grey-hr"></div>
            <div className="">{opdData?.today_cancelled_percentage}%</div>
          </div>
        </div>
        <div
          className="detail-card shadow-sm p-2 d-flex justify-content-between align-items-center"
          style={{ borderRadius: "8px" }}
        >
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <div
              className="th-br-50 p-1"
              style={{ background: colors["delayed"] }}
            />
            <div className="">Delayed</div>
          </div>
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <div className="">{opdData?.today_delayed_count}</div>
            <div className="vertical-grey-hr"></div>
            <div className="">{opdData?.today_delayed_percentage}%</div>
          </div>
        </div>
      </div>
      <div className="mt-3 ">
        <div className="row">
          <div className="col-6">
            <div
              className="detail-card shadow-sm  p-2"
              style={{ borderRadius: "8px" }}
            >
              <div className="d-flex justify-content-between align-items-center">
                <div className="th-16 th-fw-500">First Time</div>
                <img src={FirstTimeIcon} height={20} />
              </div>
              <div className="mt-2">
                <span className="th-fw-500">
                  {opdData?.first_time_patient_count}
                </span>
                <span className="th-text-hint">
                  ({opdData?.first_time_patient_percentage}%)
                </span>
              </div>
            </div>
          </div>
          <div className="col-6">
            <div
              className="detail-card shadow-sm  p-2"
              style={{ borderRadius: "8px" }}
            >
              <div className="d-flex justify-content-between align-items-center">
                <div className="th-16 th-fw-500">Returning</div>
                <img src={ReturningIcon} height={20} />
              </div>
              <div className="mt-2">
                <span className="th-fw-500">
                  {opdData?.returning_patient_count}
                </span>
                <span className="th-text-hint">
                  ({opdData?.returning_patient_percentage}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OPDCard;
