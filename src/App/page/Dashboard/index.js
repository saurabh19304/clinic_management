import {
  Avatar,
  Badge,
  Button,
  Calendar,
  Card,
  Carousel,
  Col,
  DatePicker,
  Form,
  InputNumber,
  Modal,
  Row,
  Space,
  Table,
  Tabs,
  Tag,
  TimePicker,
  message,
} from "antd";
import React, { useEffect, useRef, useState } from "react";
import getRandomColor from "../../component/UtilComponents/getRandomColor";
import {
  LeftCircleFilled,
  RightCircleFilled,
  RightCircleOutlined,
  RightOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import axios from "axios";
import moment from "moment";
import dayjs from "dayjs";
import { useData } from "../../../context/data-context";

const Dashboard = () => {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("0");
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [showModal, setShowModal] = useState(false);
  const [equeueDate, setEqueueDate] = useState(dayjs());
  const { selectedDoctor, selectedBranch } = storedData;
  const formRef = useRef();
  useEffect(() => {
    if (selectedDate)
      fetchQueue({
        date: selectedDate.format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
  }, [selectedDate, selectedDoctor, selectedBranch]);

  // FETCH EQUEUE DATA
  const fetchQueue = (params = {}) => {
    setLoading(true);
    axios
      .get(`/apiV1/appointment-recieved/`, { params: { ...params } })
      .then((res) => {
        setQueue(res.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };
  // UPDATE EQUEUE DATA
  const movePatient = (patient, value) => {
    const payload = {
      branch: selectedBranch,
      doctor: selectedDoctor,
      id: patient,
      ...value,
    };
    axios
      .put(`/apiV1/appointment-recieved/`, payload)
      .then((res) => {
        message.success("E-queue updated successfully!");
        fetchQueue({
          date: moment().format("YYYY-MM-DD"),
          doctor: 92,
        });
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  };

  const columns = [
    {
      title: "Patient Name",
      key: "patient__first_name",
      render: (data) => (
        <span className="pr-3">
          <Badge
            size="small"
            color={getRandomColor(data?.equeue_no)}
            count={data?.equeue_no}
          >
            <Avatar>{data?.patient__first_name?.substring(0, 1)}</Avatar>
          </Badge>{" "}
          <span className="pl-2">{data?.patient__first_name}</span>
        </span>
      ),
    },
    {
      title: "Patient Age",
      key: "patient__age",
      dataIndex: "patient__age",
    },
    {
      title: "Doctor Name",
      key: "doctor__first_name",
      dataIndex: "doctor__first_name",
    },
    {
      title: "Reason",
      key: "reason",
      dataIndex: "reason",
    },
    {
      title: "Action",
      key: "action",
      fixed: "right",
      render: (data) => (
        <Space>
          {selectedTab === "0" && (
            <Tag
              role="button"
              className="th-14"
              type="primary"
              onClick={() => {
                movePatient(data?.id, {
                  date: moment()?.format("YYYY-MM-DD"),
                  is_accepted: true,
                  is_delayed: false,
                });
              }}
            >
              Move to queue <RightCircleFilled />
            </Tag>
          )}
          {selectedTab === "1" && (
            <Tag
              role="button"
              className="th-14"
              icon={<LeftCircleFilled />}
              type="primary"
              onClick={() => {
                movePatient(data?.id, {
                  date: moment()?.format("YYYY-MM-DD"),
                  is_accepted: false,
                  is_delayed: true,
                });
              }}
            >
              Delay Patient
            </Tag>
          )}
          {selectedTab === "1" && (
            <Tag
              role="button"
              className="th-14"
              type="primary"
              onClick={() => {
                movePatient(data?.id, {
                  date: moment()?.format("YYYY-MM-DD"),
                  is_accepted: true,
                  is_delayed: false,
                });
              }}
            >
              Mark as done <RightCircleFilled />
            </Tag>
          )}
          {selectedTab === "2" && (
            <Tag
              role="button"
              className="th-14"
              icon={<LeftCircleFilled />}
              type="primary"
              onClick={() => {
                movePatient(data?.id, {
                  date: moment()?.format("YYYY-MM-DD"),
                  is_accepted: false,
                  is_delayed: false,
                });
              }}
            >
              Move back to queue
            </Tag>
          )}
        </Space>
      ),
    },
  ];

  const onDateChange = (value) => {
    setEqueueDate(value);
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
        onCloseModal();
      })
      .catch((err) => {
        message.error(err?.response?.data ?? "Something went wrong!");
      })
      .finally(() => {});
  };

  const onCloseModal = () => {
    setShowModal(false);
    formRef.current.resetFields();
  };

  return (
    <>
      <div className="d-flex justify-content-between">
        <DatePicker
          onChange={(e) => {
            setSelectedDate(e);
          }}
          defaultValue={dayjs()}
        />
        <Button
          onClick={() => {
            setShowModal(true);
          }}
          icon={<UserAddOutlined />}
          type="primary"
        >
          Add E-Queue
        </Button>
      </div>
      {/* <div className="d-flex" style={{ overflowX: "scroll" }}>
        <Card
          className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between"
          style={{
            minWidth: "200px",
            borderRadius: 0,
          }}
        >
          <h6 className="text-right">
            <i class="th-16 fas fa-user-injured pr-2"></i>
          </h6>
          <div className="d-flex align-items-baseline pt-3">
            <h2 className="th-fw-400 pr-1">0</h2>
            <h6 className="text-right th-fw-300">Patients</h6>
          </div>
        </Card>
        <Card
          className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between"
          style={{
            minWidth: "200px",
            borderRadius: 0,
          }}
        >
          <h6 className="text-right">
            <i class="th-16 fas fa-hand-paper pr-2 th-18"></i>
          </h6>
          <div className="d-flex align-items-baseline pt-3">
            <h2 className="th-fw-400 pr-1">0</h2>
            <h6 className="text-right th-fw-300">Attended</h6>
          </div>
        </Card>
        <Card
          className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between"
          style={{
            minWidth: "200px",
            borderRadius: 0,
          }}
        >
          <h6 className="text-right">
            <i class="th-16 fas fa-user-clock pr-2"></i>
          </h6>
          <div className="d-flex align-items-baseline pt-3">
            <h2 className="th-fw-400 pr-1">0</h2>
            <h6 className="text-right th-fw-300">Delays</h6>
          </div>
        </Card>
        <Card
          className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between"
          style={{
            minWidth: "200px",
            borderRadius: 0,
          }}
        >
          <h6 className="text-right">
            <i class="th-16 fas fa-users pr-2"></i>
          </h6>
          <div className="d-flex align-items-baseline pt-3">
            <h2 className="th-fw-400 pr-1">0</h2>
            <h6 className="text-right th-fw-300">In Queue</h6>
          </div>
        </Card>
        <Card
          className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between"
          style={{
            minWidth: "200px",
            borderRadius: 0,
          }}
        >
          <h6 className="text-right">
            <i class="th-16 fas fa-user-md pr-2 th-18"></i>
          </h6>
          <div className="d-flex align-items-baseline pt-3">
            <h2 className="th-fw-400 pr-1">0</h2>
            <h6 className="text-right th-fw-300">Doctors</h6>
          </div>
        </Card>
      </div> */}
      {/* EQUEUE INFO */}
      <div className="my-3">
        <Tabs
          onChange={(key) => {
            setSelectedTab(key);
          }}
          activeKey={selectedTab}
          defaultActiveKey="0"
          size={"large"}
        >
          <Tabs.TabPane tab="Delay" key={"0"}>
            <Table
              scroll={{ x: "max-content" }}
              showHeader
              columns={columns}
              loading={loading}
              dataSource={queue?.delayed}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab="Queue" key={"1"}>
            <Table
              scroll={{ x: "max-content" }}
              showHeader
              columns={columns}
              loading={loading}
              dataSource={queue?.equeue}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab="Done" key={"2"}>
            <Table
              scroll={{ x: "max-content" }}
              showHeader
              columns={columns}
              loading={loading}
              dataSource={queue?.accepted}
            />
          </Tabs.TabPane>
        </Tabs>
      </div>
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
                    disabledDate={(date) => date.isBefore(dayjs(), "day")}
                    fullscreen={false}
                    onChange={onDateChange}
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
    </>
  );
};

export default Dashboard;
