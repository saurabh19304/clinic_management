import {
  Avatar,
  Badge,
  Button,
  Card,
  DatePicker,
  Divider,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Space,
  Steps,
  Table,
  Tabs,
  Tag,
  message,
  theme,
} from "antd";
// import { DatePicker, Space } from 'antd';
import React, { useEffect, useRef, useState } from "react";
import getRandomColor from "../../component/UtilComponents/getRandomColor";
import {
  FilePdfFilled,
  FilePdfOutlined,
  LeftCircleFilled,
  LeftOutlined,
  QrcodeOutlined,
  RedoOutlined,
  RightCircleFilled,
  RightCircleOutlined,
  RightOutlined,
  UserAddOutlined,
} from "@ant-design/icons";
import axios from "axios";
import moment from "moment";
import dayjs from "dayjs";
import { useData } from "../../../context/data-context";
import { useNavigate } from "react-router";
import { useAuth } from "../../../context/auth-context";
import QRcodeImage from "../../assest/images/QRCode.png";
import SuccessImage from "../../assest/images/success.jpg";
import { toInteger } from "lodash";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import MyMobile from "../../component/UtilComponents/MyMobile";
const Dashboard = () => {
  const { RangePicker } = DatePicker;

  const navigate = useNavigate();
  const formRef = useRef();
  const { token } = theme.useToken();

  const dataValue = useData();
  const authDate = useAuth();
  const storedData = dataValue?.dataState;

  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("1");
  const [selectedDate, setSelectedDate] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [equeueDate, setEqueueDate] = useState(dayjs());
  const [equeueCreatedFor, setEqueueCreatedFor] = useState([]);
  const { selectedDoctor, selectedBranch } = storedData;

  //Payment State
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [docServicesList, setDocServicesList] = useState([]);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [totalPayment, setTotalPayment] = useState(0);
  const [selectedServices, setSelectedServices] = useState([]);
  const [extraServiceCharge, setExtraServiceCharge] = useState(null);
  const [current, setCurrent] = useState(0);
  const [selectedPaymentOption, setSelectedPaymentOption] = useState(null);

  useEffect(() => {
    if (selectedDate)
      fetchQueue({
        date_gte: dayjs(selectedDate[0]).format("YYYY-MM-DD"),
        date_lte: dayjs(selectedDate[1]).format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
    fetchEQueueInfo();
    fetchDocProfile();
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
          // date: moment().format("YYYY-MM-DD"),
          date_gte: dayjs(selectedDate[0]).format("YYYY-MM-DD"),
          date_lte: dayjs(selectedDate[1]).format("YYYY-MM-DD"),

          doctor: selectedDoctor,
        });
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  };

  // DOC PROFILE for SERVICES LIST
  const fetchDocProfile = () => {
    axios
      .get(
        `/apiV1/doctors-profile/?slug=${dataValue?.dataState?.selectedDoctorDetails?.slug}&branch=${dataValue?.dataState?.selectedBranchDetails?.slug}`
      )
      .then((res) => {
        console.log(res?.data?.service_charge, "doc info");
        setDocServicesList(res?.data?.service_charge);
      });
  };

  const showpaymentModal = () => {
    setIsPaymentModalOpen(true);
  };

  const handlePayment = (appointmentId, amount) => {
    setLoading(true);
    const formData = new FormData();

    formData.append("patient", selectedPatient?.patient);
    formData.append("doctor", selectedDoctor);
    formData.append("branch", selectedBranch);
    formData.append("amount", toInteger(totalPayment + extraServiceCharge));
    // formData.append("amount", 1);
    formData.append("contact", toInteger(selectedPatient?.contact));
    formData.append("appointment", selectedPatient?.id);
    formData.append("url", "https://clinic.welldonehealth.in");

    axios
      .post(`apiV1/payment/`, formData)
      .then((res) => {
        console.log("res of hanlde payment", res?.data);
        if (res?.data?.success == true) {
          // navigate(res?.data?.data?.instrumentResponse?.redirectInfo?.url);
          window.location.href =
            res?.data?.data?.instrumentResponse?.redirectInfo?.url;
        }
      })
      .catch((err) => {
        console.log("err", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // const handleAppointment = () => {
  //   setLoading(true);

  //   const payload = {
  //     amount: totalPayment + extraServiceCharge,
  //     appointment_date: selectedPatient?.appointment_date,
  //     branch: selectedBranch,
  //     date: dayjs().format("YYYY-MM-DD"),
  //     doctor: selectedDoctor,
  //     is_equeue: true,
  //     is_first_visit: false,
  //     patient: selectedPatient?.patient,
  //     payment_method: "online",
  //     slot: null,
  //   };
  //   axios
  //     .post(`apiV1/appointment/`, {
  //       ...payload,
  //     })
  //     .then((res) => {
  //       console.log("res handleAppointment", res);
  //       handlePayment(res?.data?.id, res?.data?.amount);
  //     })
  //     .catch((err) => {
  //       console.log("err", err?.response);
  //       setLoading(false);
  //     })
  //     .finally(() => {
  //       setLoading(false);
  //     });
  // };

  const handlePaymentCancel = () => {
    setIsPaymentModalOpen(false);
    setTotalPayment(0);
    setSelectedServices([]);
    setExtraServiceCharge(null);
    setSelectedPaymentOption(null);
    setCurrent(0);
  };

  const addHandler = (item) => {
    if (!selectedServices?.includes(item?.service)) {
      setTotalPayment((prev) => prev + item?.charge);
      setSelectedServices([...selectedServices, item?.service]);
    } else {
      setTotalPayment((prev) => prev - item?.charge);
      const indexToRemove = selectedServices.indexOf(item?.service);
      selectedServices.splice(indexToRemove, 1);
    }
  };

  const paymentMode = [
    {
      name: "Scan QR Code",
      id: 1,
      icon: <QrcodeOutlined />,
    },
    {
      name: "Cash Payment",
      id: 2,
      icon: "₹",
    },
  ];

  const steps = [
    {
      title: "Services",
      content: (
        <div
          className="m-1"
          style={{
            lineHeight: 2,
          }}
        >
          {docServicesList?.map((each) => (
            <div
              className="d-flex rounded my-1 px-1 w-100 justify-content-between"
              style={{
                border: selectedServices?.includes(each?.service)
                  ? "1px solid green"
                  : "1px solid grey",
                backgroundColor: selectedServices?.includes(each?.service)
                  ? "#DDF2D1"
                  : "",
              }}
              onClick={() => addHandler(each)}
            >
              <p>{each?.service}</p>
              <p>₹ {each?.charge}</p>
            </div>
          ))}
          <div className="d-flex rounded my-2 px-1 w-100 justify-content-between">
            <p>Other charges for services</p>
            <p>
              ₹{" "}
              <InputNumber
                className=""
                value={extraServiceCharge}
                onChange={(e) => {
                  setExtraServiceCharge(e);
                }}
              />
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Mode",
      content: (
        <div
          className="m-1"
          style={{
            lineHeight: 2,
          }}
        >
          {paymentMode?.map((each) => (
            <div
              key={each?.id}
              className="d-flex rounded my-1 px-1 w-100 justify-content-between"
              style={{
                border:
                  selectedPaymentOption?.name == each?.name
                    ? "1px solid green"
                    : "1px solid grey",
                backgroundColor:
                  selectedPaymentOption?.name == each?.name ? "#DDF2D1" : "",
              }}
              onClick={() => setSelectedPaymentOption(each)}
            >
              <p>
                {each?.icon} {each?.name}
              </p>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Pay",
      content: (
        <div
          className="m-1"
          style={{
            lineHeight: 2,
          }}
        >
          {
            <>
              <p>
                Collect cash for Payment of
                {totalPayment + extraServiceCharge}
              </p>
              <img src={SuccessImage} alt="qr" width={"50%"} />
            </>
          }
        </div>
      ),
    },
  ];

  const next = () => {
    setCurrent(current + 1);
  };
  const prev = () => {
    setCurrent(current - 1);
  };
  const items = steps.map((item) => ({
    key: item.title,
    title: item.title,
  }));
  const contentStyle = {
    lineHeight: "260px",
    textAlign: "center",
    color: token.colorTextTertiary,
    backgroundColor: token.colorFillAlter,
    borderRadius: token.borderRadiusLG,
    border: `1px dashed ${token.colorBorder}`,
    marginTop: 16,
  };

  const columns = [
    {
      title: "Patient Name",
      key: "patient__first_name",
      render: (data) => (
        <div className="">
          <Badge
            size="small"
            color={getRandomColor(data?.equeue_no)}
            count={data?.equeue_no}
          >
            <Avatar>{data?.patient__first_name?.substring(0, 1)}</Avatar>
          </Badge>{" "}
          <span className="pl-2">{data?.patient__first_name}</span>
        </div>
      ),
    },
    {
      title: "Date",
      key: "appointment_date",
      dataIndex: "appointment_date",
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
      title: "Action",
      key: "action",
      // fixed: "right",
      render: (data) => (
        <Space>
          {selectedTab === "0" && (
            <Tag
              role="button"
              className="th-14"
              type="primary"
              onClick={() => {
                movePatient(data?.id, {
                  date: data?.appointment_date,
                  is_accepted: false,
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
                  date: data?.appointment_date,
                  is_accepted: false,
                  is_delayed: true,
                });
              }}
            >
              Delay Patient
            </Tag>
          )}
          <Tag
            role="button"
            className="th-14"
            type="primary"
            color={data?.is_paid ? "green" : "red"}
            onClick={() => {
              if (!data?.is_paid) {
                showpaymentModal();
                setSelectedPatient(data);
                console.log("first", data);
              }
            }}
          >
            {data?.is_paid ? "Paid" : "Unpaid"}
          </Tag>
          {selectedTab === "1" && (
            <Tag
              role="button"
              className="th-14"
              type="primary"
              onClick={() => {
                movePatient(data?.id, {
                  date: data?.appointment_date,
                  is_accepted: true,
                  is_delayed: false,
                });
              }}
            >
              Mark as done <RightCircleFilled />
            </Tag>
          )}
          {selectedTab === "2" && (
            <>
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
                Move to queue
              </Tag>
              <Tag
                onClick={() => {
                  let obj = {
                    id: data?.patient,
                    first_name: data?.patient__first_name,
                    last_name: data?.patient__last_name,
                    middle_name: data?.patient__middle_name,
                    gender: data?.patient__gender,
                    age: data?.patient__age,
                    blood_group: data?.patient__blood_group,
                    weight: data?.patient__weight,
                  };
                  navigate(`/prescription`, {
                    state: {
                      patient: obj,
                    },
                  });
                }}
                className="th-14"
                role="button"
                icon={<FilePdfFilled />}
              >
                Create Pres
              </Tag>
            </>
          )}
        </Space>
      ),
    },
  ];

  const mobileColumns = [
    {
      title: "Patient Name",
      key: "patient__first_name",
      render: (data) => (
        <div className="">
          <Badge
            size="small"
            color={getRandomColor(data?.equeue_no)}
            count={data?.equeue_no}
          >
            <Avatar size={"small"}>
              {data?.patient__first_name?.substring(0, 1)}
            </Avatar>
          </Badge>{" "}
          <span className="pl-2">{data?.patient__first_name}</span>
        </div>
      ),
    },
    {
      title: "Action",
      key: "action",
      // fixed: "right",
      render: (data) => (
        <div
          className={
            "w-100 d-flex " +
            (selectedTab === "0"
              ? "justify-content-end"
              : "justify-content-between")
          }
          direction="horizontal"
        >
          {selectedTab === "0" && (
            <Button
              size="small"
              shape="circle"
              icon={<RightOutlined />}
              type="primary"
              onClick={() => {
                movePatient(data?.id, {
                  date: data?.appointment_date,
                  is_accepted: false,
                  is_delayed: false,
                });
              }}
            ></Button>
          )}
          {selectedTab === "1" && (
            <>
              <Button
                size="small"
                shape="circle"
                icon={<LeftOutlined />}
                type="primary"
                onClick={() => {
                  movePatient(data?.id, {
                    date: data?.appointment_date,
                    is_accepted: false,
                    is_delayed: true,
                  });
                }}
              ></Button>
              <Tag
                className="th-10 "
                type="primary"
                color={data?.is_paid ? "green" : "red"}
                onClick={() => {
                  if (!data?.is_paid) {
                    showpaymentModal();
                    setSelectedPatient(data);
                  }
                }}
              >
                {data?.is_paid ? "Paid" : "Unpaid"}
              </Tag>
            </>
          )}

          {selectedTab === "1" && (
            <Button
              size="small"
              shape="circle"
              type="primary"
              onClick={() => {
                movePatient(data?.id, {
                  date: data?.appointment_date,
                  is_accepted: true,
                  is_delayed: false,
                });
              }}
              icon={<RightOutlined />}
            ></Button>
          )}
          {selectedTab === "2" && (
            <>
              <Button
                size="small"
                shape="circle"
                icon={<LeftOutlined />}
                type="primary"
                onClick={() => {
                  movePatient(data?.id, {
                    date: moment()?.format("YYYY-MM-DD"),
                    is_accepted: false,
                    is_delayed: false,
                  });
                }}
              />
              <Button
                size="small"
                shape="circle"
                icon={<FilePdfOutlined />}
                danger
                // type="primary"
                onClick={() => {
                  let obj = {
                    id: data?.patient,
                    first_name: data?.patient__first_name,
                    last_name: data?.patient__last_name,
                    middle_name: data?.patient__middle_name,
                    gender: data?.patient__gender,
                    age: data?.patient__age,
                    blood_group: data?.patient__blood_group,
                    weight: data?.patient__weight,
                  };
                  navigate(`/prescription`, {
                    state: {
                      patient: obj,
                    },
                  });
                }}
              />
            </>
          )}
        </div>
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

  const fetchEQueueInfo = () => {
    axios
      .get(`/apiV1/e-queue/?doctor=${selectedDoctor}`)
      .then((res) => {
        console.log(res?.data, "res of get equeue");
        setEqueueCreatedFor(res?.data?.map((each) => each?.date));
      })
      .catch((err) => console.log(err));
  };

  const onThankYou = (id, status) => {
    handlePaymentCancel();
    const payload = {
      amount: totalPayment + extraServiceCharge,
      appointment_date: "2023-10-15",
      branch: selectedBranch,
      date: "2023-10-15",
      doctor: selectedDoctor,
      is_equeue: true,
      is_first_visit: false,
      patient: 337,
      payment_method: "cash",
      slot: null,
      is_paid: status,
    };
    axios
      .put(`/apiV1/appointment/${id}/`, { is_paid: status })
      .then((res) => {
        fetchQueue({
          date_gte: dayjs(selectedDate[0]).format("YYYY-MM-DD"),
          date_lte: dayjs(selectedDate[1]).format("YYYY-MM-DD"),

          doctor: selectedDoctor,
        });
        message.success("Payment completed!");
      })
      .catch((error) =>
        message.error(error?.response?.data?.message ?? "Something went wrong!")
      );
  };

  const onCloseModal = () => {
    setShowModal(false);
    formRef.current.resetFields();
  };

  console.log(totalPayment, "totalpayment");
  console.log(selectedPaymentOption, "selectedPaymentOption");
  return (
    <>
      <div className="d-flex justify-content-between">
        <RangePicker
          onChange={(e) => {
            setSelectedDate(e);
          }}
          defaultValue={[dayjs(), dayjs()]}
        />
      </div>
      <div className="d-flex" style={{ overflowX: "scroll" }}>
        <Card
          className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between rounded-3"
          style={{
            minWidth: "200px",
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
          className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between  rounded-3"
          style={{
            minWidth: "200px",
          }}
        >
          <h6 className="text-right">
            <i class="th-16 fas fa-hand-paper pr-2 th-18"></i>
          </h6>
          <div className="d-flex align-items-baseline pt-3">
            <h2 className="th-fw-400 pr-1">{queue?.accepted_count}</h2>
            <h6 className="text-right th-fw-300">Attended</h6>
          </div>
        </Card>
        <Card
          className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between  rounded-3"
          style={{
            minWidth: "200px",
          }}
        >
          <h6 className="text-right">
            <i class="th-16 fas fa-user-clock pr-2"></i>
          </h6>
          <div className="d-flex align-items-baseline pt-3">
            <h2 className="th-fw-400 pr-1">{queue?.delayed_count}</h2>

            <h6 className="text-right th-fw-300">Delays</h6>
          </div>
        </Card>
        <Card
          className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between  rounded-3"
          style={{
            minWidth: "200px",
          }}
        >
          <h6 className="text-right">
            <i class="th-16 fas fa-users pr-2"></i>
          </h6>
          <div className="d-flex align-items-baseline pt-3">
            <h2 className="th-fw-400 pr-1">{queue?.equeue_count}</h2>
            <h6 className="text-right th-fw-300">In Queue</h6>
          </div>
        </Card>
        <Card
          className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between  rounded-3"
          style={{
            minWidth: "200px",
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
      </div>

      {/* EQUEUE INFO */}

      <div className="my-3">
        <Tabs
          onChange={(key) => {
            setSelectedTab(key);
          }}
          activeKey={selectedTab}
          defaultActiveKey="0"
          size={"large"}
          tabBarExtraContent={
            <Button
              onClick={() =>
                fetchQueue({
                  date_gte: dayjs(selectedDate[0]).format("YYYY-MM-DD"),
                  date_lte: dayjs(selectedDate[1]).format("YYYY-MM-DD"),

                  doctor: selectedDoctor,
                })
              }
              loading={loading}
              shape="circle"
              type="primary"
              icon={<RedoOutlined />}
            />
          }
        >
          <Tabs.TabPane tab="Delay" key={"0"}>
            <MyDesktop>
              <Table
                scroll={{ x: "max-content" }}
                columns={columns}
                loading={loading}
                dataSource={queue?.delayed}
                rowClassName={(record, index) =>
                  record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                }
              />
            </MyDesktop>
            <MyMobile>
              <Table
                scroll={{ x: "max-content" }}
                showHeader={false}
                columns={mobileColumns}
                loading={loading}
                dataSource={queue?.delayed}
                rowClassName={(record, index) =>
                  record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                }
              />
            </MyMobile>
          </Tabs.TabPane>
          <Tabs.TabPane tab="Queue" key={"1"}>
            <MyDesktop>
              <Table
                scroll={{ x: "max-content" }}
                columns={columns}
                loading={loading}
                dataSource={queue?.equeue}
                rowClassName={(record, index) =>
                  record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                }
              />
            </MyDesktop>
            <MyMobile>
              <Table
                scroll={{ x: "max-content" }}
                showHeader={false}
                columns={mobileColumns}
                loading={loading}
                dataSource={queue?.equeue}
                rowClassName={(record, index) =>
                  record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                }
              />
            </MyMobile>
          </Tabs.TabPane>
          <Tabs.TabPane tab="Done" key={"2"}>
            <MyDesktop>
              <Table
                scroll={{ x: "max-content" }}
                columns={columns}
                loading={loading}
                dataSource={queue?.accepted}
                rowClassName={(record, index) =>
                  record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                }
              />
            </MyDesktop>
            <MyMobile>
              <Table
                scroll={{ x: "max-content" }}
                showHeader={false}
                columns={mobileColumns}
                loading={loading}
                dataSource={queue?.accepted}
                rowClassName={(record, index) =>
                  record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue"
                }
              />
            </MyMobile>
          </Tabs.TabPane>
        </Tabs>
        <Modal
          title="Charge of Services Fees*"
          open={isPaymentModalOpen}
          onCancel={handlePaymentCancel}
          footer={null}
          className=""
        >
          <>
            <Steps current={current} items={items} />
            <div style={contentStyle}>{steps[current].content}</div>
            <div
              style={{
                marginTop: 24,
              }}
            >
              {/* {current < steps.length - 1 && (
                <Button type="primary" onClick={() => next()}>
                  Next
                </Button>
              )} */}
              {console.log(current, "current")}
              {current < 1 && (
                <Button
                  style={{
                    backgroundColor: "#FFC619",
                  }}
                  className="w-100"
                  onClick={() => next()}
                >
                  <b>Proceed with {totalPayment + extraServiceCharge}</b>
                </Button>
              )}

              {current === 1 && (
                <Button
                  style={{
                    backgroundColor: "#FFC619",
                  }}
                  className="w-100 my-1"
                  // onClick={() => }
                  onClick={() => {
                    if (selectedPaymentOption?.id === 1) {
                      // handleAppointment();
                      handlePayment();
                    } else if (selectedPaymentOption?.id === 2) {
                      next();
                    }
                  }}
                >
                  <b>Proceed</b>
                </Button>
              )}

              {current > 0 && (
                <Button
                  style={{
                    margin: "0 8px",
                  }}
                  onClick={() => prev()}
                >
                  Previous
                </Button>
              )}
              {current === steps.length - 1 && (
                <Button
                  style={{
                    backgroundColor: "#FFC619",
                  }}
                  onClick={() => {
                    onThankYou(selectedPatient?.id, true);
                  }}
                >
                  Thank You
                </Button>
              )}
            </div>
          </>
          {/* {services?.map((each) => (
            <div
              className="d-flex rounded my-1 px-1 w-100 justify-content-between"
              style={{
                border: selectedServices?.includes(each?.service)
                  ? "1px solid green"
                  : "1px solid grey",
                backgroundColor: selectedServices?.includes(each?.service)
                  ? "#DDF2D1"
                  : "",
              }}
              onClick={() => addHandler(each)}
            >
              <p>{each?.service}</p>
              <p>₹ {each?.charge}</p>
            </div>
          ))}
          <div className="d-flex rounded my-2 px-1 w-100 justify-content-between">
            <p>Other charges for services</p>
            <p>
              ₹{" "}
              <InputNumber
                className=""
                value={extraServiceCharge}
                onChange={(e) => {
                  setExtraServiceCharge(e);
                }}
              />
            </p>
          </div>

          <Button
            style={{
              backgroundColor: "#FFC619",
            }}
            className="w-100"
          >
            <b>Pay {totalPayment + extraServiceCharge}</b>
          </Button> */}
        </Modal>
      </div>
    </>
  );
};

export default Dashboard;
