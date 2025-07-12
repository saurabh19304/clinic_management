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
  Badge,
  Form,
} from "antd";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { useData } from "../../../context/data-context";
import { FileExcelOutlined, SearchOutlined } from "@ant-design/icons";
import html2pdf from "html2pdf.js";
import axios from "axios";
import dayjs from "dayjs";
import { format, formatTime, now } from "../../utils/timeProvider";
import { saveAs } from "file-saver";
import { debounce } from "lodash";
import { doc } from "prettier";
import clinicLogo from "../../assest/images/Clinic_avatar.png";
function Billing() {
  const dataValue = useData();
  const [billingList, setBillingList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [dateRange, setDateRange] = useState([now(), now()]);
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
  const [totalPages, setTotalPages] = useState(0);
  const [selectedDoctorName, setSelectedDoctorName] = useState('');
  const [cashPayment, setCashCounter] = useState(0);
  const [cardPayment, setCardPayment] = useState(0);
  const [gpayPayment, setGpayPayment] = useState(0);
  const [phonepePayment, setPhonePePayment] = useState(0);
  const [doctorAmount, setDoctorAmount] = useState({})
  const [completeBillingList, setCompleteBillingList] = useState([])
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
        setTotalPages(res?.data?.total_pages);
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
        `apiV1/user-branch/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = response.data;
      //   console.log('branches', data);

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

  const findCompleteBillingList = async () => {
    const completeBillingList = [];
    const promises = [];


    for (let i = 0; i < totalPages; i++) {
      const params = {
        branch: selectedBranch,
        doctor: selectedDoctor,
        date_gte: dateRange ? dayjs(dateRange[0]).format("YYYY-MM-DD") : null,
        date_lte: dateRange ? dayjs(dateRange[1]).format("YYYY-MM-DD") : null,
        payment_instrument: paymentMethod === "all" ? null : paymentMethod,
        is_clinic: isClinic,
        is_refund: paymentType,
        payment_status: paymentStatus,
        page: i + 1, // Adjusting for 0-based index
      };

      // Push the axios call into the promises array
      promises.push(
        axios
          .get(`/apiV1/patient-billed-info/`, { params: { ...params } })
          .then((res) => {
            const billingData = res?.data?.results || [];
            completeBillingList.push(...billingData);
          })
          .catch((error) => console.log(error))
      );
    }

    // Wait for all promises to resolve
    await Promise.all(promises);

    return completeBillingList;
  };

  useEffect(() => {
    const findAllData = async () => {
      if (totalPages === 0) return; // Don't run if totalPages is not set yet

      let completeBilling = await findCompleteBillingList();

      setCompleteBillingList(completeBilling);
      console.log("Complete Billing List:", completeBilling);

      // Calculate doctor amounts
      const doctorAmountMap = {};
      completeBilling.forEach((item) => {
        if (item.doctor_name) {
          if (!doctorAmountMap[item.doctor_name]) {
            doctorAmountMap[item.doctor_name] = 0;
          }
          doctorAmountMap[item.doctor_name] += item.amount;
        }
      });
      setDoctorAmount(doctorAmountMap);
      console.log('doctors amount', doctorAmountMap);

      // Find selected doctor name
      for (let i = 0; i < doctors?.length; i++) {
        if (doctors[i]?.registration?.doctor === selectedDoctor) {
          setSelectedDoctorName(doctors[i]?.registration?.name);
          break;
        }
      }

      // Calculate payment methods
      let cash = 0;
      let gpay = 0;
      let card = 0;
      let phonepe = 0;

      completeBilling.forEach((item) => {
        // Handle JSON string payment instruments
        let paymentMethod = item.payment_instrument;

        // If it's a JSON string, parse it
        if (paymentMethod && typeof paymentMethod === 'string') {
          try {
            const parsed = JSON.parse(paymentMethod.replace(/'/g, '"'));
            if (typeof parsed === "object" && parsed !== null && Object.keys(parsed).length === 1) {
              paymentMethod = Object.values(parsed)[0].toLowerCase();
            } else {
              paymentMethod = paymentMethod.toLowerCase();
            }
          } catch (error) {
            paymentMethod = paymentMethod.toLowerCase();
          }
        }

        // Only count non-refund transactions for payment method totals
        if (!item.is_refund) {
          switch (paymentMethod) {
            case "cash":
              cash += item.amount;
              break;
            case "gpay":
              gpay += item.amount;
              break;
            case "card":
              card += item.amount;
              break;
            case "phonepe":
              phonepe += item.amount;
              break;
          }
        }
      });

      setCashCounter(cash);
      setCardPayment(card);
      setPhonePePayment(phonepe);
      setGpayPayment(gpay);

      console.log('Payment method totals:', { cash, card, phonepe, gpay });
    };

    findAllData();
  }, [
    totalPages,
    selectedBranch,
    selectedDoctor,
    dateRange,
    paymentMethod,
    isClinic,
    paymentType,
    paymentStatus,
    debouncedAppointmentNo,
    doctors
  ]);

  const downloadPDF = async () => {

    console.log(completeBillingList, 'completeBillingList')
    if (completeBillingList.length === 0) {
      message.error("No data available to download PDF.");
      return;
    }

    // Create a container for the PDF content
    const pdfContent = document.createElement("div");
    pdfContent.style.padding = "20px";
    pdfContent.style.fontFamily = "Arial, sans-serif";
    pdfContent.style.fontSize = "11px";
    pdfContent.style.lineHeight = "1.2";
    pdfContent.style.backgroundColor = "#fff";

    const clinicDetailsContainer = document.createElement("div");
    clinicDetailsContainer.style.display = "flex";

    clinicDetailsContainer.style.alignItems = "center";
    clinicDetailsContainer.style.marginBottom = "20px";

    const logoElement = document.createElement("img");
    logoElement.src = clinicLogo;
    logoElement.alt = "Clinic Logo";
    logoElement.style.width = "130px";
    logoElement.style.height = "auto";
    logoElement.style.marginRight = "20px";

    const contentElement = document.createElement("div");
    contentElement.style.marginLeft = "60px";
    contentElement.innerHTML = `
    <h3 style="color: #003366;">${clinicName}</h3>
    <p style="font-size: 13px;">Address: ${address || "N/A"}</p>
    <p style="font-size: 13px;">Branch: ${branchName || "N/A"}</p>
  `;

    clinicDetailsContainer.appendChild(logoElement);
    clinicDetailsContainer.appendChild(contentElement);

    pdfContent.appendChild(clinicDetailsContainer);

    // Add a horizontal line
    const horizontalLine = document.createElement("hr");
    horizontalLine.style.border = "1px solid #003366";
    pdfContent.appendChild(horizontalLine);

    // Create a flexbox container for Report Details and Financial Summary
    const sideBySideContainer = document.createElement("div");
    sideBySideContainer.style.display = "flex";
    sideBySideContainer.style.justifyContent = "space-between";
    sideBySideContainer.style.marginTop = "20px";

    // Add Report Details

    const reportDetails = document.createElement("div");
    reportDetails.style.flex = "1";
    reportDetails.style.marginRight = "10px";
    reportDetails.style.fontSize = "13px";
    reportDetails.innerHTML = `
    <h4 style="color: #003366;">Report Details</h4>
    <p>Date: ${format("DD-MM-YYYY")}</p>
    <p>Time: ${format("hh:mm A")}</p>
    ${Object.entries(doctorAmount).length > 0
        ? `<p>Doctor Amounts:</p>
        <ul style="padding-left: 20px;">
          ${Object.entries(doctorAmount)
          .map(
            ([doctorName, amount]) =>
              `<li>${doctorName}: Rs. ${amount.toFixed(2)}</li>`
          )
          .join("")}
        </ul>`
        : "<p>No Doctor Amounts Available</p>"
      }
    <p>Net Total Amount: Rs. ${totalAmount || 0}</p>
    <p>Begin Date: ${dateRange[0] ? dayjs(dateRange[0]).format("DD-MM-YYYY") : "N/A"}</p>
    <p>End Date: ${dateRange[1] ? dayjs(dateRange[1]).format("DD-MM-YYYY") : "N/A"}</p>
   
  `;

    // Add Financial Summary
    const financialSummary = document.createElement("div");
    financialSummary.style.flex = "1";
    financialSummary.style.marginLeft = "10px";
    financialSummary.style.fontSize = "13px";
    financialSummary.innerHTML = `
    <h4 style="color: #003366;">Financial Summary</h4>
    <p>Cash Counter Amount: Rs. ${cashPayment || 0}</p>
    <p>Card Amount: Rs. ${cardPayment || 0}</p>
    <p>PhonePe Amount: Rs. ${phonepePayment || 0}</p>
    <p>GPay Amount: Rs. ${gpayPayment || 0}</p>
    <p>Online Amount: Rs. ${totalOnlinePaymentAmount || 0}</p>
    <p>Refund Amount: Rs. ${totalRefundAmount || 0}</p>
 
  `;

    // Append Report Details and Financial Summary to the flexbox container
    sideBySideContainer.appendChild(reportDetails);
    sideBySideContainer.appendChild(financialSummary);

    // Append the flexbox container to the PDF content
    pdfContent.appendChild(sideBySideContainer);

    // Add table data
    const tableHeader = `
    <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
      <thead>
        <tr style="background-color: #003366; color: #fff;">
          <th style="border: 1px solid #ddd; padding: 8px;">Appointment No.</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Appointment Date</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Transaction Type</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Appointment Mode</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Doctor Name</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Patient Name</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Patient Number</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Amount</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Payment Method</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Status</th>
        </tr>
      </thead>
      <tbody>
  `;

    const sortedBillingList = [...completeBillingList].sort((a, b) => {
      return new Date(a.created_at) - new Date(b.created_at);
    });


    const tableRows = sortedBillingList
      .map((item) => `
      <tr style="page-break-inside: avoid;" >
        <td style="border: 1px solid #ddd; padding: 8px;">${item.appointment_no || "N/A"}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${dayjs(item.appointment_date).format("DD-MM-YYYY") || "N/A"}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${item.is_refund ? "Refund" : "Patient Payment"}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${item.gateway_transaction_id ? "Online" : "Counter"}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${item.doctor_name || "N/A"}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${item.patient_first_name || item.patient_last_name
          ? `${item.patient_first_name || ""} ${item.patient_last_name || ""}`.trim()
          : "N/A"}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${item.patient_contact || "N/A"}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${item.is_refund ? `- Rs. ${item.amount}` : `Rs. ${item.amount}`}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${item.payment_instrument || "N/A"}</td>
        <td style="border: 1px solid #ddd; padding: 8px;">${item.payment_status || "N/A"}</td>
      </tr>
    `)
      .join("");
    const tableFooter = `
      </tbody>
    </table>
  `;
    pdfContent.innerHTML += tableHeader + tableRows + tableFooter;

    const options = {
      margin: 1,
      filename: `Billing_${format("DD-MM-YYYY")}.pdf`,
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait", encoding: "UTF-8" },
    };

    html2pdf().set(options).from(pdfContent).save();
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
                onChange={(val) => setDateRange(val || [now(), now()])}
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
        {/* <Col xs={24} sm={12} md={6}>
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
        </Col> */}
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
        <Col xs={24} sm={12} md={6}>
          <Card style={{ textAlign: "center" }}>
            {loading ? (
              <Spin />
            ) : (
              <Statistic
                title="Cash Counter Amount"
                value={cashPayment ?? 0}
                valueStyle={{ fontSize: "16px", color: "#3f8600" }}
                prefix="₹"
              />
            )}
          </Card>
        </Col> <Col xs={24} sm={12} md={6}>
          <Card style={{ textAlign: "center" }}>
            {loading ? (
              <Spin />
            ) : (
              <Statistic
                title="Card Amount"
                value={cardPayment ?? 0}
                valueStyle={{ fontSize: "16px", color: "#3f8600" }}
                prefix="₹"
              />
            )}
          </Card>
        </Col> <Col xs={24} sm={12} md={6}>
          <Card style={{ textAlign: "center" }}>
            {loading ? (
              <Spin />
            ) : (
              <Statistic
                title="PhonePe Amount"
                value={phonepePayment ?? 0}
                valueStyle={{ fontSize: "16px", color: "#3f8600" }}
                prefix="₹"
              />
            )}
          </Card>
        </Col> <Col xs={24} sm={12} md={6}>
          <Card style={{ textAlign: "center" }}>
            {loading ? (
              <Spin />
            ) : (
              <Statistic
                title="Gpay Amount"
                value={gpayPayment ?? 0}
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