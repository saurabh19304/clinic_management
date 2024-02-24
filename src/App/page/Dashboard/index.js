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
  Radio,
  Row,
  Segmented,
  Select,
  Skeleton,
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
  HeartOutlined,
  LeftCircleFilled,
  LeftOutlined,
  MinusOutlined,
  QrcodeOutlined,
  RedoOutlined,
  RightCircleFilled,
  RightCircleOutlined,
  RightOutlined,
  UserAddOutlined,
  UserOutlined,
} from "@ant-design/icons";
import axios from "axios";
import moment from "moment";
import dayjs from "dayjs";
import { useData } from "../../../context/data-context";
import { useNavigate } from "react-router";
import { useAuth } from "../../../context/auth-context";
import SuccessImage from "../../assest/images/success.jpg";
import { toInteger } from "lodash";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import MyMobile from "../../component/UtilComponents/MyMobile";
import { useForm } from "antd/es/form/Form";
import SkeletonAvatar from "antd/es/skeleton/Avatar";
import SkeletonInput from "antd/es/skeleton/Input";

import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import MiniOnboardingModal from "../../component/Dashboard/MiniOnboardingModal";
import ChangePasswordModal from "../../component/Dashboard/ResetPassword";
const Dashboard = () => {
  const { RangePicker } = DatePicker;

  const navigate = useNavigate();
  const [form] = useForm();
  const formRef = useRef();
  const { token } = theme.useToken();

  const dataValue = useData();
  const authDate = useAuth();
  const storedData = dataValue?.dataState;

  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("1");
  const [selectedDate, setSelectedDate] = useState([]);
  const [equeueCreatedFor, setEqueueCreatedFor] = useState([]);
  const { selectedDoctor, selectedBranch } = storedData;

  // VITAL STATE
  const [vitalLoading, setVitalLoading] = useState(false);
  const [patientVitals, setPatientVitals] = useState();
  const [vitalModal, setVitalModal] = useState(false);

  //Payment State
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [docServicesList, setDocServicesList] = useState([]);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [totalPayment, setTotalPayment] = useState(0);
  const [selectedServices, setSelectedServices] = useState([]);
  const [extraServiceCharge, setExtraServiceCharge] = useState(null);
  const [current, setCurrent] = useState(0);
  const [selectedPaymentOption, setSelectedPaymentOption] = useState(null);

  const onChangeVitalSign = (e) => {
    setPatientVitals({
      ...patientVitals,
      [e.name]: e.value,
    });
  };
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
      })
      .catch((err) => console.log(err?.message, "err"));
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

  const fetchVitals = (id) => {
    setVitalModal(true);
    setVitalLoading(true);
    axios
      .get(`apiV1/patient/${id}/`)
      .then((response) => {
        setPatientVitals(response.data);
        form.setFieldsValue({
          weight: response.data?.weight,
          high_bp: response.data?.high_bp,
          low_bp: response.data?.low_bp,
          temperature: response.data?.temperature,
          pulse: response.data?.pulse,
          respiratory_rate: response.data?.respiratory_rate,
          height: response.data?.height,
          height_unit: response.data?.height_unit,
          menstrual: response.data?.menstrual,
          glucose_level: response.data?.glucose_level,
          blood_group: response.data?.blood_group,
        });
      })
      .catch((error) => {
        console.log(error);
      })
      .finally(() => {
        setVitalLoading(false);
      });
  };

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
          <Tag
            role="button"
            className="th-14"
            type="primary"
            color="purple"
            onClick={() => {
              fetchVitals(data?.patient);
              setVitalModal(true);
            }}
            icon={<HeartOutlined />}
          >
            Vitals
          </Tag>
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
                    high_bp: data?.patient__high_bp,
                    low_bp: data?.patient__low_bp,
                    temperature: data?.patient__temperature,
                    pulse: data?.patient__pulse,
                    respiratory_rate: data?.patient__respiratory_rate,
                    height: data?.patient__height,
                    height_unit: data?.patient__height_unit,
                    menstrual: data?.patient__menstrual,
                    glucose_level: data?.patient__glucose_level,
                    blood_group: data?.patient__blood_group,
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
          <Button
            role="button"
            className="th-14"
            danger
            shape="circle"
            size="small"
            onClick={() => {
              fetchVitals(data?.patient);
              setVitalModal(true);
            }}
            icon={<HeartOutlined />}
          />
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

  const updateVitals = (formValue) => {
    let data = formValue;
    console.log(data);
    axios
      .put(`apiV1/patient/${patientVitals?.id}/`, data)
      .then((response) => {
        message.success("Vitals updated successfully!");
        setPatientVitals(null);
        fetchQueue({
          // date: moment().format("YYYY-MM-DD"),
          date_gte: dayjs(selectedDate[0]).format("YYYY-MM-DD"),
          date_lte: dayjs(selectedDate[1]).format("YYYY-MM-DD"),

          doctor: selectedDoctor,
        });
        setVitalModal(false);
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  };
  const chartConfig = {
    chart: {
      type: "column",
    },
    title: {
      text: "Sample Highcharts in React",
    },
    xAxis: {
      categories: ["Category 1", "Category 2", "Category 3"],
    },
    yAxis: {
      title: {
        text: "Y-Axis Label",
      },
    },
    series: [
      {
        name: "Series 1",
        data: [1, 3, 2],
      },
    ],
  };
  const ONBOARDING_NOT_COMPLETE = true;
  console.log(totalPayment, "totalpayment");
  console.log(selectedPaymentOption, "selectedPaymentOption");
  return (
    <>
      <div className="d-flex justify-content-between my-1">
        <div className="d-flex justify-content-between">
          <RangePicker
            onChange={(e) => {
              setSelectedDate(e);
            }}
            defaultValue={[dayjs(), dayjs()]}
          />
          <div>
            <Button
              className="mx-1"
              type="primary"
              onClick={() => {
                fetchQueue({
                  date_gte: dayjs().format("YYYY-MM-DD"),
                  date_lte: dayjs().format("YYYY-MM-DD"),
                  doctor: selectedDoctor,
                });
              }}
            >
              Today <i className="mx-1 fas fa-calendar"></i>
            </Button>
            <Button
              className="mx-1"
              type="primary"
              onClick={() => {
                fetchQueue({
                  date_gte: dayjs().subtract(7, "day").format("YYYY-MM-DD"),
                  date_lte: dayjs().format("YYYY-MM-DD"),
                  doctor: selectedDoctor,
                });
              }}
            >
              Week <i className="mx-1 fas fa-calendar-week"></i>
            </Button>
            <Button
              type="primary"
              onClick={() => {
                fetchQueue({
                  date_gte: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
                  date_lte: dayjs().format("YYYY-MM-DD"),
                  doctor: selectedDoctor,
                });
              }}
            >
              Month <i className="mx-1 fas fa-calendar-alt"></i>
            </Button>
          </div>
        </div>
      </div>
      <div className=" row ">
        <div className="col-md-6 px-5">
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
              <h2 className="th-fw-400 pr-1">
                {queue?.equeue_count +
                  queue?.accepted_count +
                  queue?.delayed_count}
              </h2>
              <h6 className="text-right th-fw-300">Patients</h6>
            </div>
          </Card>
          {/* <Card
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
        </Card> */}
          {/* <Card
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
        </Card> */}
          {/* <Card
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
        </Card> */}
          {/* <Card
            className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between  rounded-3"
            style={{
              minWidth: "200px",
            }}
          >
            <h6 className="text-right">
              <i class="th-16 fas fa-user-md pr-2 th-18"></i>
            </h6>
            <div className="d-flex align-items-baseline pt-3">
              <h2 className="th-fw-400 pr-1">
                {dataValue?.dataState?.selectedBranchDetails?.doctor?.length}
              </h2>
              <h6 className="text-right th-fw-300">Doctors</h6>
            </div>
          </Card> */}
          <Card
            className=" m-2 th-bg-primary text-white d-flex flex-column justify-content-between  rounded-3"
            style={{
              minWidth: "200px",
            }}
          >
            <h6 className="text-right">
              <i class="fas fa-rupee-sign pr-2 th-18"></i>
            </h6>
            <div className="d-flex align-items-baseline pt-3">
              <h2 className="th-fw-400 pr-1">{queue?.accepted_income ?? 0}</h2>
              <h6 className="text-right th-fw-300">Incoming Dues</h6>
            </div>
          </Card>
        </div>
        {/* <div className="col-md-2"></div> */}
        <div className="col-md-6">
          <Card style={{ borderWidth: "2px" }}>
            <HighchartsReact
              highcharts={Highcharts}
              options={{
                chart: {
                  type: "pie",
                  height: 270,
                },
                title: {
                  text: "Total Count",
                  align: "left",
                },
                tooltip: {
                  headerFormat: "",
                  pointFormat:
                    '<span style="color:{point.color}">\u25CF</span> <b> {point.name}</b><br/>' +
                    "Count: <b>{point.y}</b><br/>",
                },
                credits: {
                  enabled: false,
                },
                series: [
                  {
                    minPointSize: 10,
                    innerSize: "40%",
                    zMin: 0,
                    name: "Patient Count",
                    borderRadius: 5,
                    data: [
                      {
                        name: "Attended",
                        y: queue?.accepted_count,
                      },
                      {
                        name: "Delays",
                        y: queue?.delayed_count,
                      },
                      {
                        name: "In Queue",
                        y: queue?.equeue_count,
                      },
                    ],
                    colors: ["#DAF7A6 ", "#FF5733", "#FFC300", "#14BCC7"],
                  },
                ],
              }}
            />
          </Card>{" "}
        </div>
      </div>
      {/* EQUEUE INFO */}
      <div className="my-3">
        {/* <Tabs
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
        </Tabs> */}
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
      <Modal
        open={vitalModal}
        title={null}
        closeIcon={null}
        onCancel={() => {
          setVitalModal(false);
        }}
        footer={[
          <Button
            onClick={() => {
              setVitalModal(false);
            }}
          >
            Cancel
          </Button>,
          <Button htmlType="submit" form="vitalForm" type="primary">
            Submit
          </Button>,
        ]}
      >
        <Form
          id={"vitalForm"}
          onFinish={updateVitals}
          form={form}
          layout="vertical"
        >
          <div className="d-flex w-100 th-bg-grey-1 th-br-10 p-2">
            <div className="">
              {vitalLoading ? (
                <SkeletonAvatar size={60} />
              ) : patientVitals?.avatar ? (
                <Avatar size={60} src={patientVitals?.avatar} />
              ) : (
                <Avatar size={60} icon={<UserOutlined />} />
              )}
            </div>
            {vitalLoading ? (
              <div className="px-3 d-flex flex-column">
                <SkeletonInput size="small" className="pt" />
                <SkeletonInput size="small" className="pt-2" />
                <SkeletonInput size="small" className="pt-2" />
              </div>
            ) : (
              <div className="px-3">
                <h6 className="m-0 text-capitalize">
                  {patientVitals?.first_name + " " + patientVitals?.last_name}
                </h6>
                <div className="d-flex flex-column  alilgn-items-center ">
                  <p className="m-0">Age : {patientVitals?.age} </p>
                  <p className="m-0 text-capitalize">
                    Sex : {patientVitals?.gender}
                  </p>
                </div>
              </div>
            )}
          </div>
          {vitalLoading ? (
            <div className="row align-items-center mt-3">
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
              <div className="col-md-6 pt-3">
                <SkeletonInput className="w-100" />
              </div>
            </div>
          ) : (
            <div
              style={{
                maxHeight: "300px",
                overflowY: "scroll",
              }}
              className="row align-items-center mt-3"
            >
              <div className="col-md-12">
                <p className=" th-16 th-fw-500">Primary Sign</p>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Weight(Kg)"
                  name="weight"
                  rules={[
                    {
                      required: true,
                    },
                    {
                      validator(_, value) {
                        if (value && value > 700) {
                          return Promise.reject(
                            "Weight cannot be greater than 700"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  name={"pulse"}
                  label="Pulse(Heart beat / min)"
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 10 || value > 200)) {
                          return Promise.reject(
                            "Pulse should be between 10 & 200"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber className="w-100" />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Low BP"
                  name={"low_bp"}
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 50 || value > 300)) {
                          return Promise.reject(
                            "Systolic BP should be between 50 & 300"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber
                    // onChange={(e) =>
                    //   onChangeVitalSign({ name: "low_bp", value: e })
                    // }
                    // value={patientVitals?.low_bp}
                    className="w-100"
                  />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="High BP"
                  name={"high_bp"}
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 25 || value > 200)) {
                          return Promise.reject(
                            "Diastolic BP should be between 25 & 200"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber
                    className="w-100"
                    // onChange={(e) =>
                    //   onChangeVitalSign({ name: "high_bp", value: e })
                    // }
                    // value={patientVitals?.high_bp}
                  />
                </Form.Item>
              </div>

              <div className="col-md-6">
                <Form.Item name={"temperature"} label="Body Temperature(°F)">
                  <InputNumber
                    // onChange={(e) =>
                    //   onChangeVitalSign({
                    //     name: "temperature",
                    //     value: e,
                    //   })
                    // }
                    // value={patientVitals?.temperature}
                    className="w-100"
                  />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  label="Respiratory Rate (Breaths/min)"
                  name={"respiratory_rate"}
                  rules={[
                    {
                      validator(_, value) {
                        if (value && (value < 10 || value > 70)) {
                          return Promise.reject(
                            "Respiration rate should be between 10 & 70"
                          );
                        }
                        return Promise.resolve();
                      },
                    },
                  ]}
                >
                  <InputNumber
                    // onChange={(e) =>
                    //   onChangeVitalSign({
                    //     name: "respiratory_rate",
                    //     value: e,
                    //   })
                    // }
                    // value={patientVitals?.respiratory_rate}
                    className="w-100"
                  />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item label={"Height"} name="height">
                  <InputNumber
                    // onChange={(e) =>
                    //   onChangeVitalSign({
                    //     name: "height",
                    //     value: e,
                    //   })
                    // }
                    // value={patientVitals?.height}
                    className="w-100"
                  />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item label={"Height Unit"} name="height_unit">
                  <Select
                    onChange={(e) =>
                      onChangeVitalSign({
                        name: "height_unit",
                        value: e,
                      })
                    }
                    value={patientVitals?.height_unit}
                    className="w-100"
                  >
                    <Select.Option value="feet">feet</Select.Option>
                    <Select.Option value="cm">cm</Select.Option>
                    <Select.Option value="m">m</Select.Option>
                  </Select>
                </Form.Item>
              </div>
              <div className="col-md-12">
                <p className=" th-16 th-fw-500">Other Signs</p>
              </div>
              <div className="col-md-6">
                <Form.Item name={"menstrual"} label="Menstrual cycle(/MC)">
                  <InputNumber
                    // onChange={(e) =>
                    //   onChangeVitalSign({
                    //     name: "menstrual",
                    //     value: e,
                    //   })
                    // }
                    // value={patientVitals?.menstrual}
                    className="w-100"
                  />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item
                  name={"glucose_level"}
                  label="Blood Glucose level(mg/dL)"
                >
                  <InputNumber
                    // onChange={(e) =>
                    //   onChangeVitalSign({
                    //     name: "glucose_level",
                    //     value: e,
                    //   })
                    // }
                    // value={patientVitals?.glucose_level}
                    className="w-100"
                  />
                </Form.Item>
              </div>
              <div className="col-md-6">
                <Form.Item name={"blood_group"} label="Blood Group">
                  <Select
                    // onChange={(e) =>
                    //   onChangeVitalSign({
                    //     name: "blood_group",
                    //     value: e,
                    //   })
                    // }
                    // value={patientVitals?.blood_group}
                    allowClear
                    className="w-100"
                  >
                    <Select.Option value="a+">A+</Select.Option>
                    <Select.Option value="a-">A-</Select.Option>
                    <Select.Option value="b+">B+</Select.Option>
                    <Select.Option value="b-">B-</Select.Option>
                    <Select.Option value="o+">O+</Select.Option>
                    <Select.Option value="o-">O-</Select.Option>
                    <Select.Option value="ab+">AB+</Select.Option>
                    <Select.Option value="ab-">AB-</Select.Option>
                  </Select>
                </Form.Item>
              </div>
            </div>
          )}
        </Form>
      </Modal>

      {/* .....................Mini Onboarding Modal....................... */}

      <MiniOnboardingModal
        ONBOARDING_NOT_COMPLETE={!selectedBranch ?? ONBOARDING_NOT_COMPLETE}
      />

      {/* ...........Cange Password Modal................ */}

      <ChangePasswordModal
        openchangePasswordModal={authDate?.changePassword}
        setOpenChangePasswordModal={authDate?.changePasswordHandler}
      />
    </>
  );
};

export default Dashboard;
