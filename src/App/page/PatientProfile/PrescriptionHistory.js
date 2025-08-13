import {
  LeftOutlined,
  PlusCircleOutlined,
  PrinterOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { Button, Empty, Space, Spin, Tag, Image } from "antd";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
import { useData } from "../../../context/data-context";
import printPrescription from "../../utils/printPrescription";
import { getAllTranslated } from "../../utils/getTranslations";

function PrescriptionHistory({
  history,
  patient,
  templateModal,
  setTemplateModal,
  setTemplateDetails,
}) {
  useEffect(() => {
    setPrescriptions(history);
  }, [history]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [prescriptionDetails, setPrescriptionDetails] = useState();
  const [translating, setTranslating] = useState(true);

  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctorDetails, selectedBranchDetails, settings } = storedData;

  useEffect(() => {
    let prescriptionInitial = prescriptions[selectedIndex]?.prescription;
    if (!prescriptions[selectedIndex]?.analog_prescription) {
      getPrescriptionDetails(prescriptionInitial);
    }
  }, [selectedIndex, prescriptions]);

  const getPrescriptionDetails = async (prescriptionInitial) => {
    setTranslating(true);
    try {
      const {
        prescription: translatedPrescription,
        advice: translatedAdvice,
        instruction: translatedInstruction,
      } = await getAllTranslated(
        prescriptionInitial.prescription,
        prescriptionInitial?.instruction,
        prescriptionInitial?.advice,
        settings?.language ?? "en"
      );
      setPrescriptionDetails({
        ...prescriptionInitial,
        prescription: translatedPrescription,
        advice: translatedAdvice,
        instruction: translatedInstruction,
      });
    } catch (e) {
      console.log(e);
    } finally {
      setTranslating(false);
    }
  };

  const printImage = (imageUrl) => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Image</title>
          <style>
            img {
              max-width: 100%;
              height: auto;
            }
          </style>
        </head>
        <body>
          <img src="${imageUrl}" onload="window.print();" />
        </body>
      </html>
    `);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.close();
    }, 200);
  };

  return (
    <div className="details_card">
      <Spin spinning={translating} style={{width: "100%"}}>
        <div className="p-2 d-flex justify-content-between align-items-center">
          {history?.length > 0 ? (
            <>
              {" "}
              <div className="">
                {dayjs(prescriptions[selectedIndex]?.created_at).format(
                  "DD MMMM YYYY"
                )}
              </div>
              <div className="">
                <Tag
                  className="th-14 py-1 th-pointer"
                  color="magenta"
                  icon={<PlusCircleOutlined />}
                  onClick={() => {
                    setTemplateModal(true);
                    setTemplateDetails(prescriptions[selectedIndex]);
                  }}
                >
                  Template
                </Tag>
                <Button
                  icon={<PrinterOutlined />}
                  shape="circle"
                  size="small"
                  type="primary"
                  className="mx-3"
                  onClick={() => {
                    if (prescriptions[selectedIndex]?.analog_prescription) {
                      // Print the analog prescription image
                      printImage(
                        prescriptions[selectedIndex]?.analog_prescription
                      );
                    } else {
                      // Print the regular prescription
                      printPrescription({
                        appointment_number:
                          prescriptions[selectedIndex]
                            ?.appointment__appointment_number,
                        patient: patient,
                        prescriptionDetails: {
                          ...prescriptionDetails,
                          symptoms:
                            prescriptionDetails?.symptom_with_severity ??
                            prescriptionDetails?.symptoms,
                          medicinalNote: prescriptionDetails?.medicinalNote,
                        },
                        date: dayjs(
                          prescriptions[selectedIndex]?.created_at
                        ).format("D MMMM, YYYY"),
                        selectedDoctorDetails: selectedDoctorDetails,
                        selectedBranchDetails: selectedBranchDetails,
                        settings: settings,
                      });
                    }
                  }}
                />
                <Space align="center">
                  <Button
                    icon={<LeftOutlined />}
                    shape="circle"
                    size="small"
                    type="primary"
                    disabled={selectedIndex === 0}
                    onClick={() => {
                      setSelectedIndex((prev) => prev - 1);
                    }}
                  />
                  <p className="m-0">
                    {selectedIndex + 1} of {prescriptions?.length}
                  </p>
                  <Button
                    icon={<RightOutlined />}
                    shape="circle"
                    size="small"
                    type="primary"
                    disabled={selectedIndex === prescriptions.length - 1}
                    onClick={() => {
                      setSelectedIndex((prev) => prev + 1);
                    }}
                  />
                </Space>
              </div>
            </>
          ) : (
            <p className="m-0 th-14 th-fw-500">Prescription History</p>
          )}
        </div>
        <hr className="m-0" />
        <div
          className=""
          style={{ height: "calc(100vh - 300px)", overflowY: "scroll" }}
        >
          {history?.length > 0 ? (
            // Check if analog_prescription exists and is non-null
            prescriptions[selectedIndex]?.analog_prescription ? (
              // Display the analog prescription image
              <div className="d-flex justify-content-center align-items-center h-100">
                <Image
                  src={prescriptions[selectedIndex]?.analog_prescription}
                  alt="Analog Prescription"
                  style={{ maxWidth: "100%", maxHeight: "100%" }}
                />
              </div>
            ) : (
              // Otherwise, render the PrescriptionPreview component
              <PrescriptionPreview
                appointment_number={
                  prescriptions[selectedIndex]?.appointment__appointment_number
                }
                patient={patient}
                doctor={selectedDoctorDetails}
                vitalSigns={prescriptionDetails?.vital_sign ?? {}}
                diagnosis={prescriptionDetails?.diagnosis}
                summary={prescriptionDetails?.summary}
                prescription={prescriptionDetails?.prescription ?? []}
                clinicDetails={selectedBranchDetails}
                instruction={prescriptionDetails?.instruction?.filter(
                  (e) => e?.length > 0
                )}
                tests={prescriptionDetails?.lab_test?.map((e) => e.name)}
                investigations={prescriptionDetails?.investigations || []}
                revisit={prescriptionDetails?.next_follow_up || "No Follow Up"}
                advice={prescriptionDetails?.advice?.filter(
                  (e) => e?.length > 0
                )}
                observation={prescriptionDetails?.observation}
                symptoms={
                  prescriptionDetails?.symptom_with_severity ??
                  prescriptionDetails?.symptoms
                }
                date={dayjs(prescriptions[selectedIndex]?.created_at).format(
                  "D MMMM, YYYY"
                )}
                followupNote={prescriptionDetails?.followup_note}
                medicinalNote={prescriptionDetails?.medicinalNote}
                {...settings}
              />
            )
          ) : (
            <div className="h-100 d-flex align-items-center justify-content-center">
              <Empty description={"No Prescriptions"} />
            </div>
          )}
        </div>
      </Spin>
    </div>
  );
}

export default PrescriptionHistory;
