import { CloseCircleOutlined } from "@ant-design/icons";
import { Modal, Steps } from "antd";
import React, { useState } from "react";
import PatientForm from "./PatientForm";
import "./index.css";
import AppointmentForm from "./AppointmentForm";
export default function AppointmentModal({ modalVisible, closeModal }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [patientDetails, setPatientDetails] = useState(null);
  const handleClose = () => {
    setCurrentStep(0);
    closeModal();
  };
  return (
    <React.Fragment>
      <div className="">
        <Modal
          open={modalVisible}
          onCancel={() => {
            closeModal();
          }}
          style={{ top: "20px" }}
          closeIcon={<CloseCircleOutlined style={{ fontSize: "25px" }} />}
          title="Add Appointment"
          footer={null}
          width={window.innerWidth}
          centered={false}
          className="th-full-screen-modal"
        >
          <div className="py-3">
            <Steps
              current={currentStep}
              onChange={(key) => {
                console.log(key);
                setCurrentStep(key);
              }}
              items={[
                {
                  title: "Patient Form",
                },
                {
                  title: "Appointment Details",
                },
              ]}
            />
            <div className="mt-2">
              {currentStep === 0 && (
                <PatientForm
                  handleNext={() => {
                    setCurrentStep("1");
                  }}
                  setPatientDetails={(value) => {
                    setPatientDetails(value);
                  }}
                />
              )}
              {currentStep == 1 && (
                <AppointmentForm
                  patientDetails={patientDetails}
                  closeModal={handleClose}
                />
              )}
            </div>
          </div>
        </Modal>
      </div>
    </React.Fragment>
  );
}
