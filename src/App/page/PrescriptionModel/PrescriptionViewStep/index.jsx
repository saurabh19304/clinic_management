import React, { useEffect, useState } from "react";
import PrescriptionPreview from "../PrescriptionPreview";
import "../index.css";
import { Avatar, Button, Form, Input, Modal, Space, Tag } from "antd";
import {
  HeatMapOutlined,
  LeftOutlined,
  PhoneOutlined,
  PlusOutlined,
  PrinterOutlined,
  SaveOutlined,
  YoutubeFilled,
} from "@ant-design/icons";
import getRandomColor from "../../../component/UtilComponents/getRandomColor";
import { useForm } from "antd/es/form/Form";
import DoctorReferral from "../DoctorReferral";
import {
  getTranslatedAdvice,
  getTranslatedInstruction,
  getTranslatedPrescription,
} from "../../../utils/getTranslations";
import { useData } from "../../../../context/data-context";
function PrescriptionViewStep({
  appointment_number,
  patient,
  doctor,
  vitalSigns,
  diagnosis,
  summary,
  prescription,
  clinicDetails,
  instruction,
  tests,
  observation,
  symptoms,
  revisit,
  advice,
  date,
  editAgain,
  saveAsTemplate,
  nameModal,
  setNameModal,
  templateLoading,
  templateAdded,
  handlePrintAndSave,
  onSubmit,
  settings,
  followupNote,
  submitLoading,
  referredDoctor,
  setReferredDoctor,
  medicinalNote,
  investigations = [],
}) {
  // Debug: Log investigations received in PrescriptionViewStep
  console.log('=== PrescriptionViewStep Props ===');
  console.log('investigations:', investigations);
  
  const [form] = useForm();
  const dataValue = useData();
  const { settings: config } = dataValue?.dataState;
  function saveTemplate(value) {
    saveAsTemplate(value?.title);
  }
  const [translatedData, setTranslatedData] = useState({
    prescription: prescription,
    instruction: instruction,
    advice: advice,
  });

  // useEffect(() => {
  //   getTranslatedPrescription(translatedData?.prescription);
  // }, []);
  useEffect(() => {
    getTranslatedPrescription(
      translatedData.prescription,
      config?.language ?? "en"
    )
      .then((data) => {
        setTranslatedData((prev) => ({
          ...prev,
          prescription: data,
        }));
      })
      .catch((err) => {
        console.log(err);
      });

    getTranslatedInstruction(
      translatedData.instruction,
      config?.language ?? "en"
    )
      .then((data) => {
        setTranslatedData((prev) => ({
          ...prev,
          instruction: data,
        }));
      })
      .catch((err) => {
        console.log(err);
      });

    // getTranslatedAdvice(translatedData.advice, config?.language ?? "en")
    //   .then((data) => {
    //     setTranslatedData((prev) => ({
    //       ...prev,
    //       advice: data,
    //     }));
    //   })
    //   .catch((err) => {
    //     console.log(err);
    //   });
  }, []);
  return (
    <>
      <div className="d-flex justify-content-between px-2">
        <Space className="">
          <Button onClick={editAgain} icon={<LeftOutlined />}>
            Edit Again
          </Button>
          {!templateAdded && (
            <Button
              onClick={() => {
                setNameModal(true);
              }}
              icon={<SaveOutlined />}
            >
              Save as template
            </Button>
          )}
        </Space>
        <Space className="">
          <Button
            loading={submitLoading}
            icon={<PrinterOutlined />}
            onClick={() => {
              onSubmit(false);
            }}
          >
            Submit
          </Button>
          <Button
            icon={<PrinterOutlined />}
            onClick={handlePrintAndSave}
            type="primary"
            loading={submitLoading}
          >
            Print & Submit
          </Button>
        </Space>
      </div>
      <div className=" row px-3">
        <div className="col-md-8 p-2">
          <div
            className="th-br-8 card th-hidden-scrollbar shadow-sm"
            style={{ maxHeight: "77vh", overflowY: "scroll" }}
          >
            <PrescriptionPreview
              appointment_number={appointment_number}
              patient={patient}
              doctor={doctor}
              vitalSigns={vitalSigns}
              diagnosis={diagnosis}
              summary={summary}
              prescription={translatedData?.prescription}
              medicinalNote={medicinalNote}
              clinicDetails={clinicDetails}
              instruction={translatedData?.instruction?.filter(
                (each) => each?.length > 0
              )}
              tests={tests}
              investigations={(() => {
                console.log('Passing investigations to PrescriptionPreview:', investigations);
                return investigations;
              })()}
              observation={observation}
              symptoms={symptoms}
              revisit={revisit}
              advice={translatedData?.advice?.filter(
                (each) => each?.length > 0
              )}
              date={date}
              {...settings}
              followupNote={followupNote}
            />
          </div>
        </div>
        <div className="p-2 col-md-4">
          <DoctorReferral
            doctorName={`Dr. ${[
              doctor?.first_name || "",
              doctor?.middle_name || "",
              doctor?.last_name || "",
            ]
              .filter(Boolean)
              .join(" ")}`}
            patientName={[
              patient?.first_name ?? "",
              patient?.middle_name ?? "",
              patient?.last_name ?? "",
            ]?.join(" ")}
            selectedCard={referredDoctor}
            setSelectedCard={setReferredDoctor}
          />
        </div>
      </div>
      <Modal
        open={nameModal}
        onCancel={() => {
          setNameModal(false);
        }}
        // title="Save Template"
        title={
          <div className="pr-5 d-flex justify-content-between  align-items-center  ">
            <div className="mr-3">Save Template</div>
            <div className="">
              <a
                href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
                target="__blank"
                className=""
              >
                <YoutubeFilled className="" style={{ color: "#FE0000" }} /> Need
                Help?
              </a>
            </div>
          </div>
        }
        okText="Save"
        okButtonProps={{
          htmlType: "submit",
          form: "templateForm",
          type: "primary",
          loading: templateLoading,
        }}
      >
        <Form
          layout="vertical"
          form={form}
          id="templateForm"
          onFinish={saveTemplate}
        >
          <Form.Item
            name="title"
            label="Save As"
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Input placeholder="Save as" className="w-100" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default PrescriptionViewStep;
