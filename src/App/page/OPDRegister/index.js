import {
  CalendarFilled,
  DownloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Button,
  Calendar,
  DatePicker,
  Input,
  Modal,
  Popconfirm,
  Segmented,
  Select,
  Space,
  Switch,
  Table,
  message,
} from "antd";
import axios from "axios";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { useData } from "../../../context/data-context";
import { saveAs } from "file-saver";
import CancelAppointmentModal from "../../component/CancelAppointmentModal";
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
const appointmentTypeOptions = {
  Open: {
    is_accepted: false,
    is_cancelled: false,
  },
  Completed: {
    is_accepted: true,
    is_cancelled: false,
  },
  Cancelled: {
    is_accepted: false,
    is_cancelled: true,
  },
};
function OPDRegister() {
  const dataValue = useData();
  const [isBilled, setIsBilled] = useState(true);
  const [dateOption, setDateOption] = useState("today");
  const [dateRange, setDateRange] = useState([dayjs(), dayjs()]);
  const [contactSearch, setContactSearch] = useState(null);
  const [loading, setLoading] = useState([]);
  const [downloading, setDowloading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [registerData, setRegisterData] = useState();
  const [form3CModal, setForm3CModal] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState();
  const [selectedAppointmentType, setSelectedAppointmentType] =
    useState("Open");
  const [isClinicBooking, setIsClinicBooking] = useState(true);
  const { selectedDoctor, selectedDoctorDetails, selectedBranch } =
    dataValue?.dataState;
  useEffect(() => {
    fetchRegisterData({
      page: page,
      date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
      date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
      search: contactSearch,
      // ...appointmentTypeOptions[selectedAppointmentType],
      appointment_type: selectedAppointmentType,
      is_clinic_booking: isClinicBooking,
      branch: selectedBranch,
      
    });
  }, [page, dateRange, selectedAppointmentType, isClinicBooking]);


  function fetchRegisterData(params = {}) {
    setLoading(true);
    axios
      .get(`/apiV1/opd-register/`, { params: { ...params } })
      .then((res) => {
        setRegisterData(res?.data?.results);
        setTotalCount(res?.data?.count);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  }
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
  function handleAppointmentSource(event) {
    setIsClinicBooking(event == "Patient-to-clinic");
  }
  function handleAppointmentTypeChange(event) {
    setSelectedAppointmentType(event);
  }

  function handleSearch(value) {
    setPage(1);
    fetchRegisterData({
      date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
      date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
      branch: selectedBranch,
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
      key: "patient_name",
      dataIndex: "patient_name",
      render: (text) => (
        <span className="text-capitalize">
          {text}
        </span>
      ),
    },
    {
      title: "Gender & Age",
      key: "patient_gender_age",
      dataIndex: "patient_gender",
      render: (text, record) => (
        <span className="text-capitalize">
          {`${text} / ${record.patient_age}`}
        </span>
      ),
    },
    
    
    {
      title: "Appointment Date",
      key: "appointment_date",
      dataIndex: "appointment_date",
      render: (date) => (
        <span className="">{dayjs(date)?.format("DD MMM YYYY")}</span>
      ),
    },
    // {
    //   title: "Professional Services Provided",
    //   key: "services_opted",
    //   dataIndex: "services_opted",
    //   render: (text) => (
    //     <span className="text-capitalize">
    //       {text?.includes("[")
    //         ? JSON.parse(text)
    //             ?.map((e) => e?.service)
    //             ?.join(",")
    //         : text ?? "N/A"}
    //     </span>
    //   ),
    // },
    {
      title: "Appointment Type",
      key: "is_first_visit",
      dataIndex: "is_first_visit",
      render: (text) => (
        <span className="text-capitalize">
          {text?.is_first_visit ? "First Time" : "Returning"}
        </span>
      ),
    },
    // {
    //   title: "Status",
    //   key: "payment_method",
    //   dataIndex: "payment_method",
    //   render: (text) => <span className="text-capitalize">{text}</span>,
    // },
    // {
    //   title: "Fees Recieved",
    //   key: "amount",
    //   dataIndex: "amount",
    // },
  ];
  if (selectedAppointmentType == "Open") {
    columns.push({
      title: "Action",
      key: "amount",
      render: (data) => (
        // <Popconfirm
        //   title="Are you sure to cancel this appointment?"
        //   okText="Yes"
        //   cancelText="No"
        //   onConfirm={() => handleOpenCancelModal(data)}
        // >
        //   <Button size="small" danger>
        //     Action
        //   </Button>
        // </Popconfirm>
        <Button size="small" onClick={() => handleOpenCancelModal(data)}>
            Select
          </Button>
      ),
    });
  }
  const [selectedMonth, setSelectedMonth] = useState(dayjs());

  const handleMonthChange = (value) => {
    setSelectedMonth(value);
    const dateInstance = dayjs(value);
    // Get the month (0-indexed) from the dayjs instance
    const month = dateInstance.month();

    // Get the first day of the month
    const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");

    // Get the last day of the month
    const lastDayOfMonth = dateInstance.endOf("month").format("YYYY-MM-DD");

    downloadReport({
      doctor: selectedDoctor,
      date_gte: firstDayOfMonth,
      date_lte: lastDayOfMonth,
    });
  };

  const downloadReport = (params = {}) => {
    setDowloading(true);
    axios
      .get(`/apiV1/patient-billed-info-report/`, { params: { ...params } })
      .then((res) => {
        const csvData = res.data;
        const blob = new Blob([csvData], { type: "text/csv" });
        saveAs(blob, `${selectedDoctorDetails?.first_name}_transactions.csv`);
        message.success("Download started!");
      })
      .catch((error) => {
        message.error(error.response.data.message ?? "Something went wrong!");
      })
      .finally((res) => {
        setDowloading(false);
        setForm3CModal(false);
      });
  };

  const handleOpenCancelModal = (data) => {
    setCancelModal(true);
    setSelectedAppointment(data);
  };

  const handleCloseCancelModal = (data) => {
    setCancelModal(false);
  };

  return (
    <React.Fragment>
      <div className="d-flex justify-content-between align-items-center">
        <div className="th-16  th-fw-500">OPD Register</div>
        {/* <Switch
          checkedChildren="Billed"
          unCheckedChildren="Unbilled"
          size="large"
          checked={isBilled}
          onChange={(val) => {
            setIsBilled(val);
            setPage(1);
            fetchRegisterData({
              page: 1,
              date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
              date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
              search: contactSearch,
              ...appointmentTypeOptions[selectedAppointmentType],
              is_clinic_booking: isClinicBooking,
              branch: selectedBranch,
              is_billed: val,
            });
          }}
        /> */}
      </div>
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
                handleSearch(e.target.value);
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
          <Segmented
            value={selectedAppointmentType}
            onChange={handleAppointmentTypeChange}
            options={[
              { label: "Open", value: "open" },
              { label: "Completed", value: "completed" },
              { label: "Cancelled", value: "cancelled" }
            ]}
          />
          <Segmented
            onChange={handleAppointmentSource}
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
      <CancelAppointmentModal
        open={cancelModal}
        onClose={handleCloseCancelModal}
        data={selectedAppointment}
        
        fetchData={() => {
          fetchRegisterData({
            page: page,
            date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
            date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
            search: contactSearch,
            ...appointmentTypeOptions[selectedAppointmentType],
            is_clinic_booking: isClinicBooking,
            branch: selectedBranch,
          });
        }}
      />
    </React.Fragment>
  );
}

export default OPDRegister;
