import { CloseCircleOutlined, SearchOutlined } from "@ant-design/icons";
import { Avatar, Button, Input, Modal, Steps, Tabs, message } from "antd";
import React, { useState } from "react";
import PatientForm from "./PatientForm";
import "./index.css";
import AppointmentForm from "./AppointmentForm";
import MyDesktop from "../UtilComponents/MyDesktop";
import axios from "axios";
import TabPane from "antd/es/tabs/TabPane";
export default function AppointmentModal({ modalVisible, closeModal }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [patientDetails, setPatientDetails] = useState(null);

  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(false);
  const [patientList, setPatientList] = useState([]);
  const [patientLoading, setPatientLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("1");

  const handleButtonClick = () => {
    // Switch to the second tab when the button is clicked
    setActiveTab("2");
  };

  const handleClose = () => {
    setCurrentStep(0);
    closeModal();
    setSearch("");
    setSelectedPatient(false);
    setPatientList(false);
    setPatientDetails(null);
  };
  const handleSearchPatient = (params = {}) => {
    if (search?.length === 10) {
      setPatientLoading(true);
      axios
        .get(`/apiV1/patient-basic-info/`, { params: { ...params } })
        .then((res) => {
          setPatientList(res?.data?.result);
        })
        .catch((err) => {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        })
        .finally(() => {
          setPatientLoading(false);
        });
    } else {
      message.error("Enter 10 Digit No.");
    }
  };

  const getRandomColor = () => {
    const letters = "0123456789ABCDEF";
    let color = "#";
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  };
  return (
    <React.Fragment>
      <div className="">
        <Modal
          open={modalVisible}
          onCancel={() => {
            closeModal();
            setActiveTab("1");
            setSearch("");
          }}
          style={{
            top: "20px",
          }}
          closeIcon={
            <CloseCircleOutlined
              style={{ fontSize: "25px" }}
              onClick={handleClose}
            />
          }
          title="Add Appointment"
          footer={null}
          width={window.innerWidth}
          centered={false}
          className="th-full-screen-modal"
        >
          <Tabs
            tabBarGutter={16}
            className="h-100"
            activeKey={activeTab}
            onChange={setActiveTab}
          >
            <TabPane tab="Search Patient" key="1">
              <div className="">
                <Input
                  onChange={(e) => {
                    setSearch(e.target.value);
                  }}
                  value={search}
                  maxLength={10}
                  placeholder="Search by contact"
                  suffix={
                    <Button
                      className=""
                      icon={<SearchOutlined />}
                      onClick={() => handleSearchPatient({ contact: search })}
                      type="primary"
                      size="small"
                    >
                      Search
                    </Button>
                  }
                />
              </div>
              <div className="row">
                {patientList?.length > 0 ? (
                  patientList?.map((each) => (
                    <div
                      className="m-2 p-2 border th-br-5 th-pointer"
                      onClick={() => {
                        setSelectedPatient(true);
                        setPatientDetails({
                          id: each?.id,
                        });
                      }}
                    >
                      <Avatar
                        className="mr-2"
                        style={{ backgroundColor: getRandomColor() }}
                      >
                        {each?.first_name?.substring(0, 1)}
                      </Avatar>
                      {each?.first_name} {each?.middle_name} {each?.last_name} (
                      {each?.relation} )
                    </div>
                  ))
                ) : (
                  <div
                    className="d-flex flex-column my-5 align-items-center justify-content-center w-100"
                    style={{ height: "100px" }}
                  >
                    <p className="th-16 th-fw-500">No Patient</p>
                    <Button onClick={handleButtonClick}>
                      Create New Patient
                    </Button>
                  </div>
                )}
              </div>
            </TabPane>
            <TabPane tab="Create New" key="2">
              <div className="py-3">
                <MyDesktop>
                  <Steps
                    current={currentStep}
                    items={[
                      {
                        title: "Patient Form",
                      },
                      {
                        title: "Appointment Details",
                      },
                    ]}
                  />
                </MyDesktop>

                <div className="mt-2">
                  {currentStep === 0 && (
                    <PatientForm
                      handleNext={() => {
                        setCurrentStep("1");
                      }}
                      setPatientDetails={(value) => {
                        setPatientDetails(value);
                      }}
                      contact={search}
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
            </TabPane>
          </Tabs>
        </Modal>
        <Modal
          open={selectedPatient}
          onCancel={() => {
            setSelectedPatient(false);
          }}
          style={{
            height: "400px",
            overflowY: "scroll",
          }}
          closeIcon={<CloseCircleOutlined style={{ fontSize: "25px" }} />}
          title="Patient List"
          footer={null}
          width={window.innerWidth}
          centered={true}
        >
          <AppointmentForm
            patientDetails={patientDetails}
            closeModal={handleClose}
          />
        </Modal>
      </div>
    </React.Fragment>
  );
}
