import React from "react";
import TransactionIcon from "../../assest/images/dashboard/transaction-icon.svg";
import SubscriptionIcon from "../../assest/images/dashboard/transaction-subscription.svg";
import IncomingIcon from "../../assest/images/dashboard/transaction-incoming.svg";
import OutgoingIcon from "../../assest/images/dashboard/transaction-outgoing.svg";
const history = [
  {
    type: "Refund",
    description: "Refund - WELL1410920-1",
    date: "Yesterday",
    amount: "-300.00",
    currency: "INR",
    isCredit: false,
  },
  {
    type: "Payment",
    description: "Patient Payment - WELL1410920-1",
    date: "May 27th 2020",
    amount: "+1000.00",
    currency: "INR",
    isCredit: true,
  },
  {
    type: "Payment",
    description: "Patient Payment - WELL1410920-1",
    date: "May 25th 2020",
    amount: "+750.00",
    currency: "INR",
    isCredit: true,
  },
  {
    type: "Refund",
    description: "Refund - WELL1410920-1",
    date: "May 22nd 2020",
    amount: "-40.00",
    currency: "INR",
    isCredit: false,
  },
  {
    type: "Subscription",
    description: "Subscription - Krishana clinic",
    date: "May 22nd 2020",
    amount: "-12.90",
    currency: "INR",
    isCredit: false,
  },
  {
    type: "Refund",
    description: "Refund - WELL1410920-1",
    date: "May 22nd 2020",
    amount: "-120.00",
    currency: "INR",
    isCredit: false,
  },
  {
    type: "Refund",
    description: "Refund - WELL1410920-1",
    date: "May 17th 2020",
    amount: "-7.68",
    currency: "INR",
    isCredit: false,
  },
];
const iconsColorsMapping = {
  Refund: {
    icon: OutgoingIcon,
    color: "#D80808",
  },
  Payment: {
    icon: IncomingIcon,
    color: "#D80808",
  },
  Subscription: {
    icon: SubscriptionIcon,
    color: "green",
  },
};
const TransactionsCard = (transactionData) => {
  
  return (
    <div className="shadow-sm px-3 py-3  th-br-20 detail-card h-100">
      <div className="d-flex align-items-center">
        <img className="mr-2" src={TransactionIcon} height={18} />
        <p className="m-0 th-18 th-fw-500">Transaction History</p>
      </div>
      <div className="mt-3">
        {history?.map(({ type, description, date, amount }) => {
          const color = iconsColorsMapping[type].color,
            icon = iconsColorsMapping[type].icon;
          return (
            <div className="d-flex justify-content-between mb-2">
              <div className="d-flex align-items-start" style={{ gap: "5px" }}>
                <img src={icon} height={25} />
                <div className="">
                  <div className="th-fw-500">{description}</div>
                  <div className="th-text-hint">{date}</div>
                </div>
              </div>
              <div className="" style={{ color: color }}>
                {Number(amount) > 0 ? "+" : "-"}₹{Math.abs(Number(amount))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TransactionsCard;
