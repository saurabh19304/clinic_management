import React from "react";
import DoneIcon from "../../../../assest/images/done-filled.svg";
import FailedIcon from "../../../../assest/images/failed_filled.svg";
import dayjs from "dayjs";
import { Button } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import generateInvoiceNo from "../../../../utils/generateInvoiceNo";
import { useData } from "../../../../../context/data-context";
import generateInvoice from "../../../../utils/generateInvoice";
import generateQR from "../../../../utils/generateQr";
const End = ({
  totalPrice,
  onClose,
  paymentStatus = true,
  retryPayment,
  selectedPlan,
}) => {
  const data = useData()?.dataState;
  const { selectedBranchDetails, selectedDoctorDetails } = data;
  console.log(data);
  const gst = Number((399 * 0.18).toFixed(2)) ?? 0;
  const downloadInvoice = async () => {
    const details = {
      appointmentDetails: null,
      patientDetails: null,
      clinicDetails: {
        doctorName: null,
        clinicAddress: selectedBranchDetails?.branch,
        clinicPan: "AACCW8633Q",
        clinicGst: "U85100MH2021PTC354141",
        clinicName: selectedBranchDetails?.establishment_name,
        clinicNameShort: null,
      },
      servicesPaid: [
        {
          serialNo: 1,
          description: "Test",
          qty: 1, // Assuming quantity is always 1
          perUnitCost: 399,
          dicount: 0,
          netAmount: 399,
          gst: "18%",
          taxAmount: gst,
          totalAmount: 399 + gst,
          isCancelled: false,
        },
      ],
      invoiceNo: generateInvoiceNo(),
      invoiceDate: dayjs().format("YYYY-MM-DD"),
    };
    // Generate QR code
    const qrLink = `https://welldonehealth.in/`;
    const qrCodeDataUrl = await generateQR(qrLink);
    const pdfBlob = generateInvoice(details, qrCodeDataUrl, true);
    const blobUrl = URL.createObjectURL(pdfBlob);

    // Create a temporary anchor element
    const downloadLink = document.createElement("a");
    downloadLink.href = blobUrl;
    downloadLink.download = `invoice.pdf`;

    // Append the anchor to the body, click it, and remove it
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    // Release the blob URL
    URL.revokeObjectURL(blobUrl);
  };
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
                    <p className="m-0 th-28 th-fw-600 pr-2">₹ {999 + gst}</p>
                  </>
                )}

                <p className="text-center th-12">
                  {dayjs().format("Do MMMM YYYY, h:mm a")}
                </p>
              </div>
            </div>
            {paymentStatus ? (
              <>
                <Button
                  onClick={downloadInvoice}
                  icon={<DownloadOutlined />}
                  className="w-100 mb-2"
                >
                  Invoice
                </Button>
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
