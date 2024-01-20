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
}) {
  console.log(vitalSigns, "prescription hai ye");
  console.log(patient, "patient", appointment_number);
  console.log(appointment_number, "appointment_number");
  return (
    <div className="container bg-white" id="prescription">
      {layout && (
        <>
          <table className="image-table">
            <tr>
              <td style={{ textAlign: "start" }}>
                <p style={{ fontWeight: "600", fontSize: "18px !important" }}>
                  Dr.{" "}
                  {(
                    doctor?.first_name +
                    " " +
                    doctor?.middle_name +
                    " " +
                    doctor?.last_name
                  )?.toUpperCase()}
                </p>
                <p style={{ fontWeight: "500" }}>
                  {doctor?.practice_speciality__speciality?.toUpperCase()}
                </p>
                <p style={{ fontWeight: "500" }}>
                  REG NO : {doctor?.registration_no}
                </p>
                <p style={{ maxWidth: "400px", fontSize: "12px !important" }}>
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
          marginTop: layout ? "0px" : `${layoutMargin}px`,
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
                      <p>Reg No.</p>
                    </td>
                    <td style={{ width: "5%" }}>
                      <p>:</p>
                    </td>
                    <td style={{ textAlign: "start" }}>
                      <p>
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
                      <p>Referred By</p>
                    </td>
                    <td style={{ width: "5%" }}>
                      <p>:</p>
                    </td>
                    <td style={{ textAlign: "start" }}>
                      <p>{vitalSigns?.refered_by}</p>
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
                      <p>Name</p>
                    </td>
                    <td style={{ width: "5%" }}>
                      <p>:</p>
                    </td>
                    <td style={{ textAlign: "start" }}>
                      <p>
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
                      <p>Age / Gender</p>
                    </td>
                    <td style={{ width: "5%" }}>
                      <p>:</p>
                    </td>
                    <td style={{ textAlign: "start" }}>
                      <p>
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
                        <p>Pulse</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p>{vitalSigns?.pulse}</p>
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
                        <p>Respiratory Rate</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p>{vitalSigns?.respiratory_rate}</p>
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
                        <p>Temperature</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p>{vitalSigns?.temperature}</p>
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
                        <p>Menstrual</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p>{vitalSigns?.menstrual}</p>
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
                      <p>Date</p>
                    </td>
                    <td style={{ width: "5%" }}>
                      <p>:</p>
                    </td>
                    <td style={{ textAlign: "start" }}>
                      <p>{date}</p>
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
                        <p>Wt</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p>{vitalSigns?.weight ?? patient?.weight}</p>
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
                        <p>Blood Group</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p>{vitalSigns?.blood_group}</p>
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
                        <p>Blood Group</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p>{vitalSigns?.glucose_level}</p>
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
                        <p>Height</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p>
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
                        <p>BP</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p>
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
                        <p>Medical History</p>
                      </td>
                      <td style={{ width: "5%" }}>
                        <p>:</p>
                      </td>
                      <td style={{ textAlign: "start" }}>
                        <p>{vitalSigns?.medical_history}</p>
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
            <span style={{ fontWeight: "600" }}>SYMPTOPMS :</span>{" "}
            <span style={{ fontSize: "14px !important", marginLeft: "10px" }}>
              {symptoms?.join(",")}
            </span>
          </div>
        </>
      )}
      {observation?.length > 0 && (
        <>
          <div className="th-black-line"></div>
          <div style={{ paddingLeft: "5px" }}>
            <span style={{ fontWeight: "600" }}>OBSERVATION :</span>{" "}
            <span style={{ fontSize: "14px !important", marginLeft: "10px" }}>
              {observation?.join(",")}
            </span>
          </div>
        </>
      )}
      {diagnosis?.length > 0 && (
        <>
          <div className="th-black-line"></div>
          <div style={{ paddingLeft: "5px" }}>
            <span style={{ fontWeight: "600" }}>DIAGNOSIS :</span>{" "}
            <span style={{ fontSize: "14px !important", marginLeft: "10px" }}>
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
            <span style={{ fontWeight: "600" }}>SUMMARY :</span>{" "}
            <span style={{ fontSize: "14px !important", marginLeft: "10px" }}>
              {summary?.join(",")}
            </span>
          </div>
        </>
      )}
      <div className="th-black-line"></div>
      <img
        src="https://cdn-icons-png.flaticon.com/128/100/100504.png"
        height={20}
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
            <td style={{ width: "5%", fontSize: "14px", fontWeight: "600" }}>
              No.
            </td>
            <td style={{ width: "20%", fontSize: "14px", fontWeight: "600" }}>
              Drug name
            </td>

            <td style={{ width: "40%", fontSize: "14px", fontWeight: "600" }}>
              Instruction
            </td>
            <td style={{ width: "15%", fontSize: "14px", fontWeight: "600" }}>
              Days
            </td>
          </tr>
        </tbody>
      </table>

      <table style={{ width: "100%", paddingLeft: "5px" }}>
        <tbody>
          {prescription?.map((each, index) => (
            <tr key={index}>
              <td style={{ width: "5%", fontSize: "14px" }}>
                <p>{index + 1}</p>
              </td>
              <td style={{ width: "20%", fontSize: "14px" }}>
                <p>{each?.drug_name?.toUpperCase()}</p>
              </td>

              <td style={{ width: "40%", fontSize: "14px" }}>
                <p>
                  {each?.route_obj?.title}
                  <b> {each?.number_of_tablets} </b>
                  {each?.route_obj?.description}
                </p>
                <p>
                  ({each?.frequency_obj?.title?.toUpperCase()}){" "}
                  {each?.Intake_obj?.title?.toUpperCase()}
                </p>
              </td>
              <td style={{ width: "15%", fontSize: "14px" }}>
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
            <span style={{ fontWeight: "600" }}>NEXT VISIT :</span>{" "}
            <span style={{ fontSize: "14px !important", marginLeft: "10px" }}>
              {revisit}
            </span>
          </div>
          {tests?.length > 0 && (
            <>
              <div className="th-black-line"></div>
              <div style={{ paddingLeft: "5px" }}>
                <span style={{ fontWeight: "600" }}>TESTS :</span>{" "}
                <span
                  style={{ fontSize: "14px !important", marginLeft: "10px" }}
                >
                  {tests?.join(", ")}
                </span>
              </div>
            </>
          )}
          {advice?.length > 0 && (
            <>
              <div className="th-black-line"></div>
              <div style={{ paddingLeft: "5px" }}>
                <span style={{ fontWeight: "600" }}>ADVICE :</span>{" "}
                <span
                  style={{ fontSize: "14px !important", marginLeft: "10px" }}
                >
                  {advice?.join(", ")}
                </span>
              </div>
            </>
          )}
          {instruction?.length > 0 && (
            <>
              <div className="th-black-line"></div>
              <div style={{ paddingLeft: "5px" }}>
                <span style={{ fontWeight: "600" }}>
                  SPECIAL INSTRUCTIONS :
                </span>{" "}
                <span
                  style={{ fontSize: "14px !important", marginLeft: "10px" }}
                >
                  {instruction?.join(", ")}
                </span>
              </div>
            </>
          )}
        </>
      )}
      <table style={{ width: "100%", paddingLeft: "5px" }}>
        <tr>
          <td style={{ width: "50%" }}></td>
          <td style={{ width: "50%" }}>
            <div className="text-right" style={{ marginTop: "100px" }}>
              <h6 className="th-fw-600">SIGN & STAMP</h6>
            </div>
          </td>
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
            <div style={{ fontSize: "18px", paddingLeft: "5px" }}>
              {clinicDetails?.establishment_name?.toUpperCase()}
            </div>
            <div
              style={{
                fontSize: "10px !important",
                paddingLeft: "5px",
                color: "rgba(0, 0, 0, 0.40)",
              }}
            >
              <p style={{ fontSize: "12px !important" }}>
                {clinicDetails?.owner_details__address?.toUpperCase()}
              </p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default PrescriptionPreview;
