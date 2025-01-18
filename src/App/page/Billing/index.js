import React, { useEffect, useState, useCallback } from "react";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Row,
  Select,
  Statistic,
  Table,
  message,
  Spin,
  Input,
  Segmented,
  Tooltip,
  Space,
  Badge,
  Form,
} from "antd";
import { useData } from "../../../context/data-context";
import { FileExcelOutlined, SearchOutlined } from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import { debounce } from "lodash";

function Billing() {
  const dataValue = useData();
  const [billingList, setBillingList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [dateRange, setDateRange] = useState([dayjs(), dayjs()]);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [appointmentNo, setAppointmentNo] = useState("");
  const [debouncedAppointmentNo, setDebouncedAppointmentNo] = useState("");
  const [isClinic, setIsClinic] = useState(null);
  const [selectedOrigin, setSelectedOrigin] = useState(null);
  const [paymentType, setPaymentType] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  const [totalAmount, setTotalAmount] = useState(null);
  const [totalRefundAmount, setTotalRefundAmount] = useState(null);
  const [totalOnlinePaymentAmount, setTotalOnlinePaymentAmount] =
    useState(null);
  const [totalCashPaymentAmount, setTotalCashPaymentAmount] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState();
  const { selectedBranch } = dataValue?.dataState;

  const debouncedSearch = useCallback(
    debounce((value) => {
      setDebouncedAppointmentNo(value);
    }, 800),
    []
  );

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

  const fetchBilling = (params = {}) => {
    setLoading(true);
    axios
      .get(`/apiV1/patient-billed-info/`, { params: { ...params } })
      .then((res) => {
        setBillingList(res?.data?.results);
        setTotalCount(res?.data?.count);
        setTotalAmount(res?.data?.total_amount);
        setTotalRefundAmount(res?.data?.refunded_amount);
        setTotalOnlinePaymentAmount(res?.data?.online_amount);
        setTotalCashPaymentAmount(res?.data?.cash_amount);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const handleAppointmentNoChange = (e) => {
    setAppointmentNo(e.target.value);
    debouncedSearch(e.target.value);
  };

  const handleSegmentedChange = (value) => {
    setSelectedOrigin(value);
    if (value === "Patient-to-clinic") {
      setIsClinic(true);
    } else if (value === "Patient-to-Welldone-to-clinic") {
      setIsClinic(false);
    } else {
      setIsClinic(null);
    }
  };

  const handlePaymentTypeChange = (value) => {
    if (value === "Refunds") {
      setPaymentType(true);
    } else if (value === "Payments") {
      setPaymentType(false);
    } else {
      setPaymentType(null);
    }
  };

  const handlePaymentStatusChange = (value) => {
    if (value === "Completed") {
      setPaymentStatus("completed");
    } else if (value === "Pending") {
      setPaymentStatus("pending");
    } else if (value === "Failed") {
      setPaymentStatus("failed");
    } else {
      setPaymentStatus(null);
    }
  };

  const columns = [
    {
      title: "Appointment No.",
      key: "appointment_no",
      dataIndex: "appointment_no",
      width: "auto",
      render: (text) => (
        <div className="text-center" style={{ whiteSpace: "nowrap" }}>
          {text ?? "N/A"}
        </div>
      ),
    },
    {
      title: "Appointment Date",
      key: "appointment_date",
      dataIndex: "appointment_date",
      render: (date) => dayjs(date).format("DD-MM-YYYY") ?? "N/A",
    },
    {
      title: "Transaction type",
      key: "is_refund",
      dataIndex: "is_refund",
      render: (isRefund) => (isRefund ? "Refund" : "Patient Payment"),
    },

    {
      title: "Appointment Mode",
      key: "gateway_transaction_id",
      dataIndex: "gateway_transaction_id",
      render: (text) => (text ? "Online" : "Counter"),
    },
    {
      title: "Doctor Name",
      key: "doctor_name",
      dataIndex: "doctor_name",
      width: "auto",
      render: (text) => (
        <div style={{ whiteSpace: "nowrap" }}>{text ?? "N/A"}</div>
      ),
    },
    {
      title: "Patient Name",
      key: "name",
      render: (data) =>
        `${data?.patient_first_name ?? ""} ${data?.patient_last_name ?? "N/A"}`,
    },
    {
      title: "Patient Number",
      key: "contact",
      render: (data) => data?.patient_contact ?? "N/A",
    },
    {
      title: "Amount",
      key: "amount",
      dataIndex: "amount",
      render: (amount, record) => (
        <>
          {record.is_cancelled && (
            <Badge
              count="Cancelled"
              style={{ backgroundColor: "#f5222d", marginRight: 8 }}
            />
          )}
          <span style={{ color: record.is_refund ? "#f5222d" : "" }}>
            {record.is_refund ? `-₹${amount}` : `₹${amount}`}
          </span>
        </>
      ),
    },

    {
      title: "Service",
      key: "service_json",
      dataIndex: "service_json",
      render: (text) => {
        try {
          const services = JSON.parse(text);
          const serviceNames = services.map((service) => service.service);
          return <span>{serviceNames.join(", ")}</span>;
        } catch (error) {
          return <span>{text}</span>;
        }
      },
    },

    {
      title: "Payment Method",
      key: "payment_instrument",
      dataIndex: "payment_instrument",
      render: (text) => (
        <span style={{ textTransform: "capitalize" }}>{text}</span>
      ),
    },
    {
      title: "Status",
      key: "payment_status",
      dataIndex: "payment_status",
      render: (text) => {
        let color;
        switch (text.toLowerCase()) {
          case "success":
            color = "green";
            break;
          case "pending":
            color = "yellow";
            break;
          case "failed":
            color = "red";
            break;
          default:
            color = "gray";
        }
        return (
          <span style={{ textTransform: "capitalize", color }}>{text}</span>
        );
      },
    },
  ];

  const downloadReport = (params = {}) => {
    setDownloadLoading(true);
    axios
      .get(`/apiV1/patient-billed-info-report/`, { params: { ...params } })
      .then((res) => {
        const csvData = res.data;
        const blob = new Blob([csvData], { type: "text/csv" });
        saveAs(blob, `${dateRange[0]}_${dateRange[1]}_transactions.csv`);
        message.success("Download started!");
      })
      .catch((error) => {
        message.error(error.response.data.message ?? "Something went wrong!");
      })
      .finally(() => setDownloadLoading(false));
  };

  useEffect(() => {
    fetchDoctors({ roles: "4,7" });
  }, []);

  useEffect(() => {
    const params = {
      branch: selectedBranch,
      doctor: selectedDoctor,
      page: 1,
      date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
      date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
      payment_instrument: paymentMethod === "all" ? null : paymentMethod,
      is_clinic: isClinic,
      is_refund: paymentType,
      payment_status: paymentStatus,
    };

    if (debouncedAppointmentNo) {
      params.search = debouncedAppointmentNo;
    }

    fetchBilling(params);
  }, [
    dateRange,
    paymentMethod,
    debouncedAppointmentNo,
    isClinic,
    paymentType,
    paymentStatus,
    selectedDoctor,
  ]);

  return (
    <div style={{ padding: "24px" }}>
      <div className="d-flex justify-content-between flex-wrap align-items-center mb-4">
        <p className="th-16 th-fw-600 m-0">Transactions</p>
        <Col xs={24} sm={12} md={6}>
          <Input
            placeholder="Search by Appointment No."
            prefix={<SearchOutlined />}
            value={appointmentNo}
            onChange={handleAppointmentNoChange}
            allowClear
          />
        </Col>
      </div>
      <Form layout="vertical">
        <Row gutter={[16]} className="d-flex align-items-center">
          <Col xs={24} sm={12} md={6}>
            <Form.Item label={"Date Range"}>
              <DatePicker.RangePicker
                onChange={(val) => setDateRange(val || [dayjs(), dayjs()])}
                value={[dayjs(dateRange[0]), dayjs(dateRange[1])]}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item label={"Select Doctor"}>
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
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item label={"Payment Method"}>
              <Segmented
                options={["All", "Cash", "Card", "PhonePe", "Gpay"]}
                onChange={(e) => setPaymentMethod(e.toLowerCase())}
              />
              {/* <Select
                onChange={(e) => setPaymentMethod(e)}
                value={paymentMethod}
                style={{ width: "100%" }}
                placeholder="Select Payment Method"
                allowClear
              >
                <Select.Option value={null}>All</Select.Option>
                <Select.Option value="cash">Cash</Select.Option>
                <Select.Option value="online">Online</Select.Option>
              </Select> */}
            </Form.Item>
          </Col>

          <Col xs={24} sm={12} md={6}>
            <Form.Item label={"Transaction Type"}>
              <Segmented
                options={["All", "Payments", "Refunds"]}
                onChange={handlePaymentTypeChange}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item label={"Appointment Status"}>
              <Segmented
                options={["All", "Completed", "Pending", "Failed"]}
                onChange={handlePaymentStatusChange}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item label={"Appointment Type"}>
              <Segmented
                options={[
                  "All",
                  "Patient-to-clinic",
                  "Patient-to-Welldone-to-clinic",
                ]}
                onChange={handleSegmentedChange}
              />
            </Form.Item>
          </Col>
          {/* <div className="my-3">
        <Space size={"large"} wrap>
          
         
          <Tooltip title={selectedOrigin}>
            
          </Tooltip>
        </Space>
      </div> */}

          {/* <Col xs={24} sm={12} md={6}>
          <Button
            type="primary"
            icon={<FileExcelOutlined />}
            loading={downloadLoading}
            onClick={() =>
              downloadReport({
                branch: selectedBranch,
                doctor: selectedDoctor,
                date_gte: dateRange
                  ? dayjs(dateRange[0]).format("YYYY-MM-DD")
                  : null,
                date_lte: dateRange
                  ? dayjs(dateRange[1]).format("YYYY-MM-DD")
                  : null,
                payment_method: paymentMethod,
                appointment_no: debouncedAppointmentNo,
              })
            }
            style={{ width: "100%" }}
          >
            Download Report
          </Button>
        </Col> */}
        </Row>
      </Form>

      <Row gutter={[16, 16]} style={{ marginTop: "24px" }}>
        <Col xs={24} sm={12} md={6}>
          <Card style={{ textAlign: "center" }}>
            {loading ? (
              <Spin />
            ) : (
              <Statistic
                title="Net Transaction Amount"
                value={totalAmount ?? 0}
                valueStyle={{ fontSize: "16px", color: "#3f8600" }}
                prefix="₹"
              />
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card style={{ textAlign: "center" }}>
            {loading ? (
              <Spin />
            ) : (
              <Statistic
                title="Online Transaction Amount"
                value={totalOnlinePaymentAmount ?? 0}
                valueStyle={{ fontSize: "16px", color: "#3f8600" }}
                prefix="₹"
              />
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card style={{ textAlign: "center" }}>
            {loading ? (
              <Spin />
            ) : (
              <Statistic
                title="Cash Transaction Amount"
                value={totalCashPaymentAmount ?? 0}
                valueStyle={{ fontSize: "16px", color: "#3f8600" }}
                prefix="₹"
              />
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card style={{ textAlign: "center" }}>
            {loading ? (
              <Spin />
            ) : (
              <Statistic
                title="Refund Amount"
                value={totalRefundAmount ?? 0}
                valueStyle={{ fontSize: "16px", color: "#3f8600" }}
                prefix="₹"
              />
            )}
          </Card>
        </Col>
      </Row>

      <Table
        loading={loading}
        columns={columns}
        dataSource={billingList}
        style={{ marginTop: "24px" }}
        pagination={{
          current: page,
          pageSize: 50,
          total: totalCount,
          onChange: (current) => {
            setPage(current);
            const params = {
              branch: selectedBranch,
              doctor: selectedDoctor,
              date_gte: dateRange
                ? dayjs(dateRange[0]).format("YYYY-MM-DD")
                : null,
              date_lte: dateRange[1]
                ? dayjs(dateRange[1]).format("YYYY-MM-DD")
                : null,
              payment_method: paymentMethod,
              appointment_no: debouncedAppointmentNo,
              is_clinic: isClinic,
              payment_type: paymentType,
              payment_status: paymentStatus,
              page: current,
            };

            fetchBilling(params);
          },
        }}
        scroll={{ x: "100%" }}
      />
    </div>
  );
}

export default Billing;
