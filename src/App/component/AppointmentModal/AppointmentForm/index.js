import React, { useEffect, useRef, useState } from "react";
import { useData } from "../../../../context/data-context";
import { useAuth } from "../../../../context/auth-context";
import dayjs from "dayjs";
import axios from "axios";
import { Button, Col, Form, Radio, Row, Select, Skeleton, message } from "antd";
import { CheckCircleOutlined } from "@ant-design/icons";

export default function AppointmentForm({ patientDetails, closeModal }) {
  const formRef = useRef();
  const dataValue = useData();
  const authData = useAuth();
  const storedData = dataValue?.dataState;
  const currUserData = authData?.currUser;
  const [loading, setLoading] = useState(false);
  const [equeueData, setEqueueData] = useState([]);
  const [equeueLoading, setEqueueLoading] = useState(false);
  const [selectedEqueue, setSelectedEqueue] = useState();
  const { selectedDoctor, selectedBranch, selectedDoctorDetails } = storedData;
  useEffect(() => {
    fetchEqueueInfo({
      doctor: selectedDoctor,
      branch: selectedBranch,
    });
  }, []);
  const fetchEqueueInfo = (params = {}) => {
    axios
      .get(`/apiV1/e-queue/`, { params: { ...params } })
      .then((res) => {
        setEqueueData(res?.data);
        setSelectedEqueue(res?.data[0]?.id);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setEqueueLoading(false);
      });
  };

  const onSubmit = (values) => {
    setLoading(true);
    let payload = {
      doctor: selectedDoctor,
      slot: null,
      is_first_visit: values?.is_first_visit,
      reason: values?.reason,
      is_equeue: true,
      amount: values?.is_first_visit
        ? selectedDoctorDetails?.first_time_charge
        : selectedDoctorDetails?.returning_charge,
      branch: selectedBranch,
      payment_method: "cash",
      date: equeueData?.find((i) => i.id == selectedEqueue)?.date,
      appointment_date: equeueData?.find((i) => i.id == selectedEqueue)?.date,
      patient: patientDetails?.id,
      is_clinic_booking: true,
    };
    axios
      .post(`apiV1/appointment/`, payload)
      .then(() => {
        message.success("Appointment Booked Successfully!");
        formRef.current.resetFields();

        closeModal();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setLoading(false);
      });
  };
  return (
    <React.Fragment>
      <Form
        onFinish={onSubmit}
        ref={formRef}
        id="appointmentForm"
        layout="vertical"
        className="mt-4"
      >
        <Row gutter={24}>
          <Col md={8}>
            <Form.Item
              label="What’s The Reason for Your Visit?"
              name="reason"
              rules={[{ required: true, message: "Reason is required!" }]}
            >
              <Select placeholder="Reason for visit" className="w-100">
                <Select.Option value="general_consultation">
                  General Consultation
                </Select.Option>
                <Select.Option value="follow_up">Follow Up</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col md={8}>
            <Form.Item
              label="Have the patient seen these Doctors?"
              name={"is_first_visit"}
              required
            >
              <Radio.Group defaultValue={true}>
                <Radio value={true}>First Time</Radio>
                <Radio value={false}>Returning</Radio>
              </Radio.Group>
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={24}>
          <Col md={24}>
            <h5>Select Slot</h5>
            <div className="mt-3">
              {equeueLoading && <Skeleton />}
              <div className="d-flex flex-wrap">
                {equeueData?.map((item, index) => {
                  return (
                    <div
                      style={{
                        width: "100%",
                        background: "#fff",
                        display: "flex",
                        flexDirection: "row",
                        justifyContent: "space-around",
                        alignItems: "center",
                        border:
                          selectedEqueue == item?.id
                            ? "3px solid #22c55e"
                            : "3px solid white",
                        borderRadius: "10px",
                        cursor: "pointer",
                      }}
                      className="my-2 py-1"
                      onClick={() => {
                        setSelectedEqueue(item?.id);
                      }}
                    >
                      <div>
                        <div>Booking at</div>
                        <h5 className="text-center">
                          {item?.current_equeue + 1}
                        </h5>
                      </div>
                      <div>
                        <div>{dayjs(item?.date).format("DD MMM YY")}</div>
                      </div>

                      <div>
                        <div>Ongoing</div>
                        <div className="text-center">
                          {item?.on_going_equeue}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {!equeueLoading && equeueData?.length <= 0 && (
                <div>E-queues not available</div>
              )}
            </div>
          </Col>
        </Row>
      </Form>
      <div className="d-flex justify-content-end">
        <Button
          form="appointmentForm"
          loading={loading}
          htmlType="submit"
          type="primary"
        >
          Submit
        </Button>
      </div>
    </React.Fragment>
  );
}
