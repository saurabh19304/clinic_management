import React, { useRef, useEffect } from "react";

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
} from "antd";
import { useData } from "../../../context/data-context";
import { ArrowUpOutlined, FileExcelOutlined } from "@ant-design/icons";
import { useState } from "react";
import axios from "axios";
import dayjs from "dayjs";
import SkeletonInput from "antd/es/skeleton/Input";
import { saveAs } from "file-saver";
function Billing() {
  const dataValue = useData();

  const [billingList, setBillingList] = useState([]);

  const [loading, setLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);

  const [dateRange, setDateRange] = useState([dayjs(), dayjs()]);
  const [paymentMethod, setPaymentMethod] = useState(null);
  //pagination states
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  const [totalAmount, setTotalAmount] = useState(null);
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedBranch, selectedDoctorDetails } = storedData;
  useEffect(() => {
    fetchBilling({
      branch: selectedBranch,
      doctor: dataValue?.dataState?.selectedDoctor,
      page: 1,
      date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
      date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
      payment_method: paymentMethod,
    });
  }, [dateRange, paymentMethod]);

  // Fetch Billing List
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
    },
    {
      title: "Appointment Mode",
      key: "gateway_transaction_id",
      dataIndex: "gateway_transaction_id",
      render: (text) => <span className="">{text ? "Online" : "Counter"}</span>,
    },
    {
      title: "Doctor Name",
      key: "doctor_name",
      dataIndex: "doctor_name",
    },
    {
      title: "Patient Name",
      key: "name",
      render: (data) => (
        <span className="">
          {[
            data?.patient_first_name ?? "",
            data?.patient_last_name ?? "",
          ]?.join(" ")}
        </span>
      ),
    },
    

    {
      title: "Patient Number",
      key: "contact",
      render: (data) => <span className="">{data?.patient_contact}</span>,
    },
    
    {
      title: "Amount",
      key: "amount",
      dataIndex: "amount",
    },
    // {
    //   title: "Transaction Id",
    //   key: "transaction_id",
    //   dataIndex: "transaction_id",
    //   render: (data) => <span>{data ?? "N/A"}</span>,
    // },
    // {
    //   title: "Transaction Date",
    //   key: "transaction_date",
    //   dataIndex: "created_at",
    //   render: (data) => <span>{dayjs(data)?.format("DD-MM-YYYY")}</span>,
    // },
    {
      title: "Payment Method",
      key: "payment_type",
      dataIndex: "payment_type",
      render: (text) => <span className="text-capitalize">{text}</span>,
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
      .finally((res) => {
        setDownloadLoading(false);
      });
  };
  return (
    <>
      <div className="my-3 row">
        <div className="col-md-4 my-2">
          <DatePicker.RangePicker
            allowClear
            onChange={(val) => {
              if (val === null) {
                setDateRange([dayjs(), dayjs()]);
              } else {
                setDateRange(val);
              }
            }}
            value={[dayjs(dateRange[0]), dayjs(dateRange[1])]}
            className="w-100"
          />
        </div>
        <div className="col-md-4 my-2">
          <Select
            allowClear
            onChange={(e) => setPaymentMethod(e)}
            className="w-100"
            placeholder="Payment Method"
            value={paymentMethod}
          >
            <Select.Option value={null}>All</Select.Option>
            <Select.Option value={"cash"}>Cash</Select.Option>
            <Select.Option value={"online"}>Online</Select.Option>
          </Select>
        </div>
        <div className="col-md-4 my-2">
          <Button
            type="primary"
            icon={<FileExcelOutlined />}
            onClick={() => {
              downloadReport({
                branch: selectedBranch,
                doctor: dataValue?.dataState?.selectedDoctor,
                date_gte: dateRange
                  ? dayjs(dateRange[0]).format("YYYY-MM-DD")
                  : null,
                date_lte: dateRange
                  ? dayjs(dateRange[1]).format("YYYY-MM-DD")
                  : null,
                payment_method: paymentMethod,
              });
            }}
          >
            Get Report
          </Button>
        </div>
      </div>
      <Row gutter={18} className="my-3">
        <Col sm={12} md={6}>
          <Card bordered={false} className="h-100">
            {loading ? (
              <>
                <SkeletonInput className="w-100 mb-2" />
                <SkeletonInput />
              </>
            ) : (
              <Statistic
                title="Transaction Count"
                value={totalCount ?? 0}
                valueStyle={{ color: "#3f8600" }}
                prefix={<ArrowUpOutlined />}
              />
            )}
          </Card>
        </Col>
        <Col sm={12} md={6}>
          <Card bordered={false} className="h-100">
            {loading ? (
              <>
                <SkeletonInput className="w-100 mb-2" />
                <SkeletonInput />
              </>
            ) : (
              <Statistic
                title="Total Transaction Amount"
                value={totalCount > 0 ? totalAmount : 0}
                valueStyle={{ color: "#3f8600" }}
                prefix={<i class="fas fa-rupee-sign"></i>}
              />
            )}
          </Card>
        </Col>
      </Row>

      <Table
        loading={loading}
        columns={columns}
        dataSource={billingList}
        scroll={{ x: "max-content" }}
        pagination={{
          showSizeChanger: false,
          defaultPageSize: 50,
          total: totalCount,
          onChange: (current) => {
            setPage({ page: current });
            fetchBilling({
              branch: selectedBranch,
              doctor: dataValue?.dataState?.selectedDoctor,
              date_gte: dateRange
                ? dayjs(dateRange[0]).format("YYYY-MM-DD")
                : null,
              date_lte: dateRange
                ? dayjs(dateRange[1]).format("YYYY-MM-DD")
                : null,
              payment_method: paymentMethod,
              page: current,
            });
          },
        }}
      />
    </>
  );
}

export default Billing;
