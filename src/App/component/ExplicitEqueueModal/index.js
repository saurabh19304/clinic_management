import {
  Button,
  Col,
  DatePicker,
  Form,
  InputNumber,
  Modal,
  Row,
  Select,
  TimePicker,
  message,
} from "antd";
import { useForm } from "antd/es/form/Form";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useData } from "../../../context/data-context";
import dayjs from "dayjs";
import { startOfDay } from "../../utils/timeProvider";
import {
  YoutubeFilled,
  PlusOutlined,
  MinusCircleOutlined,
} from "@ant-design/icons";

const { RangePicker } = DatePicker;

const ExplicitEqueueModal = ({
  open,
  onCloseModal,
  callbackFunc,
  preSelectedDoctor,
}) => {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedBranch } = storedData;
  const [equeueCreatedFor, setEqueueCreatedFor] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [formRef] = useForm();
  const doctorInputValue = Form.useWatch("doctor", formRef);

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 600);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    fetchDoctors({ roles: "4,7" });
    fecthLastEqueue({ is_last: true });
  }, []);

  useEffect(() => {
    if (doctorInputValue) {
      formRef.resetFields(["date"]);
      fetchEQueueInfo();
    }
  }, [doctorInputValue]);

  const fetchEQueueInfo = () => {
    axios
      .get(`/apiV1/e-queue/`)
      .then((res) => {
        setEqueueCreatedFor(
          res?.data
            ?.filter((e) => e?.doctor == doctorInputValue)
            ?.map((each) => each?.date)
        );
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      });
  };

  const loadStoredFormData = () => {
    try {
      const storedData = localStorage.getItem('equeueFormData');
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        // Convert time strings back to dayjs objects
        if (parsedData.doctor_visiting_time) {
          parsedData.doctor_visiting_time = dayjs(parsedData.doctor_visiting_time, "HH:mm");
        }
        if (parsedData.doctor_closing_time) {
          parsedData.doctor_closing_time = dayjs(parsedData.doctor_closing_time, "HH:mm");
        }
        // Convert break times back to dayjs objects
        if (parsedData.breaks) {
          parsedData.breaks = parsedData.breaks.map(breakItem => ({
            start_time: dayjs(breakItem.start_time, "HH:mm"),
            end_time: dayjs(breakItem.end_time, "HH:mm"),
          }));
        }
        return parsedData;
      }
    } catch (error) {
      console.error('Error loading stored form data:', error);
    }
    return null;
  };

  const fecthLastEqueue = (params = {}) => {
    // First try to load from localStorage
    const storedData = loadStoredFormData();
    
    if (storedData) {
      formRef.setFieldsValue({
        ...storedData,
        doctor: preSelectedDoctor ?? storedData.doctor ?? null,
      });
    } else {
      // Fallback to API call if no stored data
      axios
        .get(`/apiV1/e-queue/`, { params: { ...params } })
        .then((res) => {
          formRef.setFieldsValue({
            limit: res?.data?.limit,
            average_time: res?.data?.average_time,
            doctor_visiting_time: dayjs(
              res?.data?.doctor_visiting_time ?? "10:00:00",
              "HH:mm"
            ),
            doctor_closing_time: dayjs(
              res?.data?.doctor_closing_time ?? "22:00:00",
              "HH:mm"
            ),
            doctor: preSelectedDoctor ?? null,
          });
        })
        .catch((err) => {
          message.error(err?.response?.data?.message ?? "Something went wrong!");
        });
    }
  };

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

  const disableDates = (currentDate) => {
    const today = startOfDay();
    const maxDate = dayjs().add(15, 'days');
    return (
      equeueCreatedFor.some((date) => currentDate.isSame(dayjs(date), "day")) ||
      currentDate.isBefore(today, "day") ||
      currentDate.isAfter(maxDate, "day")
    );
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
      break_times: values.breaks?.map((slot) => ({
        start: slot.start_time.format("HH:mm:00"),
        end: slot.end_time.format("HH:mm:00"),
      })),
    };

    // Save form data to localStorage (excluding date field)
    const dataToStore = {
      doctor: values?.doctor,
      limit: values?.limit,
      average_time: values?.average_time,
      doctor_visiting_time: values.doctor_visiting_time?.format("HH:mm"),
      doctor_closing_time: values.doctor_closing_time?.format("HH:mm"),
      breaks: values.breaks?.map((slot) => ({
        start_time: slot.start_time.format("HH:mm"),
        end_time: slot.end_time.format("HH:mm"),
      })),
    };
    
    try {
      localStorage.setItem('equeueFormData', JSON.stringify(dataToStore));
    } catch (error) {
      console.error('Error saving form data to localStorage:', error);
    }

    // ✅ Normalize date to always be [start, end]
    let dateRange = Array.isArray(values.date)
      ? values.date
      : [values.date.start, values.date.end];

    let startDate = dayjs(dateRange[0]);
    let endDate = dayjs(dateRange[1]);

    // Validate date range doesn't exceed 15 days
    const daysDifference = endDate.diff(startDate, 'days');
    if (daysDifference > 15) {
      message.error("Date range cannot exceed 15 days!");
      return;
    }

    const formData = [];

    for (
      let currentDate = startDate;
      currentDate.isBefore(endDate) || currentDate.isSame(endDate);
      currentDate = currentDate.add(1, "day")
    ) {
      formData.push({
        ...formValues,
        date: currentDate.format("YYYY-MM-DD"),
      });
    }

    axios
      .post("apiV1/create-equeue/", formData)
      .then((res) => {
        message.success("E-Queue created successfully!");
        if (callbackFunc) {
          callbackFunc();
        }
        onCloseModal();
        formRef.resetFields();
      })
      .catch((err) => {
        message.error(err?.response?.data ?? "Something went wrong!");
      });
  };

  return (
    <Modal
      open={open}
      closeIcon={null}
      title={
        <Row align={"middle"} justify={"space-between"} gutter={[0, 10]}>
          <Button
            size="small"
            onClick={() => {
              onCloseModal();
              formRef.resetFields();
            }}
          >
            Close
          </Button>
          <div>Add Equeue</div>
          <div style={{ fontSize: "14px" }} className="ml-2">
            <a
              href="https://www.youtube.com/watch?v=rqVtrgvESj4&t=11s"
              target="__blank"
            >
              <YoutubeFilled style={{ color: "#FE0000" }} /> Need Help?
            </a>
          </div>
        </Row>
      }
      footer={
        <Button size="small" htmlType="submit" form="equeueForm" type="primary">
          Submit
        </Button>
      }
    >
      <Form
        form={formRef}
        layout="vertical"
        id="equeueForm"
        onFinish={addEqueue}
        className="mt-3"
      >
        <Row gutter={24}>
          {/* Doctor */}
          <Col md={12} sm={24}>
            <Form.Item
              name={"doctor"}
              label={"Doctor"}
              rules={[{ required: true, message: "Select Doctor!" }]}
            >
              <Select
                className="w-100"
                placeholder="Select Doctor"
                options={doctors?.map((each) => ({
                  label: each?.registration?.name,
                  value: each?.registration?.doctor,
                  key: each?.registration?.doctor,
                }))}
                showSearch
              />
            </Form.Item>
          </Col>

          {/* Appointment Limit */}
          <Col md={12} sm={24}>
            <Form.Item
              name={"limit"}
              label={"Appointment Limit"}
              rules={[{ required: true, message: "Enter appointment limit!" }]}
            >
              <InputNumber className="w-100" min={1} />
            </Form.Item>
          </Col>

          {/* Date Range */}
          <Col md={24}>
            <Form.Item
              label="Select Date Range"
              required
              // Add helper text for the 15-day limit
              extra={
                <div style={{ 
                  color: '#ff4d4f', 
                  fontSize: '12px', 
                  marginTop: '4px',
                  fontStyle: 'italic'
                }}>
                  Note: You can only create E-Queues for up to 15 days at a time
                </div>
              }
            >
              {isMobile ? (
                <div className="w-100">
                  <Form.Item
                    name={["date", "start"]}
                    rules={[{ required: true, message: "Select start date!" }]}
                    noStyle
                  >
                    <DatePicker
                      style={{ width: "100%", marginBottom: 8 }}
                      placeholder="Start Date (15 day limit)"
                      disabledDate={disableDates}
                      disabled={!doctorInputValue}
                    />
                  </Form.Item>
                  <Form.Item
                    name={["date", "end"]}
                    rules={[{ required: true, message: "Select end date!" }]}
                    noStyle
                  >
                    <DatePicker
                      style={{ width: "100%" }}
                      placeholder="End Date (15 day limit)"
                      disabledDate={disableDates}
                      disabled={!doctorInputValue}
                    />
                  </Form.Item>
                </div>
              ) : (
                <Form.Item
                  name="date"
                  rules={[{ required: true, message: "Select a range!" }]}
                  noStyle
                >
                  <RangePicker
                    className="w-100"
                    disabledDate={disableDates}
                    disabled={!doctorInputValue}
                    placeholder={['Start date (15 day limit)', 'End date (15 day limit)']}
                  />
                </Form.Item>
              )}
            </Form.Item>
          </Col>

          {/* Average Time */}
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

          {/* Visiting Time */}
          <Col md={12} sm={24}>
            <Form.Item
              name={"doctor_visiting_time"}
              label={"Doctor Visiting Time"}
              rules={[
                { required: true, message: "Enter doctor visiting time!" },
              ]}
            >
              <TimePicker use12Hours format="h:mm a" className="w-100" needConfirm={false} />
            </Form.Item>
          </Col>

          {/* Closing Time */}
          <Col md={12} sm={24}>
            <Form.Item
              name={"doctor_closing_time"}
              label={"Doctor Closing Time"}
              rules={[
                { required: true, message: "Enter doctor closing time!" },
              ]}
            >
              <TimePicker use12Hours format="h:mm a" className="w-100" needConfirm={false}/>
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
                            name={[name, "start_time"]}
                            rules={[
                              { required: true, message: "Enter start time!" },
                            ]}
                          >
                            <TimePicker
                              use12Hours
                              format="h:mm a"
                              className="w-100"
                              placeholder="Start Time"
                              needConfirm={false}
                            />
                          </Form.Item>
                        </Col>
                        <Col md={10}>
                          <Form.Item
                            {...restField}
                            name={[name, "end_time"]}
                            rules={[
                              { required: true, message: "Enter end time!" },
                            ]}
                          >
                            <TimePicker
                              use12Hours
                              format="h:mm a"
                              className="w-100"
                              placeholder="End Time"
                              needConfirm={false}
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
    </Modal>
  );
};

export default ExplicitEqueueModal;