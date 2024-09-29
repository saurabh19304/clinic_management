import React from "react";
import DoneIcon from "../../../../assest/images/done-filled.svg";
import dayjs from "dayjs";
import { Button } from "antd";
const End = ({ totalPrice, onClose }) => {
  return (
    <React.Fragment>
      <div className="mt-5 row justify-content-center">
        <div className="col-md-6">
          <div className="th-plan-card bg-white position-relative">
            <div
              className="position-absolute"
              style={{
                background: "#DDFFE0",
                height: "60px",
                width: "60px",
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                top: "-30px",
                left: 0,
                right: 0,
                margin: "auto",
              }}
            >
              <img src={DoneIcon} height={50} />
            </div>
            <div className="mt-4 text-center">
              <div className="th-16  th-fw-600 ">Payment Confirmed</div>
              <p className="m-0 th-12">We have started switching you over!</p>
              <div className="mt-3">
                <p className="m-0">Paid</p>
                <p className="m-0 th-28 th-fw-600 pr-2">₹ {totalPrice}</p>
                <p className="text-center th-12">
                  {dayjs().format("Do MMMM YYYY, HH:MM A")}
                </p>
              </div>
            </div>
            <Button onClick={onClose} type="primary" className="w-100">
              Close
            </Button>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default End;
