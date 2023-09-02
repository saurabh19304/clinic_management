import axios from "axios";
import React, { useEffect, useState, useRef } from "react";
import { useData } from "../../../context/data-context";
import {
  Button,
  Calendar,
  Col,
  Form,
  InputNumber,
  message,
  Modal,
  Row,
  Switch,
  Table,
  TimePicker,
} from "antd";
import { UserAddOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

function PauseEqueue() {
  const dataValue = useData();
  const formRef = useRef();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedBranch } = storedData;

  const [allDateEqueueInfo, setAllDateEqueueInfo] = useState([]);
  const [equeueCreatedFor, setEqueueCreatedFor] = useState([]);
  const [equeueDate, setEqueueDate] = useState(dayjs());

  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchEQueueInfo();
  }, [storedData]);

  const fetchEQueueInfo = () => {
    setLoading(true);

    axios
      .get(`/apiV1/e-queue/?doctor=${storedData?.selectedDoctor}`)
      .then((res) => {
        console.log(res?.data, "res of get equeue");
        setAllDateEqueueInfo(res?.data);
        setEqueueCreatedFor(res?.data?.map((each) => each?.date));
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const disableDates = (currentDate) => {
    const today = dayjs().startOf("day"); // Get today's date

    // Disable dates from the array and past dates
    return (
      equeueCreatedFor.some((date) => currentDate.isSame(dayjs(date), "day")) ||
      currentDate.isBefore(today, "day")
    );
  };

  const addEqueue = (values) => {
    const formValues = {
      ...values,
      date: equeueDate.format("YYYY-MM-DD"),
      doctor_visiting_time: values.doctor_visiting_time?.format("HH:mm"),
      is_active: true,
      doctor: selectedDoctor,
      branch: selectedBranch,
    };

    axios
      .post("apiV1/e-queue/", formValues)
      .then((res) => {
        message.success("E-Queue created successfully!");
        fetchEQueueInfo();
        onCloseModal();
      })
      .catch((err) => {
        message.error(err?.response?.data ?? "Something went wrong!");
      })
      .finally(() => {});
  };

  const changeStatus = (record, status) => {
    setLoading(true);

    axios
      .put(`/apiV1/e-queue/${record}/`, { is_active: status })
      .then((res) => {
        fetchEQueueInfo();
        message.success("Status updated successfully!");
      })
      .catch((error) =>
        message.error(error?.response?.data?.message ?? "Something went wrong!")
      )
      .finally(() => setLoading(false));
  };

  const onCloseModal = () => {
    setShowModal(false);
    formRef.current.resetFields();
  };

  const columns = [
    {
      title: "Date",
      key: "date",
      dataIndex: "date",
    },
    {
      title: "Limit",
      key: "limit",
      dataIndex: "limit",
    },

    {
      title: "Current Equeue",
      key: "current_equeue",
      dataIndex: "current_equeue",
      width: "225px",
    },
    {
      title: "Pause",
      key: "is_active",
      render: (record) => (
        <Switch
          onChange={() => changeStatus(record?.id, !record?.is_active)}
          checked={record?.is_active}
        />
      ),
    },
  ];
  console.log(allDateEqueueInfo, "allDateEqueueInfo");
  return (
    <div>
      <div className="d-flex justify-content-between align-items-center">
        <h5>E-Queue</h5>
        <Button
          className="my-2"
          onClick={() => {
            setShowModal(true);
          }}
          icon={<UserAddOutlined />}
          type="primary"
        >
          Add E-Queue
        </Button>
      </div>
      <Table
        scroll={{ x: "max-content" }}
        showHeader
        columns={columns}
        loading={loading}
        dataSource={allDateEqueueInfo}
      />

      {/* ADD EQUEUE */}

      <Modal
        open={showModal}
        closeIcon={null}
        title={<h5>Add E-Queue</h5>}
        footer={[
          <Button onClick={onCloseModal}>Close</Button>,
          <Button htmlType="submit" form="equeueForm" type="primary">
            Submit
          </Button>,
        ]}
      >
        <Form
          ref={formRef}
          layout="vertical"
          id="equeueForm"
          onFinish={addEqueue}
        >
          <Row gutter={24}>
            <Col md={24}>
              <Form.Item
                name={"date"}
                label={""}
                // rules={[{ required: true, message: "Select Date!" }]}
              >
                <div className="">
                  <Calendar
                    // disabledDate={(date) => date.isBefore(dayjs(), "day")}
                    // disabledDate={DisabledDateCalendar}
                    disabledDate={disableDates}
                    fullscreen={false}
                    onChange={(value) => {
                      setEqueueDate(value);
                    }}
                  />
                </div>
              </Form.Item>
            </Col>
            <Col md={12} sm={24}>
              <Form.Item
                name={"limit"}
                label={"Appointment Limit"}
                rules={[
                  { required: true, message: "Enter appointment limit!" },
                ]}
              >
                <InputNumber className="w-100" min={1} />
              </Form.Item>
            </Col>
            <Col md={12} sm={24}>
              <Form.Item
                name={"average_time"}
                label={"Average Checkup Time"}
                rules={[
                  { required: true, message: "Enter average checkup time!" },
                ]}
              >
                <InputNumber className="w-100" min={1} />
              </Form.Item>
            </Col>
            <Col md={12} sm={24}>
              <Form.Item
                name={"doctor_visiting_time"}
                label={"Doctor Visiting Time"}
                rules={[
                  { required: true, message: "Enter doctor visiting time!" },
                ]}
              >
                <TimePicker use12Hours format="h:mm a" className="w-100" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
}

export default PauseEqueue;
