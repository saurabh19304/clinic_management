// import React from "react";
// import "./index.css";
// import QRCode from "react-qr-code";
// import logo from "../../../assest/images/welldone.png";
// import calculateAge from "../../../utils/calculateAge";
// import { mapPatientPrefix } from "../../../utils/constants";
// import { getBMIClassification, calculateBMI } from "../../../utils/calculateBMI";
// function PrescriptionPreview({
//   patient,
//   appointment_number,
//   doctor,
//   vitalSigns,
//   diagnosis,
//   summary,
//   prescription,
//   clinicDetails,
//   format,
//   revisit,
//   tests,
//   instruction,
//   advice,
//   customLayout,
//   topMargin = 0,
//   bottomMargin = 0,
//   symptoms,
//   observation,
//   findings,
//   date,
//   pageSize,
//   fontSize,
//   headerImage,
//   footerImage,
//   showBackground,
//   backgroundGraphics,
//   signature = null,
//   followupNote,
//   isPrint = false,
//   medicinalNote,
//   investigations = [],
// }) {
//   // Helper function to capitalize first letter
//   const capitalizeFirstLetter = (str) => {
//     if (!str) return str;
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };
//   let headingFont = pageSize == "A5" ? `${fontSize - 6}px ` : `${fontSize}px `;
//   let paraFont = pageSize == "A5" ? `${fontSize - 4}px ` : `${fontSize}px `;
//   let tableFont = pageSize == "A5" ? `${fontSize - 6}px ` : `${fontSize}px `;
//   let margins =
//     pageSize == "A5"
//       ? `${fontSize > 14 ? 12 : fontSize - 4}px`
//       : `${fontSize < 14 ? fontSize - 4 : 15}px`;
//   let vitals = Object.keys(vitalSigns)?.map((key) => {
//     if (
//       key == "weight" ||
//       key?.includes("bp") ||
//       key?.includes("by") ||
//       key?.includes("height") ||
//       key?.includes("age") ||
//       !vitalSigns[key]
//     ) {
//       return null;
//     }
    
//     // Special formatting for specific vitals
//     if (key === "spo2") {
//       return `SpO2 : ${vitalSigns[key]}%`;
//     }
//     if (key === "temperature") {
//       return `Temperature : ${vitalSigns[key]}°F`;
//     }
//     if (key === "pulse") {
//       return `Pulse : ${vitalSigns[key]} bpm`;
//     }
//     if (key === "respiratory_rate") {
//       return `Respiratory Rate : ${vitalSigns[key]} breaths/min`;
//     }
//     if (key === "glucose_level") {
//       return `Blood Glucose : ${vitalSigns[key]} mg/dL`;
//     }
//     if (key === "menstrual") {
//       return `Menstrual Cycle : ${vitalSigns[key]}`;
//     }
//     if (key === "blood_group") {
//       return `Blood Group : ${vitalSigns[key]?.toUpperCase()}`;
//     }
//     if(key === "bsa"){
//       return `Bsa : ${vitalSigns[key]} cm`
//     }
//     if(key === "hip"){
//       return `Hip : ${vitalSigns[key]} cm`
//     }
//     if(key === "waist"){
//       return `Waist : ${vitalSigns[key]} cm`
//     }
    
//     return `${key?.split("_")?.join(" ")} : ${vitalSigns[key]}`;
//   });

//   if (vitalSigns?.weight) {
//   vitals.push(`Weight : ${vitalSigns?.weight} ${vitalSigns?.weight_unit || "kg"}`);
// }
//   if (vitalSigns?.high_bp && vitalSigns?.low_bp) {
//     vitals.push(
//       `Blood Pressure : ${vitalSigns?.low_bp}/${vitalSigns?.high_bp} mm/Hg`
//     );
//   }
//   if (vitalSigns?.height) {
//     vitals.push(`Height : ${vitalSigns?.height} ${vitalSigns?.height_unit}`);
//   }
  
//   // Calculate and add BMI if both weight and height are present
//   const currentWeight = vitalSigns?.weight || patient?.weight;
//   const currentHeight = vitalSigns?.height;
//   const heightUnit = vitalSigns?.height_unit || 'feet';
  
//   if (currentWeight && currentHeight) {
//     const bmiValue = calculateBMI(currentWeight, currentHeight, heightUnit);
//     if (bmiValue) {
//       const classification = getBMIClassification(bmiValue);
//       vitals.push(`BMI : ${bmiValue} kg/m² (${classification})`);
//     }
//   }
  
//   vitals = vitals?.filter((vital) => vital);

//   const watermarkStyle = {
//     position: "absolute",
//     top: "50%",
//     left: "50%",
//     transform: "translate(-50%, -50%)",
//     fontSize: "5rem",
//     whiteSpace: "nowrap",
//     pointerEvents: "none",
//     zIndex: 2,
//     opacity: 0.2,
//   };
//   const contentStyle = {
//     position: "relative",
//     zIndex: 1,
//   };
//   const blackLineStyle = {
//     marginTop: "7px",
//     marginBottom: "7px",
//     backgroundColor: "#ABABAB",
//     height: "1px",
//   };
//   return (
//     <div className="container bg-white" id="prescription">
//       {showBackground && (
//         <img
//           src={backgroundGraphics ?? logo}
//           height={200}
//           style={watermarkStyle}
//         />
//       )}
//       <div style={contentStyle}>
//         {customLayout ? (
//           headerImage ? (
//             <img
//               src={headerImage}
//               style={{
//                 height: `${topMargin}cm`,
//                 marginBottom: "10px",
//                 width: "100%",
//               }}
//             />
//           ) : (
//             <div
//               className="w-100"
//               style={{
//                 height: `${topMargin}cm`,
//                 marginBottom: "10px",
//                 background: isPrint ? "#FFFFFF" : "#F0F0F0",
//               }}
//             />
//           )
//         ) : (
//           <>
//             <table className="image-table">
//               <tbody>
//                 <tr>
//                   <td style={{ textAlign: "start" }}>
//                     <div style={{ fontWeight: "600", fontSize: headingFont }}>
//                       Dr.{" "}
//                       {[
//                         doctor?.first_name || "",
//                         doctor?.middle_name || "",
//                         doctor?.last_name || "",
//                       ]
//                         .filter(Boolean)
//                         .join(" ")
//                         .toUpperCase()}
//                     </div>

//                     <div style={{ fontWeight: "500", fontSize: paraFont }}>
//                       {doctor?.practice_specialty__specialty?.toUpperCase()}
//                     </div>
//                     <div style={{ fontWeight: "500", fontSize: paraFont }}>
//                       REG NO : {doctor?.registration_no}
//                     </div>
//                     <div style={{ maxWidth: "400px", fontSize: paraFont }}>
//                       {doctor?.qualification?.toUpperCase()}
//                     </div>
//                   </td>
//                   <td></td>
//                   <td>
//                     {/* <img
//                       loading="eager"
//                       className="th-image-logo"
//                       src={logo}
//                       alt="First Image"
//                       style={{ height: pageSize == "A5" ? "60px" : "100px" }}
//                     /> */}
//                   </td>
//                 </tr>
//               </tbody>
//             </table>
//             <div className="th-blue-line" style={{ marginTop: "0px" }}></div>
//             <div className="th-red-line"></div>
//             <div
//               className="th-blue-line"
//               style={{ marginBottom: "20px" }}
//             ></div>
//           </>
//         )}
//         <div
//           className=""
//           style={{
//             border: "1px solid #4d4d4d",
//             borderRadius: "4px",
//             padding: "5px 0px",
//             // marginTop: customLayout ? "0px" : `${topMargin}cm`,
//           }}
//         >
//           <table
//             className="bill-to-table th-customLayout-margin"
//             style={{
//               width: "100%",
//             }}
//           >
//             <tbody>
//               <tr>
//                 <td
//                   style={{
//                     width: "50%",
//                     paddingLeft: "2%",
//                     verticalAlign: "baseline",
//                   }}
//                 >
//                   <table style={{ width: "100%", borderCollapse: "collapse" }}>
//                     <tbody>
//                       <tr>
//                         <td
//                           style={{
//                             width: "20%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>Reg No.</div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div style={{ fontSize: tableFont }}>
//                             {patient?.appointment__appointment_number ??
//                               appointment_number}
//                           </div>
//                         </td>
//                       </tr>
//                       <tr>
//                         <td
//                           style={{
//                             width: "30%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>Name</div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div
//                             style={{
//                               fontSize: tableFont,
//                               textTransform: "capitalize",
//                               fontweight: "bold",
//                             }}
//                           >
//                             {[
//                               patient?.prefix
//                                 ? mapPatientPrefix[patient?.prefix]
//                                 : "",
//                               patient?.first_name ?? "",
//                               patient?.middle_name ?? "",
//                               patient?.last_name ?? "",
//                             ]?.join(" ")}
//                             {patient?.contact && `(${patient?.contact})`}
//                           </div>
//                         </td>
//                       </tr>
//                       <tr>
//                         <td
//                           style={{
//                             width: "20%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>
//                             {patient?.age && patient?.gender ? "Age / Gender": `${patient?.age ? "Age" : ""}${patient?.gender ? "Gender" : ""}`}
//                           </div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div style={{ fontSize: tableFont }}>
//                             {patient?.age && patient?.gender ?
//                             `${patient.age+" YEARS / "+patient?.gender.toUpperCase()}`
//                             :
//                             `${patient?.age?  patient.age+" YEARS" : ""}${patient?.gender ? patient?.gender.toUpperCase():""}`
//                             }
//                           </div>
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </td>
//                 <td
//                   style={{
//                     width: "50%",
//                     paddingLeft: "2%",
//                     verticalAlign: "baseline",
//                   }}
//                 >
//                   <table style={{ width: "100%", borderCollapse: "collapse" }}>
//                     <tbody>
//                       <tr>
//                         <td
//                           style={{
//                             width: "20%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>Date</div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div style={{ fontSize: tableFont }}>{date}</div>
//                         </td>
//                       </tr>
//                       {vitalSigns?.referred_by && (
//                         <tr>
//                           <td
//                             style={{
//                               width: "20%",
//                               textAlign: "start",
//                               marginTop: "1rem",
//                             }}
//                           >
//                             <div style={{ fontSize: tableFont }}>
//                               Referred By
//                             </div>
//                           </td>
//                           <td style={{ width: "5%" }}>
//                             <div style={{ fontSize: tableFont }}>:</div>
//                           </td>
//                           <td style={{ textAlign: "start" }}>
//                             <div style={{ fontSize: tableFont }}>
//                               {vitalSigns?.referred_by}
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                       {(patient?.weight || vitalSigns?.weight) && (
//                         <tr>
//                           <td
//                             style={{
//                               width: "30%",
//                               textAlign: "start",
//                               marginTop: "1rem",
//                             }}
//                           >
//                             <div style={{ fontSize: tableFont }}>Weight</div>
//                           </td>
//                           <td style={{ width: "5%" }}>
//                             <div style={{ fontSize: tableFont }}>:</div>
//                           </td>
//                           <td style={{ textAlign: "start" }}>
//                             <div style={{ fontSize: tableFont }}>
//                               {vitalSigns?.weight ?? patient?.weight} {vitalSigns?.weight_unit || "kg"}
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </td>
//               </tr>
//             </tbody>
//           </table>
//         </div>
//         {vitals?.length > 0 && (
//           <>
//             <div style={{ paddingLeft: "5px", marginBottom: "-5px" }}>
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 VITALS :
//               </span>{" "}
//               <span
//                 style={{
//                   marginLeft: "10px",
//                   fontSize: paraFont,
//                   textTransform: "capitalize",
//                 }}
//               >
//                 {vitals?.length > 0 ? vitals?.join(", ") : "N/A"}
//               </span>
//             </div>
//           </>
//         )}
//         {symptoms?.length > 0 && (
//           <>
//             {vitals?.length > 0 && <div style={blackLineStyle}></div>}
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: vitals?.length > 0 ? "-5px" : 0,
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 SYMPTOMS :
//               </span>{" "}
//               <span
//                 style={{
//                   marginLeft: "10px",
//                   fontSize: paraFont,
//                 }}
//               >
//                 {symptoms?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
//         {observation?.length > 0 && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 FINDINGS :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {observation?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
//         {observation?.length > 0 && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 OBSERVATIONS :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {observation?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
//         {diagnosis?.length > 0 && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 DIAGNOSIS :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {diagnosis?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
//         {summary?.length > 0 && (
//           <>
//             {" "}
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 SUMMARY :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {summary?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
//         <div style={blackLineStyle}></div>
//         <img
//           src="https://cdn-icons-png.flaticon.com/128/100/100504.png"
//           height={pageSize == "A5" ? 15 : 20}
//           style={{ marginBottom: "5px" }}
//         />
//         <table
//           className="bg-color"
//           style={{
//             width: "100%",
//             paddingLeft: "5px",
//             background: "#f4f4f4",
//           }}
//         >
//           <tbody>
//             <tr>
//               <td
//                 style={{ width: "5%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 No.
//               </td>
//               <td
//                 style={{ width: "30%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 Drug name
//               </td>

//               <td
//                 style={{ width: "30%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 Instruction
//               </td>
//               <td
//                 style={{ width: "15%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 Days
//               </td>
//             </tr>
//           </tbody>
//         </table>

//         <table
//           style={{
//             width: "100%",
//             paddingLeft: "5px",
//             borderSpacing: "0 7px",
//             // borderCollapse: "separate",
//             borderCollapse: "collapse",
//           }}
//           border={1}
//         >
//           <tbody>
//             {prescription?.map((each, index) => (
//               <tr key={index}>
//                 <td
//                   style={{
//                     width: "5%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   {index + 1}
//                 </td>
//                 <td
//                   style={{
//                     width: "30%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   <div style={{ fontWeight: 600 }}>
//                     {each.type && each.drug_name ?
//                       each?.type?.toUpperCase()+"."+each?.drug_name?.toUpperCase().replace(each?.type?.toUpperCase(),"" ) 
//                       : each?.drug_name?.toUpperCase()
//                     }
//                   </div>
//                   <div style={{ fontSize: "8px", maxWidth: "200px" }}>
//                     {each?.composition_name
//                       ? each?.composition_name?.length > 40
//                         ? ""
//                         : each?.composition_name?.toUpperCase()
//                       : ""}
//                   </div>
//                 </td>

//                 <td
//                   style={{
//                     width: "30%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   <div style={{ fontSize: paraFont }}>
//                     {each?.route_obj?.title}
//                     <b> {each?.number_of_tablets} </b>
//                     {each?.route_obj?.description}
//                   </div>
//                   {each?.frequency_obj?.title || each?.Intake_obj?.title ? (
//                     <div style={{ fontSize: paraFont }}>
//                       {each?.frequency_obj?.title && (
//                         <span style={{ fontWeight: 600 }}>
//                           ({each?.frequency_obj?.title?.toUpperCase()}){" "}
//                         </span>
//                       )}
//                       {each?.Intake_obj?.title &&
//                         each?.Intake_obj?.title?.toUpperCase()}
//                     </div>
//                   ) : (
//                     "--"
//                   )}
//                 </td>
//                 <td
//                   style={{
//                     width: "15%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   {each?.durationNumber} {each?.duration}
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//         {medicinalNote && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 MEDICINAL NOTE :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {medicinalNote}
//               </span>
//             </div>
//           </>
//         )}
//         {format !== "general" && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 NEXT VISIT :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {revisit}
//                 {followupNote && (
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     , {followupNote}
//                   </span>
//                 )}
//               </span>
//             </div>
//             {tests?.length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     TESTS :
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {tests?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}
//             {/* Show investigations section only for investigations */}
//             {investigations?.filter(inv => inv.parameter && inv.parameter.trim()).length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     Investigation -
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {investigations
//                       ?.filter(inv => inv.parameter && inv.parameter.trim())
//                       ?.map(inv => {
//                         let result = '';
//                         if (inv.parameter && inv.parameter.trim()) {
//                           result = capitalizeFirstLetter(inv.parameter.trim());
                          
//                           // Add result if available
//                           if (inv.result && inv.result.trim()) {
//                             result += `-${inv.result.trim()}`;
//                           }
                          
//                           // Add unit if available
//                           if (inv.unit && inv.unit.trim()) {
//                             result += ` ${inv.unit.trim()}`;
//                           }
                          
//                           // Reference range excluded from display
//                         }
//                         return result;
//                       })
//                       ?.filter(item => item && item.length > 0)
//                       ?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}
//             {advice?.length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     ADVICE :
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {advice?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}

//             {instruction?.length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     SPECIAL INSTRUCTIONS :
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {instruction?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}
//           </>
//         )}
//         <table style={{ width: "100%", paddingLeft: "5px", marginTop: "30px" }}>
//           <tbody>
//             <tr style={{ verticalAlign: "bottom", width: "100%" }}>
//               <td style={{ width: "50%" }}>
//                 <div className="text-left">
//                   <table
//                     style={{
//                       borderCollapse: "collapse",
//                     }}
//                   >
//                     <tbody>
//                       <tr
//                         style={{
//                           verticalAlign: "baseline",
//                         }}
//                       >
//                         <td
//                           style={{
//                             paddingRight: "10px",
//                           }}
//                         >
//                           <QRCode
//                             value={`https://welldonehealth.in/doctor-details/${doctor?.slug}/${clinicDetails?.slug}`}
//                             size={50 + fontSize}
//                           />
//                         </td>
//                         <td
//                           style={{
//                             verticalAlign: "bottom",
//                             maxWidth: "150px",
//                           }}
//                         >
//                           <div
//                             style={{
//                               fontSize: `${
//                                 pageSize === "A5" ? paraFont : fontSize + "px"
//                               }`,
//                             }}
//                           >
//                             Scan the QR every time you visit your doctor.
//                           </div>
//                           <a
//                             href="https://welldonehealth.in"
//                             style={{
//                               color: "#007bff",
//                               textDecoration: "none",
//                               fontSize: `${
//                                 pageSize === "A5" ? paraFont : fontSize + "px"
//                               }`,
//                             }}
//                           >
//                             welldonehealth.in
//                           </a>
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </td>
//               <td style={{ width: "50%" }}>
//                 <div
//                   style={{
//                     float: "right",
//                     fontSize: `${
//                       pageSize === "A5" ? paraFont : fontSize + "px"
//                     }`,
//                     textAlign: "right",
//                   }}
//                 >
//                   {signature && <img src={signature} height={40} />}
//                   <div className="th-fw-600">
//                     Dr.{" "}
//                     {`${doctor?.first_name || ""} ${
//                       doctor?.middle_name || ""
//                     } ${doctor?.last_name || ""}`.trim()}
//                   </div>
//                   <div className="">(Reg No : {doctor?.registration_no})</div>
//                 </div>
//               </td>
//             </tr>
//           </tbody>
//         </table>
//         {customLayout ? (
//           footerImage ? (
//             <img
//               src={footerImage}
//               style={{
//                 height: `${bottomMargin}cm`,
//                 marginTop: "10px",
//                 width: "100%",
//               }}
//             />
//           ) : (
//             <div
//               className="w-100"
//               style={{
//                 height: `${bottomMargin}cm`,
//                 marginTop: "10px",
//                 background: isPrint ? "#FFFFFF" : "#F0F0F0",
//               }}
//             />
//           )
//         ) : (
//           <footer>
//             <div className="" style={{ marginTop: "0px", width: " 100%" }}>
//               <div className="th-blue-line" style={{ marginTop: "10px" }}></div>
//               <div className="th-red-line"></div>
//               <div
//                 className="th-blue-line"
//                 style={{ marginBottom: "20px" }}
//               ></div>
//               <div style={{ fontSize: headingFont, paddingLeft: "5px" }}>
//                 {clinicDetails?.establishment_name?.toUpperCase()}
//               </div>
//               <div
//                 style={{
//                   fontSize: "10px !important",
//                   paddingLeft: "5px",
//                   color: "rgba(0, 0, 0, 0.40)",
//                 }}
//               >
//                 <div style={{ fontSize: paraFont }}>
//                   {clinicDetails?.owner_details_address?.address?.toUpperCase()}
//                 </div>
//               </div>
//               <div
//                 style={{
//                   fontSize: "10px !important",
//                   paddingLeft: "5px",
//                   color: "rgba(0, 0, 0, 0.40)",
//                 }}
//               >
//                 <div style={{ fontSize: paraFont }}>
//                   {clinicDetails?.owner_details_address?.public_contact?.toUpperCase()}
//                 </div>
//               </div>
//             </div>
//           </footer>
//         )}
//       </div>
//     </div>
//   );
// }

// export default PrescriptionPreview;


// import React from "react";
// import "./index.css";
// import QRCode from "react-qr-code";
// import logo from "../../../assest/images/welldone.png";
// import calculateAge from "../../../utils/calculateAge";
// import { mapPatientPrefix } from "../../../utils/constants";
// import { getBMIClassification, calculateBMI } from "../../../utils/calculateBMI";

// function PrescriptionPreview({
//   patient,
//   appointment_number,
//   doctor,
//   vitalSigns,
//   diagnosis,
//   summary,
//   prescription,
//   clinicDetails,
//   format,
//   revisit,
//   tests,
//   instruction,
//   advice,
//   customLayout,
//   topMargin = 0,
//   bottomMargin = 0,
//   symptoms,
//   observation, // This should be the observations data from the new subsection
//   findings, // This should be the findings data (previously called observation)
//   date,
//   pageSize,
//   fontSize,
//   headerImage,
//   footerImage,
//   showBackground,
//   backgroundGraphics,
//   signature = null,
//   followupNote,
//   isPrint = false,
//   medicinalNote,
//   investigations = [],
// }) {
//   // Helper function to capitalize first letter
//   const capitalizeFirstLetter = (str) => {
//     if (!str) return str;
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };

//   let headingFont = pageSize == "A5" ? `${fontSize - 6}px ` : `${fontSize}px `;
//   let paraFont = pageSize == "A5" ? `${fontSize - 4}px ` : `${fontSize}px `;
//   let tableFont = pageSize == "A5" ? `${fontSize - 6}px ` : `${fontSize}px `;
//   let margins =
//     pageSize == "A5"
//       ? `${fontSize > 14 ? 12 : fontSize - 4}px`
//       : `${fontSize < 14 ? fontSize - 4 : 15}px`;

//   let vitals = Object.keys(vitalSigns)?.map((key) => {
//     if (
//       key == "weight" ||
//       key?.includes("bp") ||
//       key?.includes("by") ||
//       key?.includes("height") ||
//       key?.includes("age") ||
//       !vitalSigns[key]
//     ) {
//       return null;
//     }
    
//     // Special formatting for specific vitals
//     if (key === "spo2") {
//       return `SpO2 : ${vitalSigns[key]}%`;
//     }
//     if (key === "temperature") {
//       return `Temperature : ${vitalSigns[key]}°F`;
//     }
//     if (key === "pulse") {
//       return `Pulse : ${vitalSigns[key]} bpm`;
//     }
//     if (key === "respiratory_rate") {
//       return `Respiratory Rate : ${vitalSigns[key]} breaths/min`;
//     }
//     if (key === "glucose_level") {
//       return `Blood Glucose : ${vitalSigns[key]} mg/dL`;
//     }
//     if (key === "menstrual") {
//       return `Menstrual Cycle : ${vitalSigns[key]}`;
//     }
//     if (key === "blood_group") {
//       return `Blood Group : ${vitalSigns[key]?.toUpperCase()}`;
//     }
//     if(key === "bsa"){
//       return `Bsa : ${vitalSigns[key]} cm`
//     }
//     if(key === "hip"){
//       return `Hip : ${vitalSigns[key]} cm`
//     }
//     if(key === "waist"){
//       return `Waist : ${vitalSigns[key]} cm`
//     }
    
//     return `${key?.split("_")?.join(" ")} : ${vitalSigns[key]}`;
//   });

//   if (vitalSigns?.weight) {
//     vitals.push(`Weight : ${vitalSigns?.weight} ${vitalSigns?.weight_unit || "kg"}`);
//   }
//   if (vitalSigns?.high_bp && vitalSigns?.low_bp) {
//     vitals.push(
//       `Blood Pressure : ${vitalSigns?.low_bp}/${vitalSigns?.high_bp} mm/Hg`
//     );
//   }
//   if (vitalSigns?.height) {
//     vitals.push(`Height : ${vitalSigns?.height} ${vitalSigns?.height_unit}`);
//   }
  
//   // Calculate and add BMI if both weight and height are present
//   const currentWeight = vitalSigns?.weight || patient?.weight;
//   const currentHeight = vitalSigns?.height;
//   const heightUnit = vitalSigns?.height_unit || 'feet';
  
//   if (currentWeight && currentHeight) {
//     const bmiValue = calculateBMI(currentWeight, currentHeight, heightUnit);
//     if (bmiValue) {
//       const classification = getBMIClassification(bmiValue);
//       vitals.push(`BMI : ${bmiValue} kg/m² (${classification})`);
//     }
//   }
  
//   vitals = vitals?.filter((vital) => vital);

//   const watermarkStyle = {
//     position: "absolute",
//     top: "50%",
//     left: "50%",
//     transform: "translate(-50%, -50%)",
//     fontSize: "5rem",
//     whiteSpace: "nowrap",
//     pointerEvents: "none",
//     zIndex: 2,
//     opacity: 0.2,
//   };
//   const contentStyle = {
//     position: "relative",
//     zIndex: 1,
//   };
//   const blackLineStyle = {
//     marginTop: "7px",
//     marginBottom: "7px",
//     backgroundColor: "#ABABAB",
//     height: "1px",
//   };

//   return (
//     <div className="container bg-white" id="prescription">
//       {showBackground && (
//         <img
//           src={backgroundGraphics ?? logo}
//           height={200}
//           style={watermarkStyle}
//         />
//       )}
//       <div style={contentStyle}>
//         {customLayout ? (
//           headerImage ? (
//             <img
//               src={headerImage}
//               style={{
//                 height: `${topMargin}cm`,
//                 marginBottom: "10px",
//                 width: "100%",
//               }}
//             />
//           ) : (
//             <div
//               className="w-100"
//               style={{
//                 height: `${topMargin}cm`,
//                 marginBottom: "10px",
//                 background: isPrint ? "#FFFFFF" : "#F0F0F0",
//               }}
//             />
//           )
//         ) : (
//           <>
//             <table className="image-table">
//               <tbody>
//                 <tr>
//                   <td style={{ textAlign: "start" }}>
//                     <div style={{ fontWeight: "600", fontSize: headingFont }}>
//                       Dr.{" "}
//                       {[
//                         doctor?.first_name || "",
//                         doctor?.middle_name || "",
//                         doctor?.last_name || "",
//                       ]
//                         .filter(Boolean)
//                         .join(" ")
//                         .toUpperCase()}
//                     </div>

//                     <div style={{ fontWeight: "500", fontSize: paraFont }}>
//                       {doctor?.practice_specialty__specialty?.toUpperCase()}
//                     </div>
//                     <div style={{ fontWeight: "500", fontSize: paraFont }}>
//                       REG NO : {doctor?.registration_no}
//                     </div>
//                     <div style={{ maxWidth: "400px", fontSize: paraFont }}>
//                       {doctor?.qualification?.toUpperCase()}
//                     </div>
//                   </td>
//                   <td></td>
//                   <td>
//                     {/* <img
//                       loading="eager"
//                       className="th-image-logo"
//                       src={logo}
//                       alt="First Image"
//                       style={{ height: pageSize == "A5" ? "60px" : "100px" }}
//                     /> */}
//                   </td>
//                 </tr>
//               </tbody>
//             </table>
//             <div className="th-blue-line" style={{ marginTop: "0px" }}></div>
//             <div className="th-red-line"></div>
//             <div
//               className="th-blue-line"
//               style={{ marginBottom: "20px" }}
//             ></div>
//           </>
//         )}
//         <div
//           className=""
//           style={{
//             border: "1px solid #4d4d4d",
//             borderRadius: "4px",
//             padding: "5px 0px",
//           }}
//         >
//           <table
//             className="bill-to-table th-customLayout-margin"
//             style={{
//               width: "100%",
//             }}
//           >
//             <tbody>
//               <tr>
//                 <td
//                   style={{
//                     width: "50%",
//                     paddingLeft: "2%",
//                     verticalAlign: "baseline",
//                   }}
//                 >
//                   <table style={{ width: "100%", borderCollapse: "collapse" }}>
//                     <tbody>
//                       <tr>
//                         <td
//                           style={{
//                             width: "20%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>Reg No.</div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div style={{ fontSize: tableFont }}>
//                             {patient?.appointment__appointment_number ??
//                               appointment_number}
//                           </div>
//                         </td>
//                       </tr>
//                       <tr>
//                         <td
//                           style={{
//                             width: "30%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>Name</div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div
//                             style={{
//                               fontSize: tableFont,
//                               textTransform: "capitalize",
//                               fontweight: "bold",
//                             }}
//                           >
//                             {[
//                               patient?.prefix
//                                 ? mapPatientPrefix[patient?.prefix]
//                                 : "",
//                               patient?.first_name ?? "",
//                               patient?.middle_name ?? "",
//                               patient?.last_name ?? "",
//                             ]?.join(" ")}
//                             {patient?.contact && `(${patient?.contact})`}
//                           </div>
//                         </td>
//                       </tr>
//                       <tr>
//                         <td
//                           style={{
//                             width: "20%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>
//                             {patient?.age && patient?.gender ? "Age / Gender": `${patient?.age ? "Age" : ""}${patient?.gender ? "Gender" : ""}`}
//                           </div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div style={{ fontSize: tableFont }}>
//                             {patient?.age && patient?.gender ?
//                             `${patient.age+" YEARS / "+patient?.gender.toUpperCase()}`
//                             :
//                             `${patient?.age?  patient.age+" YEARS" : ""}${patient?.gender ? patient?.gender.toUpperCase():""}`
//                             }
//                           </div>
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </td>
//                 <td
//                   style={{
//                     width: "50%",
//                     paddingLeft: "2%",
//                     verticalAlign: "baseline",
//                   }}
//                 >
//                   <table style={{ width: "100%", borderCollapse: "collapse" }}>
//                     <tbody>
//                       <tr>
//                         <td
//                           style={{
//                             width: "20%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>Date</div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div style={{ fontSize: tableFont }}>{date}</div>
//                         </td>
//                       </tr>
//                       {vitalSigns?.referred_by && (
//                         <tr>
//                           <td
//                             style={{
//                               width: "20%",
//                               textAlign: "start",
//                               marginTop: "1rem",
//                             }}
//                           >
//                             <div style={{ fontSize: tableFont }}>
//                               Referred By
//                             </div>
//                           </td>
//                           <td style={{ width: "5%" }}>
//                             <div style={{ fontSize: tableFont }}>:</div>
//                           </td>
//                           <td style={{ textAlign: "start" }}>
//                             <div style={{ fontSize: tableFont }}>
//                               {vitalSigns?.referred_by}
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                       {(patient?.weight || vitalSigns?.weight) && (
//                         <tr>
//                           <td
//                             style={{
//                               width: "30%",
//                               textAlign: "start",
//                               marginTop: "1rem",
//                             }}
//                           >
//                             <div style={{ fontSize: tableFont }}>Weight</div>
//                           </td>
//                           <td style={{ width: "5%" }}>
//                             <div style={{ fontSize: tableFont }}>:</div>
//                           </td>
//                           <td style={{ textAlign: "start" }}>
//                             <div style={{ fontSize: tableFont }}>
//                               {vitalSigns?.weight ?? patient?.weight} {vitalSigns?.weight_unit || "kg"}
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </td>
//               </tr>
//             </tbody>
//           </table>
//         </div>
//         {vitals?.length > 0 && (
//           <>
//             <div style={{ paddingLeft: "5px", marginBottom: "-5px" }}>
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 VITALS :
//               </span>{" "}
//               <span
//                 style={{
//                   marginLeft: "10px",
//                   fontSize: paraFont,
//                   textTransform: "capitalize",
//                 }}
//               >
//                 {vitals?.length > 0 ? vitals?.join(", ") : "N/A"}
//               </span>
//             </div>
//           </>
//         )}
//         {symptoms?.length > 0 && (
//           <>
//             {vitals?.length > 0 && <div style={blackLineStyle}></div>}
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: vitals?.length > 0 ? "-5px" : 0,
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 SYMPTOMS :
//               </span>{" "}
//               <span
//                 style={{
//                   marginLeft: "10px",
//                   fontSize: paraFont,
//                 }}
//               >
//                 {symptoms?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
        
//         {/* FINDINGS SECTION - From the main findings section */}
//         {findings?.length > 0 && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 FINDINGS :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {findings?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
        
//         {/* OBSERVATIONS SECTION - From the new observations subsection */}
//         {observation?.length > 0 && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 OBSERVATIONS :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {observation?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
        
//         {diagnosis?.length > 0 && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 DIAGNOSIS :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {diagnosis?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
//         {summary?.length > 0 && (
//           <>
//             {" "}
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 SUMMARY :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {summary?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
//         <div style={blackLineStyle}></div>
//         <img
//           src="https://cdn-icons-png.flaticon.com/128/100/100504.png"
//           height={pageSize == "A5" ? 15 : 20}
//           style={{ marginBottom: "5px" }}
//         />
//         <table
//           className="bg-color"
//           style={{
//             width: "100%",
//             paddingLeft: "5px",
//             background: "#f4f4f4",
//           }}
//         >
//           <tbody>
//             <tr>
//               <td
//                 style={{ width: "5%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 No.
//               </td>
//               <td
//                 style={{ width: "30%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 Drug name
//               </td>

//               <td
//                 style={{ width: "30%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 Instruction
//               </td>
//               <td
//                 style={{ width: "15%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 Days
//               </td>
//             </tr>
//           </tbody>
//         </table>

//         <table
//           style={{
//             width: "100%",
//             paddingLeft: "5px",
//             borderSpacing: "0 7px",
//             borderCollapse: "collapse",
//           }}
//           border={1}
//         >
//           <tbody>
//             {prescription?.map((each, index) => (
//               <tr key={index}>
//                 <td
//                   style={{
//                     width: "5%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   {index + 1}
//                 </td>
//                 <td
//                   style={{
//                     width: "30%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   <div style={{ fontWeight: 600 }}>
//                     {each.type && each.drug_name ?
//                       each?.type?.toUpperCase()+"."+each?.drug_name?.toUpperCase().replace(each?.type?.toUpperCase(),"" ) 
//                       : each?.drug_name?.toUpperCase()
//                     }
//                   </div>
//                   <div style={{ fontSize: "8px", maxWidth: "200px" }}>
//                     {each?.composition_name
//                       ? each?.composition_name?.length > 40
//                         ? ""
//                         : each?.composition_name?.toUpperCase()
//                       : ""}
//                   </div>
//                 </td>

//                 <td
//                   style={{
//                     width: "30%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   <div style={{ fontSize: paraFont }}>
//                     {each?.route_obj?.title}
//                     <b> {each?.number_of_tablets} </b>
//                     {each?.route_obj?.description}
//                   </div>
//                   {each?.frequency_obj?.title || each?.Intake_obj?.title ? (
//                     <div style={{ fontSize: paraFont }}>
//                       {each?.frequency_obj?.title && (
//                         <span style={{ fontWeight: 600 }}>
//                           ({each?.frequency_obj?.title?.toUpperCase()}){" "}
//                         </span>
//                       )}
//                       {each?.Intake_obj?.title &&
//                         each?.Intake_obj?.title?.toUpperCase()}
//                     </div>
//                   ) : (
//                     "--"
//                   )}
//                 </td>
//                 <td
//                   style={{
//                     width: "15%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   {each?.durationNumber} {each?.duration}
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//         {medicinalNote && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 MEDICINAL NOTE :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {medicinalNote}
//               </span>
//             </div>
//           </>
//         )}
//         {format !== "general" && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 NEXT VISIT :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {revisit}
//                 {followupNote && (
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     , {followupNote}
//                   </span>
//                 )}
//               </span>
//             </div>
//             {tests?.length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     TESTS :
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {tests?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}
//             {/* Show investigations section only for investigations */}
//             {investigations?.filter(inv => inv.parameter && inv.parameter.trim()).length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     Investigation -
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {investigations
//                       ?.filter(inv => inv.parameter && inv.parameter.trim())
//                       ?.map(inv => {
//                         let result = '';
//                         if (inv.parameter && inv.parameter.trim()) {
//                           result = capitalizeFirstLetter(inv.parameter.trim());
                          
//                           // Add result if available
//                           if (inv.result && inv.result.trim()) {
//                             result += `-${inv.result.trim()}`;
//                           }
                          
//                           // Add unit if available
//                           if (inv.unit && inv.unit.trim()) {
//                             result += ` ${inv.unit.trim()}`;
//                           }
                          
//                           // Reference range excluded from display
//                         }
//                         return result;
//                       })
//                       ?.filter(item => item && item.length > 0)
//                       ?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}
//             {advice?.length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     ADVICE :
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {advice?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}

//             {instruction?.length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     SPECIAL INSTRUCTIONS :
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {instruction?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}
//           </>
//         )}
//         <table style={{ width: "100%", paddingLeft: "5px", marginTop: "30px" }}>
//           <tbody>
//             <tr style={{ verticalAlign: "bottom", width: "100%" }}>
//               <td style={{ width: "50%" }}>
//                 <div className="text-left">
//                   <table
//                     style={{
//                       borderCollapse: "collapse",
//                     }}
//                   >
//                     <tbody>
//                       <tr
//                         style={{
//                           verticalAlign: "baseline",
//                         }}
//                       >
//                         <td
//                           style={{
//                             paddingRight: "10px",
//                           }}
//                         >
//                           <QRCode
//                             value={`https://welldonehealth.in/doctor-details/${doctor?.slug}/${clinicDetails?.slug}`}
//                             size={50 + fontSize}
//                           />
//                         </td>
//                         <td
//                           style={{
//                             verticalAlign: "bottom",
//                             maxWidth: "150px",
//                           }}
//                         >
//                           <div
//                             style={{
//                               fontSize: `${
//                                 pageSize === "A5" ? paraFont : fontSize + "px"
//                               }`,
//                             }}
//                           >
//                             Scan the QR every time you visit your doctor.
//                           </div>
//                           <a
//                             href="https://welldonehealth.in"
//                             style={{
//                               color: "#007bff",
//                               textDecoration: "none",
//                               fontSize: `${
//                                 pageSize === "A5" ? paraFont : fontSize + "px"
//                               }`,
//                             }}
//                           >
//                             welldonehealth.in
//                           </a>
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </td>
//               <td style={{ width: "50%" }}>
//                 <div
//                   style={{
//                     float: "right",
//                     fontSize: `${
//                       pageSize === "A5" ? paraFont : fontSize + "px"
//                     }`,
//                     textAlign: "right",
//                   }}
//                 >
//                   {signature && <img src={signature} height={40} />}
//                   <div className="th-fw-600">
//                     Dr.{" "}
//                     {`${doctor?.first_name || ""} ${
//                       doctor?.middle_name || ""
//                     } ${doctor?.last_name || ""}`.trim()}
//                   </div>
//                   <div className="">(Reg No : {doctor?.registration_no})</div>
//                 </div>
//               </td>
//             </tr>
//           </tbody>
//         </table>
//         {customLayout ? (
//           footerImage ? (
//             <img
//               src={footerImage}
//               style={{
//                 height: `${bottomMargin}cm`,
//                 marginTop: "10px",
//                 width: "100%",
//               }}
//             />
//           ) : (
//             <div
//               className="w-100"
//               style={{
//                 height: `${bottomMargin}cm`,
//                 marginTop: "10px",
//                 background: isPrint ? "#FFFFFF" : "#F0F0F0",
//               }}
//             />
//           )
//         ) : (
//           <footer>
//             <div className="" style={{ marginTop: "0px", width: " 100%" }}>
//               <div className="th-blue-line" style={{ marginTop: "10px" }}></div>
//               <div className="th-red-line"></div>
//               <div
//                 className="th-blue-line"
//                 style={{ marginBottom: "20px" }}
//               ></div>
//               <div style={{ fontSize: headingFont, paddingLeft: "5px" }}>
//                 {clinicDetails?.establishment_name?.toUpperCase()}
//               </div>
//               <div
//                 style={{
//                   fontSize: "10px !important",
//                   paddingLeft: "5px",
//                   color: "rgba(0, 0, 0, 0.40)",
//                 }}
//               >
//                 <div style={{ fontSize: paraFont }}>
//                   {clinicDetails?.owner_details_address?.address?.toUpperCase()}
//                 </div>
//               </div>
//               <div
//                 style={{
//                   fontSize: "10px !important",
//                   paddingLeft: "5px",
//                   color: "rgba(0, 0, 0, 0.40)",
//                 }}
//               >
//                 <div style={{ fontSize: paraFont }}>
//                   {clinicDetails?.owner_details_address?.public_contact?.toUpperCase()}
//                 </div>
//               </div>
//             </div>
//           </footer>
//         )}
//       </div>
//     </div>
//   );
// }

// export default PrescriptionPreview;





// import React from "react";
// import "./index.css";
// import QRCode from "react-qr-code";
// import logo from "../../../assest/images/welldone.png";
// import calculateAge from "../../../utils/calculateAge";
// import { mapPatientPrefix } from "../../../utils/constants";
// import { getBMIClassification, calculateBMI } from "../../../utils/calculateBMI";

// function PrescriptionPreview({
//   patient,
//   appointment_number,
//   doctor,
//   vitalSigns,
//   diagnosis,
//   summary,
//   prescription,
//   clinicDetails,
//   format,
//   revisit,
//   tests,
//   instruction,
//   advice,
//   customLayout,
//   topMargin = 0,
//   bottomMargin = 0,
//   symptoms,
//   observation, // This should be the observations data from the new subsection
//   findings, // This should be the findings data (previously called observation)
//   date,
//   pageSize,
//   fontSize,
//   headerImage,
//   footerImage,
//   showBackground,
//   backgroundGraphics,
//   signature = null,
//   followupNote,
//   isPrint = false,
//   medicinalNote,
//   investigations = [],
// }) {
//   // Helper function to capitalize first letter
//   const capitalizeFirstLetter = (str) => {
//     if (!str) return str;
//     return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
//   };

//   let headingFont = pageSize == "A5" ? `${fontSize - 6}px ` : `${fontSize}px `;
//   let paraFont = pageSize == "A5" ? `${fontSize - 4}px ` : `${fontSize}px `;
//   let tableFont = pageSize == "A5" ? `${fontSize - 6}px ` : `${fontSize}px `;
//   let margins =
//     pageSize == "A5"
//       ? `${fontSize > 14 ? 12 : fontSize - 4}px`
//       : `${fontSize < 14 ? fontSize - 4 : 15}px`;

//   let vitals = Object.keys(vitalSigns)?.map((key) => {
//     if (
//       key == "weight" ||
//       key?.includes("bp") ||
//       key?.includes("by") ||
//       key?.includes("height") ||
//       key?.includes("age") ||
//       !vitalSigns[key]
//     ) {
//       return null;
//     }
    
//     // Special formatting for specific vitals
//     if (key === "spo2") {
//       return `SpO2 : ${vitalSigns[key]}%`;
//     }
//     if (key === "temperature") {
//       return `Temperature : ${vitalSigns[key]}°F`;
//     }
//     if (key === "pulse") {
//       return `Pulse : ${vitalSigns[key]} bpm`;
//     }
//     if (key === "respiratory_rate") {
//       return `Respiratory Rate : ${vitalSigns[key]} breaths/min`;
//     }
//     if (key === "glucose_level") {
//       return `Blood Glucose : ${vitalSigns[key]} mg/dL`;
//     }
//     if (key === "menstrual") {
//       return `Menstrual Cycle : ${vitalSigns[key]}`;
//     }
//     if (key === "blood_group") {
//       return `Blood Group : ${vitalSigns[key]?.toUpperCase()}`;
//     }
//     if(key === "bsa"){
//       return `Bsa : ${vitalSigns[key]} cm`
//     }
//     if(key === "hip"){
//       return `Hip : ${vitalSigns[key]} cm`
//     }
//     if(key === "waist"){
//       return `Waist : ${vitalSigns[key]} cm`
//     }
    
//     return `${key?.split("_")?.join(" ")} : ${vitalSigns[key]}`;
//   });

//   if (vitalSigns?.weight) {
//     vitals.push(`Weight : ${vitalSigns?.weight} ${vitalSigns?.weight_unit || "kg"}`);
//   }
//   if (vitalSigns?.high_bp && vitalSigns?.low_bp) {
//     vitals.push(
//       `Blood Pressure : ${vitalSigns?.low_bp}/${vitalSigns?.high_bp} mm/Hg`
//     );
//   }
//   if (vitalSigns?.height) {
//     vitals.push(`Height : ${vitalSigns?.height} ${vitalSigns?.height_unit}`);
//   }
  
//   // Calculate and add BMI if both weight and height are present
//   const currentWeight = vitalSigns?.weight || patient?.weight;
//   const currentHeight = vitalSigns?.height;
//   const heightUnit = vitalSigns?.height_unit || 'feet';
  
//   if (currentWeight && currentHeight) {
//     const bmiValue = calculateBMI(currentWeight, currentHeight, heightUnit);
//     if (bmiValue) {
//       const classification = getBMIClassification(bmiValue);
//       vitals.push(`BMI : ${bmiValue} kg/m² (${classification})`);
//     }
//   }
  
//   vitals = vitals?.filter((vital) => vital);

//   const watermarkStyle = {
//     position: "absolute",
//     top: "50%",
//     left: "50%",
//     transform: "translate(-50%, -50%)",
//     fontSize: "5rem",
//     whiteSpace: "nowrap",
//     pointerEvents: "none",
//     zIndex: 2,
//     opacity: 0.2,
//   };
//   const contentStyle = {
//     position: "relative",
//     zIndex: 1,
//   };
//   const blackLineStyle = {
//     marginTop: "7px",
//     marginBottom: "7px",
//     backgroundColor: "#ABABAB",
//     height: "1px",
//   };

//   return (
//     <div className="container bg-white" id="prescription">
//       {showBackground && (
//         <img
//           src={backgroundGraphics ?? logo}
//           height={200}
//           style={watermarkStyle}
//         />
//       )}
//       <div style={contentStyle}>
//         {customLayout ? (
//           headerImage ? (
//             <img
//               src={headerImage}
//               style={{
//                 height: `${topMargin}cm`,
//                 marginBottom: "10px",
//                 width: "100%",
//               }}
//             />
//           ) : (
//             <div
//               className="w-100"
//               style={{
//                 height: `${topMargin}cm`,
//                 marginBottom: "10px",
//                 background: isPrint ? "#FFFFFF" : "#F0F0F0",
//               }}
//             />
//           )
//         ) : (
//           <>
//             <table className="image-table">
//               <tbody>
//                 <tr>
//                   <td style={{ textAlign: "start" }}>
//                     <div style={{ fontWeight: "600", fontSize: headingFont }}>
//                       Dr.{" "}
//                       {[
//                         doctor?.first_name || "",
//                         doctor?.middle_name || "",
//                         doctor?.last_name || "",
//                       ]
//                         .filter(Boolean)
//                         .join(" ")
//                         .toUpperCase()}
//                     </div>

//                     <div style={{ fontWeight: "500", fontSize: paraFont }}>
//                       {doctor?.practice_specialty__specialty?.toUpperCase()}
//                     </div>
//                     <div style={{ fontWeight: "500", fontSize: paraFont }}>
//                       REG NO : {doctor?.registration_no}
//                     </div>
//                     <div style={{ maxWidth: "400px", fontSize: paraFont }}>
//                       {doctor?.qualification?.toUpperCase()}
//                     </div>
//                   </td>
//                   <td></td>
//                   <td>
//                     {/* <img
//                       loading="eager"
//                       className="th-image-logo"
//                       src={logo}
//                       alt="First Image"
//                       style={{ height: pageSize == "A5" ? "60px" : "100px" }}
//                     /> */}
//                   </td>
//                 </tr>
//               </tbody>
//             </table>
//             <div className="th-blue-line" style={{ marginTop: "0px" }}></div>
//             <div className="th-red-line"></div>
//             <div
//               className="th-blue-line"
//               style={{ marginBottom: "20px" }}
//             ></div>
//           </>
//         )}
//         <div
//           className=""
//           style={{
//             border: "1px solid #4d4d4d",
//             borderRadius: "4px",
//             padding: "5px 0px",
//           }}
//         >
//           <table
//             className="bill-to-table th-customLayout-margin"
//             style={{
//               width: "100%",
//             }}
//           >
//             <tbody>
//               <tr>
//                 <td
//                   style={{
//                     width: "50%",
//                     paddingLeft: "2%",
//                     verticalAlign: "baseline",
//                   }}
//                 >
//                   <table style={{ width: "100%", borderCollapse: "collapse" }}>
//                     <tbody>
//                       <tr>
//                         <td
//                           style={{
//                             width: "20%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>Reg No.</div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div style={{ fontSize: tableFont }}>
//                             {patient?.appointment__appointment_number ??
//                               appointment_number}
//                           </div>
//                         </td>
//                       </tr>
//                       <tr>
//                         <td
//                           style={{
//                             width: "30%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>Name</div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div
//                             style={{
//                               fontSize: tableFont,
//                               textTransform: "capitalize",
//                               fontweight: "bold",
//                             }}
//                           >
//                             {[
//                               patient?.prefix
//                                 ? mapPatientPrefix[patient?.prefix]
//                                 : "",
//                               patient?.first_name ?? "",
//                               patient?.middle_name ?? "",
//                               patient?.last_name ?? "",
//                             ]?.join(" ")}
//                             {patient?.contact && `(${patient?.contact})`}
//                           </div>
//                         </td>
//                       </tr>
//                       <tr>
//                         <td
//                           style={{
//                             width: "20%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>
//                             {patient?.age && patient?.gender ? "Age / Gender": `${patient?.age ? "Age" : ""}${patient?.gender ? "Gender" : ""}`}
//                           </div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div style={{ fontSize: tableFont }}>
//                             {patient?.age && patient?.gender ?
//                             `${patient.age} / ${patient?.gender.toUpperCase()}`
//                             :
//                             `${patient?.age ? patient.age : ""}${patient?.gender ? patient?.gender.toUpperCase() : ""}`
//                             }
//                           </div>
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </td>
//                 <td
//                   style={{
//                     width: "50%",
//                     paddingLeft: "2%",
//                     verticalAlign: "baseline",
//                   }}
//                 >
//                   <table style={{ width: "100%", borderCollapse: "collapse" }}>
//                     <tbody>
//                       <tr>
//                         <td
//                           style={{
//                             width: "20%",
//                             textAlign: "start",
//                             marginTop: "1rem",
//                           }}
//                         >
//                           <div style={{ fontSize: tableFont }}>Date</div>
//                         </td>
//                         <td style={{ width: "5%" }}>
//                           <div style={{ fontSize: tableFont }}>:</div>
//                         </td>
//                         <td style={{ textAlign: "start" }}>
//                           <div style={{ fontSize: tableFont }}>{date}</div>
//                         </td>
//                       </tr>
//                       {vitalSigns?.referred_by && (
//                         <tr>
//                           <td
//                             style={{
//                               width: "20%",
//                               textAlign: "start",
//                               marginTop: "1rem",
//                             }}
//                           >
//                             <div style={{ fontSize: tableFont }}>
//                               Referred By
//                             </div>
//                           </td>
//                           <td style={{ width: "5%" }}>
//                             <div style={{ fontSize: tableFont }}>:</div>
//                           </td>
//                           <td style={{ textAlign: "start" }}>
//                             <div style={{ fontSize: tableFont }}>
//                               {vitalSigns?.referred_by}
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                       {(patient?.weight || vitalSigns?.weight) && (
//                         <tr>
//                           <td
//                             style={{
//                               width: "30%",
//                               textAlign: "start",
//                               marginTop: "1rem",
//                             }}
//                           >
//                             <div style={{ fontSize: tableFont }}>Weight</div>
//                           </td>
//                           <td style={{ width: "5%" }}>
//                             <div style={{ fontSize: tableFont }}>:</div>
//                           </td>
//                           <td style={{ textAlign: "start" }}>
//                             <div style={{ fontSize: tableFont }}>
//                               {vitalSigns?.weight ?? patient?.weight} {vitalSigns?.weight_unit || "kg"}
//                             </div>
//                           </td>
//                         </tr>
//                       )}
//                     </tbody>
//                   </table>
//                 </td>
//               </tr>
//             </tbody>
//           </table>
//         </div>
//         {vitals?.length > 0 && (
//           <>
//             <div style={{ paddingLeft: "5px", marginBottom: "-5px" }}>
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 VITALS :
//               </span>{" "}
//               <span
//                 style={{
//                   marginLeft: "10px",
//                   fontSize: paraFont,
//                   textTransform: "capitalize",
//                 }}
//               >
//                 {vitals?.length > 0 ? vitals?.join(", ") : "N/A"}
//               </span>
//             </div>
//           </>
//         )}
//         {symptoms?.length > 0 && (
//           <>
//             {vitals?.length > 0 && <div style={blackLineStyle}></div>}
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: vitals?.length > 0 ? "-5px" : 0,
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 SYMPTOMS :
//               </span>{" "}
//               <span
//                 style={{
//                   marginLeft: "10px",
//                   fontSize: paraFont,
//                 }}
//               >
//                 {symptoms?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
        
//         {/* FINDINGS SECTION - From the main findings section */}
//         {findings?.length > 0 && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 FINDINGS :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {findings?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
        
//         {/* OBSERVATIONS SECTION - From the new observations subsection */}
//         {observation?.length > 0 && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 OBSERVATIONS :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {observation?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
        
//         {diagnosis?.length > 0 && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 DIAGNOSIS :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {diagnosis?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
//         {summary?.length > 0 && (
//           <>
//             {" "}
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 SUMMARY :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {summary?.join(",")}
//               </span>
//             </div>
//           </>
//         )}
//         <div style={blackLineStyle}></div>
//         <img
//           src="https://cdn-icons-png.flaticon.com/128/100/100504.png"
//           height={pageSize == "A5" ? 15 : 20}
//           style={{ marginBottom: "5px" }}
//         />
//         <table
//           className="bg-color"
//           style={{
//             width: "100%",
//             paddingLeft: "5px",
//             background: "#f4f4f4",
//           }}
//         >
//           <tbody>
//             <tr>
//               <td
//                 style={{ width: "5%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 No.
//               </td>
//               <td
//                 style={{ width: "30%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 Drug name
//               </td>

//               <td
//                 style={{ width: "30%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 Instruction
//               </td>
//               <td
//                 style={{ width: "15%", fontSize: paraFont, fontWeight: "600" }}
//               >
//                 Days
//               </td>
//             </tr>
//           </tbody>
//         </table>

//         <table
//           style={{
//             width: "100%",
//             paddingLeft: "5px",
//             borderSpacing: "0 7px",
//             borderCollapse: "collapse",
//           }}
//           border={1}
//         >
//           <tbody>
//             {prescription?.map((each, index) => (
//               <tr key={index}>
//                 <td
//                   style={{
//                     width: "5%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   {index + 1}
//                 </td>
//                 <td
//                   style={{
//                     width: "30%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   <div style={{ fontWeight: 600 }}>
//                     {each.type && each.drug_name ?
//                       each?.type?.toUpperCase()+"."+each?.drug_name?.toUpperCase().replace(each?.type?.toUpperCase(),"" ) 
//                       : each?.drug_name?.toUpperCase()
//                     }
//                   </div>
//                   <div style={{ fontSize: "8px", maxWidth: "200px" }}>
//                     {each?.composition_name
//                       ? each?.composition_name?.length > 40
//                         ? ""
//                         : each?.composition_name?.toUpperCase()
//                       : ""}
//                   </div>
//                 </td>

//                 <td
//                   style={{
//                     width: "30%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   <div style={{ fontSize: paraFont }}>
//                     {each?.route_obj?.title}
//                     <b> {each?.number_of_tablets} </b>
//                     {each?.route_obj?.description}
//                   </div>
//                   {each?.frequency_obj?.title || each?.Intake_obj?.title ? (
//                     <div style={{ fontSize: paraFont }}>
//                       {each?.frequency_obj?.title && (
//                         <span style={{ fontWeight: 600 }}>
//                           ({each?.frequency_obj?.title?.toUpperCase()}){" "}
//                         </span>
//                       )}
//                       {each?.Intake_obj?.title &&
//                         each?.Intake_obj?.title?.toUpperCase()}
//                     </div>
//                   ) : (
//                     "--"
//                   )}
//                 </td>
//                 <td
//                   style={{
//                     width: "15%",
//                     fontSize: paraFont,
//                     paddingLeft: "5px",
//                   }}
//                 >
//                   {each?.durationNumber} {each?.duration}
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//         {medicinalNote && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 MEDICINAL NOTE :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {medicinalNote}
//               </span>
//             </div>
//           </>
//         )}
//         {format !== "general" && (
//           <>
//             <div style={blackLineStyle}></div>
//             <div
//               style={{
//                 paddingLeft: "5px",
//                 marginTop: "-5px",
//                 marginBottom: "-5px",
//               }}
//             >
//               <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                 NEXT VISIT :
//               </span>{" "}
//               <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                 {revisit}
//                 {followupNote && (
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     , {followupNote}
//                   </span>
//                 )}
//               </span>
//             </div>
//             {tests?.length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     TESTS :
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {tests?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}
//             {/* Show investigations section only for investigations */}
//             {investigations?.filter(inv => inv.parameter && inv.parameter.trim()).length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     Investigation -
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {investigations
//                       ?.filter(inv => inv.parameter && inv.parameter.trim())
//                       ?.map(inv => {
//                         let result = '';
//                         if (inv.parameter && inv.parameter.trim()) {
//                           result = capitalizeFirstLetter(inv.parameter.trim());
                          
//                           // Add result if available
//                           if (inv.result && inv.result.trim()) {
//                             result += `-${inv.result.trim()}`;
//                           }
                          
//                           // Add unit if available
//                           if (inv.unit && inv.unit.trim()) {
//                             result += ` ${inv.unit.trim()}`;
//                           }
                          
//                           // Reference range excluded from display
//                         }
//                         return result;
//                       })
//                       ?.filter(item => item && item.length > 0)
//                       ?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}
//             {advice?.length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     ADVICE :
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {advice?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}

//             {instruction?.length > 0 && (
//               <>
//                 <div style={blackLineStyle}></div>
//                 <div
//                   style={{
//                     paddingLeft: "5px",
//                     marginTop: "-5px",
//                     marginBottom: "-5px",
//                   }}
//                 >
//                   <span style={{ fontWeight: "600", fontSize: headingFont }}>
//                     SPECIAL INSTRUCTIONS :
//                   </span>{" "}
//                   <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
//                     {instruction?.join(", ")}
//                   </span>
//                 </div>
//               </>
//             )}
//           </>
//         )}
//         <table style={{ width: "100%", paddingLeft: "5px", marginTop: "30px" }}>
//           <tbody>
//             <tr style={{ verticalAlign: "bottom", width: "100%" }}>
//               <td style={{ width: "50%" }}>
//                 <div className="text-left">
//                   <table
//                     style={{
//                       borderCollapse: "collapse",
//                     }}
//                   >
//                     <tbody>
//                       <tr
//                         style={{
//                           verticalAlign: "baseline",
//                         }}
//                       >
//                         <td
//                           style={{
//                             paddingRight: "10px",
//                           }}
//                         >
//                           <QRCode
//                             value={`https://welldonehealth.in/doctor-details/${doctor?.slug}/${clinicDetails?.slug}`}
//                             size={50 + fontSize}
//                           />
//                         </td>
//                         <td
//                           style={{
//                             verticalAlign: "bottom",
//                             maxWidth: "150px",
//                           }}
//                         >
//                           <div
//                             style={{
//                               fontSize: `${
//                                 pageSize === "A5" ? paraFont : fontSize + "px"
//                               }`,
//                             }}
//                           >
//                             Scan the QR every time you visit your doctor.
//                           </div>
//                           <a
//                             href="https://welldonehealth.in"
//                             style={{
//                               color: "#007bff",
//                               textDecoration: "none",
//                               fontSize: `${
//                                 pageSize === "A5" ? paraFont : fontSize + "px"
//                               }`,
//                             }}
//                           >
//                             welldonehealth.in
//                           </a>
//                         </td>
//                       </tr>
//                     </tbody>
//                   </table>
//                 </div>
//               </td>
//               <td style={{ width: "50%" }}>
//                 <div
//                   style={{
//                     float: "right",
//                     fontSize: `${
//                       pageSize === "A5" ? paraFont : fontSize + "px"
//                     }`,
//                     textAlign: "right",
//                   }}
//                 >
//                   {signature && <img src={signature} height={40} />}
//                   <div className="th-fw-600">
//                     Dr.{" "}
//                     {`${doctor?.first_name || ""} ${
//                       doctor?.middle_name || ""
//                     } ${doctor?.last_name || ""}`.trim()}
//                   </div>
//                   <div className="">(Reg No : {doctor?.registration_no})</div>
//                 </div>
//               </td>
//             </tr>
//           </tbody>
//         </table>
//         {customLayout ? (
//           footerImage ? (
//             <img
//               src={footerImage}
//               style={{
//                 height: `${bottomMargin}cm`,
//                 marginTop: "10px",
//                 width: "100%",
//               }}
//             />
//           ) : (
//             <div
//               className="w-100"
//               style={{
//                 height: `${bottomMargin}cm`,
//                 marginTop: "10px",
//                 background: isPrint ? "#FFFFFF" : "#F0F0F0",
//               }}
//             />
//           )
//         ) : (
//           <footer>
//             <div className="" style={{ marginTop: "0px", width: " 100%" }}>
//               <div className="th-blue-line" style={{ marginTop: "10px" }}></div>
//               <div className="th-red-line"></div>
//               <div
//                 className="th-blue-line"
//                 style={{ marginBottom: "20px" }}
//               ></div>
//               <div style={{ fontSize: headingFont, paddingLeft: "5px" }}>
//                 {clinicDetails?.establishment_name?.toUpperCase()}
//               </div>
//               <div
//                 style={{
//                   fontSize: "10px !important",
//                   paddingLeft: "5px",
//                   color: "rgba(0, 0, 0, 0.40)",
//                 }}
//               >
//                 <div style={{ fontSize: paraFont }}>
//                   {clinicDetails?.owner_details_address?.address?.toUpperCase()}
//                 </div>
//               </div>
//               <div
//                 style={{
//                   fontSize: "10px !important",
//                   paddingLeft: "5px",
//                   color: "rgba(0, 0, 0, 0.40)",
//                 }}
//               >
//                 <div style={{ fontSize: paraFont }}>
//                   {clinicDetails?.owner_details_address?.public_contact?.toUpperCase()}
//                 </div>
//               </div>
//             </div>
//           </footer>
//         )}
//       </div>
//     </div>
//   );
// }

// export default PrescriptionPreview;



import React from "react";
import "./index.css";
import QRCode from "react-qr-code";
import logo from "../../../assest/images/welldone.png";
import calculateAge from "../../../utils/calculateAge";
import { mapPatientPrefix } from "../../../utils/constants";
import { getBMIClassification, calculateBMI } from "../../../utils/calculateBMI";

function PrescriptionPreview({
  patient,
  appointment_number,
  doctor,
  vitalSigns,
  diagnosis,
  summary,
  prescription,
  clinicDetails,
  format,
  revisit,
  tests,
  instruction,
  advice,
  customLayout,
  topMargin = 0,
  bottomMargin = 0,
  symptoms,
  observations, // This should be the observations data from the new subsection
  findings, // This should be the findings data (previously called observation)
  date,
  pageSize,
  fontSize,
  headerImage,
  footerImage,
  showBackground,
  backgroundGraphics,
  signature = null,
  followupNote,
  isPrint = false,
  medicinalNote,
  investigations = [],
}) {
  // Helper function to capitalize first letter
  const capitalizeFirstLetter = (str) => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  // Helper function to format date with day of the week and calculate duration
  const formatDateWithDay = (dateString, currentDate = new Date()) => {
    if (!dateString) return "";
    
    let revisitDate;
    
    // Try to parse the revisit date in different formats
    if (dateString.includes("/")) {
      const parts = dateString.split("/");
      if (parts[2] && parts[2].length === 4) {
        revisitDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
      } else {
        revisitDate = new Date(dateString);
      }
    } else {
      revisitDate = new Date(dateString);
    }
    
    // If revisit date is invalid, return the original string
    if (isNaN(revisitDate.getTime())) {
      return dateString;
    }
    
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = days[revisitDate.getDay()];
    
    // Format the date as DD MMM YYYY (03 Dec 2025)
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedDate = `${revisitDate.getDate().toString().padStart(2, '0')} ${months[revisitDate.getMonth()]} ${revisitDate.getFullYear()}`;
    
    // Calculate days difference
    const timeDiff = revisitDate.getTime() - currentDate.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    if (daysDiff > 0) {
      return `After ${daysDiff} day${daysDiff !== 1 ? 's' : ''} - ${formattedDate} (${dayName})`;
    } else if (daysDiff === 0) {
      return `Today - ${formattedDate} (${dayName})`;
    } else {
      return `${formattedDate} (${dayName})`;
    }
  };

  let headingFont = pageSize == "A5" ? `${fontSize - 6}px ` : `${fontSize}px `;
  let paraFont = pageSize == "A5" ? `${fontSize - 4}px ` : `${fontSize}px `;
  let tableFont = pageSize == "A5" ? `${fontSize - 6}px ` : `${fontSize}px `;
  let margins =
    pageSize == "A5"
      ? `${fontSize > 14 ? 12 : fontSize - 4}px`
      : `${fontSize < 14 ? fontSize - 4 : 15}px`;

  let vitals = Object.keys(vitalSigns)?.map((key) => {
    if (
      key == "weight" ||
      key?.includes("bp") ||
      key?.includes("by") ||
      key?.includes("height") ||
      key?.includes("age") ||
      !vitalSigns[key]
    ) {
      return null;
    }
    
    // Special formatting for specific vitals
    if (key === "spo2") {
      return `SpO2 : ${vitalSigns[key]}%`;
    }
    if (key === "temperature") {
      return `Temperature : ${vitalSigns[key]}°F`;
    }
    if (key === "pulse") {
      return `Pulse : ${vitalSigns[key]} bpm`;
    }
    if (key === "respiratory_rate") {
      return `Respiratory Rate : ${vitalSigns[key]} breaths/min`;
    }
    if (key === "glucose_level") {
      return `Blood Glucose : ${vitalSigns[key]} mg/dL`;
    }
    if (key === "menstrual") {
      return `Menstrual Cycle : ${vitalSigns[key]}`;
    }
    if (key === "blood_group") {
      return `Blood Group : ${vitalSigns[key]?.toUpperCase()}`;
    }
    if(key === "bsa"){
      return `Bsa : ${vitalSigns[key]} cm`
    }
    if(key === "hip"){
      return `Hip : ${vitalSigns[key]} cm`
    }
    if(key === "waist"){
      return `Waist : ${vitalSigns[key]} cm`
    }
    
    return `${key?.split("_")?.join(" ")} : ${vitalSigns[key]}`;
  });

  // if (vitalSigns?.weight) {
  //   vitals.push(`Weight : ${vitalSigns?.weight} ${vitalSigns?.weight_unit || "kg"}`);
  // }
  if (vitalSigns?.high_bp && vitalSigns?.low_bp) {
    vitals.push(
      `Blood Pressure : ${vitalSigns?.low_bp}/${vitalSigns?.high_bp} mm/Hg`
    );
  }
  if (vitalSigns?.height) {
    vitals.push(`Height : ${vitalSigns?.height} ${vitalSigns?.height_unit}`);
  }
  
  // Calculate and add BMI if both weight and height are present
  const currentWeight = vitalSigns?.weight || patient?.weight;
  const currentHeight = vitalSigns?.height;
  const heightUnit = vitalSigns?.height_unit || 'cm';
  
  if (currentWeight && currentHeight) {
    const bmiValue = calculateBMI(currentWeight, currentHeight, heightUnit);
    if (bmiValue) {
      const classification = getBMIClassification(bmiValue);
      vitals.push(`BMI : ${bmiValue} kg/m² (${classification})`);
    }
  }
  
  vitals = vitals?.filter((vital) => vital);

  const watermarkStyle = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    fontSize: "5rem",
    whiteSpace: "nowrap",
    pointerEvents: "none",
    zIndex: 2,
    opacity: 0.2,
  };
  const contentStyle = {
    position: "relative",
    zIndex: 1,
  };
  const blackLineStyle = {
    marginTop: "7px",
    marginBottom: "7px",
    backgroundColor: "#ABABAB",
    height: "1px",
  };

  return (
    <div className="container bg-white" id="prescription">
      {showBackground && (
        <img
          src={backgroundGraphics ?? logo}
          height={200}
          style={watermarkStyle}
        />
      )}
      <div style={contentStyle}>
        {customLayout ? (
          headerImage ? (
            <img
              src={headerImage}
              style={{
                height: `${topMargin}cm`,
                marginBottom: "10px",
                width: "100%",
              }}
            />
          ) : (
            <div
              className="w-100"
              style={{
                height: `${topMargin}cm`,
                marginBottom: "10px",
                background: isPrint ? "#FFFFFF" : "#F0F0F0",
              }}
            />
          )
        ) : (
          <>
            <table className="image-table">
              <tbody>
                <tr>
                  <td style={{ textAlign: "start" }}>
                    <div style={{ fontWeight: "600", fontSize: headingFont }}>
                      Dr.{" "}
                      {[
                        doctor?.first_name || "",
                        doctor?.middle_name || "",
                        doctor?.last_name || "",
                      ]
                        .filter(Boolean)
                        .join(" ")
                        .toUpperCase()}
                    </div>

                    <div style={{ fontWeight: "500", fontSize: paraFont }}>
                      {doctor?.practice_specialty__specialty?.toUpperCase()}
                    </div>
                    <div style={{ fontWeight: "500", fontSize: paraFont }}>
                      REG NO : {doctor?.registration_no}
                    </div>
                    <div style={{ maxWidth: "400px", fontSize: paraFont }}>
                      {doctor?.qualification?.toUpperCase()}
                    </div>
                  </td>
                  <td></td>
                  <td>
                    {/* <img
                      loading="eager"
                      className="th-image-logo"
                      src={logo}
                      alt="First Image"
                      style={{ height: pageSize == "A5" ? "60px" : "100px" }}
                    /> */}
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="th-blue-line" style={{ marginTop: "0px" }}></div>
            <div className="th-red-line"></div>
            <div
              className="th-blue-line"
              style={{ marginBottom: "20px" }}
            ></div>
          </>
        )}
        <div
          className=""
          style={{
            border: "1px solid #4d4d4d",
            borderRadius: "4px",
            padding: "5px 0px",
          }}
        >
          <table
            className="bill-to-table th-customLayout-margin"
            style={{
              width: "100%",
            }}
          >
            <tbody>
              <tr>
                <td
                  style={{
                    width: "50%",
                    paddingLeft: "2%",
                    verticalAlign: "baseline",
                  }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                      <tr>
                        <td
                          style={{
                            width: "20%",
                            textAlign: "start",
                            marginTop: "1rem",
                          }}
                        >
                          <div style={{ fontSize: tableFont }}>Reg No.</div>
                        </td>
                        <td style={{ width: "5%" }}>
                          <div style={{ fontSize: tableFont }}>:</div>
                        </td>
                        <td style={{ textAlign: "start" }}>
                          <div style={{ fontSize: tableFont }}>
                            {patient?.appointment__appointment_number ??
                              appointment_number}
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td
                          style={{
                            width: "30%",
                            textAlign: "start",
                            marginTop: "1rem",
                          }}
                        >
                          <div style={{ fontSize: tableFont }}>Name</div>
                      </td>
                      <td style={{ width: "5%" }}>
                        <div style={{ fontSize: tableFont }}>:</div>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <div style={{ fontSize: tableFont, textTransform: "capitalize" }}>
                          <span
                            style={{
                              fontWeight: "700", // Bold for name
                              color: "#000",
                              marginRight: "4px",
                            }}
                          >
                            {[
                              patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
                              patient?.first_name ?? "",
                              patient?.middle_name ?? "",
                              patient?.last_name ?? "",
                            ]
                              ?.join(" ")
                              ?.trim()}
                          </span>
                          {patient?.contact && (
                            <span style={{ fontWeight: "500", color: "#000" }}>
                              ({patient?.contact})
                            </span>
                          )}
                        </div>
                        </td>
                      </tr>
                      <tr>
                        <td
                          style={{
                            width: "20%",
                            textAlign: "start",
                            marginTop: "1rem",
                          }}
                        >
                          <div style={{ fontSize: tableFont }}>
                            {patient?.age && patient?.gender ? "Age / Gender": `${patient?.age ? "Age" : ""}${patient?.gender ? "Gender" : ""}`}
                          </div>
                        </td>
                        <td style={{ width: "5%" }}>
                          <div style={{ fontSize: tableFont }}>:</div>
                        </td>
                        <td style={{ textAlign: "start" }}>
                          <div style={{ fontSize: tableFont }}>
                            {patient?.age && patient?.gender ?
                            `${patient.age} / ${patient?.gender.toUpperCase()}`
                            :
                            `${patient?.age ? patient.age : ""}${patient?.gender ? patient?.gender.toUpperCase() : ""}`
                            }
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
                <td
                  style={{
                    width: "50%",
                    paddingLeft: "2%",
                    verticalAlign: "baseline",
                  }}
                >
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                      <tr>
                        <td
                          style={{
                            width: "20%",
                            textAlign: "start",
                            marginTop: "1rem",
                          }}
                        >
                          <div style={{ fontSize: tableFont }}>Date</div>
                        </td>
                        <td style={{ width: "5%" }}>
                          <div style={{ fontSize: tableFont }}>:</div>
                        </td>
                        <td style={{ textAlign: "start" }}>
                          <div style={{ fontSize: tableFont }}>{date}</div>
                        </td>
                      </tr>
                      {vitalSigns?.referred_by && (
                        <tr>
                          <td
                            style={{
                              width: "20%",
                              textAlign: "start",
                              marginTop: "1rem",
                            }}
                          >
                            <div style={{ fontSize: tableFont }}>
                              Referred By
                            </div>
                          </td>
                          <td style={{ width: "5%" }}>
                            <div style={{ fontSize: tableFont }}>:</div>
                          </td>
                          <td style={{ textAlign: "start" }}>
                            <div style={{ fontSize: tableFont }}>
                              {vitalSigns?.referred_by}
                            </div>
                          </td>
                        </tr>
                      )}
                      {(patient?.weight || vitalSigns?.weight) && (
                        <tr>
                          <td
                            style={{
                              width: "30%",
                              textAlign: "start",
                              marginTop: "1rem",
                            }}
                          >
                            <div style={{ fontSize: tableFont }}>Weight</div>
                          </td>
                          <td style={{ width: "5%" }}>
                            <div style={{ fontSize: tableFont }}>:</div>
                          </td>
                          <td style={{ textAlign: "start" }}>
                            <div style={{ fontSize: tableFont }}>
                              {vitalSigns?.weight ?? patient?.weight} {vitalSigns?.weight_unit || "kg"}
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        {vitals?.length > 0 && (
          <>
            <div style={{ paddingLeft: "5px", marginBottom: "-5px" }}>
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                VITALS :
              </span>{" "}
              <span
                style={{
                  marginLeft: "10px",
                  fontSize: paraFont,
                  textTransform: "capitalize",
                }}
              >
                {vitals?.length > 0 ? vitals?.join(", ") : "N/A"}
              </span>
            </div>
          </>
        )}
        {symptoms?.length > 0 && (
          <>
            {vitals?.length > 0 && <div style={blackLineStyle}></div>}
            <div
              style={{
                paddingLeft: "5px",
                marginTop: vitals?.length > 0 ? "-5px" : 0,
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                SYMPTOMS :
              </span>{" "}
              <span
                style={{
                  marginLeft: "10px",
                  fontSize: paraFont,
                }}
              >
                {symptoms?.join(",")}
              </span>
            </div>
          </>
        )}
        
        {/* FINDINGS SECTION - From the main findings section */}
        {findings?.length > 0 && (
          <>
            <div style={blackLineStyle}></div>
            <div
              style={{
                paddingLeft: "5px",
                marginTop: "-5px",
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                FINDINGS :
              </span>{" "}
              <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                {findings?.join(",")}
              </span>
            </div>
          </>
        )}
        {/* OBSERVATIONS SECTION - From the new observations subsection */}
{Array.isArray(observations) && observations.length > 0 && (
  <>
    <div style={blackLineStyle}></div>
    <div
      style={{
        paddingLeft: "5px",
        marginTop: "-5px",
        marginBottom: "-5px",
      }}
    >
      <span style={{ fontWeight: "600", fontSize: headingFont }}>
        OBSERVATIONS :
      </span>{" "}
      <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
        {observations.map(obs => 
          typeof obs === 'string' ? obs : (obs.text || obs.name || JSON.stringify(obs))
        ).join(", ")}
      </span>
    </div>
  </>
)}
        
        {diagnosis?.length > 0 && (
          <>
            <div style={blackLineStyle}></div>
            <div
              style={{
                paddingLeft: "5px",
                marginTop: "-5px",
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                DIAGNOSIS :
              </span>{" "}
              <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                {diagnosis?.join(",")}
              </span>
            </div>
          </>
        )}
        {summary?.length > 0 && (
          <>
            {" "}
            <div style={blackLineStyle}></div>
            <div
              style={{
                paddingLeft: "5px",
                marginTop: "-5px",
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                SUMMARY :
              </span>{" "}
              <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                {summary?.join(",")}
              </span>
            </div>
          </>
        )}
        <div style={blackLineStyle}></div>
        <img
          src="https://cdn-icons-png.flaticon.com/128/100/100504.png"
          height={pageSize == "A5" ? 15 : 20}
          style={{ marginBottom: "5px" }}
        />
        <table
          className="bg-color"
          style={{
            width: "100%",
            paddingLeft: "5px",
            background: "#f4f4f4",
          }}
        >
          <tbody>
            <tr>
              <td
                style={{ width: "5%", fontSize: paraFont, fontWeight: "600" }}
              >
                No.
              </td>
              <td
                style={{ width: "30%", fontSize: paraFont, fontWeight: "600" }}
              >
                Drug name
              </td>

              <td
                style={{ width: "30%", fontSize: paraFont, fontWeight: "600" }}
              >
                Instruction
              </td>
              <td
                style={{ width: "15%", fontSize: paraFont, fontWeight: "600" }}
              >
                Days
              </td>
            </tr>
          </tbody>
        </table>

        <table
          style={{
            width: "100%",
            paddingLeft: "5px",
            borderSpacing: "0 7px",
            borderCollapse: "collapse",
          }}
          border={1}
        >
          <tbody>
            {prescription?.map((each, index) => (
              <tr key={index}>
                <td
                  style={{
                    width: "5%",
                    fontSize: paraFont,
                    paddingLeft: "5px",
                  }}
                >
                  {index + 1}
                </td>
                <td
                  style={{
                    width: "30%",
                    fontSize: paraFont,
                    paddingLeft: "5px",
                  }}
                >
                  <div style={{ fontWeight: 600 }}>
                    {each.type && each.drug_name ?
                      each?.type?.toUpperCase()+"."+each?.drug_name?.toUpperCase().replace(each?.type?.toUpperCase(),"" ) 
                      : each?.drug_name?.toUpperCase()
                    }
                  </div>
                  <div style={{ fontSize: "8px", maxWidth: "200px" }}>
                    {each?.composition_name
                      ? each?.composition_name?.length > 40
                        ? ""
                        : each?.composition_name?.toUpperCase()
                      : ""}
                  </div>
                </td>

                <td
                  style={{
                    width: "30%",
                    fontSize: paraFont,
                    paddingLeft: "5px",
                  }}
                >
                  <div style={{ fontSize: paraFont }}>
                    {each?.route_obj?.title}
                    <b> {each?.number_of_tablets} </b>
                    {each?.route_obj?.description}
                  </div>
                  {each?.frequency_obj?.title || each?.Intake_obj?.title ? (
                    <div style={{ fontSize: paraFont }}>
                      {each?.frequency_obj?.title && (
                        <span style={{ fontWeight: 600 }}>
                          ({each?.frequency_obj?.title?.toUpperCase()}){" "}
                        </span>
                      )}
                      {each?.Intake_obj?.title &&
                        each?.Intake_obj?.title?.toUpperCase()}
                    </div>
                  ) : (
                    "--"
                  )}
                </td>
                <td
                  style={{
                    width: "15%",
                    fontSize: paraFont,
                    paddingLeft: "5px",
                  }}
                >
                  {each?.durationNumber} {each?.duration}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {medicinalNote && (
          <>
            <div style={blackLineStyle}></div>
            <div
              style={{
                paddingLeft: "5px",
                marginTop: "-5px",
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                MEDICINAL NOTE :
              </span>{" "}
              <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                {medicinalNote}
              </span>
            </div>
          </>
        )}
        {format !== "general" && (
          <>
            <div style={blackLineStyle}></div>
            <div
              style={{
                paddingLeft: "5px",
                marginTop: "-5px",
                marginBottom: "-5px",
              }}
            >
              <span style={{ fontWeight: "600", fontSize: headingFont }}>
                NEXT VISIT :
              </span>{" "}
              <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                {formatDateWithDay(revisit)} {/* Use the updated function here */}
                {followupNote && (
                  <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                    , {followupNote}
                  </span>
                )}
              </span>
            </div>
            {tests?.length > 0 && (
              <>
                <div style={blackLineStyle}></div>
                <div
                  style={{
                    paddingLeft: "5px",
                    marginTop: "-5px",
                    marginBottom: "-5px",
                  }}
                >
                  <span style={{ fontWeight: "600", fontSize: headingFont }}>
                    TESTS :
                  </span>{" "}
                  <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                    {tests?.join(", ")}
                  </span>
                </div>
              </>
            )}
            {/* Show investigations section only for investigations */}
            {investigations?.filter(inv => inv.parameter && inv.parameter.trim()).length > 0 && (
              <>
                <div style={blackLineStyle}></div>
                <div
                  style={{
                    paddingLeft: "5px",
                    marginTop: "-5px",
                    marginBottom: "-5px",
                  }}
                >
                  <span style={{ fontWeight: "600", fontSize: headingFont }}>
                    Investigation -
                  </span>{" "}
                  <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                    {investigations
                      ?.filter(inv => inv.parameter && inv.parameter.trim())
                      ?.map(inv => {
                        let result = '';
                        if (inv.parameter && inv.parameter.trim()) {
                          result = capitalizeFirstLetter(inv.parameter.trim());
                          
                          // Add result if available
                          if (inv.result && inv.result.trim()) {
                            result += `-${inv.result.trim()}`;
                          }
                          
                          // Add unit if available
                          if (inv.unit && inv.unit.trim()) {
                            result += ` ${inv.unit.trim()}`;
                          }
                          
              //             // Reference range excluded from display
              //             if (inv.reference_range && inv.reference_range.trim()) {
              //   result += ` (Ref: ${inv.reference_range.trim()})`;
              // }
                        }
                        return result;
                      })
                      ?.filter(item => item && item.length > 0)
                      ?.join(", ")}
                  </span>
                </div>
              </>
            )}
           {advice && advice.length > 0 && (
  <>
    <div style={blackLineStyle}></div>
    <div
      style={{
        paddingLeft: "5px",
        marginTop: "-5px",
        marginBottom: "-5px",
      }}
    >
      <span style={{ fontWeight: "600", fontSize: headingFont }}>
        ADVICE :
      </span>{" "}
      <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
        {Array.isArray(advice) ? advice.join(", ") : advice}
      </span>
    </div>
  </>
)}

            {instruction?.length > 0 && (
              <>
                <div style={blackLineStyle}></div>
                <div
                  style={{
                    paddingLeft: "5px",
                    marginTop: "-5px",
                    marginBottom: "-5px",
                  }}
                >
                  <span style={{ fontWeight: "600", fontSize: headingFont }}>
                    SPECIAL INSTRUCTIONS :
                  </span>{" "}
                  <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                    {instruction?.join(", ")}
                  </span>
                </div>
              </>
            )}
          </>
        )}
        <table style={{ width: "100%", paddingLeft: "5px", marginTop: "30px" }}>
          <tbody>
            <tr style={{ verticalAlign: "bottom", width: "100%" }}>
              <td style={{ width: "50%" }}>
                <div className="text-left">
                  <table
                    style={{
                      borderCollapse: "collapse",
                    }}
                  >
                    <tbody>
                      <tr
                        style={{
                          verticalAlign: "baseline",
                        }}
                      >
                        <td
                          style={{
                            paddingRight: "10px",
                          }}
                        >
                          <QRCode
                            value={`https://welldonehealth.in/doctor-details/${doctor?.slug}/${clinicDetails?.slug}`}
                            size={50 + fontSize}
                          />
                        </td>
                        <td
                          style={{
                            verticalAlign: "bottom",
                            maxWidth: "150px",
                          }}
                        >
                          <div
                            style={{
                              fontSize: `${
                                pageSize === "A5" ? paraFont : fontSize + "px"
                              }`,
                            }}
                          >
                            Scan the QR every time you visit your doctor.
                          </div>
                          <a
                            href="https://welldonehealth.in"
                            style={{
                              color: "#007bff",
                              textDecoration: "none",
                              fontSize: `${
                                pageSize === "A5" ? paraFont : fontSize + "px"
                              }`,
                            }}
                          >
                            welldonehealth.in
                          </a>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </td>
              <td style={{ width: "50%" }}>
                <div
                  style={{
                    float: "right",
                    fontSize: `${
                      pageSize === "A5" ? paraFont : fontSize + "px"
                    }`,
                    textAlign: "right",
                  }}
                >
                  {signature && <img src={signature} height={40} />}
                  <div className="th-fw-600">
                    Dr.{" "}
                    {`${doctor?.first_name || ""} ${
                      doctor?.middle_name || ""
                    } ${doctor?.last_name || ""}`.trim()}
                  </div>
                  <div className="">(Reg No : {doctor?.registration_no})</div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        {customLayout ? (
          footerImage ? (
            <img
              src={footerImage}
              style={{
                height: `${bottomMargin}cm`,
                marginTop: "10px",
                width: "100%",
              }}
            />
          ) : (
            <div
              className="w-100"
              style={{
                height: `${bottomMargin}cm`,
                marginTop: "10px",
                background: isPrint ? "#FFFFFF" : "#F0F0F0",
              }}
            />
          )
        ) : (
          <footer>
            <div className="" style={{ marginTop: "0px", width: " 100%" }}>
              <div className="th-blue-line" style={{ marginTop: "10px" }}></div>
              <div className="th-red-line"></div>
              <div
                className="th-blue-line"
                style={{ marginBottom: "20px" }}
              ></div>
              <div style={{ fontSize: headingFont, paddingLeft: "5px" }}>
                {clinicDetails?.establishment_name?.toUpperCase()}
              </div>
              <div
                style={{
                  fontSize: "10px !important",
                  paddingLeft: "5px",
                  color: "rgba(0, 0, 0, 0.40)",
                }}
              >
                <div style={{ fontSize: paraFont }}>
                  {clinicDetails?.owner_details_address?.address?.toUpperCase()}
                </div>
              </div>
              <div
                style={{
                  fontSize: "10px !important",
                  paddingLeft: "5px",
                  color: "rgba(0, 0, 0, 0.40)",
                }}
              >
                <div style={{ fontSize: paraFont }}>
                  {clinicDetails?.owner_details_address?.public_contact?.toUpperCase()}
                </div>
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}

export default PrescriptionPreview;