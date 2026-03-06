import React from "react";
import { ArrowRightOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import TransactionIcon from "../../assest/images/dashboard/transaction-icon.svg";
import SubscriptionIcon from "../../assest/images/dashboard/transaction-subscription.svg";
import IncomingIcon from "../../assest/images/dashboard/transaction-incoming.svg";
import OutgoingIcon from "../../assest/images/dashboard/transaction-outgoing.svg";

// Mapping icons and colors for each transaction type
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

// TransactionsCard component
const TransactionsCard = ({ transactionData }) => (
  <div className="shadow-sm px-3 py-3 th-br-20 detail-card h-100">
    {/* Transaction History Header */}
    <div className="d-flex align-items-center justify-content-between mb-3">
      <div className="d-flex align-items-center">
        <img className="mr-2" src={TransactionIcon} height={18} alt="Transaction Icon" />
        <p className="m-0 th-18 th-fw-500">Transaction History</p>
      </div>
      <Link to="/billing">
        <div className="th-bg-grey-1 th-br-8 px-3 py-1">
          See All <ArrowRightOutlined />
        </div>
      </Link>
    </div>

    {/* Transaction List */}
    <div className="mt-3">
      {transactionData?.map(({ type, order_id, date, amount, is_refund, is_subscription }, index) => {
        // Determine the transaction type: Subscription, Refund, or Payment
        const transactionType = is_subscription ? 'Subscription' : is_refund ? 'Refund' : 'Payment';
        const { icon, color } = iconsColorsMapping[transactionType] || {};

        return (
          <div className="d-flex justify-content-between mb-2" key={index}>
            {/* Transaction Details */}
            <div className="d-flex align-items-start" style={{ gap: "5px" }}>
              <img src={icon} height={25} alt={transactionType} />
              <div>
                <div className="th-fw-500">{transactionType} - {order_id}</div>
                <div className="th-text-hint">{date}</div>
              </div>
            </div>

            {/* Transaction Amount */}
            <div style={{ color }}>
              {is_subscription ? '' : is_refund ? "-" : "+"} ₹{Math.abs(Number(amount))}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export default TransactionsCard;
