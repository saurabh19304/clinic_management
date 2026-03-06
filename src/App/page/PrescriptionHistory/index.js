import { SearchOutlined } from "@ant-design/icons";
import { Button, DatePicker, Input, Select, Table, message } from "antd";
import axios from "axios";
import React, { useEffect, useState } from "react";
import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
import { useData } from "../../../context/data-context";
import moment from "moment";
import dayjs from "dayjs";
import { now } from "../../utils/timeProvider";
import { toDisplayText } from "../../utils/errorHelper";

function PrescriptionHistory() {
  const [search, setSearch] = useState();
  const [dateRange, setDateRange] = useState([now(), now()]);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(null);
  const [billingList, setBillingList] = useState([]);
  const [page, setPage] = useState(1);

  const dataValue = useData();

  useEffect(() => {
    fetchBilling({
      doctor: dataValue?.dataState?.selectedDoctor,
      page: 1,
      appointment_date__gte: dateRange
        ? dayjs(dateRange[0]).format("YYYY-MM-DD")
        : null,
      appointment_date__lte: dateRange
        ? dayjs(dateRange[1]).format("YYYY-MM-DD")
        : null,
      payment_method: paymentMethod,
      search: search,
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
      title: "Serial No.",
      dataIndex: "serialNo",
      key: "serialNo",
      render: (text, record, index) => index + 1,
    },
    {
      title: "Patient Name",
      key: "patient_info",
      dataIndex: "patient_info",
      width: "250px",
      render: (text) => (
        <span className="">
          {text?.first_name ?? ""} {text?.last_name ?? ""}
        </span>
      ),
    },
    {
      title: "Gender",
      key: "patient_info",
      dataIndex: "patient_info",
      width: "100px",
      render: (text) => (
        <span className="">
          {text?.gender} - {text?.age}
        </span>
      ),
    },

    {
      title: "Contact",
      key: "patient_info",
      dataIndex: "patient_info",
      width: "150px",
      render: (text) => <span className="">{text?.phone}</span>,
    },
    {
      title: "Appointment Number",
      key: "appointment_number",
      dataIndex: "appointment_number",
      width: "150px",
    },
    {
      title: "Appointment Date",
      key: "appointment_date",
      dataIndex: "appointment_date",
      width: "100px",
    },
    {
      title: "Payment Method",
      key: "payment_method",
      dataIndex: "payment_method",
      width: "150px",
      render: (text) => <span className="text-capitalize">{toDisplayText(text)}</span>,
    },
    {
      title: "Appointment Mode",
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
    {
      title: "Services",
      key: "services_opted",
      dataIndex: "services_opted",
      width: "150px",
      render: (text) => <span className="text-capitalize">{toDisplayText(text)}</span>,
    },
    {
      title: "Type",
      key: "is_first_visit",
      dataIndex: "is_first_visit",
      width: "150px",
      render: (text) => (
        <span className="text-capitalize">
          {text?.is_first_visit ? "First Time" : "Returning"}
        </span>
      ),
    },
  ];

  return (
    <React.Fragment>
      <div className="row my-3">
        <div className="my-2 col-md-4">
          <Input
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            onKeyPress={(e) => {
              if ((e.key === "Enter") & (e.target.value?.length === 10)) {
                fetchBilling({
                  doctor: dataValue?.dataState?.selectedDoctor,
                  appointment_date__gte: dateRange
                    ? dayjs(dateRange[0]).format("YYYY-MM-DD")
                    : null,
                  appointment_date__lte: dateRange
                    ? dayjs(dateRange[1]).format("YYYY-MM-DD")
                    : null,
                  payment_method: paymentMethod,
                  search: search,
                  page: 1,
                });
              }
            }}
            placeholder="Search by contact"
            suffix={
              <Button
                className=""
                icon={<SearchOutlined />}
                onClick={() => {
                  fetchBilling({
                    doctor: dataValue?.dataState?.selectedDoctor,
                    appointment_date__gte: dateRange
                      ? dayjs(dateRange[0]).format("YYYY-MM-DD")
                      : null,
                    appointment_date__lte: dateRange
                      ? dayjs(dateRange[1]).format("YYYY-MM-DD")
                      : null,
                    payment_method: paymentMethod,
                    search: search,
                    page: 1,
                  });
                }}
                type="primary"
                size="small"
              >
                Search
              </Button>
            }
          />
        </div>

        {/* API is not Accepting any date rage that's wht commenting it */}

        <div className="my-2 col-md-4">
          <DatePicker.RangePicker
            allowClear
            onChange={(val) => {
              if (val === null) {
                setDateRange([now(), now()]);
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
      </div>
      <Table
        className="my-3"
        dataSource={billingList}
        loading={loading}
        scroll={{ x: "max-content" }}
        columns={columns}
        // pagination={{ pageSize: 6 }}
        pagination={{
          showSizeChanger: false,
          defaultPageSize: 50,
          total: totalCount,
          onChange: (current) => {
            setPage({ page: current });
            fetchBilling({
              doctor: dataValue?.dataState?.selectedDoctor,
              page: current,
              appointment_date__gte: dateRange
                ? dayjs(dateRange[0]).format("YYYY-MM-DD")
                : null,
              appointment_date__lte: dateRange
                ? dayjs(dateRange[1]).format("YYYY-MM-DD")
                : null,
              payment_method: paymentMethod,
            });
          },
        }}
      />
    </React.Fragment>
  );
}

export default PrescriptionHistory;

