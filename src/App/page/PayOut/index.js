import React, { useRef, useEffect } from "react";

import { Tabs } from "antd";
import { Summary } from "../../component/PaymentTabComponents/Summary";
import { StatementView } from "../../component/PaymentTabComponents/StatementView";
import { TransactionView } from "../../component/PaymentTabComponents/TransactionView";
import { AllStatement } from "../../component/PaymentTabComponents/AllStatement";

function PayOut() {

  const tabList = [
    { id: 1, label: "Summary", children: <Summary /> },
    { id: 2, label: "Statement View", children: <StatementView /> },
    { id: 3, label: "Transaction View", children: <TransactionView /> },
    { id: 4, label: "All Statement", children: <AllStatement /> }
  ]

  const items = tabList.map((each, i) => {
    return {
      label: each?.label,
      key: each?.id,
      children: each?.children,
      style:
        i === 0
          ? {
            height: 200,
          }
          : undefined,
    };
  });


  return (
    <React.Fragment>
      <Tabs defaultActiveKey="1" items={items} />
    </React.Fragment>
  );
}

export default PayOut;
