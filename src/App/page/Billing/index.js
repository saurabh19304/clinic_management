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
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  const [totalAmount, setTotalAmount] = useState(null);

  const { selectedDoctor, selectedBranch } = dataValue?.dataState;

  const debouncedSearch = useCallback(
    debounce((value) => {
      setDebouncedAppointmentNo(value);
    }, 800),
    []
  );

  useEffect(() => {
    fetchBilling({
      branch: selectedBranch,
      doctor: selectedDoctor,
      page: 1,
      date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
      date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
      payment_method: paymentMethod,
      search: debouncedAppointmentNo,
    });
  }, [dateRange, paymentMethod, debouncedAppointmentNo]);

  const fetchBilling = (params = {}) => {
    setLoading(true);
    axios
      .get(`/apiV1/patient-billed-info/`, { params: { ...params } })
      .then((res) => {
        setBillingList(res?.data?.results);
        setTotalCount(res?.data?.count);
        setTotalAmount(res?.data?.total_amount);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const handleAppointmentNoChange = (e) => {
    setAppointmentNo(e.target.value);
    debouncedSearch(e.target.value);
  };

  const columns = [
    {
      title: "Appointment No.",
      key: "appointment_no",
      dataIndex: "appointment_no",
    },
    {
      title: "Appointment Date",
      key: "appointment_date",
      dataIndex: "appointment_date",
      render: (date) => dayjs(date).format("DD-MM-YYYY"),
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
    },
    {
      title: "Patient Name",
      key: "name",
      render: (data) =>
        `${data?.patient_first_name ?? ""} ${data?.patient_last_name ?? ""}`,
    },
    {
      title: "Patient Number",
      key: "contact",
      render: (data) => data?.patient_contact,
    },
    {
      title: "Amount",
      key: "amount",
      dataIndex: "amount",
    },
    {
      title: "Payment Method",
      key: "payment_type",
      dataIndex: "payment_type",
      render: (text) => <span style={{ textTransform: "capitalize" }}>{text}</span>,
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

  return (
    <div style={{ padding: "24px" }}>
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <DatePicker.RangePicker
            onChange={(val) => setDateRange(val || [dayjs(), dayjs()])}
            value={[dayjs(dateRange[0]), dayjs(dateRange[1])]}
            style={{ width: "100%" }}
          />
        </Col>
        <Col span={6}>
          <Select
            onChange={(e) => setPaymentMethod(e)}
            value={paymentMethod}
            style={{ width: "100%" }}
            placeholder="Select Payment Method"
            allowClear
          >
            <Select.Option value={null}>All</Select.Option>
            <Select.Option value="cash">Cash</Select.Option>
            <Select.Option value="online">Online</Select.Option>
          </Select>
        </Col>
        <Col span={6}>
          <Input
            placeholder="Search by Appointment No."
            prefix={<SearchOutlined />}
            value={appointmentNo}
            onChange={handleAppointmentNoChange}
          />
        </Col>
        <Col span={6} style={{ textAlign: "right" }}>
          <Button
            type="primary"
            icon={<FileExcelOutlined />}
            loading={downloadLoading}
            onClick={() => downloadReport({
              branch: selectedBranch,
              doctor: selectedDoctor,
              date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
              date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
              payment_method: paymentMethod,
              appointment_no: debouncedAppointmentNo,
            })}
            style={{ width: "100%" }}
          >
            Download Report
          </Button>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: "24px" }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            {loading ? (
              <Spin />
            ) : (
              <Statistic
                title="Transaction Count"
                value={totalCount ?? 0}
                valueStyle={{ color: "#3f8600" }}
              />
            )}
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            {loading ? (
              <Spin />
            ) : (
              <Statistic
                title="Total Transaction Amount"
                value={totalAmount ?? 0}
                valueStyle={{ color: "#3f8600" }}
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
            fetchBilling({
              branch: selectedBranch,
              doctor: selectedDoctor,
              date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
              date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
              payment_method: paymentMethod,
              appointment_no: debouncedAppointmentNo,
              page: current,
            });
          },
        }}
        scroll={{ x: "100%" }}
      />
    </div>
  );
}

export default Billing;
