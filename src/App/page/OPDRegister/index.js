import {
  CalendarFilled,
  DownloadOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Button,
  Calendar,
  DatePicker,
  Form,
  Input,
  Modal,
  Popconfirm,
  Radio,
  Segmented,
  Select,
  Space,
  Switch,
  Table,
  Tooltip,
  message,
  AutoComplete,
} from "antd";
import axios from "axios";
import dayjs from "dayjs";
import { now, subtract, format } from "../../utils/timeProvider";
import React, { useEffect, useState } from "react";
import { useData } from "../../../context/data-context";
import { saveAs } from "file-saver";
import CancelAppointmentModal from "../../component/CancelAppointmentModal";
import generateInvoice from "../../utils/generateInvoice";
import generateQR from "../../utils/generateQr";
import generateInvoiceNo from "../../utils/generateInvoiceNo";
import { useForm } from "antd/es/form/Form";
import calculateAge from "../../utils/calculateAge";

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
  const [dateRange, setDateRange] = useState([now(), now()]);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState();
  const [searchValue, setSearchValue] = useState("");
  const [loading, setLoading] = useState([]);
  const [downloading, setDowloading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [registerData, setRegisterData] = useState();
  const [form3CModal, setForm3CModal] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState();
  const [selectedAppointmentType, setSelectedAppointmentType] =
    useState("Completed");
  const [isClinicBooking, setIsClinicBooking] = useState(true);
  const [invoiceStates, setInvoiceStates] = useState({
    modal: false,
    id: null,
    details: null,
    loading: false,
  });
  const [specificAppointmentData, setSpecificAppointmentData] = useState({
    loading: false,
    id: null,
  });
  const [cancelForm] = useForm();
  const { selectedDoctorDetails, selectedBranch } = dataValue?.dataState;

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

  useEffect(() => {
    fetchDoctors({ roles: "4,6,7" });
  }, []);

  useEffect(() => {
    fetchRegisterData({
      page: page,
      date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
      date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
      search: searchValue,
      name_search: searchValue,
      appointment_type: selectedAppointmentType,
      is_clinic_booking: isClinicBooking,
      branch: selectedBranch,
      doctor: selectedDoctor,
    });
  }, [
    page,
    dateRange,
    selectedAppointmentType,
    isClinicBooking,
    selectedDoctor,
    searchValue,
  ]);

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
        setDateRange([now(), now()]);
        break;
      case "yesterday":
        setDateRange([subtract(1, "day"), subtract(1, "day")]);
        break;
      case "week":
        setDateRange([subtract(7, "day"), now()]);
        break;
      case "month":
        setDateRange([subtract(30, "day"), now()]);
        break;
      default:
        setDateRange([subtract(30, "day"), now()]);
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
    setSearchValue(value);
    fetchRegisterData({
      date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
      date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
      branch: selectedBranch,
      search: value,
      name_search: value,
      page: 1,
    });
  }

  function clearSearch() {
    setSearchValue("");
    setPage(1);
    fetchRegisterData({
      date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
      date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
      branch: selectedBranch,
      page: 1,
    });
  }

  function transformData(inputData) {
    return inputData.map((item, index) => {
      const unitCost = parseFloat(item?.charge);
      const discountAmount = parseFloat(item?.discount) || 0;
      const gstPercentage = item.gst__percentage || 0;
      const netAmount = unitCost - discountAmount;
      const gstAmount = (netAmount * gstPercentage) / 100;
      const totalAmount = netAmount + gstAmount;

      return {
        serialNo: index + 1,
        description: item?.service,
        qty: 1,
        perUnitCost: unitCost?.toFixed(2),
        dicount: discountAmount?.toFixed(2),
        netAmount: netAmount?.toFixed(2),
        gst: gstPercentage + "%",
        taxAmount: gstAmount?.toFixed(2),
        totalAmount: totalAmount?.toFixed(2),
        isCancelled:
          item?.is_cancelled && item?.is_cancelled == true ? true : false,
      };
    });
  }

  const downloadInvoice = async (data) => {
    let params = { appointment: data?.id };
    setInvoiceStates((prev) => ({
      ...prev,
      loading: true,
      id: data?.id,
    }));
    
    axios
      .get(`/apiV1/service-history/`, { params: { ...params } })
      .then(async (res) => {
        const servicesPaid = transformData(res?.data);
        const invoiceNo = generateInvoiceNo();
        const details = {
          appointmentDetails: {
            appointmentNumber: data?.appointment_number,
            appointmentDate: data?.appointment_date,
            bookedDate: data?.created_at,
            opdNumber: data?.equeue_no,
          },
          patientDetails: {
            name: data?.patient_name,
            age: data?.patient_age,
            gender: data?.patient_gender,
            address: data?.patient_address || "",
            patientId: data?.patient,
          },
          clinicDetails: {
            doctorName: data?.doctor_name,
            clinicAddress: data?.clinic_address,
            clinicPan: data?.clinic_pan,
            clinicGst: data?.clinic_gst_no,
            clinicName: data?.clinic_name,
            clinicNameShort: data?.clinic_name_short,
          },
          servicesPaid: servicesPaid,
          invoiceNo: invoiceNo,
          invoiceDate: format("YYYY-MM-DD"),
        };
        
        const qrLink = `https://welldonehealth.in/appointment-history/${data?.id}`;
        const qrCodeDataUrl = await generateQR(qrLink);
        const pdfBlob = generateInvoice(details, qrCodeDataUrl);
        const blobUrl = URL.createObjectURL(pdfBlob);
        const downloadLink = document.createElement("a");
        downloadLink.href = blobUrl;
        downloadLink.download = `invoice_${data?.appointment_number}.pdf`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(blobUrl);
        message.success("Invoice will be downloaded!");
      })
      .catch(() => message.error("Failed to load payment history!"))
      .finally(() => {
        setInvoiceStates((prev) => ({
          id: null,
          loading: false,
        }));
      });
  };

  const handleCloseAppointment = (data) => {
    setSpecificAppointmentData({
      loading: true,
      id: data?.id,
    });
    const formValues = {
      is_prescription_generated: true,
      is_accepted: true,
    };
    
    axios
      .put(`/apiV1/appointment/${data?.id}/`, formValues)
      .then(() => {
        message.success("Appointment closed!");
        fetchRegisterData({
          page: page,
          date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
          date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
          search: searchValue,
          appointment_type: selectedAppointmentType,
          is_clinic_booking: isClinicBooking,
          branch: selectedBranch,
        });
      })
      .catch((err) =>
        message.error(err?.response?.data?.message || "Something went wrong!")
      )
      .finally(() => {
        setSpecificAppointmentData({
          loading: false,
          id: null,
        });
      });
  };

  const cancelUnpaidAppointment = (formValues) => {
    setSpecificAppointmentData({
      loading: true,
      id: formValues?.appointment,
    });
    
    axios
      .post(`/apiV1/clinic-cancel-appointment/`, formValues)
      .then(() => {
        message.success("Appointment cancelled successfully!");
        fetchRegisterData({
          page: page,
          date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
          date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
          search: searchValue,
          appointment_type: selectedAppointmentType,
          is_clinic_booking: isClinicBooking,
          branch: selectedBranch,
        });
      })
      .catch((err) => {
        // Fixed the error message to show the actual error instead of success message
        message.error(err?.response?.data?.message || "Failed to cancel appointment!");
      })
      .finally(() => {
        setSpecificAppointmentData({
          loading: false,
          id: null,
        });
      });
  };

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
      render: (text) => <span className="text-capitalize">{text}</span>,
    },
    {
      title: "Gender & Age",
      key: "patient_gender_age",
      dataIndex: "patient_gender",
      render: (text, record) => (
        <span className="text-capitalize">
          {`${text}  ${
            record.dob
              ? "/ " + calculateAge(record.dob)
              : record.patient_age
              ? "/ " + record.patient_age
              : ""
          }`}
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
    {
      title: "Appointment Type",
      key: "is_first_visit",
      render: (data) => (
        <span className="text-capitalize">
          {data?.is_first_visit ? "First Time" : "Returning"}
        </span>
      ),
    },
    {
      title: "Paid Amount",
      key: "paid_amount",
      dataIndex: "paid_amount",
      className: "text-center",
      render: (text) => (
        <span className="text-center w-100">{text ?? "N/A"}</span>
      ),
    },
  ];

  if (selectedAppointmentType == "Open") {
    columns.push({
      title: "Action",
      key: "amount",
      render: (data) =>
        data?.paid_amount ? (
          <Space>
            <Button size="small" onClick={() => handleOpenCancelModal(data)}>
              Cancel Appointment/Services
            </Button>
            <Popconfirm
              title={
                <div style={{ maxWidth: "300px" }}>
                  <p className="m-0">Are you sure?</p>
                  <p>
                    Your consultation with <b>{data?.doctor_name}</b> on{" "}
                    <b>
                      {dayjs(data?.appointment_date)?.format("DD/MM/YYYY")}{" "}
                    </b>
                    is successfully completed. Confirm to mark it as Closed.
                  </p>
                </div>
              }
              okButtonProps={{
                onClick: () => handleCloseAppointment(data),
                loading:
                  specificAppointmentData?.id === data?.id &&
                  specificAppointmentData?.loading,
              }}
            >
              <Button
                loading={
                  specificAppointmentData?.id === data?.id &&
                  specificAppointmentData?.loading
                }
                size="small"
              >
                Close
              </Button>
            </Popconfirm>
          </Space>
        ) : (
          <Popconfirm
            title={
              <div style={{ minWidth: "300px" }}>
                <p className="m-0">Are you sure to cancel the appointment?</p>
                <Form
                  onFinish={(value) => {
                    let formValues = {
                      no_payment: true,
                      amount: 0,
                      appointment: data?.id,
                      is_appointment_cancelled: true,
                      ...value,
                    };
                    cancelUnpaidAppointment(formValues);
                  }}
                  className="mt-2"
                  layout="vertical"
                  form={cancelForm}
                >
                  <Form.Item
                    name={"cancellation_reason"}
                    rules={[
                      {
                        required: true,
                        message: "Select either of the choices!",
                      },
                    ]}
                  >
                    <Radio.Group>
                      <Radio value="by_doctor">Cancelled by doctor</Radio>
                      <Radio value="by_patient">Cancelled by patient</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Form>
              </div>
            }
            icon={null}
            children={<Input />}
            okText="Yes"
            okButtonProps={{
              onClick: () => {
                cancelForm.submit();
              },
              loading: specificAppointmentData?.loading,
            }}
            onCancel={() => {
              cancelForm.resetFields();
            }}
            cancelText="No"
          >
            <Button
              loading={
                specificAppointmentData?.id === data?.id &&
                specificAppointmentData?.loading
              }
              size="small"
              danger
            >
              Cancel Appointment
            </Button>
          </Popconfirm>
        ),
    });
  }

  if (selectedAppointmentType == "Completed") {
    columns.push({
      title: "Action",
      key: "amount",
      render: (data) => (
        <Space>
          <Button
            loading={invoiceStates?.loading && invoiceStates?.id == data?.id}
            icon={<DownloadOutlined />}
            size="small"
            onClick={() => downloadInvoice(data)}
          >
            Invoice
          </Button>
        </Space>
      ),
    });
  }

  if (selectedAppointmentType == "Cancelled") {
    columns.push({
      title: "Status",
      key: "cancellation_reason",
      dataIndex: "cancellation_reason",
      render: (text) => (
        <span className="text-capitalize">
          {text ? text?.split("_")?.join(" ") : "N/A"}
        </span>
      ),
    });
  }

  const [selectedMonth, setSelectedMonth] = useState(now());

  const handleMonthChange = (value) => {
    setSelectedMonth(value);
    const dateInstance = dayjs(value);
    const month = dateInstance.month();
    const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");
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
          
          {/* Combined Search Bar */}
          <Input
            allowClear
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key == "Enter") {
                handleSearch(e.target.value);
              }
            }}
            placeholder="Search by contact, appointment number, or patient name"
            suffix={
              <SearchOutlined
                className="th-pointer"
                onClick={() => {
                  handleSearch(searchValue);
                }}
              />
            }
            style={{ width: 300 }}
          />
          
          {/* Clear Search Button */}
          <Button onClick={clearSearch}>
            Clear
          </Button>
        </Space>
      </div>

      <div className="my-3">
        <Space size={"large"} wrap>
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
          <Segmented
            value={selectedAppointmentType}
            onChange={handleAppointmentTypeChange}
            options={["Open", "Completed", "Cancelled"]}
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
            search: searchValue,
            appointment_type: selectedAppointmentType,
            is_clinic_booking: isClinicBooking,
            branch: selectedBranch,
          });
        }}
      />
    </React.Fragment>
  );
}

export default OPDRegister;

















// import {
//   CalendarFilled,
//   DownloadOutlined,
//   SearchOutlined,
//   UserOutlined,
//   FilterOutlined,
// } from "@ant-design/icons";
// import {
//   Button,
//   Calendar,
//   DatePicker,
//   Form,
//   Input,
//   Modal,
//   Popconfirm,
//   Radio,
//   Segmented,
//   Select,
//   Space,
//   Switch,
//   Table,
//   Tooltip,
//   message,
//   AutoComplete,
//   Tag,
//   Dropdown,
// } from "antd";
// import axios from "axios";
// import dayjs from "dayjs";
// import { now, subtract, format } from "../../utils/timeProvider";
// import React, { useEffect, useState } from "react";
// import { useData } from "../../../context/data-context";
// import { saveAs } from "file-saver";
// import CancelAppointmentModal from "../../component/CancelAppointmentModal";
// import generateInvoice from "../../utils/generateInvoice";
// import generateQR from "../../utils/generateQr";
// import generateInvoiceNo from "../../utils/generateInvoiceNo";
// import { useForm } from "antd/es/form/Form";
// import calculateAge from "../../utils/calculateAge";

// const dateOptions = [
//   {
//     value: "today",
//     label: "Today",
//   },
//   {
//     value: "yesterday",
//     label: "Yesterday",
//   },
//   {
//     value: "week",
//     label: "This Week",
//   },
//   {
//     value: "month",
//     label: "This Month",
//   },
//   {
//     value: "custom",
//     label: "Custom Range",
//   },
// ];

// const appointmentTypeOptions = {
//   Open: {
//     is_accepted: false,
//     is_cancelled: false,
//   },
//   Completed: {
//     is_accepted: true,
//     is_cancelled: false,
//   },
//   Cancelled: {
//     is_accepted: false,
//     is_cancelled: true,
//   },
// };

// // Search filter options
// const searchFilterOptions = [
//   { label: "Patient Name", value: "name" },
//   { label: "Contact Number", value: "contact" },
//   { label: "Appointment Number", value: "appointment_no" },
// ];

// function OPDRegister() {
//   const dataValue = useData();
//   const [isBilled, setIsBilled] = useState(true);
//   const [dateOption, setDateOption] = useState("today");
//   const [dateRange, setDateRange] = useState([now(), now()]);
//   const [doctors, setDoctors] = useState([]);
//   const [selectedDoctor, setSelectedDoctor] = useState();
//   const [searchValue, setSearchValue] = useState("");
//   const [searchFilter, setSearchFilter] = useState("name"); // Default filter
//   const [activeFilters, setActiveFilters] = useState({});
//   const [loading, setLoading] = useState([]);
//   const [downloading, setDowloading] = useState(false);
//   const [page, setPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const [registerData, setRegisterData] = useState();
//   const [form3CModal, setForm3CModal] = useState(false);
//   const [cancelModal, setCancelModal] = useState(false);
//   const [selectedAppointment, setSelectedAppointment] = useState();
//   const [selectedAppointmentType, setSelectedAppointmentType] =
//     useState("Completed");
//   const [isClinicBooking, setIsClinicBooking] = useState(true);
//   const [invoiceStates, setInvoiceStates] = useState({
//     modal: false,
//     id: null,
//     details: null,
//     loading: false,
//   });
//   const [specificAppointmentData, setSpecificAppointmentData] = useState({
//     loading: false,
//     id: null,
//   });
//   const [cancelForm] = useForm();
//   const { selectedDoctorDetails, selectedBranch } = dataValue?.dataState;

//   const fetchDoctors = (params = {}) => {
//     axios
//       .get(`apiV1/team/`, { params: { ...params } })
//       .then((res) => {
//         setDoctors(res?.data);
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something went wrong!");
//       });
//   };

//   useEffect(() => {
//     fetchDoctors({ roles: "4,6,7" });
//   }, []);

//   useEffect(() => {
//     fetchRegisterData({
//       page: page,
//       date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//       date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//       search: searchValue,
//       name_search: searchValue,
//       appointment_type: selectedAppointmentType,
//       is_clinic_booking: isClinicBooking,
//       branch: selectedBranch,
//       doctor: selectedDoctor,
//     });
//   }, [
//     page,
//     dateRange,
//     selectedAppointmentType,
//     isClinicBooking,
//     selectedDoctor,
//     searchValue,
//   ]);

//   function fetchRegisterData(params = {}) {
//     setLoading(true);
//     axios
//       .get(`/apiV1/opd-register/`, { params: { ...params } })
//       .then((res) => {
//         setRegisterData(res?.data?.results);
//         setTotalCount(res?.data?.count);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoading(false));
//   }

//   function handleDateOptionChange(newOption) {
//     setDateOption(newOption);
//     switch (newOption) {
//       case "today":
//         setDateRange([now(), now()]);
//         break;
//       case "yesterday":
//         setDateRange([subtract(1, "day"), subtract(1, "day")]);
//         break;
//       case "week":
//         setDateRange([subtract(7, "day"), now()]);
//         break;
//       case "month":
//         setDateRange([subtract(30, "day"), now()]);
//         break;
//       default:
//         setDateRange([subtract(30, "day"), now()]);
//         break;
//     }
//   }

//   function handleAppointmentSource(event) {
//     setIsClinicBooking(event == "Patient-to-clinic");
//   }

//   function handleAppointmentTypeChange(event) {
//     setSelectedAppointmentType(event);
//   }

//   function handleSearch(value) {
//     setPage(1);
//     setSearchValue(value);
    
//     // Update active filters
//     if (value) {
//       setActiveFilters({
//         ...activeFilters,
//         [searchFilter]: value
//       });
//     } else {
//       const newFilters = {...activeFilters};
//       delete newFilters[searchFilter];
//       setActiveFilters(newFilters);
//     }
    
//     // Build search parameters including all current filters
//     const searchParams = {
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//       appointment_type: selectedAppointmentType, // Preserve appointment type
//       is_clinic_booking: isClinicBooking, // Preserve clinic booking filter
//       doctor: selectedDoctor, // Preserve doctor filter
//     };
    
//     // Add search parameter based on filter selection
//     if (value) {
//       if (searchFilter === "name") {
//         searchParams.name_search = value;
//         searchParams.search = value;
//       } else if (searchFilter === "contact") {
//         searchParams.contact = value;
//         searchParams.search = value;
//       } else if (searchFilter === "appointment_no") {
//         searchParams.appointment_number = value;
//         searchParams.search = value;
//       }
//     }
    
//     fetchRegisterData(searchParams);
//   }

//   function clearSearch() {
//     setSearchValue("");
//     setActiveFilters({});
//     setPage(1);
//     fetchRegisterData({
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//       appointment_type: selectedAppointmentType,
//       is_clinic_booking: isClinicBooking,
//       doctor: selectedDoctor,
//     });
//   }

//   function handleFilterChange(filter) {
//     setSearchFilter(filter);
//   }

//   function removeFilter(filterKey) {
//     const newFilters = {...activeFilters};
//     delete newFilters[filterKey];
//     setActiveFilters(newFilters);
    
//     // If we're removing the current filter, clear the search input
//     if (filterKey === searchFilter) {
//       setSearchValue("");
//     }
    
//     // Refetch data without this filter but preserve other filters
//     const searchParams = {
//       date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
//       date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
//       branch: selectedBranch,
//       page: 1,
//       appointment_type: selectedAppointmentType,
//       is_clinic_booking: isClinicBooking,
//       doctor: selectedDoctor,
//     };
    
//     fetchRegisterData(searchParams);
//   }

//   function transformData(inputData) {
//     return inputData.map((item, index) => {
//       const unitCost = parseFloat(item?.charge);
//       const discountAmount = parseFloat(item?.discount) || 0;
//       const gstPercentage = item.gst__percentage || 0;
//       const netAmount = unitCost - discountAmount;
//       const gstAmount = (netAmount * gstPercentage) / 100;
//       const totalAmount = netAmount + gstAmount;

//       return {
//         serialNo: index + 1,
//         description: item?.service,
//         qty: 1,
//         perUnitCost: unitCost?.toFixed(2),
//         dicount: discountAmount?.toFixed(2),
//         netAmount: netAmount?.toFixed(2),
//         gst: gstPercentage + "%",
//         taxAmount: gstAmount?.toFixed(2),
//         totalAmount: totalAmount?.toFixed(2),
//         isCancelled:
//           item?.is_cancelled && item?.is_cancelled == true ? true : false,
//       };
//     });
//   }

//   const downloadInvoice = async (data) => {
//     let params = { appointment: data?.id };
//     setInvoiceStates((prev) => ({
//       ...prev,
//       loading: true,
//       id: data?.id,
//     }));
    
//     axios
//       .get(`/apiV1/service-history/`, { params: { ...params } })
//       .then(async (res) => {
//         const servicesPaid = transformData(res?.data);
//         const invoiceNo = generateInvoiceNo();
//         const details = {
//           appointmentDetails: {
//             appointmentNumber: data?.appointment_number,
//             appointmentDate: data?.appointment_date,
//             bookedDate: data?.created_at,
//             opdNumber: data?.equeue_no,
//           },
//           patientDetails: {
//             name: data?.patient_name,
//             age: data?.patient_age,
//             gender: data?.patient_gender,
//             address: data?.patient_address || "",
//             patientId: data?.patient,
//           },
//           clinicDetails: {
//             doctorName: data?.doctor_name,
//             clinicAddress: data?.clinic_address,
//             clinicPan: data?.clinic_pan,
//             clinicGst: data?.clinic_gst_no,
//             clinicName: data?.clinic_name,
//             clinicNameShort: data?.clinic_name_short,
//           },
//           servicesPaid: servicesPaid,
//           invoiceNo: invoiceNo,
//           invoiceDate: format("YYYY-MM-DD"),
//         };
        
//         const qrLink = `https://welldonehealth.in/appointment-history/${data?.id}`;
//         const qrCodeDataUrl = await generateQR(qrLink);
//         const pdfBlob = generateInvoice(details, qrCodeDataUrl);
//         const blobUrl = URL.createObjectURL(pdfBlob);
//         const downloadLink = document.createElement("a");
//         downloadLink.href = blobUrl;
//         downloadLink.download = `invoice_${data?.appointment_number}.pdf`;
//         document.body.appendChild(downloadLink);
//         downloadLink.click();
//         document.body.removeChild(downloadLink);
//         URL.revokeObjectURL(blobUrl);
//         message.success("Invoice will be downloaded!");
//       })
//       .catch(() => message.error("Failed to load payment history!"))
//       .finally(() => {
//         setInvoiceStates((prev) => ({
//           id: null,
//           loading: false,
//         }));
//       });
//   };

//   const handleCloseAppointment = (data) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: data?.id,
//     });
//     const formValues = {
//       is_prescription_generated: true,
//       is_accepted: true,
//     };
    
//     axios
//       .put(`/apiV1/appointment/${data?.id}/`, formValues)
//       .then(() => {
//         message.success("Appointment closed!");
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//           doctor: selectedDoctor,
//         });
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || "Something went wrong!")
//       )
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   const cancelUnpaidAppointment = (formValues) => {
//     setSpecificAppointmentData({
//       loading: true,
//       id: formValues?.appointment,
//     });
    
//     axios
//       .post(`/apiV1/clinic-cancel-appointment/`, formValues)
//       .then(() => {
//         message.success("Appointment cancelled!");
//         fetchRegisterData({
//           page: page,
//           date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//           date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//           search: searchValue,
//           appointment_type: selectedAppointmentType,
//           is_clinic_booking: isClinicBooking,
//           branch: selectedBranch,
//           doctor: selectedDoctor,
//         });
//       })
//       .catch((err) =>
//         message.error(err?.response?.data?.message || "Something went wrong!")
//       )
//       .finally(() => {
//         setSpecificAppointmentData({
//           loading: false,
//           id: null,
//         });
//       });
//   };

//   const columns = [
//     {
//       title: "S. No.",
//       dataIndex: "serialNo",
//       key: "serialNo",
//       render: (text, record, index) => index + 1,
//     },
//     {
//       title: "Patient Name",
//       key: "patient_name",
//       dataIndex: "patient_name",
//       render: (text) => <span className="text-capitalize">{text}</span>,
//     },
//     {
//       title: "Gender & Age",
//       key: "patient_gender_age",
//       dataIndex: "patient_gender",
//       render: (text, record) => (
//         <span className="text-capitalize">
//           {`${text}  ${
//             record.dob
//               ? "/ " + calculateAge(record.dob)
//               : record.patient_age
//               ? "/ " + record.patient_age
//               : ""
//           }`}
//         </span>
//       ),
//     },
//     {
//       title: "Appointment Date",
//       key: "appointment_date",
//       dataIndex: "appointment_date",
//       render: (date) => (
//         <span className="">{dayjs(date)?.format("DD MMM YYYY")}</span>
//       ),
//     },
//     {
//       title: "Appointment Type",
//       key: "is_first_visit",
//       render: (data) => (
//         <span className="text-capitalize">
//           {data?.is_first_visit ? "First Time" : "Returning"}
//         </span>
//       ),
//     },
//     {
//       title: "Paid Amount",
//       key: "paid_amount",
//       dataIndex: "paid_amount",
//       className: "text-center",
//       render: (text) => (
//         <span className="text-center w-100">{text ?? "N/A"}</span>
//       ),
//     },
//   ];

//   if (selectedAppointmentType == "Open") {
//     columns.push({
//       title: "Action",
//       key: "amount",
//       render: (data) =>
//         data?.paid_amount ? (
//           <Space>
//             <Button size="small" onClick={() => handleOpenCancelModal(data)}>
//               Cancel Appointment/Services
//             </Button>
//             <Popconfirm
//               title={
//                 <div style={{ maxWidth: "300px" }}>
//                   <p className="m-0">Are you sure?</p>
//                   <p>
//                     Your consultation with <b>{data?.doctor_name}</b> on{" "}
//                     <b>
//                       {dayjs(data?.appointment_date)?.format("DD/MM/YYYY")}{" "}
//                     </b>
//                     is successfully completed. Confirm to mark it as Closed.
//                   </p>
//                 </div>
//               }
//               okButtonProps={{
//                 onClick: () => handleCloseAppointment(data),
//                 loading:
//                   specificAppointmentData?.id === data?.id &&
//                   specificAppointmentData?.loading,
//               }}
//             >
//               <Button
//                 loading={
//                   specificAppointmentData?.id === data?.id &&
//                   specificAppointmentData?.loading
//                 }
//                 size="small"
//               >
//                 Close
//               </Button>
//             </Popconfirm>
//           </Space>
//         ) : (
//           <Popconfirm
//             title={
//               <div style={{ minWidth: "300px" }}>
//                 <p className="m-0">Are you sure to cancel the appointment?</p>
//                 <Form
//                   onFinish={(value) => {
//                     let formValues = {
//                       no_payment: true,
//                       amount: 0,
//                       appointment: data?.id,
//                       is_appointment_cancelled: true,
//                       ...value,
//                     };
//                     cancelUnpaidAppointment(formValues);
//                   }}
//                   className="mt-2"
//                   layout="vertical"
//                   form={cancelForm}
//                 >
//                   <Form.Item
//                     name={"cancellation_reason"}
//                     rules={[
//                       {
//                         required: true,
//                         message: "Select either of the choices!",
//                       },
//                     ]}
//                   >
//                     <Radio.Group>
//                       <Radio value="by_doctor">Cancelled by doctor</Radio>
//                       <Radio value="by_patient">Cancelled by patient</Radio>
//                     </Radio.Group>
//                   </Form.Item>
//                 </Form>
//               </div>
//             }
//             icon={null}
//             children={<Input />}
//             okText="Yes"
//             okButtonProps={{
//               onClick: () => {
//                 cancelForm.submit();
//               },
//               loading: specificAppointmentData?.loading,
//             }}
//             onCancel={() => {
//               cancelForm.resetFields();
//             }}
//             cancelText="No"
//           >
//             <Button
//               loading={
//                 specificAppointmentData?.id === data?.id &&
//                 specificAppointmentData?.loading
//               }
//               size="small"
//               danger
//             >
//               Cancel Appointment
//             </Button>
//           </Popconfirm>
//         ),
//     });
//   }

//   if (selectedAppointmentType == "Completed") {
//     columns.push({
//       title: "Action",
//       key: "amount",
//       render: (data) => (
//         <Space>
//           <Button
//             loading={invoiceStates?.loading && invoiceStates?.id == data?.id}
//             icon={<DownloadOutlined />}
//             size="small"
//             onClick={() => downloadInvoice(data)}
//           >
//             Invoice
//           </Button>
//         </Space>
//       ),
//     });
//   }

//   if (selectedAppointmentType == "Cancelled") {
//     columns.push({
//       title: "Status",
//       key: "cancellation_reason",
//       dataIndex: "cancellation_reason",
//       render: (text) => (
//         <span className="text-capitalize">
//           {text ? text?.split("_")?.join(" ") : "N/A"}
//         </span>
//       ),
//     });
//   }

//   const [selectedMonth, setSelectedMonth] = useState(now());

//   const handleMonthChange = (value) => {
//     setSelectedMonth(value);
//     const dateInstance = dayjs(value);
//     const month = dateInstance.month();
//     const firstDayOfMonth = dateInstance.startOf("month").format("YYYY-MM-DD");
//     const lastDayOfMonth = dateInstance.endOf("month").format("YYYY-MM-DD");

//     downloadReport({
//       doctor: selectedDoctor,
//       date_gte: firstDayOfMonth,
//       date_lte: lastDayOfMonth,
//     });
//   };

//   const downloadReport = (params = {}) => {
//     setDowloading(true);
//     axios
//       .get(`/apiV1/patient-billed-info-report/`, { params: { ...params } })
//       .then((res) => {
//         const csvData = res.data;
//         const blob = new Blob([csvData], { type: "text/csv" });
//         saveAs(blob, `${selectedDoctorDetails?.first_name}_transactions.csv`);
//         message.success("Download started!");
//       })
//       .catch((error) => {
//         message.error(error.response.data.message ?? "Something went wrong!");
//       })
//       .finally((res) => {
//         setDowloading(false);
//         setForm3CModal(false);
//       });
//   };

//   const handleOpenCancelModal = (data) => {
//     setCancelModal(true);
//     setSelectedAppointment(data);
//   };

//   const handleCloseCancelModal = (data) => {
//     setCancelModal(false);
//   };

//   return (
//     <React.Fragment>
//       <div className="d-flex justify-content-between align-items-center">
//         <div className="th-16  th-fw-500">OPD Register</div>
//       </div>
//       <hr className="mt-2 mb-3" />
      
//       <div className="d-flex flex-wrap justify-content-between align-items-center my-2">
//         <Space className="">
//           <Select
//             value={dateOption}
//             onChange={handleDateOptionChange}
//             suffixIcon={<CalendarFilled className="th-primary th-16" />}
//             style={{ minWidth: "200px" }}
//             placeholder="Select Date"
//           >
//             {dateOptions?.map(({ label, value }) => (
//               <Select.Option key={value} value={value}>
//                 {label}
//               </Select.Option>
//             ))}
//           </Select>
//           {dateOption == "custom" && (
//             <DatePicker.RangePicker
//               value={dateRange}
//               allowClear={false}
//               onChange={(val) => setDateRange(val)}
//             />
//           )}
//         </Space>
        
//         <Space align="center">
//           <Button
//             onClick={() => {
//               setForm3CModal(true);
//             }}
//             icon={<DownloadOutlined />}
//             type="primary"
//           >
//             Form 3C
//           </Button>
          
//           {/* Enhanced Search Bar */}
//           <div className="d-flex align-items-center" style={{ 
//             background: '#f5f5f5', 
//             borderRadius: '6px', 
//             padding: '4px',
//             border: '1px solid #d9d9d9',
//             boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
//           }}>
//             <Dropdown
//               menu={{
//                 items: searchFilterOptions.map(option => ({
//                   key: option.value,
//                   label: (
//                     <div onClick={() => handleFilterChange(option.value)}>
//                       {option.label}
//                     </div>
//                   ),
//                 })),
//               }}
//               trigger={['click']}
//             >
//               <Button 
//                 style={{ 
//                   border: 'none', 
//                   boxShadow: 'none',
//                   background: 'transparent',
//                   fontWeight: 500,
//                   color: '#1890ff'
//                 }}
//                 icon={<FilterOutlined />}
//               >
//                 {searchFilterOptions.find(opt => opt.value === searchFilter)?.label}
//               </Button>
//             </Dropdown>
            
//             <div style={{ width: '1px', height: '24px', background: '#d9d9d9', margin: '0 8px' }}></div>
            
//             <Input
//               allowClear
//               value={searchValue}
//               onChange={(e) => setSearchValue(e.target.value)}
//               onKeyPress={(e) => {
//                 if (e.key == "Enter") {
//                   handleSearch(e.target.value);
//                 }
//               }}
//               placeholder={`Search by ${searchFilterOptions.find(opt => opt.value === searchFilter)?.label.toLowerCase()}`}
//               suffix={
//                 <SearchOutlined
//                   className="th-pointer"
//                   onClick={() => {
//                     handleSearch(searchValue);
//                   }}
//                   style={{ color: '#1890ff' }}
//                 />
//               }
//               style={{ 
//                 width: 300, 
//                 border: 'none', 
//                 background: 'transparent',
//                 boxShadow: 'none'
//               }}
//               variant="borderless"
//             />
//           </div>
          
//           {/* Clear Search Button */}
//           <Button 
//             onClick={clearSearch} 
//             disabled={!searchValue && Object.keys(activeFilters).length === 0}
//             style={{ marginLeft: '8px' }}
//           >
//             Clear
//           </Button>
//         </Space>
//       </div>

//       {/* Active Filters Display */}
//       {Object.keys(activeFilters).length > 0 && (
//         <div className="my-2">
//           <span className="mr-2" style={{ fontWeight: 500, fontSize: '14px' }}>Active filters:</span>
//           {Object.entries(activeFilters).map(([key, value]) => (
//             <Tag 
//               closable 
//               onClose={() => removeFilter(key)} 
//               color="blue"
//               key={key}
//               style={{ marginBottom: '4px' }}
//             >
//               {searchFilterOptions.find(opt => opt.value === key)?.label}: {value}
//             </Tag>
//           ))}
//         </div>
//       )}

//       <div className="my-3">
//         <Space size={"large"} wrap>
//           <Select
//             placeholder="Select Doctor"
//             options={doctors?.map((each) => {
//               return {
//                 label: each?.registration?.name,
//                 value: each?.registration?.doctor,
//                 key: each?.registration?.doctor,
//               };
//             })}
//             onChange={(e) => setSelectedDoctor(e)}
//             showSearch
//             filterOption={(input, option) =>
//               (option?.label?.toLowerCase() ?? "").includes(input)
//             }
//             style={{ minWidth: "200px" }}
//             allowClear
//             onClear={() => {
//               setSelectedDoctor();
//             }}
//           />
//           <Segmented
//             value={selectedAppointmentType}
//             onChange={handleAppointmentTypeChange}
//             options={["Open", "Completed", "Cancelled"]}
//           />
//           <Segmented
//             onChange={handleAppointmentSource}
//             options={["Patient-to-clinic", "Patient-to-Welldone-to-clinic"]}
//           />
//         </Space>
//       </div>

//       <Table
//         className="my-3"
//         dataSource={registerData}
//         loading={loading}
//         scroll={{ x: "max-content" }}
//         columns={columns}
//         pagination={{
//           showSizeChanger: false,
//           total: totalCount,
//           onChange: (current) => {
//             setPage({ page: current });
//           },
//         }}
//       />
      
//       <Modal
//         open={form3CModal}
//         onCancel={() => {
//           setForm3CModal(false);
//         }}
//         title={"Download Form 3C"}
//         footer={null}
//       >
//         <Calendar
//           mode="year"
//           value={selectedMonth}
//           onChange={handleMonthChange}
//         />
//       </Modal>
      
//       <CancelAppointmentModal
//         open={cancelModal}
//         onClose={handleCloseCancelModal}
//         data={selectedAppointment}
//         fetchData={() => {
//           fetchRegisterData({
//             page: page,
//             date_gte: dayjs(dateRange[0]).format("YYYY-MM-DD"),
//             date_lte: dayjs(dateRange[1]).format("YYYY-MM-DD"),
//             search: searchValue,
//             appointment_type: selectedAppointmentType,
//             is_clinic_booking: isClinicBooking,
//             branch: selectedBranch,
//             doctor: selectedDoctor,
//           });
//         }}
//       />
//     </React.Fragment>
//   );
// }

// export default OPDRegister;