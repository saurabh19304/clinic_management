import ReactDOMServer from "react-dom/server";
import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";

function printPrescription({
  appointment_number,
  patient,
  prescriptionDetails,
  date,
  prescriptionLayout,
  layoutMargin,
  selectedDoctorDetails,
  selectedBranchDetails,
  prescriptionFormat,
  layoutLogo,
  pageSize,
  submitFunction,
}) {
  const newWindow = window.open("", "_blank");
  newWindow.document.write(`
<html>
  <head>
    <title>Print Window</title>
    <link rel="stylesheet" type="text/css" href="./PrescriptionPreview/index.css">
    <style>
      /* Apply print-specific styles here */
      @page {
        size: ${pageSize};
      }                      
      @media print {
        body {
          background-color: white;
        }
        .container{
          /* border: 1px solid black; */
              width: 100%;
              /* height: 100vh; */
      
      font-family: 'Inter', sans-serif;
            }
            .image-table {
          border-collapse: collapse;
          width: 100%;
          padding: 5%;
        }
      
        .image-table tr td {
          padding: 10px;
          text-align: -webkit-right;
          vertical-align: bottom;
        }
      
        .image-table tr td img {
          display: block;
          height: 100px;
          src:url(https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png);
        }
      
        .image-table tr td h1{
            padding: 0;
            margin: 0;
        }

        .th-layout-margin{
          margin-top: ${layoutMargin}cm;
        }
      
        .bill-to-table{
            width: 100%;
            border: 1;
        }
      
        .all-border{
          border: 1px solid black;
        }
      
        .no-border{
          border: none;
        }
      
        .left-border{
          border-left: 1px solid black;
        }
      
        .right-border{
          border-right: 1px solid black;
        }
      
        .bottom-border{
          border-bottom: 1px solid black;
        }
      
        .top-border{
          border-top: 1px solid black;
        }
      
        .no-left-border{
          border-left: none;
        }
      
        .no-right-border{
          border-right: none;
        }
      
        .no-top-border{
          border-top: none;
        }
      
        .no-bottom-border{
          border-bottom: none;
        }
      
        p{
          margin-top: 0.5rem !important;
          margin: 0px;
          font-size: 14px !important;
        }
      
        .p-1{
          padding: 0.3rem !important;
          padding-right: 1.5rem !important;
        }
      
        .bg-color{
          background: #f4f4f4;
        }
      
        @media print {
          .bg-color{
          background: white;
        }
      
        }
      
        .th-red-line{
        /* margin-top: 20px; */
        background-color: #FE0000;
        height: 1.5px;
      }
      .th-blue-line{
        /* margin-bottom: 20px; */
        background-color: #01549A;
        height: 3px;
      }
      
      .th-black-line{
        margin-top: 15px;
        margin-bottom: 15px;
        background-color: #ABABAB;
        height: 2px;
      }
      }
    </style>
  </head>
  <body>
    <!-- Add the content you want to print here -->
    ${ReactDOMServer.renderToString(
      <PrescriptionPreview
        appointment_number={appointment_number}
        layoutMargin={layoutMargin}
        patient={patient}
        doctor={selectedDoctorDetails}
        vitalSigns={prescriptionDetails?.vital_sign}
        diagnosis={prescriptionDetails?.diagnosis}
        summary={prescriptionDetails?.summary}
        prescription={prescriptionDetails?.prescription ?? []}
        clinicDetails={selectedBranchDetails}
        selectedFormat={prescriptionFormat}
        instruction={prescriptionDetails?.instruction}
        tests={prescriptionDetails?.lab_test?.map((e) => e.name)}
        investigations={prescriptionDetails?.investigations || []}
        revisit={prescriptionDetails?.next_follow_up || "No Follow Up"}
        advice={prescriptionDetails?.advice}
        findings={prescriptionDetails?.findings}
        observations={prescriptionDetails?.observations}
        symptoms={prescriptionDetails?.symptoms}
        date={date}
        image={
          layoutLogo ??
          `https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`
        }
        layout={prescriptionLayout}
      />
    )}
  </body>
</html>
`);
  newWindow.document.close();
  setTimeout(() => {
    newWindow.print();
    newWindow.close();
    if (submitFunction) {
      submitFunction();
    }
  }, 200);
}

export default printPrescription;
