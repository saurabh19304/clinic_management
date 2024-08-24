import { EditOutlined, UserAddOutlined } from "@ant-design/icons";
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
import { useForm } from "antd/es/form/Form";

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
  const storedData = dataValue?.dataState;

  const { selectedDoctor, selectedBranch } = storedData;
  useEffect(() => {
    formRef.setFieldsValue({
      doctor_visiting_time: dayjs("10:00 AM", "h:mm A"),
      doctor_closing_time: dayjs("10:00 PM", "h:mm A"),
    });
    fecthLastEqueue({ is_last: true });
    fetchEQueueInfo();
    fetchDoctors({ roles: "4,7" });
  }, []);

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

  const fetchEQueueInfo = () => {
    setLoading(true);

    axios
      .get(`/apiV1/e-queue/`)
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
  const disableDates = (currentDate) => {
    const today = dayjs().startOf("day"); // Get today's date
    // Disable dates from the array and past dates
    return (
      equeueCreatedFor.some((date) => currentDate.isSame(dayjs(date), "day")) ||
      currentDate.isBefore(today, "day")
    );
  };
  const fecthLastEqueue = (params = {}) => {
    axios
      .get(`/apiV1/e-queue/`, { params: { ...params } })
      .then((res) => {
        setLastEqueueData(res.data);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      });
  };

  const addEqueue = (values) => {
    const formValues = {
      average_time: values?.average_time,
      doctor_visiting_time: values.doctor_visiting_time?.format("HH:mm"),
      doctor_closing_time: values.doctor_closing_time?.format("HH:mm"),
      expected_time: values.doctor_visiting_time?.format("HH:mm"),
      is_active: true,
      doctor: values?.doctor,
      branch: selectedBranch,
      limit: values?.limit,
    };

    let formData = [];

    // Convert the dates to Date objects
    let startDate = dayjs(values.date[0]);
    let endDate = dayjs(values.date[1]);

    // Loop through each date between startDate and endDate
    for (
      let currentDate = startDate;
      currentDate.isBefore(endDate) || currentDate.isSame(endDate);
      currentDate = currentDate.add(1, "day")
    ) {
      let eachDayObj = {
        ...formValues,
        date: currentDate.format("YYYY-MM-DD"),
      };
      formData.push(eachDayObj);
    }
    axios
      .post("apiV1/e-queue/", formData)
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

  const editEqueue = (values) => {
    const formValues = {
      average_time: values?.average_time,
      doctor_visiting_time: values.doctor_visiting_time?.format("HH:mm"),
      doctor_closing_time: values.doctor_closing_time?.format("HH:mm"),
      expected_time: values.doctor_visiting_time?.format("HH:mm"),
      is_active: true,
      doctor: selectedDoctor,
      branch: selectedBranch,
      limit: values?.limit,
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

  function isTodayOrEarlier(date) {
    const inputDate = dayjs(date);
    const today = dayjs().startOf("day");

    return inputDate.isSame(today, "day") || inputDate.isBefore(today, "day");
  }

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
      title: "Action",
      key: "is_active",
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

          {!isTodayOrEarlier(record?.date) && (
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
          <h5>Manage E-Queue</h5>
          <Button
            className="my-2"
            onClick={() => {
              setShowModal(true);
              formRef.setFieldsValue({
                limit: lastEqueueData?.limit,
                average_time: lastEqueueData?.average_time,
                doctor_visiting_time: dayjs(
                  lastEqueueData?.doctor_visiting_time,
                  "HH:mm"
                ),
                doctor_closing_time: dayjs(
                  lastEqueueData?.doctor_closing_time,
                  "HH:mm"
                ),
              });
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
                ]}
              >
                <InputNumber className="w-100" min={1} />
              </Form.Item>
            </Col>
            <Col md={24}>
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
          </Row>
        </Form>
      </Drawer>
      {/* ADD EQUEUE */}

      <Modal
        open={showModal}
        closeIcon={null}
        title={
          <Row align={"middle"} justify={"space-between"}>
            <Button size="small" onClick={onCloseModal}>
              Close
            </Button>
            <div>Add Equeue</div>
            <Button
              size="small"
              htmlType="submit"
              form="equeueForm"
              type="primary"
            >
              Submit
            </Button>
          </Row>
        }
        footer={null}
      >
        <Form
          form={formRef}
          layout="vertical"
          id="equeueForm"
          onFinish={addEqueue}
          className="mt-3"
        >
          <Row gutter={24}>
            <Col md={24}>
              <Form.Item
                name={"date"}
                label={"Select Date Range"}
                rules={[{ required: true, message: "Select a range!" }]}
              >
                <DatePicker.RangePicker
                  className="w-100"
                  disabledDate={disableDates}
                />
              </Form.Item>
            </Col>
            <Col md={12} sm={24}>
              <Form.Item
                name={"doctor"}
                label={"Doctor"}
                rules={[{ required: true, message: "Select Doctor!" }]}
              >
                <Select
                  className="w-100"
                  placeholder="Select Doctor"
                  options={doctors?.map((each) => {
                    return {
                      label: each?.user?.name,
                      value: each?.registration?.doctor,
                      key: each?.registration?.doctor,
                    };
                  })}
                  onChange={(e) => {
                    console.log(e);
                  }}
                  onSelect={(e, obj) => {
                    console.log(e, obj);
                  }}
                  showSearch
                  // optionFilterProp="children"
                  filterOption={(input, option) =>
                    (option?.label?.toLowerCase() ?? "").includes(input)
                  }
                />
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
                <TimePicker
                  defaultValue={dayjs("10:00 AM", "h:mm a")}
                  use12Hours
                  format="h:mm a"
                  className="w-100"
                />
              </Form.Item>
            </Col>
            <Col md={12} sm={24}>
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
          </Row>
        </Form>
      </Modal>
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
