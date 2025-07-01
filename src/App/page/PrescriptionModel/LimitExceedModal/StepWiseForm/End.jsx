import React from "react";
import DoneIcon from "../../../../assest/images/done-filled.svg";
import FailedIcon from "../../../../assest/images/failed_filled.svg";
import dayjs from "dayjs";
import { format } from "../../../../utils/timeProvider";
import { Button } from "antd";
import { LinkOutlined } from "@ant-design/icons";
const End = ({
  totalPrice,
  onClose,
  paymentStatus,
  retryPayment,
  invoiceLink,
}) => {
  const gst = Number((totalPrice * 0.18).toFixed(2)) ?? 0;

  return (
    <React.Fragment>
      <div className="mt-5 row justify-content-center">
        <div className="col-md-6">
          <div className="th-plan-card bg-white position-relative">
            <div
              className="position-absolute"
              style={{
                background: paymentStatus ? "#DDFFE0" : "#FFDDE5",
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
              <img src={paymentStatus ? DoneIcon : FailedIcon} height={50} />
            </div>
            <div className="mt-4 text-center">
              <div className="th-16  th-fw-600 ">
                Payment {paymentStatus ? "Confirmed" : "Failed"}
              </div>
              {paymentStatus && (
                <p className="m-0 th-12">We have started switching you over!</p>
              )}
              <div className="mt-3">
                {paymentStatus && (
                  <>
                    <p className="m-0">Paid</p>
                    <p className="m-0 th-28 th-fw-600 pr-2">
                      ₹ {totalPrice + gst}
                    </p>
                  </>
                )}

                <p className="text-center th-12">
                  {format("Do MMMM YYYY, h:mm a")}
                </p>
              </div>
            </div>
            {paymentStatus ? (
              <>
                {invoiceLink && (
                  <a href={invoiceLink} target="__blank">
                    <Button icon={<LinkOutlined />} className="w-100 mb-2">
                      Open Invoice
                    </Button>
                  </a>
                )}
                <Button onClick={onClose} type="primary" className="w-100">
                  Close
                </Button>
              </>
            ) : (
              <Button onClick={retryPayment} type="primary" className="w-100">
                Retry
              </Button>
            )}
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default End;
