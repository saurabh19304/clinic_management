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
import jsPDF from "jspdf";
import "jspdf-autotable";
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
  const [clinicName, setClinicName] = useState('')
  const [branchName, setBranchName] = useState('')
  const localAuthToken = document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  );
  const [address, setAddress] = useState('');
  const [token] = useState(localAuthToken);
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
        console.log("fetchdoctors", res)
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
        console.log("fetchBilling", res)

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
        data.patient_first_name || data.patient_last_name
          ? `${data.patient_first_name || ""} ${data.patient_last_name || ""}`.trim()
          : "N/A",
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
          return <span>{serviceNames ? serviceNames.join(", ") : "N/A"}</span>;
        } catch (error) {
          return <span>{text ? text : "N/A"}</span>;
        }
      },
    },

    {
      title: "Payment Method",
      key: "payment_instrument",
      dataIndex: "payment_instrument",
      render: (text) => {

        if (!text) {
          // If text is null, undefined, or empty, return "N/A"
          return <span>N/A</span>;
        }


        try {
          // Try to parse the text as JSON
          const parsed = JSON.parse(text.replace(/'/g, '"')); // Replace single quotes with double quotes for valid JSON

          // Check if it's an object with exactly one key-value pair
          if (typeof parsed === "object" && parsed !== null && Object.keys(parsed).length === 1) {
            const value = Object.values(parsed)[0]; // Get the value of the only key
            return <span style={{ textTransform: "capitalize" }}>{value}</span>;
          }
        } catch (error) {
          // If parsing fails, it's a plain string
        }

        // Return the text as is if it's not a valid JSON object
        return <span style={{ textTransform: "capitalize" }}>{text}</span>;
      },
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
        console.log(res.data)
        const blob = new Blob([csvData], { type: "text/csv" });
        saveAs(blob, `${dateRange[0]}_${dateRange[1]}_transactions.csv`);
        message.success("Download started!");
      })
      .catch((error) => {
        message.error(error.response.data.message ?? "Something went wrong!");
      })
      .finally(() => setDownloadLoading(false));
  };


  const fetchBranches = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8000/apiV1/user-branch/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = response.data;
      console.log('branches', data);

      // Find the branch name for the selected branch ID
      const branch = data.find((item) => item.id === selectedBranch);

      if (branch) {
        setBranchName(branch.branch);
        setClinicName(branch.establishment_name); // Assuming the API response includes clinic_name
        setAddress(branch.owner_details_address.address)
      }
    } catch (error) {
      console.error("Error fetching branches:", error);
      message.error("Failed to fetch branch details.");
    }
  };


  useEffect(() => {
    fetchDoctors({ roles: "4,7" });
    fetchBranches();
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

  console.log('dateRaange', dateRange)



  const downloadPDF = () => {
    // Initialize jsPDF
    const doc = new jsPDF();

    // Get formatted dates
    const beginDate = dateRange[0] ? dayjs(dateRange[0]).format("DD-MM-YYYY") : "N/A";
    const endDate = dateRange[1] ? dayjs(dateRange[1]).format("DD-MM-YYYY") : "N/A";
    const todayDate = dayjs().format("DD-MM-YYYY");
    const currentTime = dayjs().format("hh:mm A");

    // Set consistent margins
    const leftMargin = 15;
    const rightColumnX = 110;

    // Add Header
    doc.setFontSize(16);
    doc.setTextColor(0, 51, 102);
    doc.setFont("helvetica", "bold");
    doc.text(clinicName, 105, 15, { align: "center" }); // Centered title

    // Add hospital details
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(0);
    doc.text(`Address: ${address || "N/A"}`, 105, 25, { align: "center" });
    doc.text(`Branch: ${branchName || "N/A"}`, 105, 32, { align: "center" });

    // Add divider line (moved closer to the branch info)
    doc.setDrawColor(0, 51, 102);
    doc.setLineWidth(0.5);
    doc.line(leftMargin, 38, 195, 38);

    // Add Report Information (moved up to reduce space)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("REPORT DETAILS", leftMargin, 48);
    doc.setFont("helvetica", "normal");
    doc.text(`Date: ${todayDate}`, leftMargin, 55);
    doc.text(`Time: ${currentTime}`, leftMargin, 62);
    doc.text(`Begin Date: ${beginDate}`, leftMargin, 69);
    doc.text(`End Date: ${endDate}`, leftMargin, 76);

    // Add Financial Summary - Use 'Rs.' instead of rupee symbol (moved up to align with report details)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("FINANCIAL SUMMARY", rightColumnX, 48);
    doc.setFont("helvetica", "normal");
    doc.text(`Net Total Amount: Rs. ${totalAmount || 0}`, rightColumnX, 55);
    doc.text(`Cash Amount: Rs. ${totalCashPaymentAmount || 0}`, rightColumnX, 62);
    doc.text(`Online Amount: Rs. ${totalOnlinePaymentAmount || 0}`, rightColumnX, 69);
    doc.text(`Refund Amount: Rs. ${totalRefundAmount || 0}`, rightColumnX, 76);

    // Add Table - Use 'Rs.' instead of rupee symbol in table data
    const tableData = billingList.map((item) => [
      item.appointment_no || "Not Available",
      dayjs(item.appointment_date).format("DD-MM-YYYY") || "Not Available",
      item.is_refund ? "Refund" : "Patient Payment",
      item.gateway_transaction_id ? "Online" : "Counter",
      item.doctor_name || "Not Available",
      item.patient_first_name || item.patient_last_name
        ? `${item.patient_first_name || ""} ${item.patient_last_name || ""}`.trim()
        : "Not Available",

      item.patient_contact || "Not Available",
      item.is_refund ? `- Rs. ${item.amount}` : `Rs. ${item.amount}`,
      item.payment_instrument || "Not Available",
      item.payment_status || "Not Available",
    ]);


    doc.autoTable({
      head: [
        [
          "Appointment No.",
          "Appointment Date",
          "Transaction Type",
          "Appointment Mode",
          "Doctor Name",
          "Patient Name",
          "Patient Number",
          "Amount",
          "Payment Method",
          "Status",
        ],
      ],
      body: tableData,
      startY: 83, // Reduced to move up the table
      styles: { fontSize: 8 },
      headStyles: { fillColor: [0, 51, 102], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [240, 240, 240] }
    });

    // Add footer
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text("Powered by Welldone Health", leftMargin, 270);

    // Save PDF with dynamic name
    doc.save(`Billing_${dayjs().format("DD-MM-YYYY")}.pdf`);
  };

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
        <Button
          type="primary"
          style={{ marginLeft: "16px" }}
          onClick={downloadPDF}
        >
          Download PDF
        </Button>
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

