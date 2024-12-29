import { Button, Card, Col, Form, InputNumber, Row, Tabs, message } from "antd";
import TabPane from "antd/es/tabs/TabPane";
import Title from "antd/es/typography/Title";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const ProfessionFees = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("0");
  const [prefillData, setPrefillData] = useState(false);
  const [registration] = useState(
    JSON.parse(localStorage.getItem("selectedDoctor"))
  );
  useEffect(() => {
    getProfileData();
  }, []);
  const getProfileData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/registration/`)
      .then((res) => {
        prefillFormData(res?.data[0]);
        res?.data ? setPrefillData(true) : setPrefillData(false);
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };
  const prefillFormData = (profileData) => {
    form.setFieldsValue({
      first_time_charge: profileData?.first_time_charge ?? 0,
      returning_charge: profileData?.returning_charge ?? 0,
      returning_expire_duration: profileData?.returning_expire_duration ?? 0,
    });
  };
  const submitData = (data) => {
    if (prefillData) {
      setLoading(true);
      axios
        .put(`/apiV1/registration/${registration}/`, data)
        .then((res) => {
          message.success("Successfully Submitted");
          getProfileData();
          navigate("/config/doctor-profile");
        })
        .catch((error) => console.log(error))
        .finally(() => setLoading(false));
    } else {
      setLoading(true);
      axios
        .post(`/apiV1/registration/${registration}/`, data)
        .then((res) => {
          message.success("Successfully Submitted");
          getProfileData();
          navigate("/config/doctor-profile");
        })
        .catch((error) => console.log(error))
        .finally(() => setLoading(false));
    }
  };
  return (
    <React.Fragment>
      <Row
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "10px",
        }}
      >
        <Col className="d-flex align-items-center">
          <Title level={3} className="ml-4 my-2">
            Profession Fees
          </Title>
        </Col>
        <Col>
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate("/config/doctor-profile");
            }}
          >
            Go Back{" "}
          </Button>
        </Col>
      </Row>
      <Card
        className="m-4"
        loading={loading}
        style={{ backgroundColor: "#FAFAFA" }}
      >
        <Form form={form} layout="vertical" onFinish={submitData}>
          <Tabs
            onChange={(e) => {
              setActiveTab(e);
            }}
            activeKey={activeTab}
            size="large"
          >
            <TabPane key={0} tab="New Consult">
              <Row gutter={12}>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"first_time_charge"}
                    label="New Consultation Fees"
                    rules={[
                      {
                        required: "true",
                        message: "Please enter new consultation fees",
                      },
                    ]}
                  >
                    <InputNumber className="w-100" placeholder="Enter Fees" />
                  </Form.Item>
                </Col>
              </Row>
            </TabPane>
            <TabPane key={1} tab="Follow-up Consult">
              <Row gutter={12}>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"returning_charge"}
                    label="Follow-up Consultation Fees"
                    rules={[
                      {
                        required: "true",
                        message: "Please enter follow-up consultation fees",
                      },
                    ]}
                  >
                    <InputNumber className="w-100" placeholder="Enter Fees" />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={12}>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"returning_expire_duration"}
                    label="Follow-up Consultation Expires In (Days)"
                    rules={[
                      {
                        required: "true",
                        message:
                          "Please enter follow-up consultation expiration interval",
                      },
                    ]}
                    extra="If the follow-up fee is set to 100 for a 3-day window, patients who book a follow-up within 3 days will be charged the follow-up fee of 100.
                    After 3 days, the full new consultation fee will apply for any follow-up."
                  >
                    <InputNumber className="w-100" placeholder="Enter Days" />
                  </Form.Item>
                </Col>
              </Row>
            </TabPane>
          </Tabs>
          <div className="d-flex justify-content-end mt-4">
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                onClick={() => {
                  form.submit();
                }}
              >
                Submit
              </Button>
            </Form.Item>
          </div>
        </Form>
      </Card>
    </React.Fragment>
  );
};

export default ProfessionFees;
