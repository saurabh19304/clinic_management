import React, { useRef, useEffect } from "react";

import { Button } from "antd";
import { useData } from "../../../../context/data-context";
function PaymentQr() {
  const dataValue = useData();

  return (
    <>
      <h3>Your Payment Qr upload here</h3>
      <div className="qr-code-container" id="my-qrCode"></div>
      <Button type="primary">Download</Button>
    </>
  );
}

export default PaymentQr;
