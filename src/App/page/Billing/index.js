import React, { useRef, useEffect } from "react";

import { Button, DatePicker, Select, Table, Tag, message } from "antd";
import { useData } from "../../../context/data-context";
import { EyeOutlined, FileExcelOutlined } from "@ant-design/icons";
import { useState } from "react";
import axios from "axios";
import dayjs from "dayjs";
function Billing() {
  const dataValue = useData();

  const [billingList, setBillingList] = useState([]);

  const [loading, setLoading] = useState(false);

  const [dateRange, setDateRange] = useState();
  const [paymentMethod, setPaymentMethod] = useState();
  //pagination states
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);

  useEffect(() => {
    fetchBilling({
      doctor: dataValue?.dataState?.selectedDoctor,
      page: 1,
      appointment_date_gte: dateRange
        ? dayjs(dateRange[0]).format("YYYY-MM-DD")
        : null,
      appointment_date_lte: dateRange
        ? dayjs(dateRange[1]).format("YYYY-MM-DD")
        : null,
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
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const columns = [
    {
      title: "Appoinment Mode",
      key: "gateway_transaction_id",
      dataIndex: "gateway_transaction_id",
      width: "150px",
      render: (text) => <span className="">{text ? "Online" : "Counter"}</span>,
    },
    {
      title: "Amount",
      key: "amount",
      dataIndex: "amount",
      width: "150px",
    },

    // {
    //   title: "Receipt No",
    //   key: "Receipt No",
    //   dataIndex: "Receipt No",
    //   width: "250px",
    // },

    {
      title: "Appointment Date",
      key: "appointment_date",
      dataIndex: "appointment_date",
      width: "150px",
    },

    // {
    //   title: "Bank Ref / UTR No",
    //   key: "Bank Ref / UTR No",
    //   dataIndex: "Bank Ref / UTR No",
    //   width: "350px",
    // },

    {
      title: "Transaction Id",
      key: "transaction_id",
      dataIndex: "transaction_id",
      width: "250px",
    },
    {
      title: "Gateway Transaction Id",
      key: "gateway_transaction_id",
      dataIndex: "gateway_transaction_id",
      width: "250px",
    },

    {
      title: "Patient Name",
      key: "patient_info",
      dataIndex: "patient_info",
      width: "250px",
      render: (text) => (
        <span className="">
          {text?.first_name} {text?.last_name}
        </span>
      ),
    },

    {
      title: "Patient Number",
      key: "patient_info",
      dataIndex: "patient_info",
      width: "350px",
      render: (text) => <span className="">{text?.phone}</span>,
    },
    // {
    //   title: "Receipt",
    //   key: "action",
    //   render: (_, record) => (
    //     <Tag
    //       role="button"
    //       color="warning"
    //       icon={<EyeOutlined />}
    //       // onClick={() => onUpdate(record)}
    //     >
    //       View
    //     </Tag>
    //   ),
    // },
  ];

  const downloadReport = (params = {}) => {
    axios
      .get(`/apiV1/patient-billed-info/`, { params: { ...params } })
      .then((res) => {
        message.success("Download started!");
      })
      .catch((error) => console.log(error));
  };
  return (
    <>
      <div className="my-3 row">
        <div className="col-md-4 my-2">
          <DatePicker.RangePicker
            allowClear
            onChange={(val) => {
              setDateRange(val);
            }}
            className="w-100"
          />
        </div>
        <div className="col-md-4 my-2">
          <Select
            allowClear
            onChange={(e) => setPaymentMethod(e)}
            className="w-100"
            placeholder="Payment Method"
          >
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
                doctor: dataValue?.dataState?.selectedDoctor,
                page: 1,
                appointment_date_gte: dateRange
                  ? dayjs(dateRange[0]).format("YYYY-MM-DD")
                  : null,
                appointment_date_lte: dateRange
                  ? dayjs(dateRange[1]).format("YYYY-MM-DD")
                  : null,
                payment_method: paymentMethod,
                is_report: true,
              });
            }}
          >
            Get Report
          </Button>
        </div>
      </div>
      <Table
        loading={loading}
        columns={columns}
        dataSource={billingList}
        scroll={{ x: "max-content", y: 380 }}
        pagination={{
          showSizeChanger: false,
          defaultPageSize: 50,
          total: totalCount,
          onChange: (current) => {
            setPage({ page: current });
            fetchBilling({
              doctor: dataValue?.dataState?.selectedDoctor,
              page: current,
            });
          },
        }}
      />
    </>
  );
}

export default Billing;
