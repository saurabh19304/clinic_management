import React from "react";
import { useNavigate } from "react-router-dom";
import TransactionIcon from "../../assest/images/dashboard/transaction-icon.svg";
import SubscriptionIcon from "../../assest/images/dashboard/transaction-subscription.svg";
import IncomingIcon from "../../assest/images/dashboard/transaction-incoming.svg";
import OutgoingIcon from "../../assest/images/dashboard/transaction-outgoing.svg";

const iconsColorsMapping = {
  Refund: {
    icon: OutgoingIcon,
    color: "#D80808",
  },
  Payment: {
    icon: IncomingIcon,
    color: "green",
  },
  Subscription: {
    icon: SubscriptionIcon,
    color: "green",
  },
};

const TransactionsCard = ({ transactionData }) => {
  const navigate = useNavigate();

  return (
    <div className="shadow-sm px-3 py-3 th-br-20 detail-card h-100">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center">
          <img
            className="mr-2"
            src={TransactionIcon}
            height={18}
            alt="Transaction Icon"
          />
          <p className="m-0 th-18 th-fw-500">Transaction History</p>
        </div>
        <button
          type="button"
          className="btn btn-link p-0"
          onClick={() => navigate("/billing")}
          aria-label="View full transaction history"
        >
          See All
        </button>
      </div>

      <div className="mt-3">
        {transactionData?.map(
          ({ order_id, date, amount, is_refund, is_subscription }, index) => {
            const transactionType = is_subscription
              ? "Subscription"
              : is_refund
              ? "Refund"
              : "Payment";
            const { icon, color } = iconsColorsMapping[transactionType] || {};

            return (
              <div className="d-flex justify-content-between mb-2" key={index}>
                <div className="d-flex align-items-start" style={{ gap: "5px" }}>
                  <img src={icon} height={25} alt={transactionType} />
                  <div>
                    <div className="th-fw-500">
                      {transactionType} - {order_id}
                    </div>
                    <div className="th-text-hint">{date}</div>
                  </div>
                </div>

                <div style={{ color }}>
                  {is_subscription ? "" : is_refund ? "-" : "+"}
                  {"\u20B9"}
                  {Math.abs(Number(amount))}
                </div>
              </div>
            );
          }
        )}
      </div>
    </div>
  );
};

export default TransactionsCard;
