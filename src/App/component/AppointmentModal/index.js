import {
  CloseCircleOutlined,
  RightCircleFilled,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Empty,
  Input,
  Modal,
  Row,
  Space,
  Spin,
  Steps,
  Tabs,
  message,
} from "antd";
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
  const [searchText, setSearchText] = useState(false);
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
          setSearchText(search);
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
      message.error("Enter 10 Digit Mobile Number");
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
          width={window.innerWidth > 700 ? 700 : window.innerWidth - 10}
          centered={false}
          className="th-full-screen-modal"
        >
          {selectedPatient ? (
            <div
              className="th-hidden-scrollbar"
              style={{
                maxHeight: "400px",
                overflowY: "scroll",
              }}
            >
              <AppointmentForm
                patientDetails={patientDetails}
                closeModal={handleClose}
              />
            </div>
          ) : (
            <Tabs
              tabBarGutter={16}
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
                    onKeyDown={(e) => {
                      if (e.key == "Enter") {
                        handleSearchPatient({ contact: search });
                      }
                    }}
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
                <div
                  className="mt-3 th-hidden-scrollbar"
                  style={{ maxHeight: "400px", overflowY: "scroll" }}
                >
                  {patientLoading ? (
                    <div className="d-flex justify-content-center my-5 w-100">
                      <Spin size="large" />
                    </div>
                  ) : patientList?.length > 0 ? (
                    patientList?.map((each) => (
                      <Row
                        className="mb-2 p-2 border th-br-5 th-pointer w-100"
                        onClick={() => {
                          setSelectedPatient(true);
                          setPatientDetails({
                            id: each?.id,
                          });
                        }}
                        justify={"space-between"}
                        align={"middle"}
                      >
                        <Space>
                          <Avatar className="mr-2">
                            {[
                              each?.first_name?.substring(0, 1)?.toUpperCase(),
                              each?.last_name?.substring(0, 1)?.toUpperCase() ??
                                "",
                            ]?.join("")}
                          </Avatar>
                          <div className="">
                            <div className="">
                              {each?.first_name} {each?.middle_name}{" "}
                              {each?.last_name} (
                              {each?.gender?.substring(0, 1)?.toUpperCase()}){" "}
                            </div>
                            <div className="">{searchText}</div>
                          </div>
                        </Space>
                        <RightCircleFilled
                          className="th-primary"
                          style={{ fontSize: "20px" }}
                        />
                      </Row>
                    ))
                  ) : (
                    <div className="mx-auto mt-4">
                      <Empty description="No Patients" />
                      <div className="text-center">
                        <Button
                          className="mt-2 mx-auto"
                          onClick={handleButtonClick}
                          type="primary"
                          size="small"
                        >
                          Create New
                        </Button>
                      </div>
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
          )}
        </Modal>
        {/* <Modal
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
          width={window.innerWidth > 700 ? 700 : window.innerWidth - 10}
          centered={true}
        >
          <AppointmentForm
            patientDetails={patientDetails}
            closeModal={handleClose}
          />
        </Modal> */}
      </div>
    </React.Fragment>
  );
}
