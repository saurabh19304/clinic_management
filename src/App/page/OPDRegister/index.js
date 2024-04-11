import {
  CalendarFilled,
  CalendarOutlined,
  DownOutlined,
  DownloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Button,
  Calendar,
  Col,
  DatePicker,
  Input,
  Modal,
  Row,
  Segmented,
  Select,
  Space,
  Table,
  message,
} from "antd";
import axios from "axios";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { useData } from "../../../context/data-context";
const dateOptions = [
  {
    value: "today",
    label: "Today",
  },
  {
    value: "yesterday",
    label: "Yesterday",
  },
  {
    value: "week",
    label: "This Week",
  },
  {
    value: "month",
    label: "This Month",
  },
  {
    value: "custom",
    label: "Custom Range",
  },
];
function OPDRegister() {
  const dataValue = useData();
  const [dateOption, setDateOption] = useState("today");
  const [dateRange, setDateRange] = useState([dayjs(), dayjs()]);
  const [contactSearch, setContactSearch] = useState(null);
  const [loading, setLoading] = useState([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [registerData, setRegisterData] = useState();
  const [form3CModal, setForm3CModal] = useState(false);
  const { selectedDoctor } = dataValue?.dataState;
  useEffect(() => {
    fetchRegisterData({
      doctor: selectedDoctor,
      page: page,
      appointment_date__gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
      appointment_date__lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
      search: contactSearch,
    });
  }, [page, dateRange]);

  function handleDateOptionChange(newOption) {
    setDateOption(newOption);

    switch (newOption) {
      case "today":
        setDateRange([dayjs(), dayjs()]);
        break;
      case "yesterday":
        setDateRange([dayjs().subtract(1, "day"), dayjs().subtract(1, "day")]);
        break;
      case "week":
        setDateRange([dayjs().subtract(7, "day"), dayjs()]);
        break;
      case "month":
        setDateRange([dayjs().subtract(30, "day"), dayjs()]);
        break;
      default:
        setDateRange([dayjs().subtract(30, "day"), dayjs()]);
        break;
    }
  }
  function fetchRegisterData(params = {}) {
    setLoading(true);
    axios
      .get(`/apiV1/patient-billed-info/`, { params: { ...params } })
      .then((res) => {
        setRegisterData(res?.data?.results);
        setTotalCount(res?.data?.count);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  }
  function handleSearch(value) {
    setPage(1);
    fetchRegisterData({
      doctor: selectedDoctor,
      appointment_date__gte: dateRange
        ? dayjs(dateRange[0]).format("YYYY-MM-DD")
        : null,
      appointment_date__lte: dateRange
        ? dayjs(dateRange[1]).format("YYYY-MM-DD")
        : null,
      // payment_method: paymentMethod,
      search: value,
      page: 1,
    });
  }
  const columns = [
    {
      title: "S. No.",
      dataIndex: "serialNo",
      key: "serialNo",
      render: (text, record, index) => index + 1,
    },
    {
      title: "Patient Name",
      key: "patient_info",
      dataIndex: "patient_info",
      render: (text) => (
        <span className="">
          {text?.first_name} {text?.last_name}
        </span>
      ),
    },
    {
      title: "Gender",
      key: "patient_info",
      dataIndex: "patient_info",
      render: (text) => (
        <span className="">
          {text?.gender} - {text?.age}
        </span>
      ),
    },
    {
      title: "Date",
      key: "appointment_date",
      dataIndex: "appointment_date",
      render: (date) => (
        <span className="">{dayjs(date)?.format("DD MMM YYYY")}</span>
      ),
    },
    {
      title: "Professional Services Provided",
      key: "services_opted",
      dataIndex: "services_opted",
      render: (text) => <span className="text-capitalize">{text}</span>,
    },
    {
      title: "Type",
      key: "is_first_visit",
      dataIndex: "is_first_visit",
      render: (text) => (
        <span className="text-capitalize">
          {text?.is_first_visit ? "First Time" : "Returning"}
        </span>
      ),
    },
    {
      title: "Status",
      key: "payment_method",
      dataIndex: "payment_method",
      render: (text) => <span className="text-capitalize">{text}</span>,
    },
    {
      title: "Fees Recieved",
      key: "amount",
      dataIndex: "amount",
    },
    {
      title: "Action",
      key: "amount",
      dataIndex: "amount",
    },
  ];
  const [selectedMonth, setSelectedMonth] = useState(dayjs());

  const handleMonthChange = (value) => {
    setSelectedMonth(value);
  };
  return (
    <React.Fragment>
      <div className="th-16  th-fw-500">OPD Register</div>
      <hr className="mt-2 mb-3" />
      <div className="d-flex flex-wrap justify-content-between align-items-center my-2">
        <Space className="">
          <Select
            value={dateOption}
            onChange={handleDateOptionChange}
            suffixIcon={<CalendarFilled className="th-primary th-16" />}
            style={{ minWidth: "200px" }}
            placeholder="Select Date"
          >
            {dateOptions?.map(({ label, value }) => (
              <Select.Option key={value} value={value}>
                {label}
              </Select.Option>
            ))}
          </Select>
          {dateOption == "custom" && (
            <DatePicker.RangePicker
              value={dateRange}
              allowClear={false}
              onChange={(val) => setDateRange(val)}
            />
          )}
        </Space>
        <Space align="center">
          <Button
            onClick={() => {
              setForm3CModal(true);
            }}
            icon={<DownloadOutlined />}
            type="primary"
          >
            Form 3C
          </Button>
          <Input
            allowClear
            onChange={(e) => {
              setContactSearch(e.target.value);
            }}
            value={contactSearch}
            onKeyPress={(e) => {
              if (e.key == "Enter") {
                if (e.target.value?.length < 10) {
                  return message.error("Invalid Number");
                } else {
                  handleSearch(e.target.value);
                }
              }
            }}
            maxLength={10}
            minLength={10}
            placeholder="Search by contact"
            suffix={
              <SearchOutlined
                className="th-pointer"
                onClick={() => {
                  handleSearch(contactSearch);
                }}
              />
            }
          />
        </Space>
      </div>
      <div className="my-3">
        <Space size={"large"} wrap>
          <Segmented options={["Open", "Completed", "Cancelled"]} />
          <Segmented
            options={["Patient-to-clinic", "Patient-to-Welldone-to-clinic"]}
          />
        </Space>
      </div>
      <Table
        className="my-3"
        dataSource={registerData}
        loading={loading}
        scroll={{ x: "max-content" }}
        columns={columns}
        pagination={{
          showSizeChanger: false,
          total: totalCount,
          onChange: (current) => {
            setPage({ page: current });
          },
        }}
      />
      <Modal
        open={form3CModal}
        onCancel={() => {
          setForm3CModal(false);
        }}
        title={"Download Form 3C"}
        footer={null}
      >
        <Calendar
          mode="year"
          value={selectedMonth}
          onChange={handleMonthChange}
        />
      </Modal>
    </React.Fragment>
  );
}

export default OPDRegister;
