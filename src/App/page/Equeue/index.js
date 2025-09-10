import {
  EditOutlined,
  MinusCircleOutlined,
  PlusOutlined,
  UserAddOutlined,
  YoutubeFilled,
} from "@ant-design/icons";
import {
  Button,
  Calendar,
  Col,
  DatePicker,
  Drawer,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  TimePicker,
  message,
} from "antd";
import React, { useEffect, useRef, useState } from "react";
import { useData } from "../../../context/data-context";
import axios from "axios";
import dayjs from "dayjs";
import { startOfDay } from "../../utils/timeProvider";
import { useForm } from "antd/es/form/Form";
import ExplicitEqueueModal from "../../component/ExplicitEqueueModal";

function Equeue() {
  const [formRef] = useForm();
  const dataValue = useData();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [allDateEqueueInfo, setAllDateEqueueInfo] = useState([]);
  const [equeueCreatedFor, setEqueueCreatedFor] = useState([]);
  const [remarkModal, setRemarkModal] = useState(false);

  const [editId, setEditId] = useState();
  const [drawer, setDrawer] = useState(false);
  const [lastEqueueData, setLastEqueueData] = useState();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState();
  const storedData = dataValue?.dataState;

  const { selectedBranch } = storedData;

  const fetchDoctors = (params = {}) => {
    axios
      .get(`apiV1/team/`, { params: { ...params } })
      .then((res) => {
        setDoctors(res?.data);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      });
  };

  useEffect(() => {
    fetchEQueueInfo({
      doctor: selectedDoctor,
    });
  }, [selectedDoctor]);

  useEffect(() => {
    fetchDoctors({ roles: "4,7" });
  }, []);

  const fetchEQueueInfo = (params = {}) => {
    setLoading(true);

    axios
      .get(`/apiV1/e-queue/`, { params: { ...params } })
      .then((res) => {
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

  const editEqueue = (values) => {
    // Validate appointment limit
    if (values?.limit > 200) {
      message.error("Appointment limit cannot exceed 200!");
      return;
    }
    
    const formValues = {
      average_time: values?.average_time,
      doctor_visiting_time: values.doctor_visiting_time?.format("HH:mm"),
      doctor_closing_time: values.doctor_closing_time?.format("HH:mm"),
      expected_time: values.doctor_visiting_time?.format("HH:mm"),
      is_active: true,
      branch: selectedBranch,
      limit: values?.limit,
      break_times: values?.breaks?.map((slot) => ({
        start: slot.start.format("HH:mm:00"),
        end: slot.end.format("HH:mm:00"),
      })),
    };
    axios
      .put(`apiV1/e-queue/${editId}/`, formValues)
      .then((res) => {
        message.success("E-Queue updated successfully!");
        fetchEQueueInfo();
        onCloseModal();
      })
      .catch((err) => {
        message.error(err?.response?.data ?? "Something went wrong!");
      })
      .finally(() => {});
  };

  const changeStatus = (record, status, reason) => {
    setLoading(true);
    let payload = { is_active: status };
    if (!status) {
      payload.reason = reason;
    }
    axios
      .put(`/apiV1/e-queue/${record}/`, payload)
      .then((res) => {
        fetchEQueueInfo();
        setRemarkModal(false);
        message.success("Status updated successfully!");
      })
      .catch((error) =>
        message.error(error?.response?.data?.message ?? "Something went wrong!")
      )
      .finally(() => setLoading(false));
  };

  const onCloseModal = () => {
    setShowModal(false);
    setDrawer(false);
    setEditId();
    formRef.resetFields();
  };

  const onCloseRemarkModal = () => {
    setRemarkModal(false);
    formRef.resetFields(["reason"]);
    setEditId(null);
  };

  function isEarlier(date) {
    const inputDate = dayjs(date);
    const today = startOfDay();

    return inputDate.isBefore(today, "day");
  }

  const columns = [
    {
      title: "Date",
      key: "date",
      dataIndex: "date",
      render: (date) => dayjs(date).format("DD MMM YYYY"),
    },
    {
      title: "Doctor",
      key: "doctor",
      dataIndex: "doctor_name",
    },
    {
      title: "Limit",
      key: "limit",
      dataIndex: "limit",
      render: (limit, record) => (
        <span>
          {limit}
          {limit >= 200 && (
            <Tag color="red" style={{ marginLeft: '8px' }}>
              Max Limit Reached
            </Tag>
          )}
        </span>
      ),
    },

    {
      title: "Avg. Waiting Time",
      key: "average_time",
      dataIndex: "average_time",
      render: (text) => `${text} min`,
    },
    {
      title: "Current Equeue",
      key: "current_equeue",
      dataIndex: "current_equeue",
      width: "225px",
      render: (current, record) => (
        <span>
          {current}
          {current >= record.limit && (
            <Tag color="red" style={{ marginLeft: '8px' }}>
              Fully Booked
            </Tag>
          )}
        </span>
      ),
    },
    {
      title: "Status",
      key: "is_active",
      dataIndex: "is_active",
      render: (isActive) => (
        <Tag color={isActive ? "green" : "red"}>
          {isActive ? "Active" : "Paused"}
        </Tag>
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (record) => (
        <Space>
          <Switch
            onChange={() => {
              if (record?.is_active) {
                setRemarkModal(true);
                setEditId(record?.id);
              } else {
                changeStatus(record?.id, !record?.is_active);
              }
            }}
            checkedChildren={"Active"}
            unCheckedChildren={"Paused"}
            checked={record?.is_active}
          />

          {!isEarlier(record?.date) && (
            <Tag
              onClick={() => {
                setEditId(record?.id);
                setDrawer(true);
                formRef.setFieldsValue({
                  limit: record?.limit,
                  average_time: record?.average_time,
                  doctor_visiting_time: dayjs(
                    record?.doctor_visiting_time,
                    "HH:mm"
                  ),
                  doctor_closing_time: dayjs(
                    record?.doctor_closing_time,
                    "HH:mm"
                  ),
                  breaks: record?.break_times?.map((slot) => ({
                    start: dayjs(slot?.start, "HH:mm"),
                    end: dayjs(slot?.end, "HH:mm"),
                  })),
                });
              }}
              color="geekblue"
              className="th-pointer"
              icon={<EditOutlined />}
            >
              Edit
            </Tag>
          )}
        </Space>
      ),
    },
  ];
  
  return (
    <React.Fragment>
      <div className="my-3">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mr-2">Manage E-Queue</h5>
          <div className="d-flex align-items-center ">
            <Button
              className="my-2"
              onClick={() => {
                setShowModal(true);
                formRef.setFieldsValue({
                  limit: lastEqueueData?.limit || 50,
                  average_time: lastEqueueData?.average_time || 15,
                  doctor_visiting_time: dayjs(
                    lastEqueueData?.doctor_visiting_time ?? "10:00:00",
                    "HH:mm"
                  ),
                  doctor_closing_time: dayjs(
                    lastEqueueData?.doctor_closing_time ?? "22:00:00",
                    "HH:mm"
                  ),
                });
              }}
              icon={<UserAddOutlined />}
              type="primary"
            >
              Add E-Queue
            </Button>

            <div className="ml-3">
              <a
                href="https://www.youtube.com/watch?v=rqVtrgvESj4&t=11s"
                target="__blank"
                className=" "
              >
                <YoutubeFilled className="" style={{ color: "#FE0000" }} /> Need
                Help?
              </a>
            </div>
          </div>
        </div>
        <div className="my-2">
          <Select
            placeholder="Select Doctor"
            options={doctors?.map((each) => {
              return {
                label: each?.registration?.name,
                value: each?.registration?.doctor,
                key: each?.registration?.doctor,
              };
            })}
            onChange={(e) => setSelectedDoctor(e)}
            showSearch
            filterOption={(input, option) =>
              (option?.label?.toLowerCase() ?? "").includes(input)
            }
            style={{ minWidth: "200px" }}
            allowClear
            onClear={() => {
              setSelectedDoctor();
            }}
          />
        </div>
        <Table
          scroll={{ x: "max-content" }}
          showHeader
          columns={columns}
          loading={loading}
          dataSource={allDateEqueueInfo}
        />
      </div>
      <Drawer
        footer={[
          <Button onClick={onCloseModal}>Cancel</Button>,
          <Button type="primary" htmlType="submit" form="equeueEditForm">
            Update
          </Button>,
        ]}
        open={drawer}
        onClose={onCloseModal}
        title="Edit E-Queue"
      >
        <Form
          form={formRef}
          layout="vertical"
          id="equeueEditForm"
          onFinish={editEqueue}
          className="mt-3"
        >
          <Row gutter={24}>
            <Col md={24}>
              <Form.Item
                name={"limit"}
                label={"Appointment Limit"}
                rules={[
                  { required: true, message: "Enter appointment limit!" },
                  {
                    type: 'number',
                    max: 200,
                    message: 'Appointment limit cannot exceed 200!',
                  },
                ]}
              >
                <InputNumber 
                  className="w-100" 
                  min={1} 
                  max={200}
                  placeholder="Max 200 appointments"
                />
              </Form.Item>
            </Col>
            <Col md={24}>
              <Form.Item
                name={"average_time"}
                label={"Average Checkup Time (minutes)"}
                rules={[
                  { required: true, message: "Enter average checkup time!" },
                ]}
              >
                <InputNumber className="w-100" min={1} max={60} />
              </Form.Item>
            </Col>
            <Col md={24}>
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
            <Col md={24}>
              <Form.Item
                name={"doctor_closing_time"}
                label={"Doctor Closing Time"}
                rules={[
                  { required: true, message: "Enter doctor closing time!" },
                ]}
              >
                <TimePicker use12Hours format="h:mm a" className="w-100" />
              </Form.Item>
            </Col>
            {/* Breaks Section */}
            <Col md={24}>
              <Form.Item label="Breaks">
                <Form.List name="breaks">
                  {(fields, { add, remove }) => (
                    <>
                      {fields.map(({ key, name, ...restField }) => (
                        <Row key={key} gutter={16} align="top">
                          <Col md={10}>
                            <Form.Item
                              {...restField}
                              name={[name, "start"]}
                              rules={[
                                {
                                  required: true,
                                  message: "Enter start time!",
                                },
                              ]}
                            >
                              <TimePicker
                                use12Hours
                                format="h:mm a"
                                className="w-100"
                                placeholder="Start Time"
                              />
                            </Form.Item>
                          </Col>
                          <Col md={10}>
                            <Form.Item
                              {...restField}
                              name={[name, "end"]}
                              rules={[
                                { required: true, message: "Enter end time!" },
                              ]}
                            >
                              <TimePicker
                                use12Hours
                                format="h:mm a"
                                className="w-100"
                                placeholder="End Time"
                              />
                            </Form.Item>
                          </Col>
                          <Col md={4}>
                            <Button
                              type="danger"
                              icon={<MinusCircleOutlined />}
                              onClick={() => remove(name)}
                            />
                          </Col>
                        </Row>
                      ))}
                      <Button
                        type="dashed"
                        onClick={() => add()}
                        block
                        icon={<PlusOutlined />}
                      >
                        Add Break
                      </Button>
                    </>
                  )}
                </Form.List>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Drawer>
      {/* ADD EQUEUE */}

      <ExplicitEqueueModal
        open={showModal}
        onCloseModal={onCloseModal}
        callbackFunc={fetchEQueueInfo}
      />
      <Modal
        open={remarkModal}
        closeIcon={null}
        title={<h5>Add Reason</h5>}
        footer={[
          <Button onClick={onCloseRemarkModal}>Close</Button>,
          <Button htmlType="submit" form="remarkForm" type="primary">
            Submit
          </Button>,
        ]}
      >
        <Form
          ref={formRef}
          layout="vertical"
          id="remarkForm"
          onFinish={(values) => {
            changeStatus(editId, false, values.reason);
          }}
        >
          <Form.Item
            name={"reason"}
            label={"Reason"}
            rules={[{ required: true, message: "Enter reason!" }]}
          >
            <Input className="w-100" />
          </Form.Item>
        </Form>
      </Modal>
    </React.Fragment>
  );
}

export default Equeue;