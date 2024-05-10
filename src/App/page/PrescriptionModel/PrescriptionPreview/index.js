import React from "react";
import "./index.css";
import moment from "moment";
function PrescriptionPreview({
  patient,
  appointment_number,
  doctor,
  vitalSigns,
  diagnosis,
  summary,
  prescription,
  image,
  clinicDetails,
  selectedFormat,
  revisit,
  tests,
  instruction,
  advice,
  layout,
  layoutMargin = 0,
  symptoms,
  observation,
  date,
  pageSize,
  followupNote,
}) {
  console.log(followupNote, "prescription hai ye");
  console.log(patient, "patient", appointment_number);
  console.log({ pageSize });
  let headingFont = pageSize == "A5" ? `14px !important` : `18px !important`;
  let paraFont = pageSize == "A5" && `12px !important`;
  let tableFont = pageSize == "A5" && `10px !important`;
  return (
    <div className="container bg-white" id="prescription">
      {layout && (
        <>
          <table className="image-table">
            <tr>
              <td style={{ textAlign: "start" }}>
                <p style={{ fontWeight: "600", fontSize: headingFont }}>
                  Dr.{" "}
                  {(
                    doctor?.first_name +
                    " " +
                    doctor?.middle_name +
                    " " +
                    doctor?.last_name
                  )?.toUpperCase()}
                </p>
                <p style={{ fontWeight: "500", fontSize: paraFont }}>
                  {doctor?.practice_specialty__specialty?.toUpperCase()}
                </p>
                <p style={{ fontWeight: "500", fontSize: paraFont }}>
                  REG NO : {doctor?.registration_no}
                </p>
                <p style={{ maxWidth: "400px", fontSize: paraFont }}>
                  {doctor?.qualification?.toUpperCase()}
                </p>
              </td>
              <td></td>
              <td>
                <img
                  loading="eager"
                  className="th-image-logo"
                  src={image}
                  alt="First Image"
                  style={{ height: pageSize == "A5" ? "60px" : "100px" }}
                />
              </td>
            </tr>
          </table>
          <div className="th-blue-line" style={{ marginTop: "20px" }}></div>
          <div className="th-red-line"></div>
          <div className="th-blue-line" style={{ marginBottom: "20px" }}></div>
        </>
      )}
      <table
        className="bill-to-table th-layout-margin"
        style={{
          width: "100%",
          marginBottom: "20px",
          marginTop: layout ? "0px" : `${layoutMargin}cm`,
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
                      <p style={{ fontSize: tableFont }}>Reg No.</p>
                    </td>
                    <td style={{ width: "5%" }}>
                      <p style={{ fontSize: tableFont }}>:</p>
                    </td>
                    <td style={{ textAlign: "start" }}>
                      <p style={{ fontSize: tableFont }}>
                        {patient?.appointment__appointment_number ??
                          appointment_number}
                      </p>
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
                      <p style={{ fontSize: tableFont }}>Referred By</p>
                    </td>
                    <td style={{ width: "5%" }}>
                      <p style={{ fontSize: tableFont }}>:</p>
                    </td>
                    <td style={{ textAlign: "start" }}>
                      <p style={{ fontSize: tableFont }}>
                        {vitalSigns?.refered_by}
                      </p>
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
                      <p style={{ fontSize: tableFont }}>Name</p>
                    </td>
                    <td style={{ width: "5%" }}>
                      <p style={{ fontSize: tableFont }}>:</p>
                    </td>
                    <td style={{ textAlign: "start" }}>
                      <p style={{ fontSize: tableFont }}>
                        {(
                          (patient?.first_name ?? "") +
                          " " +
                          (patient?.middle_name ?? "") +
                          " " +
                          (patient?.last_name ?? "")
                        )?.toUpperCase()}
                      </p>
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
                      <p style={{ fontSize: tableFont }}>Age / Gender</p>
                    </td>
                    <td style={{ width: "5%" }}>
                      <p style={{ fontSize: tableFont }}>:</p>
                    </td>
                    <td style={{ textAlign: "start" }}>
                      <p style={{ fontSize: tableFont }}>
                        {patient?.age} YEARS / {patient?.gender?.toUpperCase()}
                      </p>
                    </td>
                  </tr>
                  {vitalSigns?.pulse && (
                    <tr>
                      <td
                        style={{
                          width: "20%",
                          textAlign: "start",
                          marginTop: "1rem",
                        }}
                      >
                        <p style={{ fontSize: tableFont }}>Pulse</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p style={{ fontSize: tableFont }}>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p style={{ fontSize: tableFont }}>
                          {vitalSigns?.pulse}
                        </p>
                      </td>
                    </tr>
                  )}
                  {vitalSigns?.respiratory_rate && (
                    <tr>
                      <td
                        style={{
                          width: "20%",
                          textAlign: "start",
                          marginTop: "1rem",
                        }}
                      >
                        <p style={{ fontSize: tableFont }}>Respiratory Rate</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p style={{ fontSize: tableFont }}>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p style={{ fontSize: tableFont }}>
                          {vitalSigns?.respiratory_rate}
                        </p>
                      </td>
                    </tr>
                  )}
                  {vitalSigns?.temperature && (
                    <tr>
                      <td
                        style={{
                          width: "20%",
                          textAlign: "start",
                          marginTop: "1rem",
                        }}
                      >
                        <p style={{ fontSize: tableFont }}>Temperature</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p style={{ fontSize: tableFont }}>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p style={{ fontSize: tableFont }}>
                          {vitalSigns?.temperature}
                        </p>
                      </td>
                    </tr>
                  )}
                  {vitalSigns?.menstrual && (
                    <tr>
                      <td
                        style={{
                          width: "20%",
                          textAlign: "start",
                          marginTop: "1rem",
                        }}
                      >
                        <p style={{ fontSize: tableFont }}>Menstrual</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p style={{ fontSize: tableFont }}>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p style={{ fontSize: tableFont }}>
                          {vitalSigns?.menstrual}
                        </p>
                      </td>
                    </tr>
                  )}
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
                      <p style={{ fontSize: tableFont }}>Date</p>
                    </td>
                    <td style={{ width: "5%" }}>
                      <p style={{ fontSize: tableFont }}>:</p>
                    </td>
                    <td style={{ textAlign: "start" }}>
                      <p style={{ fontSize: tableFont }}>{date}</p>
                    </td>
                  </tr>
                  {(patient?.weight || vitalSigns?.weight) && (
                    <tr>
                      <td
                        style={{
                          width: "30%",
                          textAlign: "start",
                          marginTop: "1rem",
                        }}
                      >
                        <p style={{ fontSize: tableFont }}>Wt</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p style={{ fontSize: tableFont }}>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p style={{ fontSize: tableFont }}>
                          {vitalSigns?.weight ?? patient?.weight}
                        </p>
                      </td>
                    </tr>
                  )}
                  {vitalSigns?.blood_group && (
                    <tr>
                      <td
                        style={{
                          width: "20%",
                          textAlign: "start",
                          marginTop: "1rem",
                        }}
                      >
                        <p style={{ fontSize: tableFont }}>Blood Group</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p style={{ fontSize: tableFont }}>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p style={{ fontSize: tableFont }}>
                          {vitalSigns?.blood_group}
                        </p>
                      </td>
                    </tr>
                  )}
                  {vitalSigns?.glucose_level && (
                    <tr>
                      <td
                        style={{
                          width: "20%",
                          textAlign: "start",
                          marginTop: "1rem",
                        }}
                      >
                        <p style={{ fontSize: tableFont }}>Blood Group</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p style={{ fontSize: tableFont }}>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p style={{ fontSize: tableFont }}>
                          {vitalSigns?.glucose_level}
                        </p>
                      </td>
                    </tr>
                  )}

                  {vitalSigns?.height && (
                    <tr>
                      <td
                        style={{
                          width: "20%",
                          textAlign: "start",
                          marginTop: "1rem",
                        }}
                      >
                        <p style={{ fontSize: tableFont }}>Height</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p style={{ fontSize: tableFont }}>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p style={{ fontSize: tableFont }}>
                          {vitalSigns?.height} {vitalSigns?.height_unit ?? ""}
                        </p>
                      </td>
                    </tr>
                  )}
                  {vitalSigns?.high_bp && vitalSigns?.low_bp && (
                    <tr>
                      <td
                        style={{
                          width: "20%",
                          textAlign: "start",
                          marginTop: "1rem",
                        }}
                      >
                        <p style={{ fontSize: tableFont }}>BP</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p style={{ fontSize: tableFont }}>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p style={{ fontSize: tableFont }}>
                          {vitalSigns?.high_bp}/{vitalSigns?.low_bp}
                        </p>
                      </td>
                    </tr>
                  )}
                  {vitalSigns?.medical_history && (
                    <tr>
                      <td
                        style={{
                          width: "20%",
                          textAlign: "start",
                          marginTop: "1rem",
                        }}
                      >
                        <p style={{ fontSize: tableFont }}>Medical History</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p style={{ fontSize: tableFont }}>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p style={{ fontSize: tableFont }}>
                          {vitalSigns?.medical_history}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
      {symptoms?.length > 0 && (
        <>
          <div className="th-black-line"></div>
          <div style={{ paddingLeft: "5px" }}>
            <span style={{ fontWeight: "600", fontSize: headingFont }}>
              SYMPTOPMS :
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
      {observation?.length > 0 && (
        <>
          <div className="th-black-line"></div>
          <div style={{ paddingLeft: "5px" }}>
            <span style={{ fontWeight: "600", fontSize: headingFont }}>
              OBSERVATION :
            </span>{" "}
            <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
              {observation?.join(",")}
            </span>
          </div>
        </>
      )}
      {diagnosis?.length > 0 && (
        <>
          <div className="th-black-line"></div>
          <div style={{ paddingLeft: "5px" }}>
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
          <div className="th-black-line"></div>
          <div style={{ paddingLeft: "5px" }}>
            <span style={{ fontWeight: "600", fontSize: headingFont }}>
              SUMMARY :
            </span>{" "}
            <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
              {summary?.join(",")}
            </span>
          </div>
        </>
      )}
      <div className="th-black-line"></div>
      <img
        src="https://cdn-icons-png.flaticon.com/128/100/100504.png"
        height={pageSize == "A5" ? 15 : 20}
        style={{ marginBottom: "5px" }}
      />
      <table
        className="bg-color"
        style={{
          width: "100%",
          paddingTop: "10px",
          paddingBottom: "10px",
          paddingLeft: "5px",
        }}
      >
        <tbody>
          <tr>
            <td style={{ width: "5%", fontSize: paraFont, fontWeight: "600" }}>
              No.
            </td>
            <td style={{ width: "20%", fontSize: paraFont, fontWeight: "600" }}>
              Drug name
            </td>

            <td style={{ width: "40%", fontSize: paraFont, fontWeight: "600" }}>
              Instruction
            </td>
            <td style={{ width: "15%", fontSize: paraFont, fontWeight: "600" }}>
              Days
            </td>
          </tr>
        </tbody>
      </table>

      <table style={{ width: "100%", paddingLeft: "5px" }}>
        <tbody>
          {prescription?.map((each, index) => (
            <tr key={index}>
              <td style={{ width: "5%", fontSize: paraFont }}>{index + 1}</td>
              <td style={{ width: "20%", fontSize: paraFont }}>
                {each?.drug_name?.toUpperCase()}
              </td>

              <td style={{ width: "40%", fontSize: paraFont }}>
                <p style={{ fontSize: paraFont }}>
                  {each?.route_obj?.title}
                  <b> {each?.number_of_tablets} </b>
                  {each?.route_obj?.description}
                </p>
                <p style={{ fontSize: paraFont }}>
                  ({each?.frequency_obj?.title?.toUpperCase()}){" "}
                  {each?.Intake_obj?.title?.toUpperCase()}
                </p>
              </td>
              <td style={{ width: "15%", fontSize: paraFont }}>
                {each?.durationNumber} days
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedFormat !== "general" && (
        <>
          <div className="th-black-line"></div>
          <div style={{ paddingLeft: "5px" }}>
            <span style={{ fontWeight: "600", fontSize: headingFont }}>
              NEXT VISIT :
            </span>{" "}
            <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
              {revisit}
            </span>
          </div>
          {followupNote && (
            <>
              {" "}
              <div className="th-black-line"></div>
              <div style={{ paddingLeft: "5px" }}>
                <span style={{ fontWeight: "600", fontSize: headingFont }}>
                  FOLLOW UP NOTE :
                </span>{" "}
                <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                  {followupNote}
                </span>
              </div>
            </>
          )}
          {tests?.length > 0 && (
            <>
              <div className="th-black-line"></div>
              <div style={{ paddingLeft: "5px" }}>
                <span style={{ fontWeight: "600", fontSize: headingFont }}>
                  TESTS :
                </span>{" "}
                <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                  {tests?.join(", ")}
                </span>
              </div>
            </>
          )}
          {advice?.length > 0 && (
            <>
              <div className="th-black-line"></div>
              <div style={{ paddingLeft: "5px" }}>
                <span style={{ fontWeight: "600", fontSize: headingFont }}>
                  ADVICE :
                </span>{" "}
                <span style={{ fontSize: paraFont, marginLeft: "10px" }}>
                  {advice?.join(", ")}
                </span>
              </div>
            </>
          )}
          {instruction?.length > 0 && (
            <>
              <div className="th-black-line"></div>
              <div style={{ paddingLeft: "5px" }}>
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
      <table style={{ width: "100%", paddingLeft: "5px" }}>
        <tr>
          <td style={{ width: "50%" }}>
            <div className="text-left" style={{ marginTop: "100px" }}>
              <h6 className="th-fw-600">SIGN & STAMP</h6>
            </div>
          </td>
          <td style={{ width: "50%" }}></td>
        </tr>
      </table>
      {layout && (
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
              <p style={{ fontSize: paraFont }}>
                {clinicDetails?.owner_details_address?.toUpperCase()}
              </p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default PrescriptionPreview;
