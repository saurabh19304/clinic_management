import React, { useRef, useEffect } from "react";
// import { QRCode } from "antd";

// import QrIcon from "../../assest/images/favIcon.png";
import QrIcon from "../../../assest/images/favIcon.png";

import QRCode from "qrcode.react";
import { Button } from "antd";
import { useData } from "../../../../context/data-context";
function DoctorQr() {
  const dataValue = useData();
  console.log(dataValue?.dataState?.selectedBranchDetails?.slug, "datavalue");
  const url = `https://welldonehealth.in/book-appointment?doctor=${dataValue?.dataState?.selectedDoctorDetails?.slug}&branch=${dataValue?.dataState?.selectedBranchDetails?.slug}`;

  const downloadQRCode = () => {
    const canvas = document.querySelector("#my-qrCode canvas");

    if (canvas) {
      const url = canvas.toDataURL();
      const a = document.createElement("a");
      a.download = "QRCode.png";
      a.href = url;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <>
      <h3>Your Doctor Profile Qr</h3>
      <div className="qr-code-container" id="my-qrCode">
        {/* Generate and render the QR code */}
        <QRCode value={url} className="qr-code" />

        {/* Render the icon/image */}
        {/* <img src={QrIcon} alt="Icon" className="icon" /> */}
      </div>
      <Button type="primary" onClick={downloadQRCode}>
        Download
      </Button>
    </>
  );
}

export default DoctorQr;
