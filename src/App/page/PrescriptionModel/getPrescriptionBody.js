// import PrescriptionPreview from "./PrescriptionPreview/index";
// import ReactDOMServer from "react-dom/server";
// export default function getPrescriptionBody({
//   appointment_number,
//   patient,
//   prescriptionDetails,
//   date,
//   selectedDoctorDetails,
//   selectedBranchDetails,
//   setting: settings,
// }) {
//   const body = ReactDOMServer.renderToString(
    
//     <PrescriptionPreview
//       appointment_number={appointment_number}
//       patient={patient}
//       doctor={selectedDoctorDetails}
//       vitalSigns={prescriptionDetails?.vital_sign}
//       diagnosis={prescriptionDetails?.diagnosis}
//       summary={prescriptionDetails?.summary}
//       prescription={prescriptionDetails?.prescription ?? []}
//       clinicDetails={selectedBranchDetails}
//       instruction={prescriptionDetails?.instruction}
//       tests={prescriptionDetails?.lab_test?.map((e) => e.name)}
//       investigations={prescriptionDetails?.investigations || []}
//       revisit={prescriptionDetails?.next_follow_up || "No Follow Up"}
//       advice={prescriptionDetails?.advice}
//       findings={prescriptionDetails?.findings}
//       observations={prescriptionDetails?.observations}
//       symptoms={prescriptionDetails?.symptoms}
//       followupNote={prescriptionDetails?.followup_note}
//       medicinalNote={prescriptionDetails.medicinalNote}
//       date={date}
//       {...settings}
//     />
    
//   );
//   console.log('=== RENDERED HTML DEBUG ===');
//   console.log('HTML length:', body.length);
//   console.log('HTML contains FINDINGS:', 'FINDINGS' in body);
//   console.log('HTML contains OBSERVATIONS:', 'OBSERVATIONS' in body);
//   console.log('=== END RENDERED HTML DEBUG ===');
//   const html = `<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Document</title> <style>
//     /* Apply print-specific styles here */
                      
//     img{
//         display: block;
//       }
//       body {
//         background-color: white;
//       }
//       .container{
//         /* border: 1px solid black; */
//             width: 100%;
//             /* height: 100vh; */
    
//     font-family: 'Inter', sans-serif;
//           }
//           .image-table {
//         border-collapse: collapse;
//         width: 100%;
//         padding: 5%;
//       }
    
//       .image-table tr td {
//         padding: 10px;
//         text-align: -webkit-right;
//         vertical-align: bottom;
//       }
    
//       .image-table tr td img {
//         display: block;
//         height: 100px;
//         src:url(https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png);
//       }
    
//       .image-table tr td h1{
//           padding: 0;
//           margin: 0;
//       }

    
//       .bill-to-table{
//           width: 100%;
//           border: 1;
//       }
    
//       .all-border{
//         border: 1px solid black;
//       }
    
//       .no-border{
//         border: none;
//       }
    
//       .left-border{
//         border-left: 1px solid black;
//       }
    
//       .right-border{
//         border-right: 1px solid black;
//       }
    
//       .bottom-border{
//         border-bottom: 1px solid black;
//       }
    
//       .top-border{
//         border-top: 1px solid black;
//       }
    
//       .no-left-border{
//         border-left: none;
//       }
    
//       .no-right-border{
//         border-right: none;
//       }
    
//       .no-top-border{
//         border-top: none;
//       }
    
//       .no-bottom-border{
//         border-bottom: none;
//       }
    
//       p{
//         margin-top: 0.5rem !important;
//         margin: 0px;
//         font-size: 14px !important;
//       }
    
//       .p-1{
//         padding: 0.3rem !important;
//         padding-right: 1.5rem !important;
//       }
    
//       .bg-color{
//         background: #f4f4f4;
//       }
    
//       @media print {
//         .bg-color{
//         background: white;
//       }
    
//       }
    
//       .th-red-line{
//       /* margin-top: 20px; */
//       background-color: #FE0000;
//       height: 1.5px;
//     }
//     .th-blue-line{
//       /* margin-bottom: 20px; */
//       background-color: #01549A;
//       height: 3px;
//     }
    
//     .th-black-line{
//       margin-top: 15px;
//       margin-bottom: 15px;
//       background-color: #ABABAB;
//       height: 2px;
//     }

//     .text-right{
//       text-align: right;
//     }
//   </style></head><body>${body}</body></html>`;

//   return html;
// }


import PrescriptionPreview from "./PrescriptionPreview/index";
import ReactDOMServer from "react-dom/server";

export default function getPrescriptionBody({
  appointment_number,
  patient,
  prescriptionDetails,
  date,
  selectedDoctorDetails,
  selectedBranchDetails,
  setting: settings,
}) {
  // Debug logs for findings and observations
  console.log('=== PRESCRIPTION DETAILS DEBUG ===');
  console.log('Full prescriptionDetails:', prescriptionDetails);
  console.log('Findings data:', prescriptionDetails?.findings);
  console.log('Findings type:', typeof prescriptionDetails?.findings);
  console.log('Findings is array:', Array.isArray(prescriptionDetails?.findings));
  console.log('Observations data:', prescriptionDetails?.observations);
  console.log('Observations type:', typeof prescriptionDetails?.observations);
  console.log('Observations is array:', Array.isArray(prescriptionDetails?.observations));
  
  // Check if findings/observations exist and have content
  if (prescriptionDetails?.findings) {
    console.log('Findings length:', prescriptionDetails.findings.length);
    console.log('Findings content:', JSON.stringify(prescriptionDetails.findings, null, 2));
  } else {
    console.log('No findings data found');
  }
  
  if (prescriptionDetails?.observations) {
    console.log('Observations length:', prescriptionDetails.observations.length);
    console.log('Observations content:', JSON.stringify(prescriptionDetails.observations, null, 2));
  } else {
    console.log('No observations data found');
  }
  console.log('=== END PRESCRIPTION DETAILS DEBUG ===');

  const body = ReactDOMServer.renderToString(
    <PrescriptionPreview
      appointment_number={appointment_number}
      patient={patient}
      doctor={selectedDoctorDetails}
      vitalSigns={prescriptionDetails?.vital_sign}
      diagnosis={prescriptionDetails?.diagnosis}
      summary={prescriptionDetails?.summary}
      prescription={prescriptionDetails?.prescription ?? []}
      clinicDetails={selectedBranchDetails}
      instruction={prescriptionDetails?.instruction}
      tests={prescriptionDetails?.lab_test?.map((e) => e.name)}
      investigations={prescriptionDetails?.investigations || []}
      revisit={prescriptionDetails?.next_follow_up || "No Follow Up"}
      advice={prescriptionDetails?.advice}
      findings={prescriptionDetails?.findings}
      observations={prescriptionDetails?.observations}
      symptoms={prescriptionDetails?.symptoms}
      followupNote={prescriptionDetails?.followup_note}
      medicinalNote={prescriptionDetails.medicinalNote}
      date={date}
      {...settings}
    />
  );
  
  console.log('=== RENDERED HTML DEBUG ===');
  console.log('HTML length:', body.length);
  console.log('HTML contains FINDINGS:', body.includes('FINDINGS'));
  console.log('HTML contains OBSERVATIONS:', body.includes('OBSERVATIONS'));
  console.log('HTML contains findings:', body.includes('findings'));
  console.log('HTML contains observations:', body.includes('observations'));
  
  // More specific checks for the actual content
  if (prescriptionDetails?.findings) {
    const findingsContent = Array.isArray(prescriptionDetails.findings) 
      ? prescriptionDetails.findings.join(' ') 
      : String(prescriptionDetails.findings);
    console.log('HTML contains actual findings content:', body.includes(findingsContent.substring(0, 20)));
  }
  
  if (prescriptionDetails?.observations) {
    const observationsContent = Array.isArray(prescriptionDetails.observations) 
      ? prescriptionDetails.observations.join(' ') 
      : String(prescriptionDetails.observations);
    console.log('HTML contains actual observations content:', body.includes(observationsContent.substring(0, 20)));
  }
  
  console.log('=== END RENDERED HTML DEBUG ===');

  const html = `<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Document</title> <style>
    /* Apply print-specific styles here */
                      
    img{
        display: block;
      }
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

    .text-right{
      text-align: right;
    }
  </style></head><body>${body}</body></html>`;

  return html;
}