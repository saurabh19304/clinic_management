// import dayjs from "dayjs";
// import jsPDF from "jspdf";
// import "jspdf-autotable";
// import generateQR from "./generateQr";
// const logo =

// const generateInvoice = (


//   subscriptionInvoice = false


//   const doc = new jsPDF();


//   function addWrappedText(text, x, y, maxWidth, lineHeight) {
//     const lines = doc.splitTextToSize(text, maxWidth);
//     for (let i = 0; i < lines.length; i++) {
//       doc.text(lines[i], x, y + i * lineHeight);
//     }
//     return lines.length;
//   }

//   async function addHeader() {

//     doc.setFontSize(14);
//     doc.setFont("helvetica", "bold");
//     doc.text("Tax invoice/Bill of Supply/Cash memo", 10, 15);

//     if (qrCodeDataUrl) {
//       doc.addImage(qrCodeDataUrl, "PNG", 132, 5, 17.5, 17.5);
//     }


//     doc.setFontSize(10);
//     doc.setFont("helvetica", "normal");
//     doc.text(`Invoice No. #${details?.invoiceNo}`, 150, 10);
//     doc.text(`Invoice Date. ${details?.invoiceDate}`, 150, 15);

//     if (!subscriptionInvoice) {
//       doc.text(
//         `Invoice Details. WELL-${details?.patientDetails?.patientId}`,



//     }


//     doc.setDrawColor(0);
//     doc.setLineWidth(0.1);
//     doc.line(10, 25, doc.internal.pageSize.width - 10, 25);
//   }


//   function addFooter() {
//     let footerY = doc.internal.pageSize.height - 15;


//     doc.setFont("helvetica", "normal");
//     doc.setFontSize(8);
//     doc.setTextColor(100); // Set to a dark gray color
//     doc.text(






//     doc.setFont("helvetica", "normal");
//     doc.setFontSize(8);
//     doc.setTextColor(100); // Set to black
//     doc.text("Powered by Welldone", doc.internal.pageSize.width - 10, footerY, {
//       align: "right",
//     });



//     let logoWidth = 50;
//     let logoHeight = 20;
//     let logoX = doc.internal.pageSize.width - 32 - logoWidth / 2;
//     let logoY = footerY - 25;
//     const image = logo;


//     doc.addImage(image, "PNG", logoX, logoY, logoWidth, logoHeight);


//     doc.setTextColor(0);
//   }


//   addHeader();

//   let topY = 35;

//   doc.setFontSize(10);
//   doc.setFont("helvetica", "bold");
//   doc.text("Doctor & Clinic/Hospital Details:", 10, topY);
//   doc.setFont("helvetica", "normal");

//   let yPos = topY;

//     addWrappedText(
//       `${details.clinicDetails.doctorName}\n${details?.clinicDetails?.clinicNameShort}\n${details.clinicDetails.clinicAddress}\nPAN: ${details.clinicDetails.clinicPan}\nGST: ${details.clinicDetails.clinicGst}`,






//   let rightYPos = topY;
//   if (!subscriptionInvoice) {

//     doc.setFont("helvetica", "bold");
//     doc.text("Patient & Billing Details:", 110, 35);
//     doc.setFont("helvetica", "normal");

//       addWrappedText(
//         `${details.patientDetails.name} (${details.patientDetails.age}/${details.patientDetails.gender})\n${details.patientDetails.address}`,






//     yPos = Math.max(yPos, rightYPos) + 5;
//     doc.setFont("helvetica", "bold");
//     doc.text("Appointment Details:", 10, yPos);
//     doc.setFont("helvetica", "normal");


//       addWrappedText(

//           details.appointmentDetails.appointmentNumber
//         }\nOPD No.: ${details.appointmentDetails.opdNumber}\nBooked on: ${dayjs(
//           details.appointmentDetails.bookedDate
//         ).format("Do MMM, YYYY, HH:mm:ss")}\nAppointment Date: ${
//           details.appointmentDetails.appointmentDate
//         }`,





//   }



//   const tableData = [
//     [









//     ],
//     ...details.servicesPaid.map((service, index) => [
//       service.serialNo.toString(),
//       service.isCancelled
//         ? `${service.description} (Cancelled)`

//       service.qty.toString(),
//       service.perUnitCost,
//       service.dicount,
//       service.netAmount,
//       service.gst,
//       service.taxAmount,
//       service.isCancelled ? `-${service.totalAmount}` : service.totalAmount,
//     ]),
//   ];

//   doc.autoTable({
//     startY: yPos + 5,
//     head: [tableData[0]],
//     body: tableData.slice(1),
//     theme: "grid",
//     headStyles: {
//       fillColor: [1, 84, 154],
//       textColor: [255, 255, 255],
//       fontStyle: "bold",
//       halign: "center",
//       valign: "middle",
//     },
//     styles: {
//       fontSize: 8,
//       cellPadding: 2,
//       valign: "top",
//     },
//     columnStyles: {
//       0: { cellWidth: 10, halign: "center" },
//       1: { cellWidth: 50, halign: "left" },
//       2: { cellWidth: 10, halign: "center" },
//       3: { cellWidth: 20, halign: "right" },
//       4: { cellWidth: 20, halign: "right" },
//       5: { cellWidth: 20, halign: "right" },
//       6: { cellWidth: 15, halign: "center" },
//       7: { cellWidth: 20, halign: "right" },
//       8: { cellWidth: 25, halign: "right" },
//     },
//     margin: { left: 10, right: 10 },



//     //   }


//     //     const service = details.servicesPaid[data.row.index];

//     //       data.cell.styles.textColor = [255, 0, 0]; // Red color for cancelled items

//     //     }
//     //   }
//     // },
//     didDrawPage: function (data) {
//       addHeader();
//       addFooter();
//     },
//   });


//   let finalY = doc.autoTable.previous.finalY;
//   doc.setFontSize(9);
//   doc.setFont("helvetica", "bold");

//   const totalTaxAmount = details.servicesPaid



//   const totalAmount = details.servicesPaid





//   doc.autoTable({
//     startY: finalY + 0.2,
//     body: [["Total:", totalTaxAmount, totalAmount]],
//     theme: "grid",
//     styles: {
//       fontSize: 9,
//       fontStyle: "bold",
//       cellPadding: 2,
//     },
//     columnStyles: {
//       0: { cellWidth: 145, halign: "right" },
//       1: { cellWidth: 20, halign: "right" },
//       2: { cellWidth: 25, halign: "right" },
//     },
//     margin: { left: 10, right: 10 },
//     didParseCell: function (data) {
//       if (data.column.index > 0) {
//         data.cell.text = data.cell.raw.padStart(7, " ");
//       }
//     },
//     didDrawCell: (data) => {

//       if (data.section === "body") {
//         doc.setDrawColor(255);
//         doc.line(
//           data.cell.x,
//           data.cell.y,
//           data.cell.x + data.cell.width,
//           data.cell.y

//       }
//     },
//   });

//   finalY = doc.autoTable.previous.finalY;
















//   //   `Amount in Words : ${numberToWords(parseFloat(totalAmount))} only`,




//   finalY = doc.autoTable.previous.finalY;


//   doc.setFontSize(9);
//   doc.setFont("helvetica", "normal");
//   doc.setDrawColor(220, 220, 220);
//   doc.setLineWidth(0.2);

//   doc.line(10, finalY + 0.2, 10, finalY + 10.2); // Left side
//   doc.line(10, finalY + 10.2, doc.internal.pageSize.width - 10, finalY + 10.2); // Bottom side
//   doc.line(
//     doc.internal.pageSize.width - 10,

//     doc.internal.pageSize.width - 10,


//   doc.text(
//     `Amount in Words : ${numberToWords(Math.floor(Number(totalAmount)))} only`,






//   doc.line(10, finalY + 0.2, 10, finalY + 40); // Left side
//   doc.line(10, finalY + 40, doc.internal.pageSize.width - 10, finalY + 40); // Bottom side
//   doc.line(
//     doc.internal.pageSize.width - 10,

//     doc.internal.pageSize.width - 10,


//   let signatureY = finalY + 2;
//   doc.setFontSize(10);
//   doc.setFont("helvetica", "bold");
//   doc.text(`${details?.clinicDetails?.clinicName}`, 197, signatureY + 15, {
//     align: "right",
//   });
//   doc.setFontSize(9);
//   doc.text("Authorized Signatory", 197, signatureY + 35, {
//     align: "right",
//   });


//   addFooter();

//   return doc.output("blob");
// };


// function numberToWords(number) {
//   const ones = [










//   ];
//   const tens = [










//   ];
//   const teens = [










//   ];

//   function convertLessThanOneThousand(n) {
//     if (n === 0) return "";
//     if (n < 10) return ones[n];
//     if (n < 20) return teens[n - 10];
//     const digit = n % 10;
//     if (n < 100) {
//       return tens[Math.floor(n / 10)] + (digit ? "-" + ones[digit] : "");
//     }
//     return (
//       ones[Math.floor(n / 100)] +



//   }

//   if (number === 0) return "zero";

//   const snumber = number.toString();
//   const billions = Math.floor(number / 1000000000);
//   const millions = Math.floor((number % 1000000000) / 1000000);
//   const thousands = Math.floor((number % 1000000) / 1000);
//   const remainder = number % 1000;

//   let result = "";
//   if (billions) result += convertLessThanOneThousand(billions) + " billion ";
//   if (millions) result += convertLessThanOneThousand(millions) + " million ";
//   if (thousands) result += convertLessThanOneThousand(thousands) + " thousand ";
//   if (remainder) result += convertLessThanOneThousand(remainder);

//   return result.trim().charAt(0).toUpperCase() + result.trim().slice(1);
// }

// export default generateInvoice;










import dayjs from "dayjs";
import jsPDF from "jspdf";
import "jspdf-autotable";
import generateQR from "./generateQr";
const logo =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAfQAAAH0CAYAAADL1t+KAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAEz2lUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSfvu78nIGlkPSdXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQnPz4KPHg6eG1wbWV0YSB4bWxuczp4PSdhZG9iZTpuczptZXRhLyc+CjxyZGY6UkRGIHhtbG5zOnJkZj0naHR0cDovL3d3dy53My5vcmcvMTk5OS8wMi8yMi1yZGYtc3ludGF4LW5zIyc+CgogPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9JycKICB4bWxuczpBdHRyaWI9J2h0dHA6Ly9ucy5hdHRyaWJ1dGlvbi5jb20vYWRzLzEuMC8nPgogIDxBdHRyaWI6QWRzPgogICA8cmRmOlNlcT4KICAgIDxyZGY6bGkgcmRmOnBhcnNlVHlwZT0nUmVzb3VyY2UnPgogICAgIDxBdHRyaWI6Q3JlYXRlZD4yMDI1LTA3LTA1PC9BdHRyaWI6Q3JlYXRlZD4KICAgICA8QXR0cmliOkV4dElkPjA3MjQzMWEwLThhYmYtNGQxYi1hMmYwLTgxMmQwMDFkODVmYjwvQXR0cmliOkV4dElkPgogICAgIDxBdHRyaWI6RmJJZD41MjUyNjU5MTQxNzk1ODA8L0F0dHJpYjpGYklkPgogICAgIDxBdHRyaWI6VG91Y2hUeXBlPjI8L0F0dHJpYjpUb3VjaFR5cGU+CiAgICA8L3JkZjpsaT4KICAgPC9yZGY6U2VxPgogIDwvQXR0cmliOkFkcz4KIDwvcmRmOkRlc2NyaXB0aW9uPgoKIDxyZGY6RGVzY3JpcHRpb24gcmRmOmFib3V0PScnCiAgeG1sbnM6ZGM9J2h0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvJz4KICA8ZGM6dGl0bGU+CiAgIDxyZGY6QWx0PgogICAgPHJkZjpsaSB4bWw6bGFuZz0neC1kZWZhdWx0Jz5XZWxsZG9uZSBIZWFsdGggLSAxPC9yZGY6bGk+CiAgIDwvcmRmOkFsdD4KICA8L2RjOnRpdGxlPgogPC9yZGY6RGVzY3JpcHRpb24+CgogPHJkZjpEZXNjcmlwdGlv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zE6Kwo/PT8WxxbNx28g+Zl8/yNsNaxdOxpaXp2PK0Ajh2rOzowOmDY/A/r/Nwie/vREuTg7oE+yNGweFCa+1fJf1m+vMMSjcD/v/djtenD0cQZI3OcxfT9crlcHA/IlEtpZTUouDZ8qQU1KLosoGNDRrodMb4OnmBH9PV/QL80F87wAkRgdLZ36TVdXQgp0ZxTiWX4ny2mZUN7bAx90FoX7uGNDDF1OGRsDP08Wm1+wKaq0eB86WYl92KYoqGlDV0AKVSoVAL1cEerthUC8/JMeEIkThKW+JjGFAJyIiUgBOuRMRESkAAzoREZECMKATEREpAAM6ERGRAjCgExERKQADOhERkQIwoBMRESkAAzoREZECMKATEREpAAM6ERGRAjCgExERKQADOhERkQIwoBMRESkAAzoREZECMKATEREpAAM6ERGRAjCgExERKQADOhERkQIwoBMRESkAAzoREZECMKATEREpAAM6ERGRAjCgExERKQADOhERkQIwoBMRESkAAzoREZECMKATEREpAAM6ERGRAjCgExERKQADOhERkQIwoBMRESkAAzoREZECMKATEREpAAM6ERGRAjCgExERKQADOhERkQIwoBMRESkAAzoREZECMKATEREpwP8DcjB769otiu0AAAAASUVORK5CYII=";
const generateInvoice = (
  details,
  qrCodeDataUrl,
  subscriptionInvoice = false
) => {
  const doc = new jsPDF();

  function addWrappedText(text, x, y, maxWidth, lineHeight) {
    const lines = doc.splitTextToSize(text, maxWidth);
    for (let i = 0; i < lines.length; i++) {
      doc.text(lines[i], x, y + i * lineHeight);
    }
    return lines.length;
  }
  async function addHeader() {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Tax invoice/Bill of Supply/Cash memo", 10, 15);

    if (qrCodeDataUrl) {
      doc.addImage(qrCodeDataUrl, "PNG", 132, 5, 17.5, 17.5);
    }

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Invoice No. #${details?.invoiceNo}`, 150, 10);
    doc.text(`Invoice Date. ${details?.invoiceDate}`, 150, 15);

    if (!subscriptionInvoice) {
      doc.text(
        `Invoice Details. WELL-${details?.patientDetails?.patientId}`,
        150,
        20
      );
    }

    doc.setDrawColor(0);
    doc.setLineWidth(0.1);
    doc.line(10, 25, doc.internal.pageSize.width - 10, 25);
  }

  function addFooter() {
    let footerY = doc.internal.pageSize.height - 15;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100); // Set to a dark gray color
    doc.text(
      "Please note that this invoice is not a demand for payment",
      10,
      footerY
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text("Powered by Welldone", doc.internal.pageSize.width - 10, footerY, {
      align: "right",
    });

    let logoWidth = 40;
    let logoHeight = 20;
    let logoX = doc.internal.pageSize.width - 32 - logoWidth / 2;
    let logoY = footerY - 25;
    const image = logo;
    doc.addImage(image, "PNG", logoX, logoY, logoWidth, logoHeight);

    doc.setTextColor(0);
  }

  addHeader();

  let topY = 35;
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Doctor & Clinic/Hospital Details:", 10, topY);
  doc.setFont("helvetica", "normal");
  topY += 5;
  let yPos = topY;
  yPos +=
    addWrappedText(
      `${details.clinicDetails.doctorName}\n${details?.clinicDetails?.clinicNameShort}\n${details.clinicDetails.clinicAddress}\nPAN: ${details.clinicDetails.clinicPan}\nGST: ${details.clinicDetails.clinicGst}`,
      10,
      yPos,
      90,
      5
    ) * 5;

  let rightYPos = topY;
  if (!subscriptionInvoice) {
    doc.setFont("helvetica", "bold");
    doc.text("Patient & Billing Details:", 110, 35);
    doc.setFont("helvetica", "normal");
    rightYPos +=
      addWrappedText(
        `${details.patientDetails.name} (${details.patientDetails.age}/${details.patientDetails.gender})\n${details.patientDetails.address}`,
        110,
        rightYPos,
        90,
        5
      ) * 5;
    yPos = Math.max(yPos, rightYPos) + 5;
    doc.setFont("helvetica", "bold");
    doc.text("Appointment Details:", 10, yPos);
    doc.setFont("helvetica", "normal");
    yPos += 5;
    yPos +=
      addWrappedText(
        `Appointment No.: ${
          details.appointmentDetails.appointmentNumber
        }\nOPD No.: ${details.appointmentDetails.opdNumber}\nBooked on: ${dayjs(
          details.appointmentDetails.bookedDate
        ).format("Do MMM, YYYY, HH:mm:ss")}\nAppointment Date: ${
          details.appointmentDetails.appointmentDate
        }`,
        10,
        yPos,
        180,
        5
      ) * 5;
  }

  const tableData = [
    [
      "S.\nNo",
      "Description",
      "Qty",
      "Unit\nCost",
      "Discount",
      "Net\nAmount",
      "GST",
      "Tax\nAmount",
      "Total\nAmount",
    ],
    ...details.servicesPaid.map((service, index) => [
      service.serialNo.toString(),
      service.isCancelled
        ? `${service.description} (Cancelled)`
        : service.description,
      service.qty.toString(),
      service.perUnitCost,
      service.dicount,
      service.netAmount,
      service.gst,
      service.taxAmount,
      service.isCancelled ? `-${service.totalAmount}` : service.totalAmount,
    ]),
  ];

  doc.autoTable({
    startY: yPos + 5,
    head: [tableData[0]],
    body: tableData.slice(1),
    theme: "grid",
    headStyles: {
      fillColor: [1, 84, 154],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      valign: "middle",
    },
    styles: {
      fontSize: 8,
      cellPadding: 2,
      valign: "top",
    },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 50, halign: "left" },
      2: { cellWidth: 10, halign: "center" },
      3: { cellWidth: 20, halign: "right" },
      4: { cellWidth: 20, halign: "right" },
      5: { cellWidth: 20, halign: "right" },
      6: { cellWidth: 15, halign: "center" },
      7: { cellWidth: 20, halign: "right" },
      8: { cellWidth: 25, halign: "right" },
    },
    margin: { left: 10, right: 10 },
    // didParseCell: function (data) {
    //   if (data.column.index > 2 && data.column.index != 6) {
    //     data.cell.text = data?.cell?.raw?.padStart(7, " ");
    //   }

    //   if (data.section === "body") {
    //     const service = details.servicesPaid[data.row.index];
    //     if (service?.isCancelled === true) {
    //       data.cell.styles.textColor = [255, 0, 0]; // Red color for cancelled items
    //       data.cell.styles.fontStyle = "italic";
    //     }
    //   }
    // },
    didDrawPage: function (data) {
      addHeader();
      addFooter();
    },
  });

  let finalY = doc.autoTable.previous.finalY;
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");

  const totalTaxAmount = details.servicesPaid
    .filter((service) => !service.isCancelled)
    .reduce((sum, service) => sum + parseFloat(service.taxAmount), 0)
    .toFixed(2);
  const totalAmount = details.servicesPaid
    .filter((service) => !service.isCancelled)
    .reduce((sum, service) => sum + parseFloat(service.totalAmount), 0)
    .toFixed(2);

  doc.autoTable({
    startY: finalY + 0.2,
    body: [["Total:", totalTaxAmount, totalAmount]],
    theme: "grid",
    styles: {
      fontSize: 9,
      fontStyle: "bold",
      cellPadding: 2,
    },
    columnStyles: {
      0: { cellWidth: 145, halign: "right" },
      1: { cellWidth: 20, halign: "right" },
      2: { cellWidth: 25, halign: "right" },
    },
    margin: { left: 10, right: 10 },
    didParseCell: function (data) {
      if (data.column.index > 0) {
        data.cell.text = data.cell.raw.padStart(7, " ");
      }
    },
    didDrawCell: (data) => {
      if (data.section === "body") {
        doc.setDrawColor(255);
        doc.line(
          data.cell.x,
          data.cell.y,
          data.cell.x + data.cell.width,
          data.cell.y
        );
      }
    },
  });

  finalY = doc.autoTable.previous.finalY;


  // doc.setFontSize(9);
  // doc.setFont("helvetica", "normal");
  // doc.setDrawColor(220, 220, 220);
  // doc.setLineWidth(0.2);

  // doc.line(10, finalY + 0.2, 10, finalY + 10.2); // Left side
  // doc.line(10, finalY + 10.2, doc.internal.pageSize.width - 10, finalY + 10.2); // Bottom side
  // doc.line(
  //   doc.internal.pageSize.width - 10,

  //   doc.internal.pageSize.width - 10,


  // doc.text(
  //   `Amount in Words : ${numberToWords(parseFloat(totalAmount))} only`,




  finalY = doc.autoTable.previous.finalY;

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.2);
  doc.line(10, finalY + 0.2, 10, finalY + 10.2);
  doc.line(10, finalY + 10.2, doc.internal.pageSize.width - 10, finalY + 10.2);
  doc.line(
    doc.internal.pageSize.width - 10,
    finalY + 0.2,
    doc.internal.pageSize.width - 10,
    finalY + 10.2
  );
  doc.text(
    `Amount in Words : ${numberToWords(Math.floor(Number(totalAmount)))} only`,
    12,
    finalY + 6
  );

  doc.line(10, finalY + 0.2, 10, finalY + 40);
  doc.line(10, finalY + 40, doc.internal.pageSize.width - 10, finalY + 40);
  doc.line(
    doc.internal.pageSize.width - 10,
    finalY + 0.2,
    doc.internal.pageSize.width - 10,
    finalY + 40
  );
  let signatureY = finalY + 2;
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(`${details?.clinicDetails?.clinicName}`, 197, signatureY + 15, {
    align: "right",
  });
  doc.setFontSize(9);
  doc.text("Authorized Signatory", 197, signatureY + 35, {
    align: "right",
  });

  addFooter();

  return doc.output("blob");
};

function numberToWords(number) {
  const ones = [
    "",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
  ];
  const tens = [
    "",
    "",
    "twenty",
    "thirty",
    "forty",
    "fifty",
    "sixty",
    "seventy",
    "eighty",
    "ninety",
  ];
  const teens = [
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
  ];

  function convertLessThanOneThousand(n) {
    if (n === 0) return "";
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    const digit = n % 10;
    if (n < 100) {
      return tens[Math.floor(n / 10)] + (digit ? "-" + ones[digit] : "");
    }
    return (
      ones[Math.floor(n / 100)] +
      " hundred" +
      (n % 100 ? " and " + convertLessThanOneThousand(n % 100) : "")
    );
  }

  if (number === 0) return "zero";

  const snumber = number.toString();
  const billions = Math.floor(number / 1000000000);
  const millions = Math.floor((number % 1000000000) / 1000000);
  const thousands = Math.floor((number % 1000000) / 1000);
  const remainder = number % 1000;

  let result = "";
  if (billions) result += convertLessThanOneThousand(billions) + " billion ";
  if (millions) result += convertLessThanOneThousand(millions) + " million ";
  if (thousands) result += convertLessThanOneThousand(thousands) + " thousand ";
  if (remainder) result += convertLessThanOneThousand(remainder);

  return result.trim().charAt(0).toUpperCase() + result.trim().slice(1);
}

export default generateInvoice;

