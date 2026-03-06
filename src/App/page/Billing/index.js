// import React, { useEffect, useState, useCallback } from "react";
// import {
//   Button,
//   Card,
//   Col,
//   DatePicker,
//   Row,
//   Statistic,
//   Table,
//   message,
//   Spin,
//   Input,
//   Segmented,
//   Badge,
//   Select,
//   Modal,
//   Form,
// } from "antd";
// import { SearchOutlined } from "@ant-design/icons";
// import html2pdf from "html2pdf.js";
// import axios from "axios";
// import dayjs from "dayjs";
// import { format } from "../../utils/timeProvider";
// import { debounce } from "lodash";
// import clinicLogo from "../../assest/images/Clinic_avatar.png";

// function Billing() {
//   const [billingList, setBillingList] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [dateFilterType, setDateFilterType] = useState("Today");
//   const [customDate, setCustomDate] = useState(null);
//   const [tempCustomDate, setTempCustomDate] = useState(null);
//   const [isCalendarModalVisible, setIsCalendarModalVisible] = useState(false);
//   const [searchText, setSearchText] = useState("");
//   const [debouncedSearchText, setDebouncedSearchText] = useState("");
//   const [page, setPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(null);
//   const [totalAmount, setTotalAmount] = useState(null);
//   const [totalRefundAmount, setTotalRefundAmount] = useState(null);
//   const [totalOnlinePaymentAmount, setTotalOnlinePaymentAmount] = useState(null);
//   const [totalCashPaymentAmount, setTotalCashPaymentAmount] = useState(null);
//   // Add state for individual payment methods
//   const [cardPaymentAmount, setCardPaymentAmount] = useState(null);
//   const [phonePePaymentAmount, setPhonePePaymentAmount] = useState(null);
//   const [gpayPaymentAmount, setGpayPaymentAmount] = useState(null);
//   const [clinicName, setClinicName] = useState('');
//   const [branchName, setBranchName] = useState('');
//   const [address, setAddress] = useState('');
//   const [completeBillingList, setCompleteBillingList] = useState([]);
  
//   // Filter states
//   const [doctors, setDoctors] = useState([]);
//   const [selectedDoctor, setSelectedDoctor] = useState();
//   const [paymentMethod, setPaymentMethod] = useState("all");
//   const [paymentType, setPaymentType] = useState(null);
//   const [paymentStatus, setPaymentStatus] = useState(null);
//   const [isClinic, setIsClinic] = useState(null);
//   const [selectedOrigin, setSelectedOrigin] = useState("All");
  
//   // Get selectedBranch from local storage
//   const selectedBranch = localStorage.getItem('selectedBranch') || '212';
//   const localAuthToken = document.cookie.replace(
//     /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
//     "$1"
//   );
//   const [token] = useState(localAuthToken);

//   // Debounce search text
//   const debouncedSearch = useCallback(
//     debounce((value) => {
//       setDebouncedSearchText(value);
//     }, 800),
//     []
//   );

//   // Fetch doctors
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

//   // Fetch branch details
//   const fetchBranches = async () => {
//     try {
//       const response = await axios.get(
//         `apiV1/user-branch/`,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );
//       const data = response.data;
//       const branch = data.find((item) => item.id === parseInt(selectedBranch));
      
//       if (branch) {
//         setBranchName(branch.branch);
//         setClinicName(branch.establishment_name);
//         setAddress(branch.owner_details_address.address);
//       }
//     } catch (error) {
//       console.error("Error fetching branches:", error);
//       message.error("Failed to fetch branch details.");
//     }
//   };

//   // Fetch billing data
//   const fetchBilling = (params = {}) => {
//     setLoading(true);
    
//     // Base URL with branch ID
//     let url = `/apiV1/patient-billed-info/?branch=${selectedBranch}`;
    
//     // Add date parameter based on filter type
//     if (dateFilterType === "Today") {
//       // For today, we don't need to add a date parameter
//     } else if (dateFilterType === "Custom Date" && customDate) {
//       url += `&date=${customDate.format('YYYY-MM-DD')}`;
//     }
    
//     // Add page parameter
//     url += `&page=${params.page || 1}`;
    
//     // Add search parameter if provided
//     if (params.search) {
//       url += `&search=${params.search}`;
//     }
    
//     // Add filter parameters
//     if (params.doctor) {
//       url += `&doctor=${params.doctor}`;
//     }
    
//     if (params.payment_instrument && params.payment_instrument !== "all") {
//       url += `&payment_instrument=${params.payment_instrument}`;
//     }
    
//     if (params.is_refund !== null) {
//       url += `&is_refund=${params.is_refund}`;
//     }
    
//     if (params.payment_status) {
//       url += `&payment_status=${params.payment_status}`;
//     }
    
//     if (params.is_clinic !== null) {
//       url += `&is_clinic=${params.is_clinic}`;
//     }
    
//     axios
//       .get(url)
//       .then((res) => {
//         setBillingList(res?.data?.results);
//         setTotalCount(res?.data?.count);
//         setTotalAmount(res?.data?.total_amount);
//         setTotalRefundAmount(res?.data?.refunded_amount);
//         setTotalOnlinePaymentAmount(res?.data?.online_amount);
//         setTotalCashPaymentAmount(res?.data?.cash_amount);
        
//         // Set individual payment method amounts
//         setCardPaymentAmount(res?.data?.card_amount || 0);
//         setPhonePePaymentAmount(res?.data?.phonepe_amount || 0);
//         setGpayPaymentAmount(res?.data?.gpay_amount || 0);
        
//         // If fetching all pages for PDF
//         if (params.fetchAll) {
//           setCompleteBillingList(res?.data?.results);
//         }
//       })
//       .catch((error) => {
//         console.log(error);
//         message.error("Failed to fetch billing data");
//       })
//       .finally(() => setLoading(false));
//   };

//   // Fetch all pages for PDF
//   const fetchAllBillingData = async () => {
//     let allData = [];
//     let currentPage = 1;
//     let totalPages = 1;
    
//     while (currentPage <= totalPages) {
//       let url = `/apiV1/patient-billed-info/?branch=${selectedBranch}`;
      
//       if (dateFilterType === "Custom Date" && customDate) {
//         url += `&date=${customDate.format('YYYY-MM-DD')}`;
//       }
      
//       url += `&page=${currentPage}`;
      
//       // Add filter parameters
//       if (selectedDoctor) {
//         url += `&doctor=${selectedDoctor}`;
//       }
      
//       if (paymentMethod && paymentMethod !== "all") {
//         url += `&payment_instrument=${paymentMethod}`;
//       }
      
//       if (paymentType !== null) {
//         url += `&is_refund=${paymentType}`;
//       }
      
//       if (paymentStatus) {
//         url += `&payment_status=${paymentStatus}`;
//       }
      
//       if (isClinic !== null) {
//         url += `&is_clinic=${isClinic}`;
//       }
      
//       try {
//         const response = await axios.get(url);
//         allData = [...allData, ...response.data.results];
//         totalPages = response.data.total_pages;
//         currentPage++;
//       } catch (error) {
//         console.error("Error fetching all billing data:", error);
//         message.error("Failed to fetch all billing data");
//         break;
//       }
//     }
    
//     return allData;
//   };

//   // Handle date filter type change
//   const handleDateFilterTypeChange = (value) => {
//     if (value === "Custom Date") {
//       setIsCalendarModalVisible(true);
//       setTempCustomDate(customDate || dayjs());
//     } else {
//       setDateFilterType(value);
//       setCustomDate(null);
//       setPage(1);
//     }
//   };

//   // Handle apply custom date
//   const handleApplyCustomDate = () => {
//     setCustomDate(tempCustomDate);
//     setDateFilterType("Custom Date");
//     setIsCalendarModalVisible(false);
//     setPage(1);
//   };

//   // Handle cancel custom date
//   const handleCancelCustomDate = () => {
//     setIsCalendarModalVisible(false);
//     // If we were already on Custom Date, keep current date
//     // Otherwise, reset to Today
//     if (dateFilterType !== "Custom Date") {
//       setDateFilterType("Today");
//     }
//   };

//   // Handle search change
//   const handleSearchChange = (e) => {
//     setSearchText(e.target.value);
//     debouncedSearch(e.target.value);
//     setPage(1);
//   };

//   // Handle payment type change
//   const handlePaymentTypeChange = (value) => {
//     if (value === "Refunds") {
//       setPaymentType(true);
//     } else if (value === "Payments") {
//       setPaymentType(false);
//     } else {
//       setPaymentType(null);
//     }
//     setPage(1);
//   };

//   // Handle payment status change
//   const handlePaymentStatusChange = (value) => {
//     if (value === "Completed") {
//       setPaymentStatus("completed");
//     } else if (value === "Pending") {
//       setPaymentStatus("pending");
//     } else if (value === "Failed") {
//       setPaymentStatus("failed");
//     } else {
//       setPaymentStatus(null);
//     }
//     setPage(1);
//   };

//   // Handle segmented change for appointment type
//   const handleSegmentedChange = (value) => {
//     setSelectedOrigin(value);
//     if (value === "Patient-to-clinic") {
//       setIsClinic(true);
//     } else if (value === "Patient-to-Welldone-to-clinic") {
//       setIsClinic(false);
//     } else {
//       setIsClinic(null);
//     }
//     setPage(1);
//   };

//   // Table columns
//   const columns = [
//     {
//       title: "Appointment No.",
//       key: "appointment_no",
//       dataIndex: "appointment_no",
//       width: "auto",
//       render: (text) => (
//         <div className="text-center" style={{ whiteSpace: "nowrap" }}>
//           {text ?? "N/A"}
//         </div>
//       ),
//     },
//     {
//       title: "Appointment Date",
//       key: "appointment_date",
//       dataIndex: "appointment_date",
//       render: (date) => dayjs(date).format("DD-MM-YYYY") ?? "N/A",
//     },
//     {
//       title: "Transaction type",
//       key: "is_refund",
//       dataIndex: "is_refund",
//       render: (isRefund) => (isRefund ? "Refund" : "Patient Payment"),
//     },
//     {
//       title: "Appointment Mode",
//       key: "gateway_transaction_id",
//       dataIndex: "gateway_transaction_id",
//       render: (text) => (text ? "Online" : "Counter"),
//     },
//     {
//       title: "Doctor Name",
//       key: "doctor_name",
//       dataIndex: "doctor_name",
//       width: "auto",
//       render: (text) => (
//         <div style={{ whiteSpace: "nowrap" }}>{text ?? "N/A"}</div>
//       ),
//     },
//     {
//       title: "Patient Name",
//       key: "name",
//       render: (data) =>
//         data.patient_first_name || data.patient_last_name
//           ? `${data.patient_first_name || ""} ${data.patient_last_name || ""}`.trim()
//           : "N/A",
//     },
//     {
//       title: "Patient Number",
//       key: "contact",
//       render: (data) => data?.patient_contact ?? "N/A",
//     },
//     {
//       title: "Amount",
//       key: "amount",
//       dataIndex: "amount",
//       render: (amount, record) => (
//         <>
//           {record.is_cancelled && (
//             <Badge
//               count="Cancelled"
//               style={{ backgroundColor: "#f5222d", marginRight: 8 }}
//             />
//           )}
//           <span style={{ color: record.is_refund ? "#f5222d" : "" }}>
//             {record.is_refund ? `-₹${amount}` : `₹${amount}`}
//           </span>
//         </>
//       ),
//     },
//     {
//       title: "Service",
//       key: "service_json",
//       dataIndex: "service_json",
//       render: (text) => {
//         try {
//           const services = JSON.parse(text);
//           const serviceNames = services.map((service) => service.service);
//           return <span>{serviceNames ? serviceNames.join(", ") : "N/A"}</span>;
//         } catch (error) {
//           return <span>{text ? text : "N/A"}</span>;
//         }
//       },
//     },
//     {
//       title: "Payment Method",
//       key: "payment_instrument",
//       dataIndex: "payment_instrument",
//       render: (text) => {
//         if (!text) {
//           return <span>N/A</span>;
//         }

//         try {
//           const parsed = JSON.parse(text.replace(/'/g, '"'));
//           if (typeof parsed === "object" && parsed !== null && Object.keys(parsed).length === 1) {
//             const value = Object.values(parsed)[0];
//             return <span style={{ textTransform: "capitalize" }}>{value}</span>;
//           }
//         } catch (error) {
//           // If parsing fails, it's a plain string
//         }

//         return <span style={{ textTransform: "capitalize" }}>{text}</span>;
//       },
//     },
//     {
//       title: "Status",
//       key: "payment_status",
//       dataIndex: "payment_status",
//       render: (text) => {
//         let color;
//         switch (text.toLowerCase()) {
//           case "success":
//             color = "green";
//             break;
//           case "pending":
//             color = "yellow";
//             break;
//           case "failed":
//             color = "red";
//             break;
//           default:
//             color = "gray";
//         }
//         return (
//           <span style={{ textTransform: "capitalize", color }}>{text}</span>
//         );
//       },
//     },
//   ];

//   // Download PDF
//   const downloadPDF = async () => {
//     if (!completeBillingList.length) {
//       const allData = await fetchAllBillingData();
//       setCompleteBillingList(allData);
//     }

//     // Create a container for the PDF content
//     const pdfContent = document.createElement("div");
//     pdfContent.style.padding = "20px";
//     pdfContent.style.fontFamily = "Arial, sans-serif";
//     pdfContent.style.fontSize = "11px";
//     pdfContent.style.lineHeight = "1.2";
//     pdfContent.style.backgroundColor = "#fff";

//     const clinicDetailsContainer = document.createElement("div");
//     clinicDetailsContainer.style.display = "flex";
//     clinicDetailsContainer.style.alignItems = "center";
//     clinicDetailsContainer.style.marginBottom = "20px";

//     const logoElement = document.createElement("img");
//     logoElement.src = clinicLogo;
//     logoElement.alt = "Clinic Logo";
//     logoElement.style.width = "130px";
//     logoElement.style.height = "auto";
//     logoElement.style.marginRight = "20px";

//     const contentElement = document.createElement("div");
//     contentElement.style.marginLeft = "60px";
//     contentElement.innerHTML = `
//     <h3 style="color: #003366;">${clinicName}</h3>
//     <p style="font-size: 13px;">Address: ${address || "N/A"}</p>
//     <p style="font-size: 13px;">Branch: ${branchName || "N/A"}</p>
//   `;

//     clinicDetailsContainer.appendChild(logoElement);
//     clinicDetailsContainer.appendChild(contentElement);
//     pdfContent.appendChild(clinicDetailsContainer);

//     // Add a horizontal line
//     const horizontalLine = document.createElement("hr");
//     horizontalLine.style.border = "1px solid #003366";
//     pdfContent.appendChild(horizontalLine);

//     // Add report details
//     const reportDetails = document.createElement("div");
//     reportDetails.style.marginTop = "20px";
//     reportDetails.style.fontSize = "13px";
//     reportDetails.innerHTML = `
//     <h4 style="color: #003366;">Report Details</h4>
//     <p>Date: ${format("DD-MM-YYYY")}</p>
//     <p>Time: ${format("hh:mm A")}</p>
//     <p>Transaction Date: ${dateFilterType === "Today" ? "Today" : (customDate ? customDate.format("DD-MM-YYYY") : "N/A")}</p>
//     <p>Net Total Amount: Rs. ${totalAmount || 0}</p>
//     <p>Online Amount: Rs. ${totalOnlinePaymentAmount || 0}</p>
//     <p>Cash Amount: Rs. ${totalCashPaymentAmount || 0}</p>
//     <p>Card Amount: Rs. ${cardPaymentAmount || 0}</p>
//     <p>PhonePe Amount: Rs. ${phonePePaymentAmount || 0}</p>
//     <p>Gpay Amount: Rs. ${gpayPaymentAmount || 0}</p>
//     <p>Refund Amount: Rs. ${totalRefundAmount || 0}</p>
//   `;
//     pdfContent.appendChild(reportDetails);

//     // Add table data
//     const tableHeader = `
//     <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
//       <thead>
//         <tr style="background-color: #003366; color: #fff;">
//           <th style="border: 1px solid #ddd; padding: 8px;">Appointment No.</th>
//           <th style="border: 1px solid #ddd; padding: 8px;">Appointment Date</th>
//           <th style="border: 1px solid #ddd; padding: 8px;">Transaction Type</th>
//           <th style="border: 1px solid #ddd; padding: 8px;">Appointment Mode</th>
//           <th style="border: 1px solid #ddd; padding: 8px;">Doctor Name</th>
//           <th style="border: 1px solid #ddd; padding: 8px;">Patient Name</th>
//           <th style="border: 1px solid #ddd; padding: 8px;">Patient Number</th>
//           <th style="border: 1px solid #ddd; padding: 8px;">Amount</th>
//           <th style="border: 1px solid #ddd; padding: 8px;">Payment Method</th>
//           <th style="border: 1px solid #ddd; padding: 8px;">Status</th>
//         </tr>
//       </thead>
//       <tbody>
//   `;

//     const dataToUse = completeBillingList.length ? completeBillingList : billingList;
//     const sortedBillingList = [...dataToUse].sort((a, b) => {
//       return new Date(a.created_at) - new Date(b.created_at);
//     });

//     const tableRows = sortedBillingList
//       .map((item) => `
//       <tr style="page-break-inside: avoid;" >
//         <td style="border: 1px solid #ddd; padding: 8px;">${item.appointment_no || "N/A"}</td>
//         <td style="border: 1px solid #ddd; padding: 8px;">${dayjs(item.appointment_date).format("DD-MM-YYYY") || "N/A"}</td>
//         <td style="border: 1px solid #ddd; padding: 8px;">${item.is_refund ? "Refund" : "Patient Payment"}</td>
//         <td style="border: 1px solid #ddd; padding: 8px;">${item.gateway_transaction_id ? "Online" : "Counter"}</td>
//         <td style="border: 1px solid #ddd; padding: 8px;">${item.doctor_name || "N/A"}</td>
//         <td style="border: 1px solid #ddd; padding: 8px;">${item.patient_first_name || item.patient_last_name
//           ? `${item.patient_first_name || ""} ${item.patient_last_name || ""}`.trim()
//           : "N/A"}</td>
//         <td style="border: 1px solid #ddd; padding: 8px;">${item.patient_contact || "N/A"}</td>
//         <td style="border: 1px solid #ddd; padding: 8px;">${item.is_refund ? `- Rs. ${item.amount}` : `Rs. ${item.amount}`}</td>
//         <td style="border: 1px solid #ddd; padding: 8px;">${item.payment_instrument || "N/A"}</td>
//         <td style="border: 1px solid #ddd; padding: 8px;">${item.payment_status || "N/A"}</td>
//       </tr>
//     `)
//       .join("");
//     const tableFooter = `
//       </tbody>
//     </table>
//   `;
//     pdfContent.innerHTML += tableHeader + tableRows + tableFooter;

//     const options = {
//       margin: 1,
//       filename: `Billing_${dateFilterType === "Today" ? "Today" : (customDate ? customDate.format("DD-MM-YYYY") : format("DD-MM-YYYY"))}.pdf`,
//       html2canvas: { scale: 2, useCORS: true },
//       jsPDF: { unit: "mm", format: "a4", orientation: "portrait", encoding: "UTF-8" },
//     };

//     html2pdf().set(options).from(pdfContent).save();
//   };

//   // Fetch data on component mount and when dependencies change
//   useEffect(() => {
//     fetchDoctors({ roles: "4,7" });
//     fetchBranches();
//   }, []);

//   useEffect(() => {
//     const params = {
//       page: page,
//       doctor: selectedDoctor,
//       payment_instrument: paymentMethod,
//       is_refund: paymentType,
//       payment_status: paymentStatus,
//       is_clinic: isClinic,
//     };
    
//     // Add search parameter if provided
//     if (debouncedSearchText) {
//       params.search = debouncedSearchText;
//     }
    
//     fetchBilling(params);
//   }, [dateFilterType, customDate, debouncedSearchText, page, selectedDoctor, paymentMethod, paymentType, paymentStatus, isClinic]);

//   // Determine the display value for the Select component
//   const getSelectDisplayValue = () => {
//     if (dateFilterType === "Custom Date" && customDate) {
//       return customDate.format("DD-MM-YYYY");
//     }
//     return dateFilterType;
//   };

//   return (
//     <div style={{ padding: "24px" }}>
//       <div className="d-flex justify-content-between flex-wrap align-items-center mb-4">
//         <p className="th-16 th-fw-600 m-0">Transactions</p>
//         <div className="d-flex align-items-center">
//           <Input
//             placeholder="Search by Appointment No."
//             prefix={<SearchOutlined />}
//             value={searchText}
//             onChange={handleSearchChange}
//             allowClear
//             style={{ marginRight: "16px", width: "250px" }}
//           />
//           <Button
//             type="primary"
//             onClick={downloadPDF}
//           >
//             Download PDF
//           </Button>
//         </div>
//       </div>
      
//       <Form layout="vertical">
//         <Row gutter={[16]} className="d-flex align-items-center mb-4">
//           <Col xs={24} sm={12} md={6}>
//             <Form.Item label={"Date Filter"}>
//               <div className="d-flex align-items-center">
//                 <Select
//                   value={getSelectDisplayValue()}
//                   onChange={handleDateFilterTypeChange}
//                   style={{ width: "100%" }}
//                 >
//                   <Select.Option value="Today">Today</Select.Option>
//                   <Select.Option value="Custom Date">Custom Date</Select.Option>
//                 </Select>
//               </div>
//             </Form.Item>
//           </Col>
//           <Col xs={24} sm={12} md={6}>
//             <Form.Item label={"Select Doctor"}>
//               <Select
//                 placeholder="Select Doctor"
//                 options={doctors?.map((each) => {
//                   return {
//                     label: each?.registration?.name,
//                     value: each?.registration?.doctor,
//                     key: each?.registration?.doctor,
//                   };
//                 })}
//                 onChange={(e) => setSelectedDoctor(e)}
//                 showSearch
//                 filterOption={(input, option) =>
//                   (option?.label?.toLowerCase() ?? "").includes(input)
//                 }
//                 style={{ width: "100%" }}
//                 allowClear
//                 onClear={() => {
//                   setSelectedDoctor();
//                 }}
//               />
//             </Form.Item>
//           </Col>
//           <Col xs={24} sm={12} md={6}>
//             <Form.Item label={"Payment Method"}>
//               <Segmented
//                 options={["All", "Cash", "Card", "PhonePe", "Gpay"]}
//                 onChange={(e) => setPaymentMethod(e.toLowerCase())}
//               />
//             </Form.Item>
//           </Col>
//           <Col xs={24} sm={12} md={6}>
//             <Form.Item label={"Transaction Type"}>
//               <Segmented
//                 options={["All", "Payments", "Refunds"]}
//                 onChange={handlePaymentTypeChange}
//               />
//             </Form.Item>
//           </Col>
//         </Row>
        
//         <Row gutter={[16]} className="d-flex align-items-center mb-4">
//           <Col xs={24} sm={12} md={6}>
//             <Form.Item label={"Appointment Status"}>
//               <Segmented
//                 options={["All", "Completed", "Pending", "Failed"]}
//                 onChange={handlePaymentStatusChange}
//               />
//             </Form.Item>
//           </Col>
//           <Col xs={24} sm={12} md={6}>
//             <Form.Item label={"Appointment Type"}>
//               <Segmented
//                 options={[
//                   "All",
//                   "Patient-to-clinic",
//                   "Patient-to-Welldone-to-clinic",
//                 ]}
//                 onChange={handleSegmentedChange}
//               />
//             </Form.Item>
//           </Col>
//         </Row>
//       </Form>

//       <Row gutter={[16, 16]} style={{ marginTop: "24px" }}>
//         <Col xs={24} sm={12} md={6}>
//           <Card style={{ textAlign: "center" }}>
//             {loading ? (
//               <Spin />
//             ) : (
//               <Statistic
//                 title="Net Transaction Amount"
//                 value={totalAmount ?? 0}
//                 valueStyle={{ fontSize: "16px", color: "#3f8600" }}
//                 prefix="₹"
//               />
//             )}
//           </Card>
//         </Col>
//         <Col xs={24} sm={12} md={6}>
//           <Card style={{ textAlign: "center" }}>
//             {loading ? (
//               <Spin />
//             ) : (
//               <Statistic
//                 title="Online Transaction Amount"
//                 value={totalOnlinePaymentAmount ?? 0}
//                 valueStyle={{ fontSize: "16px", color: "#3f8600" }}
//                 prefix="₹"
//               />
//             )}
//           </Card>
//         </Col>
//         <Col xs={24} sm={12} md={6}>
//           <Card style={{ textAlign: "center" }}>
//             {loading ? (
//               <Spin />
//             ) : (
//               <Statistic
//                 title="Refund Amount"
//                 value={totalRefundAmount ?? 0}
//                 valueStyle={{ fontSize: "16px", color: "#3f8600" }}
//                 prefix="₹"
//               />
//             )}
//           </Card>
//         </Col>
//         <Col xs={24} sm={12} md={6}>
//           <Card style={{ textAlign: "center" }}>
//             {loading ? (
//               <Spin />
//             ) : (
//               <Statistic
//                 title="Cash Counter Amount"
//                 value={totalCashPaymentAmount ?? 0}
//                 valueStyle={{ fontSize: "16px", color: "#3f8600" }}
//                 prefix="₹"
//               />
//             )}
//           </Card>
//         </Col>
//         <Col xs={24} sm={12} md={6}>
//           <Card style={{ textAlign: "center" }}>
//             {loading ? (
//               <Spin />
//             ) : (
//               <Statistic
//                 title="Card Payment Amount"
//                 value={cardPaymentAmount ?? 0}
//                 valueStyle={{ fontSize: "16px", color: "#3f8600" }}
//                 prefix="₹"
//               />
//             )}
//           </Card>
//         </Col>
//         <Col xs={24} sm={12} md={6}>
//           <Card style={{ textAlign: "center" }}>
//             {loading ? (
//               <Spin />
//             ) : (
//               <Statistic
//                 title="PhonePe Payment Amount"
//                 value={phonePePaymentAmount ?? 0}
//                 valueStyle={{ fontSize: "16px", color: "#3f8600" }}
//                 prefix="₹"
//               />
//             )}
//           </Card>
//         </Col>
//         <Col xs={24} sm={12} md={6}>
//           <Card style={{ textAlign: "center" }}>
//             {loading ? (
//               <Spin />
//             ) : (
//               <Statistic
//                 title="Gpay Payment Amount"
//                 value={gpayPaymentAmount ?? 0}
//                 valueStyle={{ fontSize: "16px", color: "#3f8600" }}
//                 prefix="₹"
//               />
//             )}
//           </Card>
//         </Col>
//       </Row>

//       <Table
//         loading={loading}
//         columns={columns}
//         dataSource={billingList}
//         style={{ marginTop: "24px" }}
//         pagination={{
//           current: page,
//           pageSize: 50,
//           total: totalCount,
//           onChange: (current) => {
//             setPage(current);
//           },
//         }}
//         scroll={{ x: "100%" }}
//       />

//       {/* Modal for custom date selection */}
//       <Modal
//         title="Select Date"
//         open={isCalendarModalVisible}
//         onCancel={handleCancelCustomDate}
//         footer={[
//           <Button key="cancel" onClick={handleCancelCustomDate}>
//             Cancel
//           </Button>,
//           <Button key="apply" type="primary" onClick={handleApplyCustomDate}>
//             Apply
//           </Button>,
//         ]}
//       >
//         <DatePicker
//           value={tempCustomDate}
//           onChange={(date) => setTempCustomDate(date)}
//           format="DD-MM-YYYY"
//           style={{ width: "100%" }}
//         />
//       </Modal>
//     </div>
//   );
// }

// export default Billing;


import React, { useEffect, useState, useCallback } from "react";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Row,
  Statistic,
  Table,
  message,
  Spin,
  Input,
  Segmented,
  Badge,
  Select,
  Modal,
  Form,
} from "antd";
import { SearchOutlined } from "@ant-design/icons";
import html2pdf from "html2pdf.js/dist/html2pdf.min.js";
import axios from "axios";
import dayjs from "dayjs";
import { format } from "../../utils/timeProvider";
import { debounce } from "lodash";
import clinicLogo from "../../assest/images/Clinic_avatar.png";
import { toDisplayText } from "../../utils/errorHelper";

function Billing() {
  const [billingList, setBillingList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dateFilterType, setDateFilterType] = useState("Today");
  const [customDate, setCustomDate] = useState(null);
  const [tempCustomDate, setTempCustomDate] = useState(null);
  const [isCalendarModalVisible, setIsCalendarModalVisible] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [debouncedSearchText, setDebouncedSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  const [totalAmount, setTotalAmount] = useState(null);
  const [totalRefundAmount, setTotalRefundAmount] = useState(null);
  const [totalOnlinePaymentAmount, setTotalOnlinePaymentAmount] = useState(null);
  const [totalCashPaymentAmount, setTotalCashPaymentAmount] = useState(null);
  // Add state for individual payment methods
  const [cardPaymentAmount, setCardPaymentAmount] = useState(null);
  const [phonePePaymentAmount, setPhonePePaymentAmount] = useState(null);
  const [gpayPaymentAmount, setGpayPaymentAmount] = useState(null);
  const [clinicName, setClinicName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [address, setAddress] = useState('');
  const [completeBillingList, setCompleteBillingList] = useState([]);
  
  // Filter states
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState();
  const [paymentMethod, setPaymentMethod] = useState("all");
  const [paymentType, setPaymentType] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [isClinic, setIsClinic] = useState(null);
  const [selectedOrigin, setSelectedOrigin] = useState("All");
  
  // Get selectedBranch from local storage
  const selectedBranch = localStorage.getItem('selectedBranch') || '212';
  const localAuthToken = document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  );
  const [token] = useState(localAuthToken);

  // Debounce search text
  const debouncedSearch = useCallback(
    debounce((value) => {
      setDebouncedSearchText(value);
    }, 800),
    []
  );

  // Fetch doctors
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

  // Fetch branch details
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
      const branch = data.find((item) => item.id === parseInt(selectedBranch));
      
      if (branch) {
        setBranchName(branch.branch);
        setClinicName(branch.establishment_name);
        setAddress(branch.owner_details_address.address);
      }
    } catch (error) {
      console.error("Error fetching branches:", error);
      message.error("Failed to fetch branch details.");
    }
  };

  // Function to calculate payment amounts from billing data
  const calculatePaymentAmounts = (data) => {
    let cashAmount = 0;
    let onlineAmount = 0;
    let cardAmount = 0;
    let phonepeAmount = 0;
    let gpayAmount = 0;
    
    data.forEach(item => {
      const amount = item.amount || 0;
      const paymentInstrument = item.payment_instrument?.toLowerCase();
      
      // Categorize payment methods
      if (paymentInstrument === 'cash') {
        cashAmount += amount;
      } else if (paymentInstrument === 'card' || paymentInstrument === 'phonepe' || paymentInstrument === 'gpay') {
        onlineAmount += amount;
        
        // Track individual payment methods
        if (paymentInstrument === 'card') {
          cardAmount += amount;
        } else if (paymentInstrument === 'phonepe') {
          phonepeAmount += amount;
        } else if (paymentInstrument === 'gpay') {
          gpayAmount += amount;
        }
      }
    });
    
    return {
      cashAmount,
      onlineAmount,
      cardAmount,
      phonepeAmount,
      gpayAmount
    };
  };

  // Fetch billing data
  const fetchBilling = (params = {}) => {
    setLoading(true);
    
    // Base URL with branch ID
    let url = `/apiV1/patient-billed-info/?branch=${selectedBranch}`;
    
    // Add date parameter based on filter type
    if (dateFilterType === "Today") {
      // For today, we don't need to add a date parameter
    } else if (dateFilterType === "Custom Date" && customDate) {
      url += `&date=${customDate.format('YYYY-MM-DD')}`;
    }
    
    // Add page parameter
    url += `&page=${params.page || 1}`;
    
    // Add search parameter if provided
    if (params.search) {
      url += `&search=${params.search}`;
    }
    
    // Add filter parameters
    if (params.doctor) {
      url += `&doctor=${params.doctor}`;
    }
    
    if (params.payment_instrument && params.payment_instrument !== "all") {
      url += `&payment_instrument=${params.payment_instrument}`;
    }
    
    if (params.is_refund !== null) {
      url += `&is_refund=${params.is_refund}`;
    }
    
    if (params.payment_status) {
      url += `&payment_status=${params.payment_status}`;
    }
    
    if (params.is_clinic !== null) {
      url += `&is_clinic=${params.is_clinic}`;
    }
    
    axios
      .get(url)
      .then((res) => {
        const billingData = res?.data?.results || [];
        setBillingList(billingData);
        setTotalCount(res?.data?.count);
        setTotalAmount(res?.data?.total_amount);
        setTotalRefundAmount(res?.data?.refunded_amount);
        
        // Calculate payment amounts based on payment_instrument
        const paymentAmounts = calculatePaymentAmounts(billingData);
        setTotalCashPaymentAmount(paymentAmounts.cashAmount);
        setTotalOnlinePaymentAmount(paymentAmounts.onlineAmount);
        setCardPaymentAmount(paymentAmounts.cardAmount);
        setPhonePePaymentAmount(paymentAmounts.phonepeAmount);
        setGpayPaymentAmount(paymentAmounts.gpayAmount);
        
        // If fetching all pages for PDF
        if (params.fetchAll) {
          setCompleteBillingList(res?.data?.results);
        }
      })
      .catch((error) => {
        console.log(error);
        message.error("Failed to fetch billing data");
      })
      .finally(() => setLoading(false));
  };

  // Fetch all pages for PDF
  const fetchAllBillingData = async () => {
    let allData = [];
    let currentPage = 1;
    let totalPages = 1;
    
    while (currentPage <= totalPages) {
      let url = `/apiV1/patient-billed-info/?branch=${selectedBranch}`;
      
      if (dateFilterType === "Custom Date" && customDate) {
        url += `&date=${customDate.format('YYYY-MM-DD')}`;
      }
      
      url += `&page=${currentPage}`;
      
      // Add filter parameters
      if (selectedDoctor) {
        url += `&doctor=${selectedDoctor}`;
      }
      
      if (paymentMethod && paymentMethod !== "all") {
        url += `&payment_instrument=${paymentMethod}`;
      }
      
      if (paymentType !== null) {
        url += `&is_refund=${paymentType}`;
      }
      
      if (paymentStatus) {
        url += `&payment_status=${paymentStatus}`;
      }
      
      if (isClinic !== null) {
        url += `&is_clinic=${isClinic}`;
      }
      
      try {
        const response = await axios.get(url);
        allData = [...allData, ...response.data.results];
        totalPages = response.data.total_pages;
        currentPage++;
      } catch (error) {
        console.error("Error fetching all billing data:", error);
        message.error("Failed to fetch all billing data");
        break;
      }
    }
    
    return allData;
  };

  // Handle date filter type change
  const handleDateFilterTypeChange = (value) => {
    if (value === "Custom Date") {
      setIsCalendarModalVisible(true);
      setTempCustomDate(customDate || dayjs());
    } else {
      setDateFilterType(value);
      setCustomDate(null);
      setPage(1);
    }
  };

  // Handle apply custom date
  const handleApplyCustomDate = () => {
    setCustomDate(tempCustomDate);
    setDateFilterType("Custom Date");
    setIsCalendarModalVisible(false);
    setPage(1);
  };

  // Handle cancel custom date
  const handleCancelCustomDate = () => {
    setIsCalendarModalVisible(false);
    // If we were already on Custom Date, keep current date
    // Otherwise, reset to Today
    if (dateFilterType !== "Custom Date") {
      setDateFilterType("Today");
    }
  };

  // Handle search change
  const handleSearchChange = (e) => {
    setSearchText(e.target.value);
    debouncedSearch(e.target.value);
    setPage(1);
  };

  // Handle payment type change
  const handlePaymentTypeChange = (value) => {
    if (value === "Refunds") {
      setPaymentType(true);
    } else if (value === "Payments") {
      setPaymentType(false);
    } else {
      setPaymentType(null);
    }
    setPage(1);
  };

  // Handle payment status change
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
    setPage(1);
  };

  // Handle segmented change for appointment type
  const handleSegmentedChange = (value) => {
    setSelectedOrigin(value);
    if (value === "Patient-to-clinic") {
      setIsClinic(true);
    } else if (value === "Patient-to-Welldone-to-clinic") {
      setIsClinic(false);
    } else {
      setIsClinic(null);
    }
    setPage(1);
  };

  // Table columns
  const columns = [
    {
      title: "Appointment No.",
      key: "appointment_no",
      dataIndex: "appointment_no",
      width: "auto",
      render: (text) => (
        <div className="text-center" style={{ whiteSpace: "nowrap" }}>
          {toDisplayText(text)}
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
        <div style={{ whiteSpace: "nowrap" }}>{toDisplayText(text)}</div>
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
          return <span>{toDisplayText(text)}</span>;
        }
      },
    },
    {
      title: "Payment Method",
      key: "payment_instrument",
      dataIndex: "payment_instrument",
      render: (text) => {
        if (!text) {
          return <span>N/A</span>;
        }

        try {
          if (typeof text !== "string") {
            return <span style={{ textTransform: "capitalize" }}>{toDisplayText(text)}</span>;
          }
          const parsed = JSON.parse(text.replace(/'/g, '"'));
          if (typeof parsed === "object" && parsed !== null && Object.keys(parsed).length === 1) {
            const value = Object.values(parsed)[0];
            return <span style={{ textTransform: "capitalize" }}>{toDisplayText(value)}</span>;
          }
        } catch (error) {
          // If parsing fails, it's a plain string
        }

        // Add badge for online payment methods
        const normalizedText = String(toDisplayText(text, "")).toLowerCase();
        const isOnlinePayment = ['card', 'phonepe', 'gpay'].includes(normalizedText);
        return (
          <span>
            {isOnlinePayment && (
              <Badge 
                count="Online" 
                size="small" 
                style={{ backgroundColor: "#52c41a", marginRight: 8 }} 
              />
            )}
            <span style={{ textTransform: "capitalize" }}>{toDisplayText(text)}</span>
          </span>
        );
      },
    },
    {
      title: "Status",
      key: "payment_status",
      dataIndex: "payment_status",
      render: (text) => {
        const safeText = String(toDisplayText(text, "unknown"));
        let color;
        switch (safeText.toLowerCase()) {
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
          <span style={{ textTransform: "capitalize", color }}>{safeText}</span>
        );
      },
    },
  ];

  // Download PDF
  const downloadPDF = async () => {
    if (!completeBillingList.length) {
      const allData = await fetchAllBillingData();
      setCompleteBillingList(allData);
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

    // Add report details
    const reportDetails = document.createElement("div");
    reportDetails.style.marginTop = "20px";
    reportDetails.style.fontSize = "13px";
    reportDetails.innerHTML = `
    <h4 style="color: #003366;">Report Details</h4>
    <p>Date: ${format("DD-MM-YYYY")}</p>
    <p>Time: ${format("hh:mm A")}</p>
    <p>Transaction Date: ${dateFilterType === "Today" ? "Today" : (customDate ? customDate.format("DD-MM-YYYY") : "N/A")}</p>
    <p>Net Total Amount: Rs. ${totalAmount || 0}</p>
    <p>Online Amount: Rs. ${totalOnlinePaymentAmount || 0}</p>
    <p>Cash Amount: Rs. ${totalCashPaymentAmount || 0}</p>
    <p>Card Amount: Rs. ${cardPaymentAmount || 0}</p>
    <p>PhonePe Amount: Rs. ${phonePePaymentAmount || 0}</p>
    <p>Gpay Amount: Rs. ${gpayPaymentAmount || 0}</p>
    <p>Refund Amount: Rs. ${totalRefundAmount || 0}</p>
  `;
    pdfContent.appendChild(reportDetails);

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

    const dataToUse = completeBillingList.length ? completeBillingList : billingList;
    const sortedBillingList = [...dataToUse].sort((a, b) => {
      return new Date(a.created_at) - new Date(b.created_at);
    });

    const tableRows = sortedBillingList
      .map((item) => {
        const paymentInstrument = item.payment_instrument || "N/A";
        const isOnlinePayment = ['card', 'phonepe', 'gpay'].includes(paymentInstrument.toLowerCase());
        const paymentMethodDisplay = isOnlinePayment ? `${paymentInstrument} (Online)` : paymentInstrument;
        
        return `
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
          <td style="border: 1px solid #ddd; padding: 8px;">${paymentMethodDisplay}</td>
          <td style="border: 1px solid #ddd; padding: 8px;">${item.payment_status || "N/A"}</td>
        </tr>
      `;
      })
      .join("");
    const tableFooter = `
      </tbody>
    </table>
  `;
    pdfContent.innerHTML += tableHeader + tableRows + tableFooter;

    const options = {
      margin: 1,
      filename: `Billing_${dateFilterType === "Today" ? "Today" : (customDate ? customDate.format("DD-MM-YYYY") : format("DD-MM-YYYY"))}.pdf`,
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait", encoding: "UTF-8" },
    };

    html2pdf().set(options).from(pdfContent).save();
  };

  // Fetch data on component mount and when dependencies change
  useEffect(() => {
    fetchDoctors({ roles: "4,7" });
    fetchBranches();
  }, []);

  useEffect(() => {
    const params = {
      page: page,
      doctor: selectedDoctor,
      payment_instrument: paymentMethod,
      is_refund: paymentType,
      payment_status: paymentStatus,
      is_clinic: isClinic,
    };
    
    // Add search parameter if provided
    if (debouncedSearchText) {
      params.search = debouncedSearchText;
    }
    
    fetchBilling(params);
  }, [dateFilterType, customDate, debouncedSearchText, page, selectedDoctor, paymentMethod, paymentType, paymentStatus, isClinic]);

  // Determine the display value for the Select component
  const getSelectDisplayValue = () => {
    if (dateFilterType === "Custom Date" && customDate) {
      return customDate.format("DD-MM-YYYY");
    }
    return dateFilterType;
  };

  return (
    <div style={{ padding: "24px" }}>
      <div className="d-flex justify-content-between flex-wrap align-items-center mb-4">
        <p className="th-16 th-fw-600 m-0">Transactions</p>
        <div className="d-flex align-items-center">
          <Input
            placeholder="Search by Appointment No."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={handleSearchChange}
            allowClear
            style={{ marginRight: "16px", width: "250px" }}
          />
          <Button
            type="primary"
            onClick={downloadPDF}
          >
            Download PDF
          </Button>
        </div>
      </div>
      
      <Form layout="vertical">
        <Row gutter={[16]} className="d-flex align-items-center mb-4">
          <Col xs={24} sm={12} md={6}>
            <Form.Item label={"Date Filter"}>
              <div className="d-flex align-items-center">
                <Select
                  value={getSelectDisplayValue()}
                  onChange={handleDateFilterTypeChange}
                  style={{ width: "100%" }}
                >
                  <Select.Option value="Today">Today</Select.Option>
                  <Select.Option value="Custom Date">Custom Date</Select.Option>
                </Select>
              </div>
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
                style={{ width: "100%" }}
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
        </Row>
        
        <Row gutter={[16]} className="d-flex align-items-center mb-4">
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
                title="Card Payment Amount"
                value={cardPaymentAmount ?? 0}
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
                title="PhonePe Payment Amount"
                value={phonePePaymentAmount ?? 0}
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
                title="Gpay Payment Amount"
                value={gpayPaymentAmount ?? 0}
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
          },
        }}
        scroll={{ x: "100%" }}
      />

      {/* Modal for custom date selection */}
      <Modal
        title="Select Date"
        open={isCalendarModalVisible}
        onCancel={handleCancelCustomDate}
        footer={[
          <Button key="cancel" onClick={handleCancelCustomDate}>
            Cancel
          </Button>,
          <Button key="apply" type="primary" onClick={handleApplyCustomDate}>
            Apply
          </Button>,
        ]}
      >
        <DatePicker
          value={tempCustomDate}
          onChange={(date) => setTempCustomDate(date)}
          format="DD-MM-YYYY"
          style={{ width: "100%" }}
        />
      </Modal>
    </div>
  );
}

export default Billing;
