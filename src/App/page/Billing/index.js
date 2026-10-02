// // import React, {
// //   useCallback,
// //   useEffect,
// //   useMemo,
// //   useState,
// // } from "react";

// // import {
// //   Layout,
// //   Input,
// //   Button,
// //   Select,
// //   Card,
// //   Statistic,
// //   Table,
// //   Typography,
// //   Empty,
// //   Space,
// //   message,
// //   Tag,
// //   DatePicker,
// //   Dropdown,
// //   Pagination,
// // } from "antd";

// // import {
// //   SearchOutlined,
// //   FilePdfOutlined,
// //   FileTextOutlined,
// //   FileExcelOutlined,
// //   ReloadOutlined,
// //   DownOutlined,
// //   CalendarOutlined,
// //   UserOutlined,
// //   MedicineBoxOutlined,
// //   WalletOutlined,
// //   CreditCardOutlined,
// //   BankOutlined,
// //   DownloadOutlined,
// //   CheckCircleFilled,
// //   ClockCircleFilled,
// //   CloseCircleFilled,
// //   UndoOutlined,
// //   MoreOutlined,
// // } from "@ant-design/icons";

// // import axios from "axios";
// // import dayjs from "dayjs";
// // import jsPDF from "jspdf";
// // import autoTable from "jspdf-autotable";

// // import { useData } from "../../../context/data-context";
// // import { registerUnicodeFont } from "./pdfFonts";

// // import "./Index.css";

// // const { Content } = Layout;
// // const { Text, Title } = Typography;
// // // const { RangePicker } = DatePicker;

// // /* =========================================================
// //    HELPERS
// // ========================================================= */

// // const toNumber = (value) => {
// //   const parsed = Number(value);
// //   return Number.isFinite(parsed) ? parsed : 0;
// // };

// // const pickFirstValue = (record, keys = []) => {
// //   for (const key of keys) {
// //     const value = record?.[key];

// //     if (
// //       value !== undefined &&
// //       value !== null &&
// //       value !== ""
// //     ) {
// //       return value;
// //     }
// //   }

// //   return null;
// // };

// // const formatCurrency = (value) => {
// //   return `₹${toNumber(value).toLocaleString("en-IN", {
// //     minimumFractionDigits: 0,
// //     maximumFractionDigits: 2,
// //   })}`;
// // };

// // const formatCurrencyForPdf = (value) => {
// //   return `Rs. ${toNumber(value).toFixed(2)}`;
// // };

// // const pdfText = (value, fallback = "—") => {
// //   if (
// //     value === undefined ||
// //     value === null ||
// //     value === ""
// //   ) {
// //     return fallback;
// //   }

// //   return String(value);
// // };

// // /*
// //  * Combines the transaction date with the actual
// //  * appointment time.
// //  *
// //  * Example:
// //  * 2026-09-17 + 14:30:00
// //  * becomes
// //  * 2026-09-17 14:30:00
// //  */
// // const combineDateAndTime = (
// //   dateValue,
// //   timeValue
// // ) => {
// //   if (!dateValue) {
// //     return null;
// //   }

// //   if (!timeValue) {
// //     return dateValue;
// //   }

// //   const dateText = String(dateValue).trim();
// //   const timeText = String(timeValue).trim();

// //   const parsed = dayjs(
// //     `${dateText}T${timeText}`
// //   );

// //   return parsed.isValid()
// //     ? parsed.format(
// //         "YYYY-MM-DD HH:mm:ss"
// //       )
// //     : dateValue;
// // };

// // /* =========================================================
// //    STATUS
// // ========================================================= */

// // const statusColorMap = {
// //   completed: "success",
// //   paid: "success",
// //   success: "success",
// //   refunded: "refund",
// //   refund: "refund",
// //   reverted: "refund",
// //   rollback: "refund",
// //   failed: "failed",
// //   cancelled: "failed",
// //   pending: "pending",
// //   processing: "processing",
// // };

// // const normalizeStatus = (record) => {
// //   const rawStatus = String(
// //     pickFirstValue(record, [
// //       "transaction_status",
// //       "status",
// //       "payment_status",
// //       "refund_status",
// //       "appointment_status",
// //     ]) || ""
// //   ).toLowerCase();

// //   if (
// //     record?.is_refund ||
// //     record?.is_reverted ||
// //     rawStatus.includes("refund") ||
// //     rawStatus.includes("revert")
// //   ) {
// //     return "Refunded";
// //   }

// //   if (
// //     rawStatus.includes("success") ||
// //     rawStatus.includes("complete") ||
// //     rawStatus.includes("paid")
// //   ) {
// //     return "Completed";
// //   }

// //   if (rawStatus.includes("cancel")) {
// //     return "Cancelled";
// //   }

// //   if (
// //     rawStatus.includes("pending") ||
// //     rawStatus.includes("process")
// //   ) {
// //     return "Pending";
// //   }

// //   if (rawStatus.includes("fail")) {
// //     return "Failed";
// //   }

// //   return rawStatus
// //     ? rawStatus.charAt(0).toUpperCase() +
// //         rawStatus.slice(1)
// //     : "Completed";
// // };

// // /* =========================================================
// //    TRANSACTION TYPE
// // ========================================================= */

// // const normalizeType = (record) => {
// //   const explicitType = String(
// //     pickFirstValue(record, [
// //       "transaction_type",
// //       "type",
// //       "payment_type",
// //     ]) || ""
// //   ).toLowerCase();

// //   if (
// //     record?.is_subscription ||
// //     explicitType.includes("subscription")
// //   ) {
// //     return "Subscription";
// //   }

// //   if (
// //     record?.is_refund ||
// //     record?.is_reverted ||
// //     explicitType.includes("refund") ||
// //     explicitType.includes("revert")
// //   ) {
// //     return "Refund";
// //   }

// //   return "Payment";
// // };

// // /* =========================================================
// //    PAYMENT METHOD
// // ========================================================= */

// // const normalizePaymentMethod = (record) => {
// //   const rawMethod = pickFirstValue(record, [
// //     "payment_method",
// //     "paymentMethod",
// //     "mode_of_payment",
// //     "payment_mode",
// //   ]);

// //   if (!rawMethod) {
// //     return "Not specified";
// //   }

// //   return String(rawMethod)
// //     .replace(/_/g, " ")
// //     .replace(/\b\w/g, (char) =>
// //       char.toUpperCase()
// //     );
// // };

// // /* =========================================================
// //    AMOUNT
// // ========================================================= */

// // const normalizeAmount = (
// //   record,
// //   normalizedType
// // ) => {
// //   if (normalizedType === "Refund") {
// //     return toNumber(
// //       pickFirstValue(record, [
// //         "refund",
// //         "refund_amount",
// //         "refunded_amount",
// //         "amount",
// //         "net_amount",
// //         "total",
// //       ])
// //     );
// //   }

// //   return toNumber(
// //     pickFirstValue(record, [
// //       "net_amount",
// //       "paid_amount",
// //       "amount",
// //       "total",
// //       "charge",
// //     ])
// //   );
// // };

// // /* =========================================================
// //    PAYMENT METHOD CLASSIFICATION
// // ========================================================= */

// // const isOnlineMethod = (methodLabel) => {
// //   const method = String(
// //     methodLabel || ""
// //   ).toLowerCase();

// //   return (
// //     method.includes("phonepe") ||
// //     method.includes("gpay") ||
// //     method.includes("google pay") ||
// //     method.includes("upi") ||
// //     method.includes("card") ||
// //     method.includes("online") ||
// //     method.includes("net banking") ||
// //     method.includes("netbanking")
// //   );
// // };

// // /* =========================================================
// //    NORMALIZE TRANSACTION
// // ========================================================= */

// // const normalizeTransaction = (
// //   record,
// //   index,
// //   appointmentMap = {}
// // ) => {
// //   const type = normalizeType(record);
// //   const status = normalizeStatus(record);

// //   const amount = normalizeAmount(
// //     record,
// //     type
// //   );

// //   const orderId = pickFirstValue(record, [
// //     "order_id",
// //     "reference_id",
// //     "transaction_id",
// //     "appointment_or_order_id",
// //     "id",
// //   ]);

// //   const dateValue = pickFirstValue(record, [
// //     "date",
// //     "appointment_date",
// //     "appointmentDate",
// //     "created_at",
// //     "updated_at",
// //     "transaction_date",
// //   ]);

// //   /*
// //    * Find appointment number from transaction.
// //    */
// //   const appointmentNo = pickFirstValue(
// //     record,
// //     [
// //       "appointment_no",
// //       "appointment_number",
// //       "appointmentNo",
// //     ]
// //   );

// //   /*
// //    * Find matching appointment from
// //    * today_appointments.
// //    */
// //   const matchingAppointment =
// //     appointmentNo
// //       ? appointmentMap[appointmentNo]
// //       : null;

// //   /*
// //    * Get actual appointment time.
// //    */
// //   const appointmentTime = pickFirstValue(
// //     matchingAppointment,
// //     [
// //       "appointment_time",
// //       "appointmentTime",
// //       "time",
// //       "start_time",
// //       "startTime",
// //     ]
// //   );

// //   /*
// //    * Combine date and appointment time.
// //    */
// //   const normalizedDateTime =
// //     combineDateAndTime(
// //       dateValue,
// //       appointmentTime
// //     );

// //   return {
// //     ...record,

// //     key:
// //       record?.id ??
// //       `${orderId || "transaction"}-${index}`,

// //     normalizedType: type,
// //     normalizedStatus: status,
// //     normalizedAmount: amount,

// //     /*
// //      * This now contains date + actual time
// //      * whenever appointment time is available.
// //      */
// //     normalizedDate: normalizedDateTime,

// //     normalizedReference:
// //       pickFirstValue(record, [
// //         "reference_id",
// //         "referenceId",
// //       ]) ||
// //       orderId ||
// //       "—",

// //     normalizedTransactionId:
// //       pickFirstValue(record, [
// //         "transaction_id",
// //         "transactionId",
// //         "txn_id",
// //         "txnId",
// //       ]) || "—",

// //     normalizedOrderId:
// //       pickFirstValue(record, [
// //         "order_id",
// //         "orderId",
// //       ]) || "—",

// //     normalizedAppointmentNo:
// //       pickFirstValue(record, [
// //         "appointment_no",
// //         "appointment_number",
// //         "appointmentNo",
// //       ]) || "—",

// //     normalizedAppointmentMode:
// //       pickFirstValue(record, [
// //         "appointment_mode",
// //         "appointmentMode",
// //         "mode_of_appointment",
// //       ]) || "—",

// //     normalizedDoctorName:
// //       pickFirstValue(record, [
// //         "doctor_name",
// //         "doctorName",
// //         "doctor",
// //       ]) || "—",

// //     normalizedPatientName:
// //       pickFirstValue(record, [
// //         "patient_name",
// //         "patientName",
// //         "patient",
// //         "name",
// //       ]) || "—",

// //     /*
// //      * patient_number added because this is
// //      * the field coming from your API.
// //      */
// //     normalizedPatientNumber:
// //       pickFirstValue(record, [
// //         "patient_number",
// //         "patientNumber",
// //         "patient_phone",
// //         "phone",
// //         "mobile",
// //       ]) || "—",

// //     normalizedService:
// //       pickFirstValue(record, [
// //         "service",
// //         "service_name",
// //         "serviceName",
// //         "service_type",
// //       ]) || "General Consultation",

// //     normalizedAppointmentType:
// //       pickFirstValue(record, [
// //         "appointment_type",
// //         "appointmentType",
// //       ]) || "—",

// //     normalizedPaymentMethod:
// //       normalizePaymentMethod(record),
// //   };
// // };

// // /* =========================================================
// //    DATE FILTERS
// // ========================================================= */

// // const dateFilterOptions = [
// //   {
// //     value: "today",
// //     label: "Today",
// //   },
// //   {
// //     value: "custom",
// //     label: "Custom Date",
// //   },
// // ];

// // /* =========================================================
// //    STATUS ICON
// // ========================================================= */

// // const getStatusIcon = (status) => {
// //   const normalized = String(
// //     status || ""
// //   ).toLowerCase();

// //   if (normalized === "completed") {
// //     return <CheckCircleFilled />;
// //   }

// //   if (normalized === "pending") {
// //     return <ClockCircleFilled />;
// //   }

// //   if (
// //     normalized === "failed" ||
// //     normalized === "cancelled"
// //   ) {
// //     return <CloseCircleFilled />;
// //   }

// //   if (
// //     normalized === "refunded" ||
// //     normalized === "refund"
// //   ) {
// //     return <UndoOutlined />;
// //   }

// //   return null;
// // };

// // /* =========================================================
// //    STAT CARD
// // ========================================================= */

// // const StatCard = ({
// //   title,
// //   value,
// //   icon,
// //   highlighted = false,
// //   subtitle,
// // }) => {
// //   return (
// //     <Card
// //       className={`transaction-stat-card ${
// //         highlighted
// //           ? "transaction-stat-card-highlighted"
// //           : ""
// //       }`}
// //       bordered={false}
// //     >
// //       <div className="stat-card-content">
// //         <div className="stat-card-top">
// //           <span className="stat-card-title">
// //             {icon}
// //             {title}
// //           </span>
// //         </div>

// //         <div className="stat-card-value">
// //           <Statistic
// //             value={value}
// //             prefix="₹"
// //             precision={0}
// //             valueStyle={{
// //               color: highlighted
// //                 ? "#ffffff"
// //                 : "#143a5d",
// //             }}
// //           />
// //         </div>

// //         {subtitle && (
// //           <div className="stat-card-subtitle">
// //             {subtitle}
// //           </div>
// //         )}
// //       </div>
// //     </Card>
// //   );
// // };

// // /* =========================================================
// //    DYNAMIC TABLE HEADERS
// //    ---------------------------------------------------------
// //    Backend can send `table_headers` in the dashboard API.
// //    If it is not available, these defaults are used so the
// //    table continues to work without breaking the UI.
// // ========================================================= */

// // const DEFAULT_TABLE_HEADERS = {
// //   payment: "PAYMENT",
// //   dateTime: "DATE & TIME",
// //   amount: "AMOUNT",
// //   status: "STATUS",
// //   doctor: "DOCTOR",
// //   serviceType: "SERVICE TYPE",
// //   paymentMode: "PAYMENT MODE",
// //   action: "ACTION",
// // };

// // const normalizeTableHeaders = (headers) => {
// //   if (!headers) {
// //     return DEFAULT_TABLE_HEADERS;
// //   }

// //   // Supports an object returned by the API.
// //   if (!Array.isArray(headers) && typeof headers === "object") {
// //     return {
// //       ...DEFAULT_TABLE_HEADERS,
// //       payment:
// //         headers.payment ??
// //         headers.payment_header ??
// //         headers.paymentHeader ??
// //         DEFAULT_TABLE_HEADERS.payment,
// //       dateTime:
// //         headers.dateTime ??
// //         headers.date_time ??
// //         headers.date_time_header ??
// //         headers.dateTimeHeader ??
// //         DEFAULT_TABLE_HEADERS.dateTime,
// //       amount:
// //         headers.amount ??
// //         headers.amount_header ??
// //         headers.amountHeader ??
// //         DEFAULT_TABLE_HEADERS.amount,
// //       status:
// //         headers.status ??
// //         headers.status_header ??
// //         headers.statusHeader ??
// //         DEFAULT_TABLE_HEADERS.status,
// //       doctor:
// //         headers.doctor ??
// //         headers.doctor_header ??
// //         headers.doctorHeader ??
// //         DEFAULT_TABLE_HEADERS.doctor,
// //       serviceType:
// //         headers.serviceType ??
// //         headers.service_type ??
// //         headers.service_type_header ??
// //         headers.serviceTypeHeader ??
// //         DEFAULT_TABLE_HEADERS.serviceType,
// //       paymentMode:
// //         headers.paymentMode ??
// //         headers.payment_mode ??
// //         headers.payment_mode_header ??
// //         headers.paymentModeHeader ??
// //         DEFAULT_TABLE_HEADERS.paymentMode,
// //       action:
// //         headers.action ??
// //         headers.action_header ??
// //         headers.actionHeader ??
// //         DEFAULT_TABLE_HEADERS.action,
// //     };
// //   }

// //   // Also supports an array such as:
// //   // [{ key: "payment", label: "PAYMENT" }, ...]
// //   if (Array.isArray(headers)) {
// //     const result = { ...DEFAULT_TABLE_HEADERS };

// //     headers.forEach((item) => {
// //       if (!item || typeof item !== "object") {
// //         return;
// //       }

// //       const key = String(
// //         item.key ?? item.name ?? item.id ?? ""
// //       );

// //       const label =
// //         item.label ??
// //         item.title ??
// //         item.value;

// //       if (!label) {
// //         return;
// //       }

// //       const normalizedKey = key
// //         .replace(/[-\s]/g, "_")
// //         .toLowerCase();

// //       const keyMap = {
// //         payment: "payment",
// //         date: "dateTime",
// //         date_time: "dateTime",
// //         datetime: "dateTime",
// //         amount: "amount",
// //         status: "status",
// //         doctor: "doctor",
// //         service: "serviceType",
// //         service_type: "serviceType",
// //         payment_mode: "paymentMode",
// //         paymentmode: "paymentMode",
// //         action: "action",
// //       };

// //       if (keyMap[normalizedKey]) {
// //         result[keyMap[normalizedKey]] = String(label);
// //       }
// //     });

// //     return result;
// //   }

// //   return DEFAULT_TABLE_HEADERS;
// // };

// // /* =========================================================
// //    BILLING COMPONENT
// // ========================================================= */

// // export default function Billing() {
// //   const dataValue = useData();

// //   const storedData =
// //     dataValue?.dataState || {};

// //   const [transactions, setTransactions] =
// //     useState([]);

// //     const [doctorOptions, setDoctorOptions] =
// //   useState([]);

// //   const [loading, setLoading] =
// //     useState(false);
// // const [dateFilter, setDateFilter] =
// //   useState("today");

// //  const [customDate, setCustomDate] =
// //   useState(null);

// //   const [doctor, setDoctor] =
// //     useState(undefined);

// //   const [tableHeaders, setTableHeaders] =
// //     useState(DEFAULT_TABLE_HEADERS);

// //     const [pageHeader, setPageHeader] =
// //   useState({
// //     title: "Transactions",
// //     subtitle:
// //       "Track payments, refunds, and settlement status across all appointments",
// //   });
   

// //   const [paymentMethod, setPaymentMethod] =
// //     useState("All");

// //   const [transactionType, setTransactionType] =
// //     useState("All");

// //   const [appointmentStatus, setAppointmentStatus] =
// //     useState("All");

// //   const [appointmentType, setAppointmentType] =
// //     useState("All");

// //   const [searchValue, setSearchValue] =
// //     useState("");

// //   const [currentPage, setCurrentPage] =
// //     useState(1);

// //   const [pageSize, setPageSize] =
// //     useState(10);

// //   const [totalTransactions, setTotalTransactions] =
// //     useState(0);

// //   /* =======================================================
// //      DOCTOR OPTIONS
// //      ---------------------------------------------------
// //      Dynamically derived from the loaded transactions
// //      instead of a hardcoded list, so any doctor present
// //      in the data shows up automatically as a filter
// //      option.
// //   ======================================================= */


// //   /* =======================================================
// //      BRANCH / DOCTOR
// //   ======================================================= */

// //   const selectedBranch =
// //     storedData?.selectedBranch ||
// //     JSON.parse(
// //       localStorage.getItem(
// //         "selectedBranch"
// //       ) || "null"
// //     ) ||
// //     JSON.parse(
// //       localStorage.getItem(
// //         "selectedBranchDetails"
// //       ) || "null"
// //     )?.id ||
// //     JSON.parse(
// //       localStorage.getItem(
// //         "selectedBranchDetails"
// //       ) || "null"
// //     )?.branch;

// //   const selectedDoctor =
// //     storedData?.selectedDoctor ||
// //     JSON.parse(
// //       localStorage.getItem(
// //         "selectedDoctor"
// //       ) || "null"
// //     );
// // useEffect(() => {
// //   if (
// //     selectedDoctor !== undefined &&
// //     selectedDoctor !== null
// //   ) {
// //     setDoctor(selectedDoctor);
// //   }
// // }, [selectedDoctor]);
  
// //   /* =======================================================
// //      FETCH TRANSACTIONS
// //   ======================================================= */

// //  const fetchTransactions = useCallback(async () => {
// //   setLoading(true);

// //   try {
// //     const params = {
// //       ...(selectedBranch
// //         ? {
// //             branch: selectedBranch,
// //           }
// //         : {}),

// //       ...(selectedDoctor
// //         ? {
// //             doctor: selectedDoctor,
// //           }
// //         : {}),
// //     };

// //     let allPaymentOverview = [];
// //     let totalCount = 0;

// //     // =====================================================
// //     // NORMAL / TODAY VIEW
// //     // Keep normal API pagination
// //     // =====================================================

// //     if (dateFilter !== "custom") {
// //       const response = await axios.get(
// //         "/apiV1/dashboard/",
// //         {
// //           params: {
// //             ...params,
// //             payment_page: currentPage,
// //             payment_page_size: pageSize,
// //           },
// //         }
// //       );

// //       allPaymentOverview =
// //         response?.data?.payment_over_view || [];

// //       const paymentPagination =
// //         response?.data?.payment_pagination || {};

// //       totalCount = Number(
// //         paymentPagination.total_count || 0
// //       );

// //       // Keep all your existing response handling here
// //       const apiPageHeader =
// //         response?.data?.page_header ??
// //         response?.data?.pageHeader ??
// //         response?.data?.page_header_data ??
// //         null;

// //       if (apiPageHeader) {
// //         setPageHeader({
// //           title:
// //             apiPageHeader.title ??
// //             apiPageHeader.heading ??
// //             "Transactions",

// //           subtitle:
// //             apiPageHeader.subtitle ??
// //             apiPageHeader.description ??
// //             "Track payments, refunds, and settlement status across all appointments",
// //         });
// //       }

// //       const apiTableHeaders =
// //         response?.data?.table_headers ??
// //         response?.data?.tableHeaders ??
// //         response?.data?.headers ??
// //         null;

// //       if (apiTableHeaders) {
// //         setTableHeaders(
// //           normalizeTableHeaders(apiTableHeaders)
// //         );
// //       } else {
// //         setTableHeaders(
// //           DEFAULT_TABLE_HEADERS
// //         );
// //       }

// //       const apiDoctorId =
// //         response?.data?.doctor_id;

// //       const apiDoctorName =
// //         response?.data?.doctor_name;

// //       if (
// //         apiDoctorId !== undefined &&
// //         apiDoctorId !== null &&
// //         apiDoctorName
// //       ) {
// //         setDoctorOptions([
// //           {
// //             value: apiDoctorId,
// //             label: String(
// //               apiDoctorName
// //             ).replace(
// //               /^dr\.\s*/i,
// //               ""
// //             ),
// //           },
// //         ]);
// //       }

// //       // Today's appointments
// //       const todayAppointments =
// //         response?.data?.today_appointments || [];

// //       const appointmentMap =
// //         Array.isArray(todayAppointments)
// //           ? todayAppointments.reduce(
// //               (map, appointment) => {
// //                 const appointmentNo =
// //                   pickFirstValue(
// //                     appointment,
// //                     [
// //                       "appointment_no",
// //                       "appointment_number",
// //                       "appointmentNo",
// //                     ]
// //                   );

// //                 if (appointmentNo) {
// //                   map[appointmentNo] =
// //                     appointment;
// //                 }

// //                 return map;
// //               },
// //               {}
// //             )
// //           : {};

// //       const normalizedTransactions =
// //         Array.isArray(allPaymentOverview)
// //           ? allPaymentOverview.map(
// //               (record, index) =>
// //                 normalizeTransaction(
// //                   record,
// //                   index,
// //                   appointmentMap
// //                 )
// //             )
// //           : [];

// //       setTransactions(
// //         normalizedTransactions
// //       );

// //       setTotalTransactions(totalCount);

// //       return;
// //     }

// //     // =====================================================
// //     // CUSTOM DATE VIEW
// //     // Fetch ALL API pages
// //     // =====================================================

// //     const firstResponse = await axios.get(
// //       "/apiV1/dashboard/",
// //       {
// //         params: {
// //           ...params,
// //           payment_page: 1,
// //           payment_page_size: 50,
// //         },
// //       }
// //     );

// //     const firstData =
// //       firstResponse?.data || {};

// //     const firstPageTransactions =
// //       firstData?.payment_over_view || [];

// //     const paymentPagination =
// //       firstData?.payment_pagination || {};

// //     totalCount = Number(
// //       paymentPagination.total_count || 0
// //     );

// //     allPaymentOverview = [
// //       ...firstPageTransactions,
// //     ];

// //     // How many pages are required?
// //     const totalPages =
// //       Math.ceil(totalCount / 50);

// //     // Fetch remaining pages
// //     for (
// //       let page = 2;
// //       page <= totalPages;
// //       page++
// //     ) {
// //       const pageResponse =
// //         await axios.get(
// //           "/apiV1/dashboard/",
// //           {
// //             params: {
// //               ...params,
// //               payment_page: page,
// //               payment_page_size: 50,
// //             },
// //           }
// //         );

// //       const pageTransactions =
// //         pageResponse?.data
// //           ?.payment_over_view || [];

// //       allPaymentOverview.push(
// //         ...pageTransactions
// //       );
// //     }

// //     // =====================================================
// //     // Process all transactions
// //     // =====================================================

// //     const todayAppointments =
// //       firstData?.today_appointments || [];

// //     const appointmentMap =
// //       Array.isArray(todayAppointments)
// //         ? todayAppointments.reduce(
// //             (map, appointment) => {
// //               const appointmentNo =
// //                 pickFirstValue(
// //                   appointment,
// //                   [
// //                     "appointment_no",
// //                     "appointment_number",
// //                     "appointmentNo",
// //                   ]
// //                 );

// //               if (appointmentNo) {
// //                 map[appointmentNo] =
// //                   appointment;
// //               }

// //               return map;
// //             },
// //             {}
// //           )
// //         : {};

// //     const normalizedTransactions =
// //       Array.isArray(allPaymentOverview)
// //         ? allPaymentOverview.map(
// //             (record, index) =>
// //               normalizeTransaction(
// //                 record,
// //                 index,
// //                 appointmentMap
// //               )
// //           )
// //         : [];

// //     setTransactions(
// //       normalizedTransactions
// //     );

// //     setTotalTransactions(
// //       totalCount
// //     );

// //   } catch (error) {
// //     console.error(
// //       "Failed to load transaction history:",
// //       error
// //     );

// //     message.error(
// //       error?.response?.data?.message ||
// //         "Unable to load payment data. Please try again."
// //     );
// //   } finally {
// //     setLoading(false);
// //   }
// // }, [
// //   selectedBranch,
// //   selectedDoctor,
// //   currentPage,
// //   pageSize,
// //   dateFilter,
// //   customDate,
// // ]);

// //   useEffect(() => {
// //     fetchTransactions();
// //   }, [fetchTransactions]);

// //   useEffect(() => {
// //     const handleVisibilityRefresh =
// //       () => {
// //         if (
// //           document.visibilityState ===
// //           "visible"
// //         ) {
// //           fetchTransactions();
// //         }
// //       };

// //     const handleFocusRefresh = () => {
// //       fetchTransactions();
// //     };

// //     document.addEventListener(
// //       "visibilitychange",
// //       handleVisibilityRefresh
// //     );

// //     window.addEventListener(
// //       "focus",
// //       handleFocusRefresh
// //     );

// //     return () => {
// //       document.removeEventListener(
// //         "visibilitychange",
// //         handleVisibilityRefresh
// //       );

// //       window.removeEventListener(
// //         "focus",
// //         handleFocusRefresh
// //       );
// //     };
// //   }, [fetchTransactions]);

// //   /* =======================================================
// //      DATE FILTER
// //   ======================================================= */
// // const isWithinDateFilter = useCallback(
// //   (dateValue) => {
// //     if (!dateValue) {
// //       return false;
// //     }

// //     const date = dayjs(dateValue);

// //     if (!date.isValid()) {
// //       return false;
// //     }

// //     if (dateFilter === "today") {
// //       return date.isSame(dayjs(), "day");
// //     }

// //     if (dateFilter === "custom") {
// //       if (!customDate) {
// //         return true;
// //       }

// //       return date.isSame(
// //         customDate,
// //         "day"
// //       );
// //     }

// //     return true;
// //   },
// //   [
// //     dateFilter,
// //     customDate,
// //   ]
// // );

// //   /* =======================================================
// //      FILTER TRANSACTIONS
// //   ======================================================= */

// //   const filteredTransactions =
// //     useMemo(() => {
// //       const search =
// //         searchValue
// //           .trim()
// //           .toLowerCase();

// //       return transactions.filter(
// //         (transaction) => {
// //           if (
// //             !isWithinDateFilter(
// //               transaction.normalizedDate
// //             )
// //           ) {
// //             return false;
// //           }

// //           /* Doctor */
        

// //           /* Payment method */
// //           if (
// //             paymentMethod !== "All"
// //           ) {
// //             const method =
// //               String(
// //                 transaction.normalizedPaymentMethod ||
// //                   ""
// //               ).toLowerCase();

// //             if (
// //               !method.includes(
// //                 paymentMethod.toLowerCase()
// //               )
// //             ) {
// //               return false;
// //             }
// //           }

// //           /* Transaction type */
// //           if (
// //             transactionType ===
// //               "Payments" &&
// //             transaction.normalizedType ===
// //               "Refund"
// //           ) {
// //             return false;
// //           }

// //           if (
// //             transactionType ===
// //               "Refunds" &&
// //             transaction.normalizedType !==
// //               "Refund"
// //           ) {
// //             return false;
// //           }

// //           /* Appointment status */
// //           if (
// //             appointmentStatus !==
// //               "All" &&
// //             transaction.normalizedStatus
// //               .toLowerCase() !==
// //               appointmentStatus.toLowerCase()
// //           ) {
// //             return false;
// //           }

// //           /* Appointment type */
// //           if (
// //             appointmentType !==
// //               "All"
// //           ) {
// //             const currentType =
// //               String(
// //                 transaction.normalizedAppointmentType ||
// //                   ""
// //               ).toLowerCase();

// //             const selectedType =
// //               appointmentType.toLowerCase();

// //             if (
// //               !currentType.includes(
// //                 selectedType
// //               )
// //             ) {
// //               return false;
// //             }
// //           }

// //           /* Search */
// //           if (search) {
// //             const haystack = [
// //               transaction.normalizedReference,
// //               transaction.normalizedAppointmentNo,
// //               transaction.normalizedDoctorName,
// //               transaction.normalizedPatientName,
// //               transaction.normalizedPatientNumber,
// //               transaction.normalizedPaymentMethod,
// //               transaction.normalizedType,
// //               transaction.normalizedStatus,
// //               transaction.normalizedService,
// //             ]
// //               .join(" ")
// //               .toLowerCase();

// //             if (
// //               !haystack.includes(search)
// //             ) {
// //               return false;
// //             }
// //           }

// //           return true;
// //         }
// //       );
// //    }, [
// //   transactions,
// //   isWithinDateFilter,
// //   paymentMethod,
// //   transactionType,
// //   appointmentStatus,
// //   appointmentType,
// //   searchValue,
// // ]);

// // useEffect(() => {
// //   setCurrentPage(1);
// // }, [
// //   dateFilter,
// //   customDate,
// //   doctor,
// //   paymentMethod,
// //   transactionType,
// //   appointmentStatus,
// //   appointmentType,
// //   searchValue,
// // ]);

// //   /* =======================================================
// //      TOTALS
// //   ======================================================= */

// //   const totals = useMemo(() => {
// //     return filteredTransactions.reduce(
// //       (acc, transaction) => {
// //         const amount = toNumber(
// //           transaction.normalizedAmount
// //         );

// //         const method = String(
// //           transaction.normalizedPaymentMethod ||
// //             ""
// //         ).toLowerCase();

// //         if (
// //           transaction.normalizedType ===
// //           "Refund"
// //         ) {
// //           acc.refundAmount += amount;
// //           return acc;
// //         }

// //         acc.netAmount += amount;

// //         if (
// //           isOnlineMethod(method)
// //         ) {
// //           acc.onlineAmount += amount;
// //         }

// //         if (
// //           method.includes("cash")
// //         ) {
// //           acc.cashAmount += amount;
// //         }

// //         if (
// //           method.includes("card")
// //         ) {
// //           acc.cardAmount += amount;
// //         }

// //         if (
// //           method.includes("phonepe")
// //         ) {
// //           acc.phonePeAmount += amount;
// //         }

// //         if (
// //           method.includes("gpay") ||
// //           method.includes("google pay")
// //         ) {
// //           acc.gpayAmount += amount;
// //         }

// //         return acc;
// //       },
// //       {
// //         netAmount: 0,
// //         onlineAmount: 0,
// //         refundAmount: 0,
// //         cashAmount: 0,
// //         cardAmount: 0,
// //         phonePeAmount: 0,
// //         gpayAmount: 0,
// //       }
// //     );
// //   }, [filteredTransactions]);

// //   /* =======================================================
// //      PDF DOWNLOAD
// //   ======================================================= */

// //   const handleDownloadPDF =
// //     useCallback(() => {
// //       if (!filteredTransactions.length) {
// //         message.warning(
// //           "No data available to export."
// //         );
// //         return;
// //       }

// //       try {
// //         const doc = new jsPDF({
// //           orientation: "landscape",
// //           unit: "mm",
// //           format: "a4",
// //         });

// //         // Embed a Unicode font (Noto Sans Devanagari) so
// //         // Hindi / non-Latin patient, doctor, service names
// //         // render correctly instead of garbled characters.
// //         registerUnicodeFont(doc);

// //         doc.setFontSize(16);

// //         doc.text(
// //           "Transactions Report",
// //           14,
// //           15
// //         );

// //         doc.setFontSize(8);

// //         doc.text(
// //           `Generated on: ${new Date().toLocaleString()}`,
// //           14,
// //           21
// //         );

// //         doc.text(
// //           `Records in this export: ${filteredTransactions.length}`,
// //           14,
// //           25
// //         );

// //         const head = [
// //           [
// //             "S.No.",
// //             "Appointment No.",
// //             "Transaction ID",
// //             "Order ID",
// //             tableHeaders.dateTime,
// //             tableHeaders.payment,
// //             "Patient Number",
// //             tableHeaders.doctor,
// //             tableHeaders.serviceType,
// //             "Appointment Mode",
// //             "Appointment Type",
// //             tableHeaders.paymentMode,
// //             "Transaction Type",
// //             tableHeaders.status,
// //             tableHeaders.amount,
// //           ],
// //         ];

// //         const body =
// //           filteredTransactions.map(
// //             (transaction, index) => [
// //               index + 1,

// //               pdfText(
// //                 transaction.normalizedAppointmentNo
// //               ),

// //               pdfText(
// //                 transaction.normalizedTransactionId
// //               ),

// //               pdfText(
// //                 transaction.normalizedOrderId
// //               ),

// //               transaction.normalizedDate &&
// //               dayjs(
// //                 transaction.normalizedDate
// //               ).isValid()
// //                 ? dayjs(
// //                     transaction.normalizedDate
// //                   ).format(
// //                     "DD/MM/YYYY hh:mm A"
// //                   )
// //                 : "Not specified",

// //               pdfText(
// //                 transaction.normalizedPatientName
// //               ),

// //               pdfText(
// //                 transaction.normalizedPatientNumber
// //               ),

// //               pdfText(
// //                 transaction.normalizedDoctorName
// //               ),

// //               pdfText(
// //                 transaction.normalizedService
// //               ),

// //               pdfText(
// //                 transaction.normalizedAppointmentMode
// //               ),

// //               pdfText(
// //                 transaction.normalizedAppointmentType
// //               ),

// //               pdfText(
// //                 transaction.normalizedPaymentMethod
// //               ),

// //               pdfText(
// //                 transaction.normalizedType
// //               ),

// //               pdfText(
// //                 transaction.normalizedStatus
// //               ),

// //               `${
// //                 transaction.normalizedType ===
// //                 "Refund"
// //                   ? "-"
// //                   : "+"
// //               }${formatCurrencyForPdf(
// //                 Math.abs(
// //                   toNumber(
// //                     transaction.normalizedAmount
// //                   )
// //                 )
// //               )}`,
// //             ]
// //           );

// //         autoTable(doc, {
// //           head,
// //           body,
// //           startY: 30,

// //           margin: {
// //             left: 8,
// //             right: 8,
// //           },

// //           styles: {
// //             font: "NotoSans",
// //             fontSize: 5.5,
// //             cellPadding: 1.5,
// //             overflow: "linebreak",
// //             valign: "middle",
// //           },

// //           headStyles: {
// //             font: "NotoSans",
// //             fontStyle: "bold",
// //             fontSize: 5.5,
// //             fillColor: [7, 83, 145],
// //             textColor: 255,
// //           },

// //           columnStyles: {
// //             0: {
// //               cellWidth: 8,
// //             },

// //             1: {
// //               cellWidth: 25,
// //             },

// //             2: {
// //               cellWidth: 27,
// //             },

// //             3: {
// //               cellWidth: 25,
// //             },

// //             4: {
// //               cellWidth: 25,
// //             },

// //             5: {
// //               cellWidth: 27,
// //             },

// //             6: {
// //               cellWidth: 22,
// //             },

// //             7: {
// //               cellWidth: 25,
// //             },

// //             8: {
// //               cellWidth: 25,
// //             },

// //             9: {
// //               cellWidth: 23,
// //             },

// //             10: {
// //               cellWidth: 23,
// //             },

// //             11: {
// //               cellWidth: 20,
// //             },

// //             12: {
// //               cellWidth: 19,
// //             },

// //             13: {
// //               cellWidth: 19,
// //             },

// //             14: {
// //               cellWidth: 22,
// //             },
// //           },

// //           didDrawPage: (data) => {
// //             doc.setFontSize(7);

// //             doc.text(
// //               `Page ${data.pageNumber}`,
// //               doc.internal.pageSize.getWidth() -
// //                 22,
// //               doc.internal.pageSize.getHeight() -
// //                 7
// //             );
// //           },
// //         });

// //         const finalY =
// //           doc.lastAutoTable?.finalY ||
// //           30;

// //         const pageHeight =
// //           doc.internal.pageSize.getHeight();

// //         let totalsY =
// //           finalY + 8;

// //         if (
// //           totalsY >
// //           pageHeight - 12
// //         ) {
// //           doc.addPage();
// //           totalsY = 15;
// //         }

// //         doc.setFontSize(9);

// //         doc.text(
// //           `Net Amount: ${formatCurrencyForPdf(
// //             totals.netAmount
// //           )}    Refund Amount: ${formatCurrencyForPdf(
// //             totals.refundAmount
// //           )}`,
// //           14,
// //           totalsY
// //         );

// //         doc.save(
// //           `transactions-${dayjs().format(
// //             "YYYY-MM-DD"
// //           )}.pdf`
// //         );
// //       } catch (error) {
// //         console.error(
// //           "Failed to generate PDF:",
// //           error
// //         );

// //         message.error(
// //           "Unable to generate PDF. Please try again."
// //         );
// //       }
// //     }, [
// //       filteredTransactions,
// //       totals,
// //       tableHeaders,
// //     ]);

// //   /* =======================================================
// //      EXPORT REPORT
// //   ======================================================= */

// //   // Convert the currently visible/filtered transactions into
// //   // simple rows that can be used by CSV and Excel exports.
// //   const getExportRows = useCallback(() => {
// //     return filteredTransactions.map((record, index) => ({
// //       "S.No.": index + 1,
// //       "Appointment No.": record.normalizedAppointmentNo || "—",
// //       "Transaction ID": record.normalizedTransactionId || "—",
// //       "Order ID": record.normalizedOrderId || "—",
// //       [tableHeaders.dateTime]:
// //         record.normalizedDate && dayjs(record.normalizedDate).isValid()
// //           ? dayjs(record.normalizedDate).format("DD/MM/YYYY h:mm A")
// //           : "—",
// //       [tableHeaders.payment]: record.normalizedPatientName || "—",
// //       "Patient Number": record.normalizedPatientNumber || "—",
// //       [tableHeaders.doctor]: record.normalizedDoctorName || "—",
// //       [tableHeaders.serviceType]: record.normalizedService || "—",
// //       "Appointment Mode": record.normalizedAppointmentMode || "—",
// //       "Appointment Type": record.normalizedAppointmentType || "—",
// //       [tableHeaders.paymentMode]: record.normalizedPaymentMethod || "—",
// //       "Transaction Type": record.normalizedType || "—",
// //       [tableHeaders.status]: record.normalizedStatus || "—",
// //       [tableHeaders.amount]: toNumber(record.normalizedAmount),
// //     }));
// //   }, [filteredTransactions, tableHeaders]);

// //   const escapeCsvValue = (value) => {
// //     const text = value === null || value === undefined ? "" : String(value);
// //     return `"${text.replace(/"/g, '""')}"`;
// //   };

// //   const handleExportCSV = useCallback(() => {
// //     try {
// //       const rows = getExportRows();

// //       if (!rows.length) {
// //         message.warning("No transaction data available to export.");
// //         return;
// //       }

// //       const headers = Object.keys(rows[0]);
// //       const csv = [
// //         headers.map(escapeCsvValue).join(","),
// //         ...rows.map((row) =>
// //           headers.map((header) => escapeCsvValue(row[header])).join(",")
// //         ),
// //       ].join("\r\n");

// //       const blob = new Blob(["\uFEFF" + csv], {
// //         type: "text/csv;charset=utf-8;",
// //       });

// //       const url = URL.createObjectURL(blob);
// //       const link = document.createElement("a");
// //       link.href = url;
// //       link.download = `transactions-${dayjs().format("YYYY-MM-DD")}.csv`;
// //       document.body.appendChild(link);
// //       link.click();
// //       document.body.removeChild(link);
// //       URL.revokeObjectURL(url);

// //       message.success("CSV report exported successfully.");
// //     } catch (error) {
// //       console.error("Failed to export CSV:", error);
// //       message.error("Unable to export CSV report. Please try again.");
// //     }
// //   }, [getExportRows]);

// //   const handleExportExcel = useCallback(() => {
// //     try {
// //       const rows = getExportRows();

// //       if (!rows.length) {
// //         message.warning("No transaction data available to export.");
// //         return;
// //       }

// //       // Excel-compatible HTML workbook. This does not require
// //       // adding another npm package to the project.
// //       const headers = Object.keys(rows[0]);
// //       const escapeHtml = (value) =>
// //         String(value === null || value === undefined ? "" : value)
// //           .replace(/&/g, "&amp;")
// //           .replace(/</g, "&lt;")
// //           .replace(/>/g, "&gt;")
// //           .replace(/"/g, "&quot;");

// //       const tableRows = [
// //         `<tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr>`,
// //         ...rows.map(
// //           (row) =>
// //             `<tr>${headers
// //               .map((header) => `<td>${escapeHtml(row[header])}</td>`)
// //               .join("")}</tr>`
// //         ),
// //       ].join("");

// //       const excelHtml = `
// //         <html xmlns:o="urn:schemas-microsoft-com:office:office"
// //               xmlns:x="urn:schemas-microsoft-com:office:excel"
// //               xmlns="http://www.w3.org/TR/REC-html40">
// //           <head>
// //             <meta charset="UTF-8" />
// //             <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Transactions</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
// //             <style>
// //               table { border-collapse: collapse; }
// //               th, td { border: 1px solid #d9d9d9; padding: 6px 8px; }
// //               th { font-weight: bold; }
// //             </style>
// //           </head>
// //           <body>
// //             <table>${tableRows}</table>
// //           </body>
// //         </html>`;

// //       const blob = new Blob([excelHtml], {
// //         type: "application/vnd.ms-excel;charset=utf-8;",
// //       });

// //       const url = URL.createObjectURL(blob);
// //       const link = document.createElement("a");
// //       link.href = url;
// //       link.download = `transactions-${dayjs().format("YYYY-MM-DD")}.xls`;
// //       document.body.appendChild(link);
// //       link.click();
// //       document.body.removeChild(link);
// //       URL.revokeObjectURL(url);

// //       message.success("Excel report exported successfully.");
// //     } catch (error) {
// //       console.error("Failed to export Excel:", error);
// //       message.error("Unable to export Excel report. Please try again.");
// //     }
// //   }, [getExportRows]);

// //   const exportItems = [
// //     {
// //       key: "pdf",
// //       icon: <FilePdfOutlined style={{ color: "#ef4444" }} />,
// //       label: "Export as PDF",
// //     },
// //     {
// //       key: "csv",
// //       icon: <FileTextOutlined style={{ color: "#8fd694" }} />,
// //       label: "Export as CSV",
// //     },
// //     {
// //       key: "excel",
// //       icon: <FileExcelOutlined style={{ color: "#16803a" }} />,
// //       label: "Export as Excel",
// //     },
// //   ];

// //   const handleExportMenuClick = ({ key }) => {
// //     if (key === "pdf") {
// //       handleDownloadPDF();
// //     } else if (key === "csv") {
// //       handleExportCSV();
// //     } else if (key === "excel") {
// //       handleExportExcel();
// //     }
// //   };

// //   /* =======================================================
// //      TABLE COLUMNS
// //      -------------------------------------------------------
// //      Header labels are taken from API `table_headers` when
// //      available. DEFAULT_TABLE_HEADERS are used as fallback.
// //   ======================================================= */

// //   const tableColumns = [
// //     {
// //       title: tableHeaders.payment,
// //       key: "payment",
// //       width: 190,

// //       render: (_, record) => (
// //         <div className="payment-cell">
// //           <strong>
// //             {record.normalizedPatientName}
// //           </strong>

// //           <span>
// //             {record.normalizedPatientNumber}
// //           </span>
// //         </div>
// //       ),
// //     },

// //     {
// //       title: tableHeaders.dateTime,
// //       key: "date",
// //       width: 145,

// //       render: (_, record) => (
// //         <div className="date-time-cell">
// //           <span>
// //             {record.normalizedDate &&
// //             dayjs(
// //               record.normalizedDate
// //             ).isValid()
// //               ? dayjs(
// //                   record.normalizedDate
// //                 ).format(
// //                   "DD/MM/YYYY"
// //                 )
// //               : "—"}
// //           </span>

// //           <small>
// //             {record.normalizedDate &&
// //             dayjs(
// //               record.normalizedDate
// //             ).isValid()
// //               ? dayjs(
// //                   record.normalizedDate
// //                 ).format("h:mm A")
// //               : ""}
// //           </small>
// //         </div>
// //       ),
// //     },

// //     {
// //       title: tableHeaders.amount,
// //       key: "amount",
// //       width: 110,

// //       render: (_, record) => {
// //         const isRefund =
// //           record.normalizedType ===
// //           "Refund";

// //         return (
// //           <span
// //             className={`amount-cell ${
// //               isRefund
// //                 ? "amount-refund"
// //                 : ""
// //             }`}
// //           >
// //             {isRefund ? "-" : "+"}
// //             {formatCurrency(
// //               Math.abs(
// //                 record.normalizedAmount
// //               )
// //             )}
// //           </span>
// //         );
// //       },
// //     },

// //     {
// //       title: tableHeaders.status,
// //       key: "status",
// //       width: 115,

// //       render: (_, record) => {
// //         const status =
// //           record.normalizedStatus;

// //         const statusClass =
// //           statusColorMap[
// //             String(
// //               status
// //             ).toLowerCase()
// //           ] || "default";

// //         return (
// //           <span
// //             className={`transaction-status ${statusClass}`}
// //           >
// //             {getStatusIcon(status)}
// //             {status}
// //           </span>
// //         );
// //       },
// //     },

// //     {
// //       title: tableHeaders.doctor,
// //       key: "doctor",
// //       width: 155,

// //       render: (_, record) => (
// //         <span className="doctor-cell">
// //           {record.normalizedDoctorName}
// //         </span>
// //       ),
// //     },

// //     {
// //       title: tableHeaders.serviceType,
// //       key: "service",
// //       width: 170,

// //       render: (_, record) => (
// //         <span className="service-cell">
// //           {record.normalizedService}
// //         </span>
// //       ),
// //     },

// //     {
// //       title: tableHeaders.paymentMode,
// //       key: "paymentMode",
// //       width: 130,

// //       render: (_, record) => (
// //         <span className="payment-mode-cell">
// //           {record.normalizedPaymentMethod}
// //         </span>
// //       ),
// //     },

// //     {
// //       title: tableHeaders.action,
// //       key: "action",
// //       width: 70,
// //       align: "center",

// //       render: (_, record) => (
// //         <button
// //           type="button"
// //           className="row-download-button"
// //           title="Download transaction"
// //           onClick={() => {
// //             const doc =
// //               new jsPDF();

// //             // Same Unicode font fix as the bulk export above,
// //             // so a single-transaction PDF also renders Hindi
// //             // patient/doctor names correctly.
// //             registerUnicodeFont(doc);

// //             doc.setFontSize(16);

// //             doc.text(
// //               "Transaction Details",
// //               14,
// //               18
// //             );

// //             doc.setFontSize(10);

// //             const details = [
// //               [
// //                 "Appointment No.",
// //                 pdfText(
// //                   record.normalizedAppointmentNo
// //                 ),
// //               ],

// //               [
// //                 "Transaction ID",
// //                 pdfText(
// //                   record.normalizedTransactionId
// //                 ),
// //               ],

// //               [
// //                 "Order ID",
// //                 pdfText(
// //                   record.normalizedOrderId
// //                 ),
// //               ],

// //               [
// //                 "Reference ID",
// //                 pdfText(
// //                   record.normalizedReference
// //                 ),
// //               ],

// //               [
// //                 "Date & Time",
// //                 record.normalizedDate &&
// //                 dayjs(
// //                   record.normalizedDate
// //                 ).isValid()
// //                   ? dayjs(
// //                       record.normalizedDate
// //                     ).format(
// //                       "DD/MM/YYYY hh:mm A"
// //                     )
// //                   : "—",
// //               ],

// //               [
// //                 "Patient",
// //                 pdfText(
// //                   record.normalizedPatientName
// //                 ),
// //               ],

// //               [
// //                 "Patient Number",
// //                 pdfText(
// //                   record.normalizedPatientNumber
// //                 ),
// //               ],

// //               [
// //                 "Doctor",
// //                 pdfText(
// //                   record.normalizedDoctorName
// //                 ),
// //               ],

// //               [
// //                 "Service",
// //                 pdfText(
// //                   record.normalizedService
// //                 ),
// //               ],

// //               [
// //                 "Appointment Mode",
// //                 pdfText(
// //                   record.normalizedAppointmentMode
// //                 ),
// //               ],

// //               [
// //                 "Appointment Type",
// //                 pdfText(
// //                   record.normalizedAppointmentType
// //                 ),
// //               ],

// //               [
// //                 "Payment Mode",
// //                 pdfText(
// //                   record.normalizedPaymentMethod
// //                 ),
// //               ],

// //               [
// //                 "Transaction Type",
// //                 pdfText(
// //                   record.normalizedType
// //                 ),
// //               ],

// //               [
// //                 "Status",
// //                 pdfText(
// //                   record.normalizedStatus
// //                 ),
// //               ],

// //               [
// //                 "Amount",
// //                 `${
// //                   record.normalizedType ===
// //                   "Refund"
// //                     ? "-"
// //                     : "+"
// //                 }${formatCurrencyForPdf(
// //                   Math.abs(
// //                     toNumber(
// //                       record.normalizedAmount
// //                     )
// //                   )
// //                 )}`,
// //               ],
// //             ];

// //             autoTable(doc, {
// //               startY: 28,
// //               body: details,
// //               theme: "grid",

// //               styles: {
// //                 font: "NotoSans",
// //                 fontSize: 9,
// //                 cellPadding: 2,
// //                 overflow: "linebreak",
// //               },

// //               columnStyles: {
// //                 0: {
// //                   cellWidth: 45,
// //                   fontStyle: "bold",
// //                 },

// //                 1: {
// //                   cellWidth: 135,
// //                 },
// //               },
// //             });

// //             doc.save(
// //               `transaction-${
// //                 record.normalizedAppointmentNo ||
// //                 record.key
// //               }.pdf`
// //             );
// //           }}
// //         >
// //           <DownloadOutlined />
// //         </button>
// //       ),
// //     },
// //   ];

// //   /* =======================================================
// //      RENDER
// //   ======================================================= */

// //   return (
// //     <Layout className="billing-layout">
// //       <Content className="billing-content">
// //         <div className="transactions-page">

// //           {/* =================================================
// //               PAGE HEADER
// //           ================================================= */}

// //           <div className="transactions-header">

// //             <div className="transactions-heading">
// //             <Title
// //   level={3}
// //   className="transactions-title"
// // >
// //   {pageHeader.title}
// // </Title>

// //              <Text className="transactions-subtitle">
// //   {pageHeader.subtitle}
// // </Text>
// //             </div>

// //             <Dropdown
// //               menu={{
// //                 items: exportItems,
// //                 onClick:
// //                   handleExportMenuClick,
// //               }}
// //               trigger={["click"]}
// //             >
// //               <Button
// //                 type="primary"
// //                 className="export-button"
// //               >
// //                 <FilePdfOutlined />
// //                 Export Report
// //                 <DownOutlined />
// //               </Button>
// //             </Dropdown>

// //           </div>

// //           {/* =================================================
// //               STAT CARDS
// //           ================================================= */}

// //           <div className="transaction-stat-grid">

// //             <StatCard
// //               title="Net Amount"
// //               value={totals.netAmount}
// //               highlighted
// //               icon={
// //                 <span className="stat-icon net-amount-icon">
// //                   ₹
// //                 </span>
// //               }
// //               subtitle={`${totalTransactions} Total Transactions`}
// //             />

// //             <StatCard
// //               title="Online Amount"
// //               value={totals.onlineAmount}
// //               highlighted
// //               icon={
// //                 <span className="stat-icon online-amount-icon">
// //                   UPI
// //                 </span>
// //               }
// //               subtitle="UPI + Card"
// //             />

// //             <StatCard
// //               title="Refund"
// //               value={totals.refundAmount}
// //               icon={
// //                 <span className="stat-icon stat-icon-refund">
// //                   <UndoOutlined />
// //                 </span>
// //               }
// //             />

// //             <StatCard
// //               title="Cash"
// //               value={totals.cashAmount}
// //               icon={
// //                 <span className="stat-icon stat-icon-cash">
// //                   ₹
// //                 </span>
// //               }
// //             />

// //             <StatCard
// //               title="Card"
// //               value={totals.cardAmount}
// //               icon={
// //                 <span className="stat-icon stat-icon-card">
// //                   <CreditCardOutlined />
// //                 </span>
// //               }
// //             />

// //           </div>

// //           {/* =================================================
// //               TRANSACTION CONTENT PANEL
// //           ================================================= */}

// //           <div className="transaction-panel">

// //             {/* FILTER BAR */}

// //             <div className="transaction-filter-bar">

// //               <div className="transaction-filters">

// //                 {/* DATE */}

// //                 <Select
// //                   value={dateFilter}
// //                   onChange={setDateFilter}
// //                   options={
// //                     dateFilterOptions
// //                   }
// //                   suffixIcon={
// //                     <DownOutlined />
// //                   }
// //                   className="filter-select"
// //                   popupClassName="transaction-select-dropdown"
// //                   prefix={
// //                     <CalendarOutlined />
// //                   }
// //                 />

// //                 {/* STATUS */}

// //                 <Select
// //                   value={
// //                     appointmentStatus
// //                   }
// //                   onChange={
// //                     setAppointmentStatus
// //                   }
// //                   className="filter-select"
// //                   popupClassName="transaction-select-dropdown"
// //                   options={[
// //                     {
// //                       value: "All",
// //                       label: "Status",
// //                     },
// //                     {
// //                       value: "Completed",
// //                       label: "Completed",
// //                     },
// //                     {
// //                       value: "Pending",
// //                       label: "Pending",
// //                     },
// //                     {
// //                       value: "Failed",
// //                       label: "Failed",
// //                     },
// //                     {
// //                       value: "Cancelled",
// //                       label: "Cancelled",
// //                     },
// //                   ]}
// //                   suffixIcon={
// //                     <DownOutlined />
// //                   }
// //                   prefix={
// //                     <CheckCircleFilled />
// //                   }
// //                 />

// //                 {/* DOCTOR */}

// //                 <Select
// //                   value={doctor}
// //                   onChange={setDoctor}
// //                   allowClear
// //                   placeholder="Doctor"
// //                   options={
// //                     doctorOptions
// //                   }
// //                   notFoundContent="No doctors found"
// //                   className="filter-select"
// //                   popupClassName="transaction-select-dropdown"
// //                   suffixIcon={
// //                     <DownOutlined />
// //                   }
// //                   prefix={
// //                     <MedicineBoxOutlined />
// //                   }
// //                 />

// //                 {/* PAYMENT METHOD */}

// //                 <Select
// //                   value={paymentMethod}
// //                   onChange={
// //                     setPaymentMethod
// //                   }
// //                   className="filter-select payment-filter"
// //                   popupClassName="transaction-select-dropdown"
// //                   options={[
// //                     {
// //                       value: "All",
// //                       label:
// //                         "Payment Method",
// //                     },
// //                     {
// //                       value: "Cash",
// //                       label: "Cash",
// //                     },
// //                     {
// //                       value: "Card",
// //                       label: "Card",
// //                     },
// //                     {
// //                       value: "Online",
// //                       label: "Online",
// //                     },
                   
// //                   ]}
// //                   suffixIcon={
// //                     <DownOutlined />
// //                   }
// //                   prefix={
// //                     <WalletOutlined />
// //                   }
// //                 />

// //               </div>

// //               {/* SEARCH */}

// //               <Input
// //                 value={searchValue}
// //                 onChange={(event) =>
// //                   setSearchValue(
// //                     event.target.value
// //                   )
// //                 }
// //                 allowClear
// //                 prefix={
// //                   <SearchOutlined />
// //                 }
// //                 placeholder="Search"
// //                 className="transaction-search"
// //               />

// //             </div>

// //             {/* CUSTOM RANGE */}

// //           {dateFilter === "custom" && (
// //   <div className="custom-date-container">
// //     <DatePicker
// //       value={customDate}
// //       onChange={setCustomDate}
// //       format="DD/MM/YYYY"
// //       placeholder="Select Date"
// //       className="custom-date-picker"
// //     />
// //   </div>
// // )}

// //             {/* TABLE */}

// //             <div className="transaction-table-wrapper">

// //               <Table
// //                 className="transaction-table"
// //                 columns={tableColumns}
// //                 dataSource={
// //                   filteredTransactions
// //                 }
// //                 loading={loading}
// //                 pagination={false}
// //                 bordered={false}
// //                 rowKey="key"
// //                 locale={{
// //                   emptyText: (
// //                     <Empty
// //                       description="No transactions found"
// //                       image={
// //                         Empty.PRESENTED_IMAGE_SIMPLE
// //                       }
// //                     />
// //                   ),
// //                 }}
// //                 scroll={{
// //                   x: 1080,
// //                 }}
// //               />

// //              {/* {dateFilter !== "custom" &&
// //   totalTransactions > 10 && ( */}
// //   {dateFilter !== "custom" &&
// //   filteredTransactions.length > 10 && (
// //                 <div
// //                   className="transaction-pagination"
// //                   style={{
// //                     display: "flex",
// //                     justifyContent:
// //                       "flex-end",
// //                     alignItems:
// //                       "center",
// //                     padding: "16px 0",
// //                   }}
// //                 >
// //                   <Pagination
// //                     current={currentPage}
// //                     pageSize={pageSize}
// //                     total={
// //                       totalTransactions
// //                     }
// //                     showSizeChanger
// //                     pageSizeOptions={[
// //                       "10",
// //                       "20",
// //                       "50",
// //                     ]}
// //                     showTotal={(
// //                       total,
// //                       range
// //                     ) =>
// //                       `${range[0]}-${range[1]} of ${total} transactions`
// //                     }
// //                     onChange={(
// //                       page,
// //                       size
// //                     ) => {
// //                       setPageSize(size);
// //                       setCurrentPage(
// //                         page
// //                       );
// //                     }}
// //                   />
// //                 </div>
// //               )}

// //             </div>

// //           </div>

// //         </div>
// //       </Content>
// //     </Layout>
// //   );
// // }





// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useState,
// } from "react";

// import {
//   Layout,
//   Input,
//   Button,
//   Select,
//   Card,
//   Statistic,
//   Table,
//   Typography,
//   Empty,
//   Space,
//   message,
//   Tag,
//   DatePicker,
//   Dropdown,
//   Pagination,
// } from "antd";

// import {
//   SearchOutlined,
//   FilePdfOutlined,
//   FileTextOutlined,
//   FileExcelOutlined,
//   ReloadOutlined,
//   DownOutlined,
//   CalendarOutlined,
//   UserOutlined,
//   MedicineBoxOutlined,
//   WalletOutlined,
//   CreditCardOutlined,
//   BankOutlined,
//   DownloadOutlined,
//   CheckCircleFilled,
//   ClockCircleFilled,
//   CloseCircleFilled,
//   UndoOutlined,
//   MoreOutlined,
// } from "@ant-design/icons";

// import axios from "axios";
// import dayjs from "dayjs";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// import { useData } from "../../../context/data-context";
// import { registerUnicodeFont } from "./pdfFonts";

// import "./Index.css";

// const { Content } = Layout;
// const { Text, Title } = Typography;
// // const { RangePicker } = DatePicker;

// /* =========================================================
//    HELPERS
// ========================================================= */

// const toNumber = (value) => {
//   const parsed = Number(value);
//   return Number.isFinite(parsed) ? parsed : 0;
// };

// const pickFirstValue = (record, keys = []) => {
//   for (const key of keys) {
//     const value = record?.[key];

//     if (
//       value !== undefined &&
//       value !== null &&
//       value !== ""
//     ) {
//       return value;
//     }
//   }

//   return null;
// };

// const formatCurrency = (value) => {
//   return `₹${toNumber(value).toLocaleString("en-IN", {
//     minimumFractionDigits: 0,
//     maximumFractionDigits: 2,
//   })}`;
// };

// const formatCurrencyForPdf = (value) => {
//   return `Rs. ${toNumber(value).toFixed(2)}`;
// };

// const pdfText = (value, fallback = "—") => {
//   if (
//     value === undefined ||
//     value === null ||
//     value === ""
//   ) {
//     return fallback;
//   }

//   return String(value);
// };

// /*
//  * Combines the transaction date with the actual
//  * appointment time.
//  *
//  * Example:
//  * 2026-09-17 + 14:30:00
//  * becomes
//  * 2026-09-17 14:30:00
//  */
// const combineDateAndTime = (
//   dateValue,
//   timeValue
// ) => {
//   if (!dateValue) {
//     return null;
//   }

//   if (!timeValue) {
//     return dateValue;
//   }

//   const dateText = String(dateValue).trim();
//   const timeText = String(timeValue).trim();

//   const parsed = dayjs(
//     `${dateText}T${timeText}`
//   );

//   return parsed.isValid()
//     ? parsed.format(
//         "YYYY-MM-DD HH:mm:ss"
//       )
//     : dateValue;
// };

// /* =========================================================
//    STATUS
// ========================================================= */

// const statusColorMap = {
//   completed: "success",
//   paid: "success",
//   success: "success",
//   refunded: "refund",
//   refund: "refund",
//   reverted: "refund",
//   rollback: "refund",
//   failed: "failed",
//   cancelled: "failed",
//   pending: "pending",
//   processing: "processing",
// };

// const normalizeStatus = (record) => {
//   const rawStatus = String(
//     pickFirstValue(record, [
//       "transaction_status",
//       "status",
//       "payment_status",
//       "refund_status",
//       "appointment_status",
//     ]) || ""
//   ).toLowerCase();

//   if (
//     record?.is_refund ||
//     record?.is_reverted ||
//     rawStatus.includes("refund") ||
//     rawStatus.includes("revert")
//   ) {
//     return "Refunded";
//   }

//   if (
//     rawStatus.includes("success") ||
//     rawStatus.includes("complete") ||
//     rawStatus.includes("paid")
//   ) {
//     return "Completed";
//   }

//   if (rawStatus.includes("cancel")) {
//     return "Cancelled";
//   }

//   if (
//     rawStatus.includes("pending") ||
//     rawStatus.includes("process")
//   ) {
//     return "Pending";
//   }

//   if (rawStatus.includes("fail")) {
//     return "Failed";
//   }

//   return rawStatus
//     ? rawStatus.charAt(0).toUpperCase() +
//         rawStatus.slice(1)
//     : "Completed";
// };

// /* =========================================================
//    TRANSACTION TYPE
// ========================================================= */

// const normalizeType = (record) => {
//   const explicitType = String(
//     pickFirstValue(record, [
//       "transaction_type",
//       "type",
//       "payment_type",
//     ]) || ""
//   ).toLowerCase();

//   if (
//     record?.is_subscription ||
//     explicitType.includes("subscription")
//   ) {
//     return "Subscription";
//   }

//   if (
//     record?.is_refund ||
//     record?.is_reverted ||
//     explicitType.includes("refund") ||
//     explicitType.includes("revert")
//   ) {
//     return "Refund";
//   }

//   return "Payment";
// };

// /* =========================================================
//    PAYMENT METHOD
// ========================================================= */

// const normalizePaymentMethod = (record) => {
//   const rawMethod = pickFirstValue(record, [
//     "payment_method",
//     "paymentMethod",
//     "mode_of_payment",
//     "payment_mode",
//   ]);

//   if (!rawMethod) {
//     return "Not specified";
//   }

//   return String(rawMethod)
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (char) =>
//       char.toUpperCase()
//     );
// };

// /* =========================================================
//    AMOUNT
// ========================================================= */

// const normalizeAmount = (
//   record,
//   normalizedType
// ) => {
//   if (normalizedType === "Refund") {
//     return toNumber(
//       pickFirstValue(record, [
//         "refund",
//         "refund_amount",
//         "refunded_amount",
//         "amount",
//         "net_amount",
//         "total",
//       ])
//     );
//   }

//   return toNumber(
//     pickFirstValue(record, [
//       "net_amount",
//       "paid_amount",
//       "amount",
//       "total",
//       "charge",
//     ])
//   );
// };

// /* =========================================================
//    PAYMENT METHOD CLASSIFICATION
// ========================================================= */

// const isOnlineMethod = (methodLabel) => {
//   const method = String(
//     methodLabel || ""
//   ).toLowerCase();

//   return (
//     method.includes("phonepe") ||
//     method.includes("gpay") ||
//     method.includes("google pay") ||
//     method.includes("upi") ||
//     method.includes("card") ||
//     method.includes("online") ||
//     method.includes("net banking") ||
//     method.includes("netbanking")
//   );
// };

// /* =========================================================
//    NORMALIZE TRANSACTION
// ========================================================= */

// const normalizeTransaction = (
//   record,
//   index,
//   appointmentMap = {}
// ) => {
//   const type = normalizeType(record);
//   const status = normalizeStatus(record);

//   const amount = normalizeAmount(
//     record,
//     type
//   );

//   const orderId = pickFirstValue(record, [
//     "order_id",
//     "reference_id",
//     "transaction_id",
//     "appointment_or_order_id",
//     "id",
//   ]);

//   const dateValue = pickFirstValue(record, [
//     "date",
//     "appointment_date",
//     "appointmentDate",
//     "created_at",
//     "updated_at",
//     "transaction_date",
//   ]);

//   /*
//    * Find appointment number from transaction.
//    */
//   const appointmentNo = pickFirstValue(
//     record,
//     [
//       "appointment_no",
//       "appointment_number",
//       "appointmentNo",
//     ]
//   );

//   /*
//    * Find matching appointment from
//    * today_appointments.
//    */
//   const matchingAppointment =
//     appointmentNo
//       ? appointmentMap[appointmentNo]
//       : null;

//   /*
//    * Get actual appointment time.
//    */
//   const appointmentTime = pickFirstValue(
//     matchingAppointment,
//     [
//       "appointment_time",
//       "appointmentTime",
//       "time",
//       "start_time",
//       "startTime",
//     ]
//   );

//   /*
//    * Combine date and appointment time.
//    */
//   const normalizedDateTime =
//     combineDateAndTime(
//       dateValue,
//       appointmentTime
//     );

//   return {
//     ...record,

//     key:
//       record?.id ??
//       `${orderId || "transaction"}-${index}`,

//     normalizedType: type,
//     normalizedStatus: status,
//     normalizedAmount: amount,

//     /*
//      * This now contains date + actual time
//      * whenever appointment time is available.
//      */
//     normalizedDate: normalizedDateTime,

//     normalizedReference:
//       pickFirstValue(record, [
//         "reference_id",
//         "referenceId",
//       ]) ||
//       orderId ||
//       "—",

//     normalizedTransactionId:
//       pickFirstValue(record, [
//         "transaction_id",
//         "transactionId",
//         "txn_id",
//         "txnId",
//       ]) || "—",

//     normalizedOrderId:
//       pickFirstValue(record, [
//         "order_id",
//         "orderId",
//       ]) || "—",

//     normalizedAppointmentNo:
//       pickFirstValue(record, [
//         "appointment_no",
//         "appointment_number",
//         "appointmentNo",
//       ]) || "—",

//     normalizedAppointmentMode:
//       pickFirstValue(record, [
//         "appointment_mode",
//         "appointmentMode",
//         "mode_of_appointment",
//       ]) || "—",

//     normalizedDoctorName:
//       pickFirstValue(record, [
//         "doctor_name",
//         "doctorName",
//         "doctor",
//       ]) || "—",

//     normalizedPatientName:
//       pickFirstValue(record, [
//         "patient_name",
//         "patientName",
//         "patient",
//         "name",
//       ]) || "—",

//     /*
//      * patient_number added because this is
//      * the field coming from your API.
//      */
//     normalizedPatientNumber:
//       pickFirstValue(record, [
//         "patient_number",
//         "patientNumber",
//         "patient_phone",
//         "phone",
//         "mobile",
//       ]) || "—",

//     normalizedService:
//       pickFirstValue(record, [
//         "service",
//         "service_name",
//         "serviceName",
//         "service_type",
//       ]) || "General Consultation",

//     normalizedAppointmentType:
//       pickFirstValue(record, [
//         "appointment_type",
//         "appointmentType",
//       ]) || "—",

//     normalizedPaymentMethod:
//       normalizePaymentMethod(record),
//   };
// };

// /* =========================================================
//    DATE FILTERS
// ========================================================= */

// const dateFilterOptions = [
//   {
//     value: "today",
//     label: "Today",
//   },
//   {
//     value: "custom",
//     label: "Custom Date",
//   },
// ];

// /* =========================================================
//    STATUS ICON
// ========================================================= */

// const getStatusIcon = (status) => {
//   const normalized = String(
//     status || ""
//   ).toLowerCase();

//   if (normalized === "completed") {
//     return <CheckCircleFilled />;
//   }

//   if (normalized === "pending") {
//     return <ClockCircleFilled />;
//   }

//   if (
//     normalized === "failed" ||
//     normalized === "cancelled"
//   ) {
//     return <CloseCircleFilled />;
//   }

//   if (
//     normalized === "refunded" ||
//     normalized === "refund"
//   ) {
//     return <UndoOutlined />;
//   }

//   return null;
// };

// /* =========================================================
//    STAT CARD
// ========================================================= */

// const StatCard = ({
//   title,
//   value,
//   icon,
//   highlighted = false,
//   subtitle,
// }) => {
//   return (
//     <Card
//       className={`transaction-stat-card ${
//         highlighted
//           ? "transaction-stat-card-highlighted"
//           : ""
//       }`}
//       bordered={false}
//     >
//       <div className="stat-card-content">
//         <div className="stat-card-top">
//           <span className="stat-card-title">
//             {icon}
//             {title}
//           </span>
//         </div>

//         <div className="stat-card-value">
//           <Statistic
//             value={value}
//             prefix="₹"
//             precision={0}
//             valueStyle={{
//               color: highlighted
//                 ? "#ffffff"
//                 : "#143a5d",
//             }}
//           />
//         </div>

//         {subtitle && (
//           <div className="stat-card-subtitle">
//             {subtitle}
//           </div>
//         )}
//       </div>
//     </Card>
//   );
// };

// /* =========================================================
//    DYNAMIC TABLE HEADERS
//    ---------------------------------------------------------
//    Backend can send `table_headers` in the dashboard API.
//    If it is not available, these defaults are used so the
//    table continues to work without breaking the UI.
// ========================================================= */

// const DEFAULT_TABLE_HEADERS = {
//   payment: "PAYMENT",
//   dateTime: "DATE & TIME",
//   amount: "AMOUNT",
//   status: "STATUS",
//   doctor: "DOCTOR",
//   serviceType: "SERVICE TYPE",
//   paymentMode: "PAYMENT MODE",
//   action: "ACTION",
// };

// const normalizeTableHeaders = (headers) => {
//   if (!headers) {
//     return DEFAULT_TABLE_HEADERS;
//   }

//   // Supports an object returned by the API.
//   if (!Array.isArray(headers) && typeof headers === "object") {
//     return {
//       ...DEFAULT_TABLE_HEADERS,
//       payment:
//         headers.payment ??
//         headers.payment_header ??
//         headers.paymentHeader ??
//         DEFAULT_TABLE_HEADERS.payment,
//       dateTime:
//         headers.dateTime ??
//         headers.date_time ??
//         headers.date_time_header ??
//         headers.dateTimeHeader ??
//         DEFAULT_TABLE_HEADERS.dateTime,
//       amount:
//         headers.amount ??
//         headers.amount_header ??
//         headers.amountHeader ??
//         DEFAULT_TABLE_HEADERS.amount,
//       status:
//         headers.status ??
//         headers.status_header ??
//         headers.statusHeader ??
//         DEFAULT_TABLE_HEADERS.status,
//       doctor:
//         headers.doctor ??
//         headers.doctor_header ??
//         headers.doctorHeader ??
//         DEFAULT_TABLE_HEADERS.doctor,
//       serviceType:
//         headers.serviceType ??
//         headers.service_type ??
//         headers.service_type_header ??
//         headers.serviceTypeHeader ??
//         DEFAULT_TABLE_HEADERS.serviceType,
//       paymentMode:
//         headers.paymentMode ??
//         headers.payment_mode ??
//         headers.payment_mode_header ??
//         headers.paymentModeHeader ??
//         DEFAULT_TABLE_HEADERS.paymentMode,
//       action:
//         headers.action ??
//         headers.action_header ??
//         headers.actionHeader ??
//         DEFAULT_TABLE_HEADERS.action,
//     };
//   }

//   // Also supports an array such as:
//   // [{ key: "payment", label: "PAYMENT" }, ...]
//   if (Array.isArray(headers)) {
//     const result = { ...DEFAULT_TABLE_HEADERS };

//     headers.forEach((item) => {
//       if (!item || typeof item !== "object") {
//         return;
//       }

//       const key = String(
//         item.key ?? item.name ?? item.id ?? ""
//       );

//       const label =
//         item.label ??
//         item.title ??
//         item.value;

//       if (!label) {
//         return;
//       }

//       const normalizedKey = key
//         .replace(/[-\s]/g, "_")
//         .toLowerCase();

//       const keyMap = {
//         payment: "payment",
//         date: "dateTime",
//         date_time: "dateTime",
//         datetime: "dateTime",
//         amount: "amount",
//         status: "status",
//         doctor: "doctor",
//         service: "serviceType",
//         service_type: "serviceType",
//         payment_mode: "paymentMode",
//         paymentmode: "paymentMode",
//         action: "action",
//       };

//       if (keyMap[normalizedKey]) {
//         result[keyMap[normalizedKey]] = String(label);
//       }
//     });

//     return result;
//   }

//   return DEFAULT_TABLE_HEADERS;
// };

// /* =========================================================
//    BILLING COMPONENT
// ========================================================= */

// export default function Billing() {
//   const dataValue = useData();

//   const storedData =
//     dataValue?.dataState || {};

//   const [transactions, setTransactions] =
//     useState([]);

//     const [doctorOptions, setDoctorOptions] =
//   useState([]);

//   const [loading, setLoading] =
//     useState(false);
// const [dateFilter, setDateFilter] =
//   useState("today");

//  const [customDate, setCustomDate] =
//   useState(null);

//   const [doctor, setDoctor] =
//     useState(undefined);

//   const [tableHeaders, setTableHeaders] =
//     useState(DEFAULT_TABLE_HEADERS);

//     const [pageHeader, setPageHeader] =
//   useState({
//     title: "Transactions",
//     subtitle:
//       "Track payments, refunds, and settlement status across all appointments",
//   });
   

//   const [paymentMethod, setPaymentMethod] =
//     useState("All");

//   const [transactionType, setTransactionType] =
//     useState("All");

//   const [appointmentStatus, setAppointmentStatus] =
//     useState("All");

//   const [appointmentType, setAppointmentType] =
//     useState("All");

//   const [searchValue, setSearchValue] =
//     useState("");

//   const [currentPage, setCurrentPage] =
//     useState(1);

//   const [pageSize, setPageSize] =
//     useState(10);

//   const [totalTransactions, setTotalTransactions] =
//     useState(0);

//     const [allTransactions, setAllTransactions] =
//   useState([]);
//   /* =======================================================
//      DOCTOR OPTIONS
//      ---------------------------------------------------
//      Dynamically derived from the loaded transactions
//      instead of a hardcoded list, so any doctor present
//      in the data shows up automatically as a filter
//      option.
//   ======================================================= */


//   /* =======================================================
//      BRANCH / DOCTOR
//   ======================================================= */

//   const selectedBranch =
//     storedData?.selectedBranch ||
//     JSON.parse(
//       localStorage.getItem(
//         "selectedBranch"
//       ) || "null"
//     ) ||
//     JSON.parse(
//       localStorage.getItem(
//         "selectedBranchDetails"
//       ) || "null"
//     )?.id ||
//     JSON.parse(
//       localStorage.getItem(
//         "selectedBranchDetails"
//       ) || "null"
//     )?.branch;

//   const selectedDoctor =
//     storedData?.selectedDoctor ||
//     JSON.parse(
//       localStorage.getItem(
//         "selectedDoctor"
//       ) || "null"
//     );
// useEffect(() => {
//   if (
//     selectedDoctor !== undefined &&
//     selectedDoctor !== null
//   ) {
//     setDoctor(selectedDoctor);
//   }
// }, [selectedDoctor]);
  
//   /* =======================================================
//      FETCH TRANSACTIONS
//   ======================================================= */

//  const fetchTransactions = useCallback(async () => {
//   setLoading(true);

//   try {
//     const params = {
//       ...(selectedBranch
//         ? {
//             branch: selectedBranch,
//           }
//         : {}),

//       ...(selectedDoctor
//         ? {
//             doctor: selectedDoctor,
//           }
//         : {}),
//     };

//     let allPaymentOverview = [];
//     let totalCount = 0;

//     // =====================================================
//     // NORMAL / TODAY VIEW
//     // Keep normal API pagination
//     // =====================================================

//  if (dateFilter !== "custom") {
//   // =====================================================
//   // NORMAL / TODAY VIEW
//   // Fetch all transactions first.
//   // Pagination will be handled on the frontend.
//   // =====================================================

//   const firstResponse = await axios.get(
//     "/apiV1/dashboard/",
//     {
//       params: {
//         ...params,
//         payment_page: 1,
//         payment_page_size: 50,
//       },
//     }
//   );

//   const firstData =
//     firstResponse?.data || {};

//   const firstPageTransactions =
//     firstData?.payment_over_view || [];

//   const paymentPagination =
//     firstData?.payment_pagination || {};

//   totalCount = Number(
//     paymentPagination.total_count || 0
//   );

//   allPaymentOverview = [
//     ...firstPageTransactions,
//   ];

//   // Calculate how many API pages are required
//   const totalPages = Math.ceil(
//     totalCount / 50
//   );

//   // Fetch remaining pages
//   for (
//     let page = 2;
//     page <= totalPages;
//     page++
//   ) {
//     const pageResponse =
//       await axios.get(
//         "/apiV1/dashboard/",
//         {
//           params: {
//             ...params,
//             payment_page: page,
//             payment_page_size: 50,
//           },
//         }
//       );

//     const pageTransactions =
//       pageResponse?.data
//         ?.payment_over_view || [];

//     allPaymentOverview.push(
//       ...pageTransactions
//     );
//   }

//   // =====================================================
//   // PAGE HEADER
//   // =====================================================

//   const apiPageHeader =
//     firstData?.page_header ??
//     firstData?.pageHeader ??
//     firstData?.page_header_data ??
//     null;

//   if (apiPageHeader) {
//     setPageHeader({
//       title:
//         apiPageHeader.title ??
//         apiPageHeader.heading ??
//         "Transactions",

//       subtitle:
//         apiPageHeader.subtitle ??
//         apiPageHeader.description ??
//         "Track payments, refunds, and settlement status across all appointments",
//     });
//   }

//   // =====================================================
//   // TABLE HEADERS
//   // =====================================================

//   const apiTableHeaders =
//     firstData?.table_headers ??
//     firstData?.tableHeaders ??
//     firstData?.headers ??
//     null;

//   if (apiTableHeaders) {
//     setTableHeaders(
//       normalizeTableHeaders(
//         apiTableHeaders
//       )
//     );
//   } else {
//     setTableHeaders(
//       DEFAULT_TABLE_HEADERS
//     );
//   }

//   // =====================================================
//   // DOCTOR
//   // =====================================================

//   const apiDoctorId =
//     firstData?.doctor_id;

//   const apiDoctorName =
//     firstData?.doctor_name;

//   if (
//     apiDoctorId !== undefined &&
//     apiDoctorId !== null &&
//     apiDoctorName
//   ) {
//     setDoctorOptions([
//       {
//         value: apiDoctorId,
//         label: String(
//           apiDoctorName
//         ).replace(
//           /^dr\.\s*/i,
//           ""
//         ),
//       },
//     ]);
//   }

//   // =====================================================
//   // TODAY'S APPOINTMENTS
//   // =====================================================

//   const todayAppointments =
//     firstData?.today_appointments || [];

//   const appointmentMap =
//     Array.isArray(todayAppointments)
//       ? todayAppointments.reduce(
//           (map, appointment) => {
//             const appointmentNo =
//               pickFirstValue(
//                 appointment,
//                 [
//                   "appointment_no",
//                   "appointment_number",
//                   "appointmentNo",
//                 ]
//               );

//             if (appointmentNo) {
//               map[appointmentNo] =
//                 appointment;
//             }

//             return map;
//           },
//           {}
//         )
//       : {};

//   // =====================================================
//   // NORMALIZE ALL TRANSACTIONS
//   // =====================================================

//   const normalizedTransactions =
//     Array.isArray(allPaymentOverview)
//       ? allPaymentOverview.map(
//           (record, index) =>
//             normalizeTransaction(
//               record,
//               index,
//               appointmentMap
//             )
//         )
//       : [];

//   // Store ALL transactions
//   setAllTransactions(
//     normalizedTransactions
//   );

//   // For now keep transactions populated
//   // We will handle frontend pagination in Step 3
//   setTransactions(
//     normalizedTransactions
//   );

//   setTotalTransactions(
//     normalizedTransactions.length
//   );

//   return;
// }

//     // =====================================================
//     // CUSTOM DATE VIEW
//     // Fetch ALL API pages
//     // =====================================================

//     const firstResponse = await axios.get(
//       "/apiV1/dashboard/",
//       {
//         params: {
//           ...params,
//           payment_page: 1,
//           payment_page_size: 50,
//         },
//       }
//     );

//     const firstData =
//       firstResponse?.data || {};

//     const firstPageTransactions =
//       firstData?.payment_over_view || [];

//     const paymentPagination =
//       firstData?.payment_pagination || {};

//     totalCount = Number(
//       paymentPagination.total_count || 0
//     );

//     allPaymentOverview = [
//       ...firstPageTransactions,
//     ];

//     // How many pages are required?
//     const totalPages =
//       Math.ceil(totalCount / 50);

//     // Fetch remaining pages
//     for (
//       let page = 2;
//       page <= totalPages;
//       page++
//     ) {
//       const pageResponse =
//         await axios.get(
//           "/apiV1/dashboard/",
//           {
//             params: {
//               ...params,
//               payment_page: page,
//               payment_page_size: 50,
//             },
//           }
//         );

//       const pageTransactions =
//         pageResponse?.data
//           ?.payment_over_view || [];

//       allPaymentOverview.push(
//         ...pageTransactions
//       );
//     }

//     // =====================================================
//     // Process all transactions
//     // =====================================================

//     const todayAppointments =
//       firstData?.today_appointments || [];

//     const appointmentMap =
//       Array.isArray(todayAppointments)
//         ? todayAppointments.reduce(
//             (map, appointment) => {
//               const appointmentNo =
//                 pickFirstValue(
//                   appointment,
//                   [
//                     "appointment_no",
//                     "appointment_number",
//                     "appointmentNo",
//                   ]
//                 );

//               if (appointmentNo) {
//                 map[appointmentNo] =
//                   appointment;
//               }

//               return map;
//             },
//             {}
//           )
//         : {};

//     const normalizedTransactions =
//       Array.isArray(allPaymentOverview)
//         ? allPaymentOverview.map(
//             (record, index) =>
//               normalizeTransaction(
//                 record,
//                 index,
//                 appointmentMap
//               )
//           )
//         : [];

//     setTransactions(
//       normalizedTransactions
//     );

//     setTotalTransactions(
//       totalCount
//     );

//   } catch (error) {
//     console.error(
//       "Failed to load transaction history:",
//       error
//     );

//     message.error(
//       error?.response?.data?.message ||
//         "Unable to load payment data. Please try again."
//     );
//   } finally {
//     setLoading(false);
//   }
// }, [
//   selectedBranch,
//   selectedDoctor,
//   dateFilter,
//   customDate,
// ]);

//   useEffect(() => {
//     fetchTransactions();
//   }, [fetchTransactions]);

//   useEffect(() => {
//     const handleVisibilityRefresh =
//       () => {
//         if (
//           document.visibilityState ===
//           "visible"
//         ) {
//           fetchTransactions();
//         }
//       };

//     const handleFocusRefresh = () => {
//       fetchTransactions();
//     };

//     document.addEventListener(
//       "visibilitychange",
//       handleVisibilityRefresh
//     );

//     window.addEventListener(
//       "focus",
//       handleFocusRefresh
//     );

//     return () => {
//       document.removeEventListener(
//         "visibilitychange",
//         handleVisibilityRefresh
//       );

//       window.removeEventListener(
//         "focus",
//         handleFocusRefresh
//       );
//     };
//   }, [fetchTransactions]);

//   /* =======================================================
//      DATE FILTER
//   ======================================================= */
// const isWithinDateFilter = useCallback(
//   (dateValue) => {
//     if (!dateValue) {
//       return false;
//     }

//     const date = dayjs(dateValue);

//     if (!date.isValid()) {
//       return false;
//     }

//     if (dateFilter === "today") {
//       return date.isSame(dayjs(), "day");
//     }

//     if (dateFilter === "custom") {
//       if (!customDate) {
//         return true;
//       }

//       return date.isSame(
//         customDate,
//         "day"
//       );
//     }

//     return true;
//   },
//   [
//     dateFilter,
//     customDate,
//   ]
// );

//   /* =======================================================
//      FILTER TRANSACTIONS
//   ======================================================= */

//   const filteredTransactions =
//     useMemo(() => {
//       const search =
//         searchValue
//           .trim()
//           .toLowerCase();

//       return transactions.filter(
//         (transaction) => {
//           if (
//             !isWithinDateFilter(
//               transaction.normalizedDate
//             )
//           ) {
//             return false;
//           }

//           /* Doctor */
        

//           /* Payment method */
//           if (
//             paymentMethod !== "All"
//           ) {
//             const method =
//               String(
//                 transaction.normalizedPaymentMethod ||
//                   ""
//               ).toLowerCase();

//             if (
//               !method.includes(
//                 paymentMethod.toLowerCase()
//               )
//             ) {
//               return false;
//             }
//           }

//           /* Transaction type */
//           if (
//             transactionType ===
//               "Payments" &&
//             transaction.normalizedType ===
//               "Refund"
//           ) {
//             return false;
//           }

//           if (
//             transactionType ===
//               "Refunds" &&
//             transaction.normalizedType !==
//               "Refund"
//           ) {
//             return false;
//           }

//           /* Appointment status */
//           if (
//             appointmentStatus !==
//               "All" &&
//             transaction.normalizedStatus
//               .toLowerCase() !==
//               appointmentStatus.toLowerCase()
//           ) {
//             return false;
//           }

//           /* Appointment type */
//           if (
//             appointmentType !==
//               "All"
//           ) {
//             const currentType =
//               String(
//                 transaction.normalizedAppointmentType ||
//                   ""
//               ).toLowerCase();

//             const selectedType =
//               appointmentType.toLowerCase();

//             if (
//               !currentType.includes(
//                 selectedType
//               )
//             ) {
//               return false;
//             }
//           }

//           /* Search */
//           if (search) {
//             const haystack = [
//               transaction.normalizedReference,
//               transaction.normalizedAppointmentNo,
//               transaction.normalizedDoctorName,
//               transaction.normalizedPatientName,
//               transaction.normalizedPatientNumber,
//               transaction.normalizedPaymentMethod,
//               transaction.normalizedType,
//               transaction.normalizedStatus,
//               transaction.normalizedService,
//             ]
//               .join(" ")
//               .toLowerCase();

//             if (
//               !haystack.includes(search)
//             ) {
//               return false;
//             }
//           }

//           return true;
//         }
//       );
//    }, [
//   transactions,
//   isWithinDateFilter,
//   paymentMethod,
//   transactionType,
//   appointmentStatus,
//   appointmentType,
//   searchValue,
// ]);

// // =======================================================
// // FRONTEND PAGINATION
// // Custom Date = show all transactions
// // Today = show only 10 transactions per page
// // =======================================================

// const paginatedTransactions = useMemo(() => {
//   // Custom date:
//   // Show ALL transactions together
//   if (dateFilter === "custom") {
//     return filteredTransactions;
//   }

//   // Today / normal view:
//   // Show only current page records
//   const startIndex =
//     (currentPage - 1) * pageSize;

//   const endIndex =
//     startIndex + pageSize;

//   return filteredTransactions.slice(
//     startIndex,
//     endIndex
//   );
// }, [
//   filteredTransactions,
//   currentPage,
//   pageSize,
//   dateFilter,
// ]);

// useEffect(() => {
//   setCurrentPage(1);
// }, [
//   dateFilter,
//   customDate,
//   doctor,
//   paymentMethod,
//   transactionType,
//   appointmentStatus,
//   appointmentType,
//   searchValue,
// ]);

//   /* =======================================================
//      TOTALS
//   ======================================================= */

//   const totals = useMemo(() => {
//     return filteredTransactions.reduce(
//       (acc, transaction) => {
//         const amount = toNumber(
//           transaction.normalizedAmount
//         );

//         const method = String(
//           transaction.normalizedPaymentMethod ||
//             ""
//         ).toLowerCase();

//         if (
//           transaction.normalizedType ===
//           "Refund"
//         ) {
//           acc.refundAmount += amount;
//           return acc;
//         }

//         acc.netAmount += amount;

//         if (
//           isOnlineMethod(method)
//         ) {
//           acc.onlineAmount += amount;
//         }

//         if (
//           method.includes("cash")
//         ) {
//           acc.cashAmount += amount;
//         }

//         if (
//           method.includes("card")
//         ) {
//           acc.cardAmount += amount;
//         }

//         if (
//           method.includes("phonepe")
//         ) {
//           acc.phonePeAmount += amount;
//         }

//         if (
//           method.includes("gpay") ||
//           method.includes("google pay")
//         ) {
//           acc.gpayAmount += amount;
//         }

//         return acc;
//       },
//       {
//         netAmount: 0,
//         onlineAmount: 0,
//         refundAmount: 0,
//         cashAmount: 0,
//         cardAmount: 0,
//         phonePeAmount: 0,
//         gpayAmount: 0,
//       }
//     );
//   }, [filteredTransactions]);

//   /* =======================================================
//      PDF DOWNLOAD
//   ======================================================= */

//   const handleDownloadPDF =
//     useCallback(() => {
//       if (!filteredTransactions.length) {
//         message.warning(
//           "No data available to export."
//         );
//         return;
//       }

//       try {
//         const doc = new jsPDF({
//           orientation: "landscape",
//           unit: "mm",
//           format: "a4",
//         });

//         // Embed a Unicode font (Noto Sans Devanagari) so
//         // Hindi / non-Latin patient, doctor, service names
//         // render correctly instead of garbled characters.
//         registerUnicodeFont(doc);

//         doc.setFontSize(16);

//         doc.text(
//           "Transactions Report",
//           14,
//           15
//         );

//         doc.setFontSize(8);

//         doc.text(
//           `Generated on: ${new Date().toLocaleString()}`,
//           14,
//           21
//         );

//         doc.text(
//           `Records in this export: ${filteredTransactions.length}`,
//           14,
//           25
//         );

//         const head = [
//           [
//             "S.No.",
//             "Appointment No.",
//             "Transaction ID",
//             "Order ID",
//             tableHeaders.dateTime,
//             tableHeaders.payment,
//             "Patient Number",
//             tableHeaders.doctor,
//             tableHeaders.serviceType,
//             "Appointment Mode",
//             "Appointment Type",
//             tableHeaders.paymentMode,
//             "Transaction Type",
//             tableHeaders.status,
//             tableHeaders.amount,
//           ],
//         ];

//         const body =
//           filteredTransactions.map(
//             (transaction, index) => [
//               index + 1,

//               pdfText(
//                 transaction.normalizedAppointmentNo
//               ),

//               pdfText(
//                 transaction.normalizedTransactionId
//               ),

//               pdfText(
//                 transaction.normalizedOrderId
//               ),

//               transaction.normalizedDate &&
//               dayjs(
//                 transaction.normalizedDate
//               ).isValid()
//                 ? dayjs(
//                     transaction.normalizedDate
//                   ).format(
//                     "DD/MM/YYYY hh:mm A"
//                   )
//                 : "Not specified",

//               pdfText(
//                 transaction.normalizedPatientName
//               ),

//               pdfText(
//                 transaction.normalizedPatientNumber
//               ),

//               pdfText(
//                 transaction.normalizedDoctorName
//               ),

//               pdfText(
//                 transaction.normalizedService
//               ),

//               pdfText(
//                 transaction.normalizedAppointmentMode
//               ),

//               pdfText(
//                 transaction.normalizedAppointmentType
//               ),

//               pdfText(
//                 transaction.normalizedPaymentMethod
//               ),

//               pdfText(
//                 transaction.normalizedType
//               ),

//               pdfText(
//                 transaction.normalizedStatus
//               ),

//               `${
//                 transaction.normalizedType ===
//                 "Refund"
//                   ? "-"
//                   : "+"
//               }${formatCurrencyForPdf(
//                 Math.abs(
//                   toNumber(
//                     transaction.normalizedAmount
//                   )
//                 )
//               )}`,
//             ]
//           );

//         autoTable(doc, {
//           head,
//           body,
//           startY: 30,

//           margin: {
//             left: 8,
//             right: 8,
//           },

//           styles: {
//             font: "NotoSans",
//             fontSize: 5.5,
//             cellPadding: 1.5,
//             overflow: "linebreak",
//             valign: "middle",
//           },

//           headStyles: {
//             font: "NotoSans",
//             fontStyle: "bold",
//             fontSize: 5.5,
//             fillColor: [7, 83, 145],
//             textColor: 255,
//           },

//           columnStyles: {
//             0: {
//               cellWidth: 8,
//             },

//             1: {
//               cellWidth: 25,
//             },

//             2: {
//               cellWidth: 27,
//             },

//             3: {
//               cellWidth: 25,
//             },

//             4: {
//               cellWidth: 25,
//             },

//             5: {
//               cellWidth: 27,
//             },

//             6: {
//               cellWidth: 22,
//             },

//             7: {
//               cellWidth: 25,
//             },

//             8: {
//               cellWidth: 25,
//             },

//             9: {
//               cellWidth: 23,
//             },

//             10: {
//               cellWidth: 23,
//             },

//             11: {
//               cellWidth: 20,
//             },

//             12: {
//               cellWidth: 19,
//             },

//             13: {
//               cellWidth: 19,
//             },

//             14: {
//               cellWidth: 22,
//             },
//           },

//           didDrawPage: (data) => {
//             doc.setFontSize(7);

//             doc.text(
//               `Page ${data.pageNumber}`,
//               doc.internal.pageSize.getWidth() -
//                 22,
//               doc.internal.pageSize.getHeight() -
//                 7
//             );
//           },
//         });

//         const finalY =
//           doc.lastAutoTable?.finalY ||
//           30;

//         const pageHeight =
//           doc.internal.pageSize.getHeight();

//         let totalsY =
//           finalY + 8;

//         if (
//           totalsY >
//           pageHeight - 12
//         ) {
//           doc.addPage();
//           totalsY = 15;
//         }

//         doc.setFontSize(9);

//         doc.text(
//           `Net Amount: ${formatCurrencyForPdf(
//             totals.netAmount
//           )}    Refund Amount: ${formatCurrencyForPdf(
//             totals.refundAmount
//           )}`,
//           14,
//           totalsY
//         );

//         doc.save(
//           `transactions-${dayjs().format(
//             "YYYY-MM-DD"
//           )}.pdf`
//         );
//       } catch (error) {
//         console.error(
//           "Failed to generate PDF:",
//           error
//         );

//         message.error(
//           "Unable to generate PDF. Please try again."
//         );
//       }
//     }, [
//       filteredTransactions,
//       totals,
//       tableHeaders,
//     ]);

//   /* =======================================================
//      EXPORT REPORT
//   ======================================================= */

//   // Convert the currently visible/filtered transactions into
//   // simple rows that can be used by CSV and Excel exports.
//   const getExportRows = useCallback(() => {
//     return filteredTransactions.map((record, index) => ({
//       "S.No.": index + 1,
//       "Appointment No.": record.normalizedAppointmentNo || "—",
//       "Transaction ID": record.normalizedTransactionId || "—",
//       "Order ID": record.normalizedOrderId || "—",
//       [tableHeaders.dateTime]:
//         record.normalizedDate && dayjs(record.normalizedDate).isValid()
//           ? dayjs(record.normalizedDate).format("DD/MM/YYYY h:mm A")
//           : "—",
//       [tableHeaders.payment]: record.normalizedPatientName || "—",
//       "Patient Number": record.normalizedPatientNumber || "—",
//       [tableHeaders.doctor]: record.normalizedDoctorName || "—",
//       [tableHeaders.serviceType]: record.normalizedService || "—",
//       "Appointment Mode": record.normalizedAppointmentMode || "—",
//       "Appointment Type": record.normalizedAppointmentType || "—",
//       [tableHeaders.paymentMode]: record.normalizedPaymentMethod || "—",
//       "Transaction Type": record.normalizedType || "—",
//       [tableHeaders.status]: record.normalizedStatus || "—",
//       [tableHeaders.amount]: toNumber(record.normalizedAmount),
//     }));
//   }, [filteredTransactions, tableHeaders]);

//   const escapeCsvValue = (value) => {
//     const text = value === null || value === undefined ? "" : String(value);
//     return `"${text.replace(/"/g, '""')}"`;
//   };

//   const handleExportCSV = useCallback(() => {
//     try {
//       const rows = getExportRows();

//       if (!rows.length) {
//         message.warning("No transaction data available to export.");
//         return;
//       }

//       const headers = Object.keys(rows[0]);
//       const csv = [
//         headers.map(escapeCsvValue).join(","),
//         ...rows.map((row) =>
//           headers.map((header) => escapeCsvValue(row[header])).join(",")
//         ),
//       ].join("\r\n");

//       const blob = new Blob(["\uFEFF" + csv], {
//         type: "text/csv;charset=utf-8;",
//       });

//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = `transactions-${dayjs().format("YYYY-MM-DD")}.csv`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);

//       message.success("CSV report exported successfully.");
//     } catch (error) {
//       console.error("Failed to export CSV:", error);
//       message.error("Unable to export CSV report. Please try again.");
//     }
//   }, [getExportRows]);

//   const handleExportExcel = useCallback(() => {
//     try {
//       const rows = getExportRows();

//       if (!rows.length) {
//         message.warning("No transaction data available to export.");
//         return;
//       }

//       // Excel-compatible HTML workbook. This does not require
//       // adding another npm package to the project.
//       const headers = Object.keys(rows[0]);
//       const escapeHtml = (value) =>
//         String(value === null || value === undefined ? "" : value)
//           .replace(/&/g, "&amp;")
//           .replace(/</g, "&lt;")
//           .replace(/>/g, "&gt;")
//           .replace(/"/g, "&quot;");

//       const tableRows = [
//         `<tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr>`,
//         ...rows.map(
//           (row) =>
//             `<tr>${headers
//               .map((header) => `<td>${escapeHtml(row[header])}</td>`)
//               .join("")}</tr>`
//         ),
//       ].join("");

//       const excelHtml = `
//         <html xmlns:o="urn:schemas-microsoft-com:office:office"
//               xmlns:x="urn:schemas-microsoft-com:office:excel"
//               xmlns="http://www.w3.org/TR/REC-html40">
//           <head>
//             <meta charset="UTF-8" />
//             <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Transactions</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
//             <style>
//               table { border-collapse: collapse; }
//               th, td { border: 1px solid #d9d9d9; padding: 6px 8px; }
//               th { font-weight: bold; }
//             </style>
//           </head>
//           <body>
//             <table>${tableRows}</table>
//           </body>
//         </html>`;

//       const blob = new Blob([excelHtml], {
//         type: "application/vnd.ms-excel;charset=utf-8;",
//       });

//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = `transactions-${dayjs().format("YYYY-MM-DD")}.xls`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);

//       message.success("Excel report exported successfully.");
//     } catch (error) {
//       console.error("Failed to export Excel:", error);
//       message.error("Unable to export Excel report. Please try again.");
//     }
//   }, [getExportRows]);

//   const exportItems = [
//     {
//       key: "pdf",
//       icon: <FilePdfOutlined style={{ color: "#ef4444" }} />,
//       label: "Export as PDF",
//     },
//     {
//       key: "csv",
//       icon: <FileTextOutlined style={{ color: "#8fd694" }} />,
//       label: "Export as CSV",
//     },
//     {
//       key: "excel",
//       icon: <FileExcelOutlined style={{ color: "#16803a" }} />,
//       label: "Export as Excel",
//     },
//   ];

//   const handleExportMenuClick = ({ key }) => {
//     if (key === "pdf") {
//       handleDownloadPDF();
//     } else if (key === "csv") {
//       handleExportCSV();
//     } else if (key === "excel") {
//       handleExportExcel();
//     }
//   };

//   /* =======================================================
//      TABLE COLUMNS
//      -------------------------------------------------------
//      Header labels are taken from API `table_headers` when
//      available. DEFAULT_TABLE_HEADERS are used as fallback.
//   ======================================================= */

//   const tableColumns = [
//     {
//       title: tableHeaders.payment,
//       key: "payment",
//       width: 190,

//       render: (_, record) => (
//         <div className="payment-cell">
//           <strong>
//             {record.normalizedPatientName}
//           </strong>

//           <span>
//             {record.normalizedPatientNumber}
//           </span>
//         </div>
//       ),
//     },

//     {
//       title: tableHeaders.dateTime,
//       key: "date",
//       width: 145,

//       render: (_, record) => (
//         <div className="date-time-cell">
//           <span>
//             {record.normalizedDate &&
//             dayjs(
//               record.normalizedDate
//             ).isValid()
//               ? dayjs(
//                   record.normalizedDate
//                 ).format(
//                   "DD/MM/YYYY"
//                 )
//               : "—"}
//           </span>

//           <small>
//             {record.normalizedDate &&
//             dayjs(
//               record.normalizedDate
//             ).isValid()
//               ? dayjs(
//                   record.normalizedDate
//                 ).format("h:mm A")
//               : ""}
//           </small>
//         </div>
//       ),
//     },

//     {
//       title: tableHeaders.amount,
//       key: "amount",
//       width: 110,

//       render: (_, record) => {
//         const isRefund =
//           record.normalizedType ===
//           "Refund";

//         return (
//           <span
//             className={`amount-cell ${
//               isRefund
//                 ? "amount-refund"
//                 : ""
//             }`}
//           >
//             {isRefund ? "-" : "+"}
//             {formatCurrency(
//               Math.abs(
//                 record.normalizedAmount
//               )
//             )}
//           </span>
//         );
//       },
//     },

//     {
//       title: tableHeaders.status,
//       key: "status",
//       width: 115,

//       render: (_, record) => {
//         const status =
//           record.normalizedStatus;

//         const statusClass =
//           statusColorMap[
//             String(
//               status
//             ).toLowerCase()
//           ] || "default";

//         return (
//           <span
//             className={`transaction-status ${statusClass}`}
//           >
//             {getStatusIcon(status)}
//             {status}
//           </span>
//         );
//       },
//     },

//     {
//       title: tableHeaders.doctor,
//       key: "doctor",
//       width: 155,

//       render: (_, record) => (
//         <span className="doctor-cell">
//           {record.normalizedDoctorName}
//         </span>
//       ),
//     },

//     {
//       title: tableHeaders.serviceType,
//       key: "service",
//       width: 170,

//       render: (_, record) => (
//         <span className="service-cell">
//           {record.normalizedService}
//         </span>
//       ),
//     },

//     {
//       title: tableHeaders.paymentMode,
//       key: "paymentMode",
//       width: 130,

//       render: (_, record) => (
//         <span className="payment-mode-cell">
//           {record.normalizedPaymentMethod}
//         </span>
//       ),
//     },

//     {
//       title: tableHeaders.action,
//       key: "action",
//       width: 70,
//       align: "center",

//       render: (_, record) => (
//         <button
//           type="button"
//           className="row-download-button"
//           title="Download transaction"
//           onClick={() => {
//             const doc =
//               new jsPDF();

//             // Same Unicode font fix as the bulk export above,
//             // so a single-transaction PDF also renders Hindi
//             // patient/doctor names correctly.
//             registerUnicodeFont(doc);

//             doc.setFontSize(16);

//             doc.text(
//               "Transaction Details",
//               14,
//               18
//             );

//             doc.setFontSize(10);

//             const details = [
//               [
//                 "Appointment No.",
//                 pdfText(
//                   record.normalizedAppointmentNo
//                 ),
//               ],

//               [
//                 "Transaction ID",
//                 pdfText(
//                   record.normalizedTransactionId
//                 ),
//               ],

//               [
//                 "Order ID",
//                 pdfText(
//                   record.normalizedOrderId
//                 ),
//               ],

//               [
//                 "Reference ID",
//                 pdfText(
//                   record.normalizedReference
//                 ),
//               ],

//               [
//                 "Date & Time",
//                 record.normalizedDate &&
//                 dayjs(
//                   record.normalizedDate
//                 ).isValid()
//                   ? dayjs(
//                       record.normalizedDate
//                     ).format(
//                       "DD/MM/YYYY hh:mm A"
//                     )
//                   : "—",
//               ],

//               [
//                 "Patient",
//                 pdfText(
//                   record.normalizedPatientName
//                 ),
//               ],

//               [
//                 "Patient Number",
//                 pdfText(
//                   record.normalizedPatientNumber
//                 ),
//               ],

//               [
//                 "Doctor",
//                 pdfText(
//                   record.normalizedDoctorName
//                 ),
//               ],

//               [
//                 "Service",
//                 pdfText(
//                   record.normalizedService
//                 ),
//               ],

//               [
//                 "Appointment Mode",
//                 pdfText(
//                   record.normalizedAppointmentMode
//                 ),
//               ],

//               [
//                 "Appointment Type",
//                 pdfText(
//                   record.normalizedAppointmentType
//                 ),
//               ],

//               [
//                 "Payment Mode",
//                 pdfText(
//                   record.normalizedPaymentMethod
//                 ),
//               ],

//               [
//                 "Transaction Type",
//                 pdfText(
//                   record.normalizedType
//                 ),
//               ],

//               [
//                 "Status",
//                 pdfText(
//                   record.normalizedStatus
//                 ),
//               ],

//               [
//                 "Amount",
//                 `${
//                   record.normalizedType ===
//                   "Refund"
//                     ? "-"
//                     : "+"
//                 }${formatCurrencyForPdf(
//                   Math.abs(
//                     toNumber(
//                       record.normalizedAmount
//                     )
//                   )
//                 )}`,
//               ],
//             ];

//             autoTable(doc, {
//               startY: 28,
//               body: details,
//               theme: "grid",

//               styles: {
//                 font: "NotoSans",
//                 fontSize: 9,
//                 cellPadding: 2,
//                 overflow: "linebreak",
//               },

//               columnStyles: {
//                 0: {
//                   cellWidth: 45,
//                   fontStyle: "bold",
//                 },

//                 1: {
//                   cellWidth: 135,
//                 },
//               },
//             });

//             doc.save(
//               `transaction-${
//                 record.normalizedAppointmentNo ||
//                 record.key
//               }.pdf`
//             );
//           }}
//         >
//           <DownloadOutlined />
//         </button>
//       ),
//     },
//   ];

//   /* =======================================================
//      RENDER
//   ======================================================= */

//   return (
//     <Layout className="billing-layout">
//       <Content className="billing-content">
//         <div className="transactions-page">

//           {/* =================================================
//               PAGE HEADER
//           ================================================= */}

//           <div className="transactions-header">

//             <div className="transactions-heading">
//             <Title
//   level={3}
//   className="transactions-title"
// >
//   {pageHeader.title}
// </Title>

//              <Text className="transactions-subtitle">
//   {pageHeader.subtitle}
// </Text>
//             </div>

//             <Dropdown
//               menu={{
//                 items: exportItems,
//                 onClick:
//                   handleExportMenuClick,
//               }}
//               trigger={["click"]}
//             >
//               <Button
//                 type="primary"
//                 className="export-button"
//               >
//                 <FilePdfOutlined />
//                 Export Report
//                 <DownOutlined />
//               </Button>
//             </Dropdown>

//           </div>

//           {/* =================================================
//               STAT CARDS
//           ================================================= */}

//           <div className="transaction-stat-grid">

//             <StatCard
//               title="Net Amount"
//               value={totals.netAmount}
//               highlighted
//               icon={
//                 <span className="stat-icon net-amount-icon">
//                   ₹
//                 </span>
//               }
//               subtitle={`${totalTransactions} Total Transactions`}
//             />

//             <StatCard
//               title="Online Amount"
//               value={totals.onlineAmount}
//               highlighted
//               icon={
//                 <span className="stat-icon online-amount-icon">
//                   UPI
//                 </span>
//               }
//               subtitle="UPI + Card"
//             />

//             <StatCard
//               title="Refund"
//               value={totals.refundAmount}
//               icon={
//                 <span className="stat-icon stat-icon-refund">
//                   <UndoOutlined />
//                 </span>
//               }
//             />

//             <StatCard
//               title="Cash"
//               value={totals.cashAmount}
//               icon={
//                 <span className="stat-icon stat-icon-cash">
//                   ₹
//                 </span>
//               }
//             />

//             <StatCard
//               title="Card"
//               value={totals.cardAmount}
//               icon={
//                 <span className="stat-icon stat-icon-card">
//                   <CreditCardOutlined />
//                 </span>
//               }
//             />

//           </div>

//           {/* =================================================
//               TRANSACTION CONTENT PANEL
//           ================================================= */}

//           <div className="transaction-panel">

//             {/* FILTER BAR */}

//             <div className="transaction-filter-bar">

//               <div className="transaction-filters">

//                 {/* DATE */}

//                 <Select
//                   value={dateFilter}
//                   onChange={setDateFilter}
//                   options={
//                     dateFilterOptions
//                   }
//                   suffixIcon={
//                     <DownOutlined />
//                   }
//                   className="filter-select"
//                   popupClassName="transaction-select-dropdown"
//                   prefix={
//                     <CalendarOutlined />
//                   }
//                 />

//                 {/* STATUS */}

//                 <Select
//                   value={
//                     appointmentStatus
//                   }
//                   onChange={
//                     setAppointmentStatus
//                   }
//                   className="filter-select"
//                   popupClassName="transaction-select-dropdown"
//                   options={[
//                     {
//                       value: "All",
//                       label: "Status",
//                     },
//                     {
//                       value: "Completed",
//                       label: "Completed",
//                     },
//                     {
//                       value: "Pending",
//                       label: "Pending",
//                     },
//                     {
//                       value: "Failed",
//                       label: "Failed",
//                     },
//                     {
//                       value: "Cancelled",
//                       label: "Cancelled",
//                     },
//                   ]}
//                   suffixIcon={
//                     <DownOutlined />
//                   }
//                   prefix={
//                     <CheckCircleFilled />
//                   }
//                 />

//                 {/* DOCTOR */}

//                 <Select
//                   value={doctor}
//                   onChange={setDoctor}
//                   allowClear
//                   placeholder="Doctor"
//                   options={
//                     doctorOptions
//                   }
//                   notFoundContent="No doctors found"
//                   className="filter-select"
//                   popupClassName="transaction-select-dropdown"
//                   suffixIcon={
//                     <DownOutlined />
//                   }
//                   prefix={
//                     <MedicineBoxOutlined />
//                   }
//                 />

//                 {/* PAYMENT METHOD */}

//                 <Select
//                   value={paymentMethod}
//                   onChange={
//                     setPaymentMethod
//                   }
//                   className="filter-select payment-filter"
//                   popupClassName="transaction-select-dropdown"
//                   options={[
//                     {
//                       value: "All",
//                       label:
//                         "Payment Method",
//                     },
//                     {
//                       value: "Cash",
//                       label: "Cash",
//                     },
//                     {
//                       value: "Card",
//                       label: "Card",
//                     },
//                     {
//                       value: "Online",
//                       label: "Online",
//                     },
                   
//                   ]}
//                   suffixIcon={
//                     <DownOutlined />
//                   }
//                   prefix={
//                     <WalletOutlined />
//                   }
//                 />

//               </div>

//               {/* SEARCH */}

//               <Input
//                 value={searchValue}
//                 onChange={(event) =>
//                   setSearchValue(
//                     event.target.value
//                   )
//                 }
//                 allowClear
//                 prefix={
//                   <SearchOutlined />
//                 }
//                 placeholder="Search"
//                 className="transaction-search"
//               />

//             </div>

//             {/* CUSTOM RANGE */}

//           {dateFilter === "custom" && (
//   <div className="custom-date-container">
//     <DatePicker
//       value={customDate}
//       onChange={setCustomDate}
//       format="DD/MM/YYYY"
//       placeholder="Select Date"
//       className="custom-date-picker"
//     />
//   </div>
// )}

//             {/* TABLE */}

//             <div className="transaction-table-wrapper">

//               <Table
//                className="transaction-table"
//   columns={tableColumns}
//   dataSource={
//     paginatedTransactions
//   }
//                 loading={loading}
//                 pagination={false}
//                 bordered={false}
//                 rowKey="key"
//                 locale={{
//                   emptyText: (
//                     <Empty
//                       description="No transactions found"
//                       image={
//                         Empty.PRESENTED_IMAGE_SIMPLE
//                       }
//                     />
//                   ),
//                 }}
//                 scroll={{
//                   x: 1080,
//                 }}
//               />
//      {dateFilter !== "custom" &&
//   filteredTransactions.length > 10 && (
//                 <div
//                   className="transaction-pagination"
//                   style={{
//                     display: "flex",
//                     justifyContent:
//                       "flex-end",
//                     alignItems:
//                       "center",
//                     padding: "16px 0",
//                   }}
//                 >
//                      <Pagination
//         current={currentPage}
//         pageSize={pageSize}
//         total={
//           filteredTransactions.length
//         }
//         showSizeChanger={false}
//         onChange={(page) => {
//           setCurrentPage(page);
//         }}
//         showTotal={(total, range) =>
//           `${range[0]}-${range[1]} of ${total} transactions`
//         }
//       />

//                 </div>
//               )}

//             </div>

//           </div>

//         </div>
//       </Content>
//     </Layout>
//   );
// }






// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";

// import {
//   Layout,
//   Input,
//   Button,
//   Select,
//   Card,
//   Statistic,
//   Table,
//   Typography,
//   Empty,
//   message,
//   DatePicker,
//   Dropdown,
//   Pagination,
// } from "antd";

// import {
//   SearchOutlined,
//   FilePdfOutlined,
//   FileTextOutlined,
//   FileExcelOutlined,
//   DownOutlined,
//   CalendarOutlined,
//   MedicineBoxOutlined,
//   WalletOutlined,
//   CreditCardOutlined,
//   DownloadOutlined,
//   CheckCircleFilled,
//   ClockCircleFilled,
//   CloseCircleFilled,
//   UndoOutlined,
// } from "@ant-design/icons";

// import axios from "axios";
// import dayjs from "dayjs";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// import { useData } from "../../../context/data-context";
// import { registerUnicodeFont } from "./pdfFonts";

// import "./Index.css";

// const { Content } = Layout;
// const { Text, Title } = Typography;

// /* =========================================================
//    CONSTANTS
// ========================================================= */

// const DASHBOARD_URL = "/apiV1/dashboard/";

// // Payment rows requested per API page.
// // Bigger page = fewer API calls (e.g. 1900 rows: 50 -> 38 calls,
// // 200 -> 10 calls). If the backend returns an error for this size,
// // lower it (e.g. 100 / 50).
// const PAYMENT_PAGE_SIZE = 200;

// // How many of the remaining pages are requested at the same time.
// const PAGE_FETCH_CONCURRENCY = 4;

// // Auto-refresh on tab focus / visibility will NOT fire again
// // within this window (prevents duplicate calls).
// const AUTO_REFRESH_MIN_INTERVAL_MS = 60 * 1000;

// /* =========================================================
//    HELPERS
// ========================================================= */

// const toNumber = (value) => {
//   const parsed = Number(value);
//   return Number.isFinite(parsed) ? parsed : 0;
// };

// const toArray = (value) => (Array.isArray(value) ? value : []);

// const pickFirstValue = (record, keys = []) => {
//   for (const key of keys) {
//     const value = record?.[key];

//     if (value !== undefined && value !== null && value !== "") {
//       return value;
//     }
//   }

//   return null;
// };

// const formatCurrency = (value) => {
//   return `₹${toNumber(value).toLocaleString("en-IN", {
//     minimumFractionDigits: 0,
//     maximumFractionDigits: 2,
//   })}`;
// };

// const formatCurrencyForPdf = (value) => {
//   return `Rs. ${toNumber(value).toFixed(2)}`;
// };

// const pdfText = (value, fallback = "—") => {
//   if (value === undefined || value === null || value === "") {
//     return fallback;
//   }

//   return String(value);
// };

// /*
//  * Safely reads + parses JSON from localStorage.
//  * Never throws.
//  */
// const readStorageJSON = (key) => {
//   try {
//     const raw = localStorage.getItem(key);
//     return raw ? JSON.parse(raw) : null;
//   } catch (error) {
//     return null;
//   }
// };

// /*
//  * Converts a value (id / object) into a stable primitive so it can be
//  * safely used as a hook dependency. Objects create a NEW reference on
//  * every render, which re-creates callbacks and re-triggers effects.
//  */
// const toPrimitiveId = (value) => {
//   if (value && typeof value === "object") {
//     return value.id ?? value.value ?? value.branch ?? null;
//   }

//   return value ?? null;
// };

// const escapeCsvValue = (value) => {
//   const text = value === null || value === undefined ? "" : String(value);
//   return `"${text.replace(/"/g, '""')}"`;
// };

// const escapeHtml = (value) =>
//   String(value === null || value === undefined ? "" : value)
//     .replace(/&/g, "&amp;")
//     .replace(/</g, "&lt;")
//     .replace(/>/g, "&gt;")
//     .replace(/"/g, "&quot;");

// /*
//  * Combines the transaction date with the actual appointment time.
//  *
//  * Example:
//  * 2026-09-17 + 14:30:00  ->  2026-09-17 14:30:00
//  */
// const combineDateAndTime = (dateValue, timeValue) => {
//   if (!dateValue) {
//     return null;
//   }

//   if (!timeValue) {
//     return dateValue;
//   }

//   const dateText = String(dateValue).trim();
//   const timeText = String(timeValue).trim();

//   const parsed = dayjs(`${dateText}T${timeText}`);

//   return parsed.isValid() ? parsed.format("YYYY-MM-DD HH:mm:ss") : dateValue;
// };

// /* =========================================================
//    STATUS
// ========================================================= */

// const statusColorMap = {
//   completed: "success",
//   paid: "success",
//   success: "success",
//   refunded: "refund",
//   refund: "refund",
//   reverted: "refund",
//   rollback: "refund",
//   failed: "failed",
//   cancelled: "failed",
//   pending: "pending",
//   processing: "processing",
// };

// const normalizeStatus = (record) => {
//   const rawStatus = String(
//     pickFirstValue(record, [
//       "transaction_status",
//       "status",
//       "payment_status",
//       "refund_status",
//       "appointment_status",
//     ]) || ""
//   ).toLowerCase();

//   if (
//     record?.is_refund ||
//     record?.is_reverted ||
//     rawStatus.includes("refund") ||
//     rawStatus.includes("revert")
//   ) {
//     return "Refunded";
//   }

//   if (
//     rawStatus.includes("success") ||
//     rawStatus.includes("complete") ||
//     rawStatus.includes("paid")
//   ) {
//     return "Completed";
//   }

//   if (rawStatus.includes("cancel")) {
//     return "Cancelled";
//   }

//   if (rawStatus.includes("pending") || rawStatus.includes("process")) {
//     return "Pending";
//   }

//   if (rawStatus.includes("fail")) {
//     return "Failed";
//   }

//   return rawStatus
//     ? rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1)
//     : "Completed";
// };

// /* =========================================================
//    TRANSACTION TYPE
// ========================================================= */

// const normalizeType = (record) => {
//   const explicitType = String(
//     pickFirstValue(record, ["transaction_type", "type", "payment_type"]) || ""
//   ).toLowerCase();

//   if (record?.is_subscription || explicitType.includes("subscription")) {
//     return "Subscription";
//   }

//   if (
//     record?.is_refund ||
//     record?.is_reverted ||
//     explicitType.includes("refund") ||
//     explicitType.includes("revert")
//   ) {
//     return "Refund";
//   }

//   return "Payment";
// };

// /* =========================================================
//    PAYMENT METHOD
// ========================================================= */

// const normalizePaymentMethod = (record) => {
//   const rawMethod = pickFirstValue(record, [
//     "payment_method",
//     "paymentMethod",
//     "mode_of_payment",
//     "payment_mode",
//   ]);

//   if (!rawMethod) {
//     return "Not specified";
//   }

//   return String(rawMethod)
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (char) => char.toUpperCase());
// };

// /* =========================================================
//    AMOUNT
// ========================================================= */

// const normalizeAmount = (record, normalizedType) => {
//   if (normalizedType === "Refund") {
//     return toNumber(
//       pickFirstValue(record, [
//         "refund",
//         "refund_amount",
//         "refunded_amount",
//         "amount",
//         "net_amount",
//         "total",
//       ])
//     );
//   }

//   return toNumber(
//     pickFirstValue(record, [
//       "net_amount",
//       "paid_amount",
//       "amount",
//       "total",
//       "charge",
//     ])
//   );
// };

// /* =========================================================
//    PAYMENT METHOD CLASSIFICATION
// ========================================================= */

// const isOnlineMethod = (methodLabel) => {
//   const method = String(methodLabel || "").toLowerCase();

//   return (
//     method.includes("phonepe") ||
//     method.includes("gpay") ||
//     method.includes("google pay") ||
//     method.includes("upi") ||
//     method.includes("card") ||
//     method.includes("online") ||
//     method.includes("net banking") ||
//     method.includes("netbanking")
//   );
// };

// /* =========================================================
//    NORMALIZE TRANSACTION
// ========================================================= */

// const normalizeTransaction = (record, index, appointmentMap = {}) => {
//   const type = normalizeType(record);
//   const status = normalizeStatus(record);
//   const amount = normalizeAmount(record, type);

//   const orderId = pickFirstValue(record, [
//     "order_id",
//     "reference_id",
//     "transaction_id",
//     "appointment_or_order_id",
//     "id",
//   ]);

//   const dateValue = pickFirstValue(record, [
//     "date",
//     "appointment_date",
//     "appointmentDate",
//     "created_at",
//     "updated_at",
//     "transaction_date",
//   ]);

//   // Find appointment number from transaction.
//   const appointmentNo = pickFirstValue(record, [
//     "appointment_no",
//     "appointment_number",
//     "appointmentNo",
//   ]);

//   // Find matching appointment from today_appointments.
//   const matchingAppointment = appointmentNo
//     ? appointmentMap[appointmentNo]
//     : null;

//   // Get actual appointment time.
//   const appointmentTime = pickFirstValue(matchingAppointment, [
//     "appointment_time",
//     "appointmentTime",
//     "time",
//     "start_time",
//     "startTime",
//   ]);

//   // Combine date and appointment time.
//   const normalizedDateTime = combineDateAndTime(dateValue, appointmentTime);

//   return {
//     ...record,

//     key: record?.id ?? `${orderId || "transaction"}-${index}`,

//     normalizedType: type,
//     normalizedStatus: status,
//     normalizedAmount: amount,

//     // Date + actual time whenever appointment time is available.
//     normalizedDate: normalizedDateTime,

//     normalizedReference:
//       pickFirstValue(record, ["reference_id", "referenceId"]) ||
//       orderId ||
//       "—",

//     normalizedTransactionId:
//       pickFirstValue(record, [
//         "transaction_id",
//         "transactionId",
//         "txn_id",
//         "txnId",
//       ]) || "—",

//     normalizedOrderId:
//       pickFirstValue(record, ["order_id", "orderId"]) || "—",

//     normalizedAppointmentNo:
//       pickFirstValue(record, [
//         "appointment_no",
//         "appointment_number",
//         "appointmentNo",
//       ]) || "—",

//     normalizedAppointmentMode:
//       pickFirstValue(record, [
//         "appointment_mode",
//         "appointmentMode",
//         "mode_of_appointment",
//       ]) || "—",

//     normalizedDoctorName:
//       pickFirstValue(record, ["doctor_name", "doctorName", "doctor"]) || "—",

//     normalizedPatientName:
//       pickFirstValue(record, [
//         "patient_name",
//         "patientName",
//         "patient",
//         "name",
//       ]) || "—",

//     // patient_number is the field coming from the API.
//     normalizedPatientNumber:
//       pickFirstValue(record, [
//         "patient_number",
//         "patientNumber",
//         "patient_phone",
//         "phone",
//         "mobile",
//       ]) || "—",

//     normalizedService:
//       pickFirstValue(record, [
//         "service",
//         "service_name",
//         "serviceName",
//         "service_type",
//       ]) || "General Consultation",

//     normalizedAppointmentType:
//       pickFirstValue(record, ["appointment_type", "appointmentType"]) || "—",

//     normalizedPaymentMethod: normalizePaymentMethod(record),
//   };
// };

// /* =========================================================
//    DATE FILTERS
// ========================================================= */

// const dateFilterOptions = [
//   { value: "today", label: "Today" },
//   { value: "custom", label: "Custom Date" },
// ];

// /* =========================================================
//    STATUS ICON
// ========================================================= */

// const getStatusIcon = (status) => {
//   const normalized = String(status || "").toLowerCase();

//   if (normalized === "completed") {
//     return <CheckCircleFilled />;
//   }

//   if (normalized === "pending") {
//     return <ClockCircleFilled />;
//   }

//   if (normalized === "failed" || normalized === "cancelled") {
//     return <CloseCircleFilled />;
//   }

//   if (normalized === "refunded" || normalized === "refund") {
//     return <UndoOutlined />;
//   }

//   return null;
// };

// /* =========================================================
//    STAT CARD
// ========================================================= */

// const StatCard = ({ title, value, icon, highlighted = false, subtitle }) => {
//   return (
//     <Card
//       className={`transaction-stat-card ${
//         highlighted ? "transaction-stat-card-highlighted" : ""
//       }`}
//       bordered={false}
//     >
//       <div className="stat-card-content">
//         <div className="stat-card-top">
//           <span className="stat-card-title">
//             {icon}
//             {title}
//           </span>
//         </div>

//         <div className="stat-card-value">
//           <Statistic
//             value={value}
//             prefix="₹"
//             precision={0}
//             valueStyle={{
//               color: highlighted ? "#ffffff" : "#143a5d",
//             }}
//           />
//         </div>

//         {subtitle && <div className="stat-card-subtitle">{subtitle}</div>}
//       </div>
//     </Card>
//   );
// };

// /* =========================================================
//    DYNAMIC TABLE HEADERS
//    ---------------------------------------------------------
//    Backend can send `table_headers` in the dashboard API.
//    If it is not available, these defaults are used so the
//    table continues to work without breaking the UI.
// ========================================================= */

// const DEFAULT_TABLE_HEADERS = {
//   payment: "PAYMENT",
//   dateTime: "DATE & TIME",
//   amount: "AMOUNT",
//   status: "STATUS",
//   doctor: "DOCTOR",
//   serviceType: "SERVICE TYPE",
//   paymentMode: "PAYMENT MODE",
//   action: "ACTION",
// };

// const DEFAULT_PAGE_HEADER = {
//   title: "Transactions",
//   subtitle:
//     "Track payments, refunds, and settlement status across all appointments",
// };

// const normalizeTableHeaders = (headers) => {
//   if (!headers) {
//     return DEFAULT_TABLE_HEADERS;
//   }

//   // Supports an object returned by the API.
//   if (!Array.isArray(headers) && typeof headers === "object") {
//     return {
//       ...DEFAULT_TABLE_HEADERS,
//       payment:
//         headers.payment ??
//         headers.payment_header ??
//         headers.paymentHeader ??
//         DEFAULT_TABLE_HEADERS.payment,
//       dateTime:
//         headers.dateTime ??
//         headers.date_time ??
//         headers.date_time_header ??
//         headers.dateTimeHeader ??
//         DEFAULT_TABLE_HEADERS.dateTime,
//       amount:
//         headers.amount ??
//         headers.amount_header ??
//         headers.amountHeader ??
//         DEFAULT_TABLE_HEADERS.amount,
//       status:
//         headers.status ??
//         headers.status_header ??
//         headers.statusHeader ??
//         DEFAULT_TABLE_HEADERS.status,
//       doctor:
//         headers.doctor ??
//         headers.doctor_header ??
//         headers.doctorHeader ??
//         DEFAULT_TABLE_HEADERS.doctor,
//       serviceType:
//         headers.serviceType ??
//         headers.service_type ??
//         headers.service_type_header ??
//         headers.serviceTypeHeader ??
//         DEFAULT_TABLE_HEADERS.serviceType,
//       paymentMode:
//         headers.paymentMode ??
//         headers.payment_mode ??
//         headers.payment_mode_header ??
//         headers.paymentModeHeader ??
//         DEFAULT_TABLE_HEADERS.paymentMode,
//       action:
//         headers.action ??
//         headers.action_header ??
//         headers.actionHeader ??
//         DEFAULT_TABLE_HEADERS.action,
//     };
//   }

//   // Also supports an array such as:
//   // [{ key: "payment", label: "PAYMENT" }, ...]
//   if (Array.isArray(headers)) {
//     const result = { ...DEFAULT_TABLE_HEADERS };

//     headers.forEach((item) => {
//       if (!item || typeof item !== "object") {
//         return;
//       }

//       const key = String(item.key ?? item.name ?? item.id ?? "");
//       const label = item.label ?? item.title ?? item.value;

//       if (!label) {
//         return;
//       }

//       const normalizedKey = key.replace(/[-\s]/g, "_").toLowerCase();

//       const keyMap = {
//         payment: "payment",
//         date: "dateTime",
//         date_time: "dateTime",
//         datetime: "dateTime",
//         amount: "amount",
//         status: "status",
//         doctor: "doctor",
//         service: "serviceType",
//         service_type: "serviceType",
//         payment_mode: "paymentMode",
//         paymentmode: "paymentMode",
//         action: "action",
//       };

//       if (keyMap[normalizedKey]) {
//         result[keyMap[normalizedKey]] = String(label);
//       }
//     });

//     return result;
//   }

//   return DEFAULT_TABLE_HEADERS;
// };

// /* =========================================================
//    BILLING COMPONENT
// ========================================================= */

// export default function Billing() {
//   const dataValue = useData();
//   const storedData = dataValue?.dataState || {};

//   const [transactions, setTransactions] = useState([]);
//   const [doctorOptions, setDoctorOptions] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const [dateFilter, setDateFilter] = useState("today");
//   const [customDate, setCustomDate] = useState(null);

//   const [doctor, setDoctor] = useState(undefined);

//   const [tableHeaders, setTableHeaders] = useState(DEFAULT_TABLE_HEADERS);
//   const [pageHeader, setPageHeader] = useState(DEFAULT_PAGE_HEADER);

//   const [paymentMethod, setPaymentMethod] = useState("All");
//   const [transactionType] = useState("All");
//   const [appointmentStatus, setAppointmentStatus] = useState("All");
//   const [appointmentType] = useState("All");
//   const [searchValue, setSearchValue] = useState("");

//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize] = useState(10);

//   const [totalTransactions, setTotalTransactions] = useState(0);

//   /* =======================================================
//      BRANCH / DOCTOR
//      -------------------------------------------------------
//      FIX #1: Earlier, localStorage was parsed on EVERY render.
//      JSON.parse() returns a brand-new object each time, so
//      `fetchTransactions` was re-created on every render and the
//      effect re-fired -> repeated API calls.

//      Now the values are memoized and reduced to stable
//      primitives (id), so they only change when they really change.
//   ======================================================= */

//   const storedBranchFromContext = storedData?.selectedBranch;
//   const storedDoctorFromContext = storedData?.selectedDoctor;

//   const selectedBranch = useMemo(() => {
//     const branchDetails = readStorageJSON("selectedBranchDetails");

//     const value =
//       storedBranchFromContext ||
//       readStorageJSON("selectedBranch") ||
//       branchDetails?.id ||
//       branchDetails?.branch;

//     return toPrimitiveId(value);
//   }, [storedBranchFromContext]);

//   const selectedDoctor = useMemo(() => {
//     const value =
//       storedDoctorFromContext || readStorageJSON("selectedDoctor");

//     return toPrimitiveId(value);
//   }, [storedDoctorFromContext]);

//   useEffect(() => {
//     if (selectedDoctor !== undefined && selectedDoctor !== null) {
//       setDoctor(selectedDoctor);
//     }
//   }, [selectedDoctor]);

//   /* =======================================================
//      FETCH TRANSACTIONS
//      -------------------------------------------------------
//      FIX #2: `dateFilter` and `customDate` were in the
//      dependency list, but the API request does NOT use them
//      (date filtering is done on the frontend). So every
//      "Custom Date" click / date pick re-fetched ALL pages for
//      nothing. They are removed from the dependencies.

//      FIX #3: Previous in-flight request is aborted when a new
//      one starts (AbortController), so responses can never
//      overlap or arrive out of order.

//      FIX #4: Duplicate "today" / "custom" code paths merged
//      into one.
//   ======================================================= */

//   const activeControllerRef = useRef(null);
//   const isFetchingRef = useRef(false);
//   const lastFetchTimeRef = useRef(0);

//   const fetchTransactions = useCallback(async () => {
//     // Cancel any request that is still running.
//     activeControllerRef.current?.abort();

//     const controller = new AbortController();
//     activeControllerRef.current = controller;
//     const { signal } = controller;

//     isFetchingRef.current = true;
//     lastFetchTimeRef.current = Date.now();
//     setLoading(true);

//     try {
//       const params = {
//         ...(selectedBranch ? { branch: selectedBranch } : {}),
//         ...(selectedDoctor ? { doctor: selectedDoctor } : {}),
//       };

//       const fetchPage = (page) =>
//         axios.get(DASHBOARD_URL, {
//           params: {
//             ...params,
//             payment_page: page,
//             payment_page_size: PAYMENT_PAGE_SIZE,
//           },
//           signal,
//         });

//       // ---------- Page 1 ----------
//       const firstResponse = await fetchPage(1);
//       const firstData = firstResponse?.data || {};

//       const totalCount = Number(
//         firstData?.payment_pagination?.total_count || 0
//       );

//       const firstPageRows = toArray(firstData?.payment_over_view);
//       const allPaymentOverview = [...firstPageRows];

//       // ---------- Remaining pages ----------
//       // If the server caps our page size, page 1 will hold fewer rows than
//       // we asked for. Use the REAL rows-per-page so no page is skipped.
//       const effectivePageSize =
//         totalCount > firstPageRows.length
//           ? firstPageRows.length
//           : PAYMENT_PAGE_SIZE;

//       const totalPages =
//         effectivePageSize > 0 ? Math.ceil(totalCount / effectivePageSize) : 1;

//       const remainingPages = [];

//       for (let page = 2; page <= totalPages; page++) {
//         remainingPages.push(page);
//       }

//       // Fetch in small parallel batches (order is preserved).
//       for (let i = 0; i < remainingPages.length; i += PAGE_FETCH_CONCURRENCY) {
//         const batch = remainingPages.slice(i, i + PAGE_FETCH_CONCURRENCY);

//         const responses = await Promise.all(
//           batch.map((page) => fetchPage(page))
//         );

//         responses.forEach((pageResponse) => {
//           allPaymentOverview.push(
//             ...toArray(pageResponse?.data?.payment_over_view)
//           );
//         });
//       }

//       if (signal.aborted) {
//         return;
//       }

//       // ---------- Page header ----------
//       const apiPageHeader =
//         firstData?.page_header ??
//         firstData?.pageHeader ??
//         firstData?.page_header_data ??
//         null;

//       if (apiPageHeader) {
//         setPageHeader({
//           title:
//             apiPageHeader.title ??
//             apiPageHeader.heading ??
//             DEFAULT_PAGE_HEADER.title,
//           subtitle:
//             apiPageHeader.subtitle ??
//             apiPageHeader.description ??
//             DEFAULT_PAGE_HEADER.subtitle,
//         });
//       }

//       // ---------- Table headers ----------
//       const apiTableHeaders =
//         firstData?.table_headers ??
//         firstData?.tableHeaders ??
//         firstData?.headers ??
//         null;

//       setTableHeaders(normalizeTableHeaders(apiTableHeaders));

//       // ---------- Doctor ----------
//       const apiDoctorId = firstData?.doctor_id;
//       const apiDoctorName = firstData?.doctor_name;

//       if (
//         apiDoctorId !== undefined &&
//         apiDoctorId !== null &&
//         apiDoctorName
//       ) {
//         setDoctorOptions([
//           {
//             value: apiDoctorId,
//             label: String(apiDoctorName).replace(/^dr\.\s*/i, ""),
//           },
//         ]);
//       }

//       // ---------- Today's appointments (for appointment time) ----------
//       const appointmentMap = toArray(firstData?.today_appointments).reduce(
//         (map, appointment) => {
//           const appointmentNo = pickFirstValue(appointment, [
//             "appointment_no",
//             "appointment_number",
//             "appointmentNo",
//           ]);

//           if (appointmentNo) {
//             map[appointmentNo] = appointment;
//           }

//           return map;
//         },
//         {}
//       );

//       // ---------- Normalize ----------
//       const normalizedTransactions = allPaymentOverview.map(
//         (record, index) =>
//           normalizeTransaction(record, index, appointmentMap)
//       );

//       setTransactions(normalizedTransactions);
//       setTotalTransactions(normalizedTransactions.length);
//     } catch (error) {
//       // Aborted on purpose (a newer request replaced this one) -> ignore.
//       if (axios.isCancel(error) || error?.code === "ERR_CANCELED") {
//         return;
//       }

//       console.error("Failed to load transaction history:", error);

//       message.error(
//         error?.response?.data?.message ||
//           "Unable to load payment data. Please try again."
//       );
//     } finally {
//       // Only the latest request is allowed to turn the loader off.
//       if (activeControllerRef.current === controller) {
//         isFetchingRef.current = false;
//         setLoading(false);
//       }
//     }
//   }, [selectedBranch, selectedDoctor]);

//   // Initial load + reload only when branch / doctor really changes.
//   useEffect(() => {
//     fetchTransactions();

//     return () => {
//       activeControllerRef.current?.abort();
//       activeControllerRef.current = null;
//       isFetchingRef.current = false;
//     };
//   }, [fetchTransactions]);

//   /* =======================================================
//      AUTO REFRESH ON TAB FOCUS
//      -------------------------------------------------------
//      FIX #5: "visibilitychange" and "focus" fire together
//      when the user returns to the tab, so the data was fetched
//      twice (x number of pages). A file download / print dialog
//      can also trigger "focus".

//      Now the refresh is skipped when:
//        - a request is already running, or
//        - the last fetch was less than 60 seconds ago.
//   ======================================================= */

//   useEffect(() => {
//     const refreshIfStale = () => {
//       if (document.visibilityState !== "visible") {
//         return;
//       }

//       if (isFetchingRef.current) {
//         return;
//       }

//       if (
//         Date.now() - lastFetchTimeRef.current <
//         AUTO_REFRESH_MIN_INTERVAL_MS
//       ) {
//         return;
//       }

//       fetchTransactions();
//     };

//     document.addEventListener("visibilitychange", refreshIfStale);
//     window.addEventListener("focus", refreshIfStale);

//     return () => {
//       document.removeEventListener("visibilitychange", refreshIfStale);
//       window.removeEventListener("focus", refreshIfStale);
//     };
//   }, [fetchTransactions]);

//   /* =======================================================
//      DATE FILTER (frontend only - no API call)
//   ======================================================= */

//   const isWithinDateFilter = useCallback(
//     (dateValue) => {
//       if (!dateValue) {
//         return false;
//       }

//       const date = dayjs(dateValue);

//       if (!date.isValid()) {
//         return false;
//       }

//       if (dateFilter === "today") {
//         return date.isSame(dayjs(), "day");
//       }

//       if (dateFilter === "custom") {
//         if (!customDate) {
//           return true;
//         }

//         return date.isSame(customDate, "day");
//       }

//       return true;
//     },
//     [dateFilter, customDate]
//   );

//   /* =======================================================
//      FILTER TRANSACTIONS
//   ======================================================= */

//   const filteredTransactions = useMemo(() => {
//     const search = searchValue.trim().toLowerCase();

//     return transactions.filter((transaction) => {
//       if (!isWithinDateFilter(transaction.normalizedDate)) {
//         return false;
//       }

//       /* Payment method */
//       if (paymentMethod !== "All") {
//         const method = String(
//           transaction.normalizedPaymentMethod || ""
//         ).toLowerCase();

//         if (!method.includes(paymentMethod.toLowerCase())) {
//           return false;
//         }
//       }

//       /* Transaction type */
//       if (
//         transactionType === "Payments" &&
//         transaction.normalizedType === "Refund"
//       ) {
//         return false;
//       }

//       if (
//         transactionType === "Refunds" &&
//         transaction.normalizedType !== "Refund"
//       ) {
//         return false;
//       }

//       /* Appointment status */
//       if (
//         appointmentStatus !== "All" &&
//         transaction.normalizedStatus.toLowerCase() !==
//           appointmentStatus.toLowerCase()
//       ) {
//         return false;
//       }

//       /* Appointment type */
//       if (appointmentType !== "All") {
//         const currentType = String(
//           transaction.normalizedAppointmentType || ""
//         ).toLowerCase();

//         if (!currentType.includes(appointmentType.toLowerCase())) {
//           return false;
//         }
//       }

//       /* Search */
//       if (search) {
//         const haystack = [
//           transaction.normalizedReference,
//           transaction.normalizedAppointmentNo,
//           transaction.normalizedDoctorName,
//           transaction.normalizedPatientName,
//           transaction.normalizedPatientNumber,
//           transaction.normalizedPaymentMethod,
//           transaction.normalizedType,
//           transaction.normalizedStatus,
//           transaction.normalizedService,
//         ]
//           .join(" ")
//           .toLowerCase();

//         if (!haystack.includes(search)) {
//           return false;
//         }
//       }

//       return true;
//     });
//   }, [
//     transactions,
//     isWithinDateFilter,
//     paymentMethod,
//     transactionType,
//     appointmentStatus,
//     appointmentType,
//     searchValue,
//   ]);

//   /* =======================================================
//      FRONTEND PAGINATION
//      Custom Date = show all transactions
//      Today = show only 10 transactions per page
//   ======================================================= */

//   const paginatedTransactions = useMemo(() => {
//     if (dateFilter === "custom") {
//       return filteredTransactions;
//     }

//     const startIndex = (currentPage - 1) * pageSize;
//     const endIndex = startIndex + pageSize;

//     return filteredTransactions.slice(startIndex, endIndex);
//   }, [filteredTransactions, currentPage, pageSize, dateFilter]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [
//     dateFilter,
//     customDate,
//     doctor,
//     paymentMethod,
//     transactionType,
//     appointmentStatus,
//     appointmentType,
//     searchValue,
//   ]);

//   /* =======================================================
//      TOTALS
//   ======================================================= */

//   const totals = useMemo(() => {
//     return filteredTransactions.reduce(
//       (acc, transaction) => {
//         const amount = toNumber(transaction.normalizedAmount);

//         const method = String(
//           transaction.normalizedPaymentMethod || ""
//         ).toLowerCase();

//         if (transaction.normalizedType === "Refund") {
//           acc.refundAmount += amount;
//           return acc;
//         }

//         acc.netAmount += amount;

//         if (isOnlineMethod(method)) {
//           acc.onlineAmount += amount;
//         }

//         if (method.includes("cash")) {
//           acc.cashAmount += amount;
//         }

//         if (method.includes("card")) {
//           acc.cardAmount += amount;
//         }

//         if (method.includes("phonepe")) {
//           acc.phonePeAmount += amount;
//         }

//         if (method.includes("gpay") || method.includes("google pay")) {
//           acc.gpayAmount += amount;
//         }

//         return acc;
//       },
//       {
//         netAmount: 0,
//         onlineAmount: 0,
//         refundAmount: 0,
//         cashAmount: 0,
//         cardAmount: 0,
//         phonePeAmount: 0,
//         gpayAmount: 0,
//       }
//     );
//   }, [filteredTransactions]);

//   /* =======================================================
//      PDF DOWNLOAD
//   ======================================================= */

//   const handleDownloadPDF = useCallback(() => {
//     if (!filteredTransactions.length) {
//       message.warning("No data available to export.");
//       return;
//     }

//     try {
//       const doc = new jsPDF({
//         orientation: "landscape",
//         unit: "mm",
//         format: "a4",
//       });

//       // Embed a Unicode font (Noto Sans Devanagari) so
//       // Hindi / non-Latin patient, doctor, service names
//       // render correctly instead of garbled characters.
//       registerUnicodeFont(doc);

//       doc.setFontSize(16);
//       doc.text("Transactions Report", 14, 15);

//       doc.setFontSize(8);
//       doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 21);
//       doc.text(
//         `Records in this export: ${filteredTransactions.length}`,
//         14,
//         25
//       );

//       const head = [
//         [
//           "S.No.",
//           "Appointment No.",
//           "Transaction ID",
//           "Order ID",
//           tableHeaders.dateTime,
//           tableHeaders.payment,
//           "Patient Number",
//           tableHeaders.doctor,
//           tableHeaders.serviceType,
//           "Appointment Mode",
//           "Appointment Type",
//           tableHeaders.paymentMode,
//           "Transaction Type",
//           tableHeaders.status,
//           tableHeaders.amount,
//         ],
//       ];

//       const body = filteredTransactions.map((transaction, index) => [
//         index + 1,
//         pdfText(transaction.normalizedAppointmentNo),
//         pdfText(transaction.normalizedTransactionId),
//         pdfText(transaction.normalizedOrderId),

//         transaction.normalizedDate && dayjs(transaction.normalizedDate).isValid()
//           ? dayjs(transaction.normalizedDate).format("DD/MM/YYYY hh:mm A")
//           : "Not specified",

//         pdfText(transaction.normalizedPatientName),
//         pdfText(transaction.normalizedPatientNumber),
//         pdfText(transaction.normalizedDoctorName),
//         pdfText(transaction.normalizedService),
//         pdfText(transaction.normalizedAppointmentMode),
//         pdfText(transaction.normalizedAppointmentType),
//         pdfText(transaction.normalizedPaymentMethod),
//         pdfText(transaction.normalizedType),
//         pdfText(transaction.normalizedStatus),

//         `${
//           transaction.normalizedType === "Refund" ? "-" : "+"
//         }${formatCurrencyForPdf(
//           Math.abs(toNumber(transaction.normalizedAmount))
//         )}`,
//       ]);

//       autoTable(doc, {
//         head,
//         body,
//         startY: 30,

//         margin: { left: 8, right: 8 },

//         styles: {
//           font: "NotoSans",
//           fontSize: 5.5,
//           cellPadding: 1.5,
//           overflow: "linebreak",
//           valign: "middle",
//         },

//         headStyles: {
//           font: "NotoSans",
//           fontStyle: "bold",
//           fontSize: 5.5,
//           fillColor: [7, 83, 145],
//           textColor: 255,
//         },

//         columnStyles: {
//           0: { cellWidth: 8 },
//           1: { cellWidth: 25 },
//           2: { cellWidth: 27 },
//           3: { cellWidth: 25 },
//           4: { cellWidth: 25 },
//           5: { cellWidth: 27 },
//           6: { cellWidth: 22 },
//           7: { cellWidth: 25 },
//           8: { cellWidth: 25 },
//           9: { cellWidth: 23 },
//           10: { cellWidth: 23 },
//           11: { cellWidth: 20 },
//           12: { cellWidth: 19 },
//           13: { cellWidth: 19 },
//           14: { cellWidth: 22 },
//         },

//         didDrawPage: (data) => {
//           doc.setFontSize(7);

//           doc.text(
//             `Page ${data.pageNumber}`,
//             doc.internal.pageSize.getWidth() - 22,
//             doc.internal.pageSize.getHeight() - 7
//           );
//         },
//       });

//       const finalY = doc.lastAutoTable?.finalY || 30;
//       const pageHeight = doc.internal.pageSize.getHeight();

//       let totalsY = finalY + 8;

//       if (totalsY > pageHeight - 12) {
//         doc.addPage();
//         totalsY = 15;
//       }

//       doc.setFontSize(9);

//       doc.text(
//         `Net Amount: ${formatCurrencyForPdf(
//           totals.netAmount
//         )}    Refund Amount: ${formatCurrencyForPdf(totals.refundAmount)}`,
//         14,
//         totalsY
//       );

//       doc.save(`transactions-${dayjs().format("YYYY-MM-DD")}.pdf`);
//     } catch (error) {
//       console.error("Failed to generate PDF:", error);
//       message.error("Unable to generate PDF. Please try again.");
//     }
//   }, [filteredTransactions, totals, tableHeaders]);

//   /* =======================================================
//      EXPORT REPORT (CSV / EXCEL)
//   ======================================================= */

//   // Convert the currently visible/filtered transactions into
//   // simple rows that can be used by CSV and Excel exports.
//   const getExportRows = useCallback(() => {
//     return filteredTransactions.map((record, index) => ({
//       "S.No.": index + 1,
//       "Appointment No.": record.normalizedAppointmentNo || "—",
//       "Transaction ID": record.normalizedTransactionId || "—",
//       "Order ID": record.normalizedOrderId || "—",
//       [tableHeaders.dateTime]:
//         record.normalizedDate && dayjs(record.normalizedDate).isValid()
//           ? dayjs(record.normalizedDate).format("DD/MM/YYYY h:mm A")
//           : "—",
//       [tableHeaders.payment]: record.normalizedPatientName || "—",
//       "Patient Number": record.normalizedPatientNumber || "—",
//       [tableHeaders.doctor]: record.normalizedDoctorName || "—",
//       [tableHeaders.serviceType]: record.normalizedService || "—",
//       "Appointment Mode": record.normalizedAppointmentMode || "—",
//       "Appointment Type": record.normalizedAppointmentType || "—",
//       [tableHeaders.paymentMode]: record.normalizedPaymentMethod || "—",
//       "Transaction Type": record.normalizedType || "—",
//       [tableHeaders.status]: record.normalizedStatus || "—",
//       [tableHeaders.amount]: toNumber(record.normalizedAmount),
//     }));
//   }, [filteredTransactions, tableHeaders]);

//   const handleExportCSV = useCallback(() => {
//     try {
//       const rows = getExportRows();

//       if (!rows.length) {
//         message.warning("No transaction data available to export.");
//         return;
//       }

//       const headers = Object.keys(rows[0]);

//       const csv = [
//         headers.map(escapeCsvValue).join(","),
//         ...rows.map((row) =>
//           headers.map((header) => escapeCsvValue(row[header])).join(",")
//         ),
//       ].join("\r\n");

//       const blob = new Blob(["\uFEFF" + csv], {
//         type: "text/csv;charset=utf-8;",
//       });

//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = `transactions-${dayjs().format("YYYY-MM-DD")}.csv`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);

//       message.success("CSV report exported successfully.");
//     } catch (error) {
//       console.error("Failed to export CSV:", error);
//       message.error("Unable to export CSV report. Please try again.");
//     }
//   }, [getExportRows]);

//   const handleExportExcel = useCallback(() => {
//     try {
//       const rows = getExportRows();

//       if (!rows.length) {
//         message.warning("No transaction data available to export.");
//         return;
//       }

//       // Excel-compatible HTML workbook. This does not require
//       // adding another npm package to the project.
//       const headers = Object.keys(rows[0]);

//       const tableRows = [
//         `<tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr>`,
//         ...rows.map(
//           (row) =>
//             `<tr>${headers
//               .map((header) => `<td>${escapeHtml(row[header])}</td>`)
//               .join("")}</tr>`
//         ),
//       ].join("");

//       const excelHtml = `
//         <html xmlns:o="urn:schemas-microsoft-com:office:office"
//               xmlns:x="urn:schemas-microsoft-com:office:excel"
//               xmlns="http://www.w3.org/TR/REC-html40">
//           <head>
//             <meta charset="UTF-8" />
//             <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Transactions</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
//             <style>
//               table { border-collapse: collapse; }
//               th, td { border: 1px solid #d9d9d9; padding: 6px 8px; }
//               th { font-weight: bold; }
//             </style>
//           </head>
//           <body>
//             <table>${tableRows}</table>
//           </body>
//         </html>`;

//       const blob = new Blob([excelHtml], {
//         type: "application/vnd.ms-excel;charset=utf-8;",
//       });

//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = `transactions-${dayjs().format("YYYY-MM-DD")}.xls`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);

//       message.success("Excel report exported successfully.");
//     } catch (error) {
//       console.error("Failed to export Excel:", error);
//       message.error("Unable to export Excel report. Please try again.");
//     }
//   }, [getExportRows]);

//   const exportItems = [
//     {
//       key: "pdf",
//       icon: <FilePdfOutlined style={{ color: "#ef4444" }} />,
//       label: "Export as PDF",
//     },
//     {
//       key: "csv",
//       icon: <FileTextOutlined style={{ color: "#8fd694" }} />,
//       label: "Export as CSV",
//     },
//     {
//       key: "excel",
//       icon: <FileExcelOutlined style={{ color: "#16803a" }} />,
//       label: "Export as Excel",
//     },
//   ];

//   const handleExportMenuClick = ({ key }) => {
//     if (key === "pdf") {
//       handleDownloadPDF();
//     } else if (key === "csv") {
//       handleExportCSV();
//     } else if (key === "excel") {
//       handleExportExcel();
//     }
//   };

//   /* =======================================================
//      SINGLE TRANSACTION PDF (row action)
//   ======================================================= */

//   const handleDownloadSingleTransaction = (record) => {
//     const doc = new jsPDF();

//     // Same Unicode font fix as the bulk export above,
//     // so a single-transaction PDF also renders Hindi
//     // patient/doctor names correctly.
//     registerUnicodeFont(doc);

//     doc.setFontSize(16);
//     doc.text("Transaction Details", 14, 18);

//     doc.setFontSize(10);

//     const details = [
//       ["Appointment No.", pdfText(record.normalizedAppointmentNo)],
//       ["Transaction ID", pdfText(record.normalizedTransactionId)],
//       ["Order ID", pdfText(record.normalizedOrderId)],
//       ["Reference ID", pdfText(record.normalizedReference)],
//       [
//         "Date & Time",
//         record.normalizedDate && dayjs(record.normalizedDate).isValid()
//           ? dayjs(record.normalizedDate).format("DD/MM/YYYY hh:mm A")
//           : "—",
//       ],
//       ["Patient", pdfText(record.normalizedPatientName)],
//       ["Patient Number", pdfText(record.normalizedPatientNumber)],
//       ["Doctor", pdfText(record.normalizedDoctorName)],
//       ["Service", pdfText(record.normalizedService)],
//       ["Appointment Mode", pdfText(record.normalizedAppointmentMode)],
//       ["Appointment Type", pdfText(record.normalizedAppointmentType)],
//       ["Payment Mode", pdfText(record.normalizedPaymentMethod)],
//       ["Transaction Type", pdfText(record.normalizedType)],
//       ["Status", pdfText(record.normalizedStatus)],
//       [
//         "Amount",
//         `${
//           record.normalizedType === "Refund" ? "-" : "+"
//         }${formatCurrencyForPdf(
//           Math.abs(toNumber(record.normalizedAmount))
//         )}`,
//       ],
//     ];

//     autoTable(doc, {
//       startY: 28,
//       body: details,
//       theme: "grid",

//       styles: {
//         font: "NotoSans",
//         fontSize: 9,
//         cellPadding: 2,
//         overflow: "linebreak",
//       },

//       columnStyles: {
//         0: { cellWidth: 45, fontStyle: "bold" },
//         1: { cellWidth: 135 },
//       },
//     });

//     doc.save(
//       `transaction-${record.normalizedAppointmentNo || record.key}.pdf`
//     );
//   };

//   /* =======================================================
//      TABLE COLUMNS
//      -------------------------------------------------------
//      Header labels are taken from API `table_headers` when
//      available. DEFAULT_TABLE_HEADERS are used as fallback.
//   ======================================================= */

//   const tableColumns = [
//     {
//       title: tableHeaders.payment,
//       key: "payment",
//       width: 190,

//       render: (_, record) => (
//         <div className="payment-cell">
//           <strong>{record.normalizedPatientName}</strong>
//           <span>{record.normalizedPatientNumber}</span>
//         </div>
//       ),
//     },

//     {
//       title: tableHeaders.dateTime,
//       key: "date",
//       width: 145,

//       render: (_, record) => (
//         <div className="date-time-cell">
//           <span>
//             {record.normalizedDate && dayjs(record.normalizedDate).isValid()
//               ? dayjs(record.normalizedDate).format("DD/MM/YYYY")
//               : "—"}
//           </span>

//           <small>
//             {record.normalizedDate && dayjs(record.normalizedDate).isValid()
//               ? dayjs(record.normalizedDate).format("h:mm A")
//               : ""}
//           </small>
//         </div>
//       ),
//     },

//     {
//       title: tableHeaders.amount,
//       key: "amount",
//       width: 110,

//       render: (_, record) => {
//         const isRefund = record.normalizedType === "Refund";

//         return (
//           <span className={`amount-cell ${isRefund ? "amount-refund" : ""}`}>
//             {isRefund ? "-" : "+"}
//             {formatCurrency(Math.abs(record.normalizedAmount))}
//           </span>
//         );
//       },
//     },

//     {
//       title: tableHeaders.status,
//       key: "status",
//       width: 115,

//       render: (_, record) => {
//         const status = record.normalizedStatus;

//         const statusClass =
//           statusColorMap[String(status).toLowerCase()] || "default";

//         return (
//           <span className={`transaction-status ${statusClass}`}>
//             {getStatusIcon(status)}
//             {status}
//           </span>
//         );
//       },
//     },

//     {
//       title: tableHeaders.doctor,
//       key: "doctor",
//       width: 155,

//       render: (_, record) => (
//         <span className="doctor-cell">{record.normalizedDoctorName}</span>
//       ),
//     },

//     {
//       title: tableHeaders.serviceType,
//       key: "service",
//       width: 170,

//       render: (_, record) => (
//         <span className="service-cell">{record.normalizedService}</span>
//       ),
//     },

//     {
//       title: tableHeaders.paymentMode,
//       key: "paymentMode",
//       width: 130,

//       render: (_, record) => (
//         <span className="payment-mode-cell">
//           {record.normalizedPaymentMethod}
//         </span>
//       ),
//     },

//     {
//       title: tableHeaders.action,
//       key: "action",
//       width: 70,
//       align: "center",

//       render: (_, record) => (
//         <button
//           type="button"
//           className="row-download-button"
//           title="Download transaction"
//           onClick={() => handleDownloadSingleTransaction(record)}
//         >
//           <DownloadOutlined />
//         </button>
//       ),
//     },
//   ];

//   /* =======================================================
//      RENDER
//   ======================================================= */

//   return (
//     <Layout className="billing-layout">
//       <Content className="billing-content">
//         <div className="transactions-page">
//           {/* =================================================
//               PAGE HEADER
//           ================================================= */}

//           <div className="transactions-header">
//             <div className="transactions-heading">
//               <Title level={3} className="transactions-title">
//                 {pageHeader.title}
//               </Title>

//               <Text className="transactions-subtitle">
//                 {pageHeader.subtitle}
//               </Text>
//             </div>

//             <Dropdown
//               menu={{
//                 items: exportItems,
//                 onClick: handleExportMenuClick,
//               }}
//               trigger={["click"]}
//             >
//               <Button type="primary" className="export-button">
//                 <FilePdfOutlined />
//                 Export Report
//                 <DownOutlined />
//               </Button>
//             </Dropdown>
//           </div>

//           {/* =================================================
//               STAT CARDS
//           ================================================= */}

//           <div className="transaction-stat-grid">
//             <StatCard
//               title="Net Amount"
//               value={totals.netAmount}
//               highlighted
//               icon={<span className="stat-icon net-amount-icon">₹</span>}
//               subtitle={`${totalTransactions} Total Transactions`}
//             />

//             <StatCard
//               title="Online Amount"
//               value={totals.onlineAmount}
//               highlighted
//               icon={<span className="stat-icon online-amount-icon">UPI</span>}
//               subtitle="UPI + Card"
//             />

//             <StatCard
//               title="Refund"
//               value={totals.refundAmount}
//               icon={
//                 <span className="stat-icon stat-icon-refund">
//                   <UndoOutlined />
//                 </span>
//               }
//             />

//             <StatCard
//               title="Cash"
//               value={totals.cashAmount}
//               icon={<span className="stat-icon stat-icon-cash">₹</span>}
//             />

//             <StatCard
//               title="Card"
//               value={totals.cardAmount}
//               icon={
//                 <span className="stat-icon stat-icon-card">
//                   <CreditCardOutlined />
//                 </span>
//               }
//             />
//           </div>

//           {/* =================================================
//               TRANSACTION CONTENT PANEL
//           ================================================= */}

//           <div className="transaction-panel">
//             {/* FILTER BAR */}

//             <div className="transaction-filter-bar">
//               <div className="transaction-filters">
//                 {/* DATE */}

//                 <Select
//                   value={dateFilter}
//                   onChange={setDateFilter}
//                   options={dateFilterOptions}
//                   suffixIcon={<DownOutlined />}
//                   className="filter-select"
//                   popupClassName="transaction-select-dropdown"
//                   prefix={<CalendarOutlined />}
//                 />

//                 {/* STATUS */}

//                 <Select
//                   value={appointmentStatus}
//                   onChange={setAppointmentStatus}
//                   className="filter-select"
//                   popupClassName="transaction-select-dropdown"
//                   options={[
//                     { value: "All", label: "Status" },
//                     { value: "Completed", label: "Completed" },
//                     { value: "Pending", label: "Pending" },
//                     { value: "Failed", label: "Failed" },
//                     { value: "Cancelled", label: "Cancelled" },
//                   ]}
//                   suffixIcon={<DownOutlined />}
//                   prefix={<CheckCircleFilled />}
//                 />

//                 {/* DOCTOR */}

//                 <Select
//                   value={doctor}
//                   onChange={setDoctor}
//                   allowClear
//                   placeholder="Doctor"
//                   options={doctorOptions}
//                   notFoundContent="No doctors found"
//                   className="filter-select"
//                   popupClassName="transaction-select-dropdown"
//                   suffixIcon={<DownOutlined />}
//                   prefix={<MedicineBoxOutlined />}
//                 />

//                 {/* PAYMENT METHOD */}

//                 <Select
//                   value={paymentMethod}
//                   onChange={setPaymentMethod}
//                   className="filter-select payment-filter"
//                   popupClassName="transaction-select-dropdown"
//                   options={[
//                     { value: "All", label: "Payment Method" },
//                     { value: "Cash", label: "Cash" },
//                     { value: "Card", label: "Card" },
//                     { value: "Online", label: "Online" },
//                   ]}
//                   suffixIcon={<DownOutlined />}
//                   prefix={<WalletOutlined />}
//                 />
//               </div>

//               {/* SEARCH */}

//               <Input
//                 value={searchValue}
//                 onChange={(event) => setSearchValue(event.target.value)}
//                 allowClear
//                 prefix={<SearchOutlined />}
//                 placeholder="Search"
//                 className="transaction-search"
//               />
//             </div>

//             {/* CUSTOM DATE */}

//             {dateFilter === "custom" && (
//               <div className="custom-date-container">
//                 <DatePicker
//                   value={customDate}
//                   onChange={setCustomDate}
//                   format="DD/MM/YYYY"
//                   placeholder="Select Date"
//                   className="custom-date-picker"
//                 />
//               </div>
//             )}

//             {/* TABLE */}

//             <div className="transaction-table-wrapper">
//               <Table
//                 className="transaction-table"
//                 columns={tableColumns}
//                 dataSource={paginatedTransactions}
//                 loading={loading}
//                 pagination={false}
//                 bordered={false}
//                 rowKey="key"
//                 locale={{
//                   emptyText: (
//                     <Empty
//                       description="No transactions found"
//                       image={Empty.PRESENTED_IMAGE_SIMPLE}
//                     />
//                   ),
//                 }}
//                 scroll={{ x: 1080 }}
//               />

//               {dateFilter !== "custom" && filteredTransactions.length > 10 && (
//                 <div
//                   className="transaction-pagination"
//                   style={{
//                     display: "flex",
//                     justifyContent: "flex-end",
//                     alignItems: "center",
//                     padding: "16px 0",
//                   }}
//                 >
//                   <Pagination
//                     current={currentPage}
//                     pageSize={pageSize}
//                     total={filteredTransactions.length}
//                     showSizeChanger={false}
//                     onChange={(page) => {
//                       setCurrentPage(page);
//                     }}
//                     showTotal={(total, range) =>
//                       `${range[0]}-${range[1]} of ${total} transactions`
//                     }
//                   />
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </Content>
//     </Layout>
//   );
// }







// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";

// import {
//   Layout,
//   Input,
//   Button,
//   Select,
//   Card,
//   Statistic,
//   Table,
//   Typography,
//   Empty,
//   message,
//   DatePicker,
//   Dropdown,
//   Pagination,
// } from "antd";

// import {
//   SearchOutlined,
//   FilePdfOutlined,
//   FileTextOutlined,
//   FileExcelOutlined,
//   DownOutlined,
//   CalendarOutlined,
//   MedicineBoxOutlined,
//   WalletOutlined,
//   CreditCardOutlined,
//   DownloadOutlined,
//   CheckCircleFilled,
//   ClockCircleFilled,
//   CloseCircleFilled,
//   UndoOutlined,
// } from "@ant-design/icons";

// import axios from "axios";
// import dayjs from "dayjs";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// import { useData } from "../../../context/data-context";
// import { registerUnicodeFont } from "./pdfFonts";

// import "./Index.css";

// const { Content } = Layout;
// const { Text, Title } = Typography;

// /* =========================================================
//    CONSTANTS
// ========================================================= */

// const DASHBOARD_URL = "/apiV1/dashboard/";

// // Payment rows requested per API page.
// // Bigger page = fewer API calls (e.g. 1900 rows: 50 -> 38 calls,
// // 200 -> 10 calls). If the backend returns an error for this size,
// // lower it (e.g. 100 / 50).
// // const PAYMENT_PAGE_SIZE = 200;
// const PAYMENT_PAGE_SIZE = 2000;

// // How many of the remaining pages are requested at the same time.
// // const PAGE_FETCH_CONCURRENCY = 4;

// // Auto-refresh on tab focus / visibility will NOT fire again
// // within this window (prevents duplicate calls).
// const AUTO_REFRESH_MIN_INTERVAL_MS = 60 * 1000;

// /* =========================================================
//    HELPERS
// ========================================================= */

// const toNumber = (value) => {
//   const parsed = Number(value);
//   return Number.isFinite(parsed) ? parsed : 0;
// };

// const toArray = (value) => (Array.isArray(value) ? value : []);

// const pickFirstValue = (record, keys = []) => {
//   for (const key of keys) {
//     const value = record?.[key];

//     if (value !== undefined && value !== null && value !== "") {
//       return value;
//     }
//   }

//   return null;
// };

// const formatCurrency = (value) => {
//   return `₹${toNumber(value).toLocaleString("en-IN", {
//     minimumFractionDigits: 0,
//     maximumFractionDigits: 2,
//   })}`;
// };

// const formatCurrencyForPdf = (value) => {
//   return `Rs. ${toNumber(value).toFixed(2)}`;
// };

// const pdfText = (value, fallback = "—") => {
//   if (value === undefined || value === null || value === "") {
//     return fallback;
//   }

//   return String(value);
// };

// /*
//  * Safely reads + parses JSON from localStorage.
//  * Never throws.
//  */
// const readStorageJSON = (key) => {
//   try {
//     const raw = localStorage.getItem(key);
//     return raw ? JSON.parse(raw) : null;
//   } catch (error) {
//     return null;
//   }
// };

// /*
//  * Converts a value (id / object) into a stable primitive so it can be
//  * safely used as a hook dependency. Objects create a NEW reference on
//  * every render, which re-creates callbacks and re-triggers effects.
//  */
// const toPrimitiveId = (value) => {
//   if (value && typeof value === "object") {
//     return value.id ?? value.value ?? value.branch ?? null;
//   }

//   return value ?? null;
// };

// const escapeCsvValue = (value) => {
//   const text = value === null || value === undefined ? "" : String(value);
//   return `"${text.replace(/"/g, '""')}"`;
// };

// const escapeHtml = (value) =>
//   String(value === null || value === undefined ? "" : value)
//     .replace(/&/g, "&amp;")
//     .replace(/</g, "&lt;")
//     .replace(/>/g, "&gt;")
//     .replace(/"/g, "&quot;");

// /*
//  * Combines the transaction date with the actual appointment time.
//  *
//  * Example:
//  * 2026-09-17 + 14:30:00  ->  2026-09-17 14:30:00
//  */
// const combineDateAndTime = (dateValue, timeValue) => {
//   if (!dateValue) {
//     return null;
//   }

//   if (!timeValue) {
//     return dateValue;
//   }

//   const dateText = String(dateValue).trim();
//   const timeText = String(timeValue).trim();

//   const parsed = dayjs(`${dateText}T${timeText}`);

//   return parsed.isValid() ? parsed.format("YYYY-MM-DD HH:mm:ss") : dateValue;
// };

// /* =========================================================
//    STATUS
// ========================================================= */

// const statusColorMap = {
//   completed: "success",
//   paid: "success",
//   success: "success",
//   refunded: "refund",
//   refund: "refund",
//   reverted: "refund",
//   rollback: "refund",
//   failed: "failed",
//   cancelled: "failed",
//   pending: "pending",
//   processing: "processing",
// };

// const normalizeStatus = (record) => {
//   const rawStatus = String(
//     pickFirstValue(record, [
//       "transaction_status",
//       "status",
//       "payment_status",
//       "refund_status",
//       "appointment_status",
//     ]) || ""
//   ).toLowerCase();

//   if (
//     record?.is_refund ||
//     record?.is_reverted ||
//     rawStatus.includes("refund") ||
//     rawStatus.includes("revert")
//   ) {
//     return "Refunded";
//   }

//   if (
//     rawStatus.includes("success") ||
//     rawStatus.includes("complete") ||
//     rawStatus.includes("paid")
//   ) {
//     return "Completed";
//   }

//   if (rawStatus.includes("cancel")) {
//     return "Cancelled";
//   }

//   if (rawStatus.includes("pending") || rawStatus.includes("process")) {
//     return "Pending";
//   }

//   if (rawStatus.includes("fail")) {
//     return "Failed";
//   }

//   return rawStatus
//     ? rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1)
//     : "Completed";
// };

// /* =========================================================
//    TRANSACTION TYPE
// ========================================================= */

// const normalizeType = (record) => {
//   const explicitType = String(
//     pickFirstValue(record, ["transaction_type", "type", "payment_type"]) || ""
//   ).toLowerCase();

//   if (record?.is_subscription || explicitType.includes("subscription")) {
//     return "Subscription";
//   }

//   if (
//     record?.is_refund ||
//     record?.is_reverted ||
//     explicitType.includes("refund") ||
//     explicitType.includes("revert")
//   ) {
//     return "Refund";
//   }

//   return "Payment";
// };

// /* =========================================================
//    PAYMENT METHOD
// ========================================================= */

// const normalizePaymentMethod = (record) => {
//   const rawMethod = pickFirstValue(record, [
//     "payment_method",
//     "paymentMethod",
//     "mode_of_payment",
//     "payment_mode",
//   ]);

//   if (!rawMethod) {
//     return "Not specified";
//   }

//   return String(rawMethod)
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (char) => char.toUpperCase());
// };

// /* =========================================================
//    AMOUNT
// ========================================================= */

// const normalizeAmount = (record, normalizedType) => {
//   if (normalizedType === "Refund") {
//     return toNumber(
//       pickFirstValue(record, [
//         "refund",
//         "refund_amount",
//         "refunded_amount",
//         "amount",
//         "net_amount",
//         "total",
//       ])
//     );
//   }

//   return toNumber(
//     pickFirstValue(record, [
//       "net_amount",
//       "paid_amount",
//       "amount",
//       "total",
//       "charge",
//     ])
//   );
// };

// /* =========================================================
//    PAYMENT METHOD CLASSIFICATION
// ========================================================= */

// const isOnlineMethod = (methodLabel) => {
//   const method = String(methodLabel || "").toLowerCase();

//   return (
//     method.includes("phonepe") ||
//     method.includes("gpay") ||
//     method.includes("google pay") ||
//     method.includes("upi") ||
//     method.includes("card") ||
//     method.includes("online") ||
//     method.includes("net banking") ||
//     method.includes("netbanking")
//   );
// };

// /* =========================================================
//    NORMALIZE TRANSACTION
// ========================================================= */

// const normalizeTransaction = (record, index, appointmentMap = {}) => {
//   const type = normalizeType(record);
//   const status = normalizeStatus(record);
//   const amount = normalizeAmount(record, type);

//   const orderId = pickFirstValue(record, [
//     "order_id",
//     "reference_id",
//     "transaction_id",
//     "appointment_or_order_id",
//     "id",
//   ]);

//   const dateValue = pickFirstValue(record, [
//     "date",
//     "appointment_date",
//     "appointmentDate",
//     "created_at",
//     "updated_at",
//     "transaction_date",
//   ]);

//   // Find appointment number from transaction.
//   const appointmentNo = pickFirstValue(record, [
//     "appointment_no",
//     "appointment_number",
//     "appointmentNo",
//   ]);

//   // Find matching appointment from today_appointments.
//   const matchingAppointment = appointmentNo
//     ? appointmentMap[appointmentNo]
//     : null;

//   // Get actual appointment time.
//   const appointmentTime = pickFirstValue(matchingAppointment, [
//     "appointment_time",
//     "appointmentTime",
//     "time",
//     "start_time",
//     "startTime",
//   ]);

//   // Combine date and appointment time.
//   const normalizedDateTime = combineDateAndTime(dateValue, appointmentTime);

//   return {
//     ...record,

//     key: record?.id ?? `${orderId || "transaction"}-${index}`,

//     normalizedType: type,
//     normalizedStatus: status,
//     normalizedAmount: amount,

//     // Date + actual time whenever appointment time is available.
//     normalizedDate: normalizedDateTime,

//     normalizedReference:
//       pickFirstValue(record, ["reference_id", "referenceId"]) ||
//       orderId ||
//       "—",

//     normalizedTransactionId:
//       pickFirstValue(record, [
//         "transaction_id",
//         "transactionId",
//         "txn_id",
//         "txnId",
//       ]) || "—",

//     normalizedOrderId:
//       pickFirstValue(record, ["order_id", "orderId"]) || "—",

//     normalizedAppointmentNo:
//       pickFirstValue(record, [
//         "appointment_no",
//         "appointment_number",
//         "appointmentNo",
//       ]) || "—",

//     normalizedAppointmentMode:
//       pickFirstValue(record, [
//         "appointment_mode",
//         "appointmentMode",
//         "mode_of_appointment",
//       ]) || "—",

//     normalizedDoctorName:
//       pickFirstValue(record, ["doctor_name", "doctorName", "doctor"]) || "—",

//     normalizedPatientName:
//       pickFirstValue(record, [
//         "patient_name",
//         "patientName",
//         "patient",
//         "name",
//       ]) || "—",

//     // patient_number is the field coming from the API.
//     normalizedPatientNumber:
//       pickFirstValue(record, [
//         "patient_number",
//         "patientNumber",
//         "patient_phone",
//         "phone",
//         "mobile",
//       ]) || "—",

//     normalizedService:
//       pickFirstValue(record, [
//         "service",
//         "service_name",
//         "serviceName",
//         "service_type",
//       ]) || "General Consultation",

//     normalizedAppointmentType:
//       pickFirstValue(record, ["appointment_type", "appointmentType"]) || "—",

//     normalizedPaymentMethod: normalizePaymentMethod(record),
//   };
// };

// /* =========================================================
//    DATE FILTERS
// ========================================================= */

// const dateFilterOptions = [
//   { value: "today", label: "Today" },
//   { value: "custom", label: "Custom Date" },
// ];

// /* =========================================================
//    STATUS ICON
// ========================================================= */

// const getStatusIcon = (status) => {
//   const normalized = String(status || "").toLowerCase();

//   if (normalized === "completed") {
//     return <CheckCircleFilled />;
//   }

//   if (normalized === "pending") {
//     return <ClockCircleFilled />;
//   }

//   if (normalized === "failed" || normalized === "cancelled") {
//     return <CloseCircleFilled />;
//   }

//   if (normalized === "refunded" || normalized === "refund") {
//     return <UndoOutlined />;
//   }

//   return null;
// };

// /* =========================================================
//    STAT CARD
// ========================================================= */

// const StatCard = ({ title, value, icon, highlighted = false, subtitle }) => {
//   return (
//     <Card
//       className={`transaction-stat-card ${
//         highlighted ? "transaction-stat-card-highlighted" : ""
//       }`}
//       bordered={false}
//     >
//       <div className="stat-card-content">
//         <div className="stat-card-top">
//           <span className="stat-card-title">
//             {icon}
//             {title}
//           </span>
//         </div>

//         <div className="stat-card-value">
//           <Statistic
//             value={value}
//             prefix="₹"
//             precision={0}
//           valueStyle={{
//   color: "#143a5d",
// }}
//           />
//         </div>

//         {subtitle && <div className="stat-card-subtitle">{subtitle}</div>}
//       </div>
//     </Card>
//   );
// };

// /* =========================================================
//    DYNAMIC TABLE HEADERS
//    ---------------------------------------------------------
//    Backend can send `table_headers` in the dashboard API.
//    If it is not available, these defaults are used so the
//    table continues to work without breaking the UI.
// ========================================================= */

// const DEFAULT_TABLE_HEADERS = {
//   payment: "PAYMENT",
//   dateTime: "DATE & TIME",
//   amount: "AMOUNT",
//   status: "STATUS",
//   doctor: "DOCTOR",
//   serviceType: "SERVICE TYPE",
//   paymentMode: "PAYMENT MODE",
//   action: "ACTION",
// };

// const DEFAULT_PAGE_HEADER = {
//   title: "Transactions",
//   subtitle:
//     "Track payments, refunds, and settlement status across all appointments",
// };

// const normalizeTableHeaders = (headers) => {
//   if (!headers) {
//     return DEFAULT_TABLE_HEADERS;
//   }

//   // Supports an object returned by the API.
//   if (!Array.isArray(headers) && typeof headers === "object") {
//     return {
//       ...DEFAULT_TABLE_HEADERS,
//       payment:
//         headers.payment ??
//         headers.payment_header ??
//         headers.paymentHeader ??
//         DEFAULT_TABLE_HEADERS.payment,
//       dateTime:
//         headers.dateTime ??
//         headers.date_time ??
//         headers.date_time_header ??
//         headers.dateTimeHeader ??
//         DEFAULT_TABLE_HEADERS.dateTime,
//       amount:
//         headers.amount ??
//         headers.amount_header ??
//         headers.amountHeader ??
//         DEFAULT_TABLE_HEADERS.amount,
//       status:
//         headers.status ??
//         headers.status_header ??
//         headers.statusHeader ??
//         DEFAULT_TABLE_HEADERS.status,
//       doctor:
//         headers.doctor ??
//         headers.doctor_header ??
//         headers.doctorHeader ??
//         DEFAULT_TABLE_HEADERS.doctor,
//       serviceType:
//         headers.serviceType ??
//         headers.service_type ??
//         headers.service_type_header ??
//         headers.serviceTypeHeader ??
//         DEFAULT_TABLE_HEADERS.serviceType,
//       paymentMode:
//         headers.paymentMode ??
//         headers.payment_mode ??
//         headers.payment_mode_header ??
//         headers.paymentModeHeader ??
//         DEFAULT_TABLE_HEADERS.paymentMode,
//       action:
//         headers.action ??
//         headers.action_header ??
//         headers.actionHeader ??
//         DEFAULT_TABLE_HEADERS.action,
//     };
//   }

//   // Also supports an array such as:
//   // [{ key: "payment", label: "PAYMENT" }, ...]
//   if (Array.isArray(headers)) {
//     const result = { ...DEFAULT_TABLE_HEADERS };

//     headers.forEach((item) => {
//       if (!item || typeof item !== "object") {
//         return;
//       }

//       const key = String(item.key ?? item.name ?? item.id ?? "");
//       const label = item.label ?? item.title ?? item.value;

//       if (!label) {
//         return;
//       }

//       const normalizedKey = key.replace(/[-\s]/g, "_").toLowerCase();

//       const keyMap = {
//         payment: "payment",
//         date: "dateTime",
//         date_time: "dateTime",
//         datetime: "dateTime",
//         amount: "amount",
//         status: "status",
//         doctor: "doctor",
//         service: "serviceType",
//         service_type: "serviceType",
//         payment_mode: "paymentMode",
//         paymentmode: "paymentMode",
//         action: "action",
//       };

//       if (keyMap[normalizedKey]) {
//         result[keyMap[normalizedKey]] = String(label);
//       }
//     });

//     return result;
//   }

//   return DEFAULT_TABLE_HEADERS;
// };

// /* =========================================================
//    BILLING COMPONENT
// ========================================================= */

// export default function Billing() {
//   const dataValue = useData();
//   const storedData = dataValue?.dataState || {};

//   const [transactions, setTransactions] = useState([]);
//   const [doctorOptions, setDoctorOptions] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const [dateFilter, setDateFilter] = useState("today");
//   const [customDate, setCustomDate] = useState(null);

//   const [doctor, setDoctor] = useState(undefined);

//   const [tableHeaders, setTableHeaders] = useState(DEFAULT_TABLE_HEADERS);
//   const [pageHeader, setPageHeader] = useState(DEFAULT_PAGE_HEADER);

//   const [paymentMethod, setPaymentMethod] = useState("All");
//   const [transactionType] = useState("All");
//   const [appointmentStatus, setAppointmentStatus] = useState("All");
//   const [appointmentType] = useState("All");
//   const [searchValue, setSearchValue] = useState("");

//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize] = useState(10);

//   const [totalTransactions, setTotalTransactions] = useState(0);

//   /* =======================================================
//      BRANCH / DOCTOR
//      -------------------------------------------------------
//      FIX #1: Earlier, localStorage was parsed on EVERY render.
//      JSON.parse() returns a brand-new object each time, so
//      `fetchTransactions` was re-created on every render and the
//      effect re-fired -> repeated API calls.

//      Now the values are memoized and reduced to stable
//      primitives (id), so they only change when they really change.
//   ======================================================= */

//   const storedBranchFromContext = storedData?.selectedBranch;
//   const storedDoctorFromContext = storedData?.selectedDoctor;

//   const selectedBranch = useMemo(() => {
//     const branchDetails = readStorageJSON("selectedBranchDetails");

//     const value =
//       storedBranchFromContext ||
//       readStorageJSON("selectedBranch") ||
//       branchDetails?.id ||
//       branchDetails?.branch;

//     return toPrimitiveId(value);
//   }, [storedBranchFromContext]);

//   const selectedDoctor = useMemo(() => {
//     const value =
//       storedDoctorFromContext || readStorageJSON("selectedDoctor");

//     return toPrimitiveId(value);
//   }, [storedDoctorFromContext]);

//   useEffect(() => {
//     if (selectedDoctor !== undefined && selectedDoctor !== null) {
//       setDoctor(selectedDoctor);
//     }
//   }, [selectedDoctor]);

//   /* =======================================================
//      FETCH TRANSACTIONS
//      -------------------------------------------------------
//      FIX #2: `dateFilter` and `customDate` were in the
//      dependency list, but the API request does NOT use them
//      (date filtering is done on the frontend). So every
//      "Custom Date" click / date pick re-fetched ALL pages for
//      nothing. They are removed from the dependencies.

//      FIX #3: Previous in-flight request is aborted when a new
//      one starts (AbortController), so responses can never
//      overlap or arrive out of order.

//      FIX #4: Duplicate "today" / "custom" code paths merged
//      into one.
//   ======================================================= */

//   const activeControllerRef = useRef(null);
//   const isFetchingRef = useRef(false);
//   const lastFetchTimeRef = useRef(0);

//   const fetchTransactions = useCallback(async () => {
//     // Cancel any request that is still running.
//     activeControllerRef.current?.abort();

//     const controller = new AbortController();
//     activeControllerRef.current = controller;
//     const { signal } = controller;

//     isFetchingRef.current = true;
//     lastFetchTimeRef.current = Date.now();
//     setLoading(true);

//     try {
//       const params = {
//         ...(selectedBranch ? { branch: selectedBranch } : {}),
//         ...(selectedDoctor ? { doctor: selectedDoctor } : {}),
//       };

//       const fetchPage = (page) =>
//         axios.get(DASHBOARD_URL, {
//           params: {
//             ...params,
//             payment_page: page,
//             payment_page_size: PAYMENT_PAGE_SIZE,
//           },
//           signal,
//         });

      
  

//       const firstResponse = await fetchPage(1);
// const firstData = firstResponse?.data || {};

// const totalCount = Number(
//   firstData?.payment_pagination?.total_count || 0
// );

// const allPaymentOverview = toArray(
//   firstData?.payment_over_view
// );

//       if (signal.aborted) {
//         return;
//       }

//       // ---------- Page header ----------
//       const apiPageHeader =
//         firstData?.page_header ??
//         firstData?.pageHeader ??
//         firstData?.page_header_data ??
//         null;

//       if (apiPageHeader) {
//         setPageHeader({
//           title:
//             apiPageHeader.title ??
//             apiPageHeader.heading ??
//             DEFAULT_PAGE_HEADER.title,
//           subtitle:
//             apiPageHeader.subtitle ??
//             apiPageHeader.description ??
//             DEFAULT_PAGE_HEADER.subtitle,
//         });
//       }

//       // ---------- Table headers ----------
//       const apiTableHeaders =
//         firstData?.table_headers ??
//         firstData?.tableHeaders ??
//         firstData?.headers ??
//         null;

//       setTableHeaders(normalizeTableHeaders(apiTableHeaders));

//       // ---------- Doctor ----------
//       const apiDoctorId = firstData?.doctor_id;
//       const apiDoctorName = firstData?.doctor_name;

//       if (
//         apiDoctorId !== undefined &&
//         apiDoctorId !== null &&
//         apiDoctorName
//       ) {
//         setDoctorOptions([
//           {
//             value: apiDoctorId,
//             label: String(apiDoctorName).replace(/^dr\.\s*/i, ""),
//           },
//         ]);
//       }

//       // ---------- Today's appointments (for appointment time) ----------
//       const appointmentMap = toArray(firstData?.today_appointments).reduce(
//         (map, appointment) => {
//           const appointmentNo = pickFirstValue(appointment, [
//             "appointment_no",
//             "appointment_number",
//             "appointmentNo",
//           ]);

//           if (appointmentNo) {
//             map[appointmentNo] = appointment;
//           }

//           return map;
//         },
//         {}
//       );

//       // ---------- Normalize ----------
//       const normalizedTransactions = allPaymentOverview.map(
//         (record, index) =>
//           normalizeTransaction(record, index, appointmentMap)
//       );

//       setTransactions(normalizedTransactions);
//       setTotalTransactions(normalizedTransactions.length);
//     } catch (error) {
//       // Aborted on purpose (a newer request replaced this one) -> ignore.
//       if (axios.isCancel(error) || error?.code === "ERR_CANCELED") {
//         return;
//       }

//       console.error("Failed to load transaction history:", error);

//       message.error(
//         error?.response?.data?.message ||
//           "Unable to load payment data. Please try again."
//       );
//     } finally {
//       // Only the latest request is allowed to turn the loader off.
//       if (activeControllerRef.current === controller) {
//         isFetchingRef.current = false;
//         setLoading(false);
//       }
//     }
//   }, [selectedBranch, selectedDoctor]);

//   // Initial load + reload only when branch / doctor really changes.
//   useEffect(() => {
//     fetchTransactions();

//     return () => {
//       activeControllerRef.current?.abort();
//       activeControllerRef.current = null;
//       isFetchingRef.current = false;
//     };
//   }, [fetchTransactions]);

//   /* =======================================================
//      AUTO REFRESH ON TAB FOCUS
//      -------------------------------------------------------
//      FIX #5: "visibilitychange" and "focus" fire together
//      when the user returns to the tab, so the data was fetched
//      twice (x number of pages). A file download / print dialog
//      can also trigger "focus".

//      Now the refresh is skipped when:
//        - a request is already running, or
//        - the last fetch was less than 60 seconds ago.
//   ======================================================= */

//   useEffect(() => {
//     const refreshIfStale = () => {
//       if (document.visibilityState !== "visible") {
//         return;
//       }

//       if (isFetchingRef.current) {
//         return;
//       }

//       if (
//         Date.now() - lastFetchTimeRef.current <
//         AUTO_REFRESH_MIN_INTERVAL_MS
//       ) {
//         return;
//       }

//       fetchTransactions();
//     };

//     document.addEventListener("visibilitychange", refreshIfStale);
//     window.addEventListener("focus", refreshIfStale);

//     return () => {
//       document.removeEventListener("visibilitychange", refreshIfStale);
//       window.removeEventListener("focus", refreshIfStale);
//     };
//   }, [fetchTransactions]);

//   /* =======================================================
//      DATE FILTER (frontend only - no API call)
//   ======================================================= */

//   const isWithinDateFilter = useCallback(
//     (dateValue) => {
//       if (!dateValue) {
//         return false;
//       }

//       const date = dayjs(dateValue);

//       if (!date.isValid()) {
//         return false;
//       }

//       if (dateFilter === "today") {
//         return date.isSame(dayjs(), "day");
//       }

//       if (dateFilter === "custom") {
//         if (!customDate) {
//           return true;
//         }

//         return date.isSame(customDate, "day");
//       }

//       return true;
//     },
//     [dateFilter, customDate]
//   );

//   /* =======================================================
//      FILTER TRANSACTIONS
//   ======================================================= */

//   const filteredTransactions = useMemo(() => {
//     const search = searchValue.trim().toLowerCase();

//     return transactions.filter((transaction) => {
//       if (!isWithinDateFilter(transaction.normalizedDate)) {
//         return false;
//       }

//       /* Payment method */
//       if (paymentMethod !== "All") {
//         const method = String(
//           transaction.normalizedPaymentMethod || ""
//         ).toLowerCase();

//         if (!method.includes(paymentMethod.toLowerCase())) {
//           return false;
//         }
//       }

//       /* Transaction type */
//       if (
//         transactionType === "Payments" &&
//         transaction.normalizedType === "Refund"
//       ) {
//         return false;
//       }

//       if (
//         transactionType === "Refunds" &&
//         transaction.normalizedType !== "Refund"
//       ) {
//         return false;
//       }

//       /* Appointment status */
//       if (
//         appointmentStatus !== "All" &&
//         transaction.normalizedStatus.toLowerCase() !==
//           appointmentStatus.toLowerCase()
//       ) {
//         return false;
//       }

//       /* Appointment type */
//       if (appointmentType !== "All") {
//         const currentType = String(
//           transaction.normalizedAppointmentType || ""
//         ).toLowerCase();

//         if (!currentType.includes(appointmentType.toLowerCase())) {
//           return false;
//         }
//       }

//       /* Search */
//       if (search) {
//         const haystack = [
//           transaction.normalizedReference,
//           transaction.normalizedAppointmentNo,
//           transaction.normalizedDoctorName,
//           transaction.normalizedPatientName,
//           transaction.normalizedPatientNumber,
//           transaction.normalizedPaymentMethod,
//           transaction.normalizedType,
//           transaction.normalizedStatus,
//           transaction.normalizedService,
//         ]
//           .join(" ")
//           .toLowerCase();

//         if (!haystack.includes(search)) {
//           return false;
//         }
//       }

//       return true;
//     });
//   }, [
//     transactions,
//     isWithinDateFilter,
//     paymentMethod,
//     transactionType,
//     appointmentStatus,
//     appointmentType,
//     searchValue,
//   ]);

//   /* =======================================================
//      FRONTEND PAGINATION
//      Custom Date = show all transactions
//      Today = show only 10 transactions per page
//   ======================================================= */

//   const paginatedTransactions = useMemo(() => {
//     if (dateFilter === "custom") {
//       return filteredTransactions;
//     }

//     const startIndex = (currentPage - 1) * pageSize;
//     const endIndex = startIndex + pageSize;

//     return filteredTransactions.slice(startIndex, endIndex);
//   }, [filteredTransactions, currentPage, pageSize, dateFilter]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [
//     dateFilter,
//     customDate,
//     doctor,
//     paymentMethod,
//     transactionType,
//     appointmentStatus,
//     appointmentType,
//     searchValue,
//   ]);

//   /* =======================================================
//      TOTALS
//   ======================================================= */

//   const totals = useMemo(() => {
//     return filteredTransactions.reduce(
//       (acc, transaction) => {
//         const amount = toNumber(transaction.normalizedAmount);

//         const method = String(
//           transaction.normalizedPaymentMethod || ""
//         ).toLowerCase();

//         if (transaction.normalizedType === "Refund") {
//           acc.refundAmount += amount;
//           return acc;
//         }

//         acc.netAmount += amount;

//         if (isOnlineMethod(method)) {
//           acc.onlineAmount += amount;
//         }

//         if (method.includes("cash")) {
//           acc.cashAmount += amount;
//         }

//         if (method.includes("card")) {
//           acc.cardAmount += amount;
//         }

//         if (method.includes("phonepe")) {
//           acc.phonePeAmount += amount;
//         }

//         if (method.includes("gpay") || method.includes("google pay")) {
//           acc.gpayAmount += amount;
//         }

//         return acc;
//       },
//       {
//         netAmount: 0,
//         onlineAmount: 0,
//         refundAmount: 0,
//         cashAmount: 0,
//         cardAmount: 0,
//         phonePeAmount: 0,
//         gpayAmount: 0,
//       }
//     );
//   }, [filteredTransactions]);

//   /* =======================================================
//      PDF DOWNLOAD
//   ======================================================= */

//   const handleDownloadPDF = useCallback(() => {
//     if (!filteredTransactions.length) {
//       message.warning("No data available to export.");
//       return;
//     }

//     try {
//       const doc = new jsPDF({
//         orientation: "landscape",
//         unit: "mm",
//         format: "a4",
//       });

//       // Embed a Unicode font (Noto Sans Devanagari) so
//       // Hindi / non-Latin patient, doctor, service names
//       // render correctly instead of garbled characters.
//       registerUnicodeFont(doc);

//       doc.setFontSize(16);
//       doc.text("Transactions Report", 14, 15);

//       doc.setFontSize(8);
//       doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 21);
//       doc.text(
//         `Records in this export: ${filteredTransactions.length}`,
//         14,
//         25
//       );

//       const head = [
//         [
//           "S.No.",
//           "Appointment No.",
//           "Transaction ID",
//           "Order ID",
//           tableHeaders.dateTime,
//           tableHeaders.payment,
//           "Patient Number",
//           tableHeaders.doctor,
//           tableHeaders.serviceType,
//           "Appointment Mode",
//           "Appointment Type",
//           tableHeaders.paymentMode,
//           "Transaction Type",
//           tableHeaders.status,
//           tableHeaders.amount,
//         ],
//       ];

//       const body = filteredTransactions.map((transaction, index) => [
//         index + 1,
//         pdfText(transaction.normalizedAppointmentNo),
//         pdfText(transaction.normalizedTransactionId),
//         pdfText(transaction.normalizedOrderId),

//         transaction.normalizedDate && dayjs(transaction.normalizedDate).isValid()
//           ? dayjs(transaction.normalizedDate).format("DD/MM/YYYY hh:mm A")
//           : "Not specified",

//         pdfText(transaction.normalizedPatientName),
//         pdfText(transaction.normalizedPatientNumber),
//         pdfText(transaction.normalizedDoctorName),
//         pdfText(transaction.normalizedService),
//         pdfText(transaction.normalizedAppointmentMode),
//         pdfText(transaction.normalizedAppointmentType),
//         pdfText(transaction.normalizedPaymentMethod),
//         pdfText(transaction.normalizedType),
//         pdfText(transaction.normalizedStatus),

//         `${
//           transaction.normalizedType === "Refund" ? "-" : "+"
//         }${formatCurrencyForPdf(
//           Math.abs(toNumber(transaction.normalizedAmount))
//         )}`,
//       ]);

//       autoTable(doc, {
//         head,
//         body,
//         startY: 30,

//         margin: { left: 8, right: 8 },

//         styles: {
//           font: "NotoSans",
//           fontSize: 5.5,
//           cellPadding: 1.5,
//           overflow: "linebreak",
//           valign: "middle",
//         },

//         headStyles: {
//           font: "NotoSans",
//           fontStyle: "bold",
//           fontSize: 5.5,
//           fillColor: [7, 83, 145],
//           textColor: 255,
//         },

//         columnStyles: {
//           0: { cellWidth: 8 },
//           1: { cellWidth: 25 },
//           2: { cellWidth: 27 },
//           3: { cellWidth: 25 },
//           4: { cellWidth: 25 },
//           5: { cellWidth: 27 },
//           6: { cellWidth: 22 },
//           7: { cellWidth: 25 },
//           8: { cellWidth: 25 },
//           9: { cellWidth: 23 },
//           10: { cellWidth: 23 },
//           11: { cellWidth: 20 },
//           12: { cellWidth: 19 },
//           13: { cellWidth: 19 },
//           14: { cellWidth: 22 },
//         },

//         didDrawPage: (data) => {
//           doc.setFontSize(7);

//           doc.text(
//             `Page ${data.pageNumber}`,
//             doc.internal.pageSize.getWidth() - 22,
//             doc.internal.pageSize.getHeight() - 7
//           );
//         },
//       });

//       const finalY = doc.lastAutoTable?.finalY || 30;
//       const pageHeight = doc.internal.pageSize.getHeight();

//       let totalsY = finalY + 8;

//       if (totalsY > pageHeight - 12) {
//         doc.addPage();
//         totalsY = 15;
//       }

//       doc.setFontSize(9);

//       doc.text(
//         `Net Amount: ${formatCurrencyForPdf(
//           totals.netAmount
//         )}    Refund Amount: ${formatCurrencyForPdf(totals.refundAmount)}`,
//         14,
//         totalsY
//       );

//      const reportDate =
//   filteredTransactions.length > 0 && filteredTransactions[0].normalizedDate
//     ? dayjs(filteredTransactions[0].normalizedDate).format("YYYY-MM-DD")
//     : dayjs().format("YYYY-MM-DD");

// doc.save(`transactions-${reportDate}.pdf`);
//     } catch (error) {
//       console.error("Failed to generate PDF:", error);
//       message.error("Unable to generate PDF. Please try again.");
//     }
//   }, [filteredTransactions, totals, tableHeaders]);

//   /* =======================================================
//      EXPORT REPORT (CSV / EXCEL)
//   ======================================================= */

//   // Convert the currently visible/filtered transactions into
//   // simple rows that can be used by CSV and Excel exports.
//   const getExportRows = useCallback(() => {
//     return filteredTransactions.map((record, index) => ({
//       "S.No.": index + 1,
//       "Appointment No.": record.normalizedAppointmentNo || "—",
//       "Transaction ID": record.normalizedTransactionId || "—",
//       "Order ID": record.normalizedOrderId || "—",
//       [tableHeaders.dateTime]:
//         record.normalizedDate && dayjs(record.normalizedDate).isValid()
//           ? dayjs(record.normalizedDate).format("DD/MM/YYYY h:mm A")
//           : "—",
//       [tableHeaders.payment]: record.normalizedPatientName || "—",
//       "Patient Number": record.normalizedPatientNumber || "—",
//       [tableHeaders.doctor]: record.normalizedDoctorName || "—",
//       [tableHeaders.serviceType]: record.normalizedService || "—",
//       "Appointment Mode": record.normalizedAppointmentMode || "—",
//       "Appointment Type": record.normalizedAppointmentType || "—",
//       [tableHeaders.paymentMode]: record.normalizedPaymentMethod || "—",
//       "Transaction Type": record.normalizedType || "—",
//       [tableHeaders.status]: record.normalizedStatus || "—",
//       [tableHeaders.amount]: toNumber(record.normalizedAmount),
//     }));
//   }, [filteredTransactions, tableHeaders]);

//   const handleExportCSV = useCallback(() => {
//     try {
//       const rows = getExportRows();

//       if (!rows.length) {
//         message.warning("No transaction data available to export.");
//         return;
//       }

//       const headers = Object.keys(rows[0]);

//       const csv = [
//         headers.map(escapeCsvValue).join(","),
//         ...rows.map((row) =>
//           headers.map((header) => escapeCsvValue(row[header])).join(",")
//         ),
//       ].join("\r\n");

//       const blob = new Blob(["\uFEFF" + csv], {
//         type: "text/csv;charset=utf-8;",
//       });

//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = `transactions-${dayjs().format("YYYY-MM-DD")}.csv`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);

//       message.success("CSV report exported successfully.");
//     } catch (error) {
//       console.error("Failed to export CSV:", error);
//       message.error("Unable to export CSV report. Please try again.");
//     }
//   }, [getExportRows]);

//   const handleExportExcel = useCallback(() => {
//     try {
//       const rows = getExportRows();

//       if (!rows.length) {
//         message.warning("No transaction data available to export.");
//         return;
//       }

//       // Excel-compatible HTML workbook. This does not require
//       // adding another npm package to the project.
//       const headers = Object.keys(rows[0]);

//       const tableRows = [
//         `<tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr>`,
//         ...rows.map(
//           (row) =>
//             `<tr>${headers
//               .map((header) => `<td>${escapeHtml(row[header])}</td>`)
//               .join("")}</tr>`
//         ),
//       ].join("");

//       const excelHtml = `
//         <html xmlns:o="urn:schemas-microsoft-com:office:office"
//               xmlns:x="urn:schemas-microsoft-com:office:excel"
//               xmlns="http://www.w3.org/TR/REC-html40">
//           <head>
//             <meta charset="UTF-8" />
//             <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Transactions</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
//             <style>
//               table { border-collapse: collapse; }
//               th, td { border: 1px solid #d9d9d9; padding: 6px 8px; }
//               th { font-weight: bold; }
//             </style>
//           </head>
//           <body>
//             <table>${tableRows}</table>
//           </body>
//         </html>`;

//       const blob = new Blob([excelHtml], {
//         type: "application/vnd.ms-excel;charset=utf-8;",
//       });

//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = `transactions-${dayjs().format("YYYY-MM-DD")}.xls`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       URL.revokeObjectURL(url);

//       message.success("Excel report exported successfully.");
//     } catch (error) {
//       console.error("Failed to export Excel:", error);
//       message.error("Unable to export Excel report. Please try again.");
//     }
//   }, [getExportRows]);

//   const exportItems = [
//     {
//       key: "pdf",
//       icon: <FilePdfOutlined style={{ color: "#ef4444" }} />,
//       label: "Export as PDF",
//     },
//     {
//       key: "csv",
//       icon: <FileTextOutlined style={{ color: "#8fd694" }} />,
//       label: "Export as CSV",
//     },
//     {
//       key: "excel",
//       icon: <FileExcelOutlined style={{ color: "#16803a" }} />,
//       label: "Export as Excel",
//     },
//   ];

//   const handleExportMenuClick = ({ key }) => {
//     if (key === "pdf") {
//       handleDownloadPDF();
//     } else if (key === "csv") {
//       handleExportCSV();
//     } else if (key === "excel") {
//       handleExportExcel();
//     }
//   };

//   /* =======================================================
//      SINGLE TRANSACTION PDF (row action)
//   ======================================================= */

//   const handleDownloadSingleTransaction = (record) => {
//     const doc = new jsPDF();

//     // Same Unicode font fix as the bulk export above,
//     // so a single-transaction PDF also renders Hindi
//     // patient/doctor names correctly.
//     registerUnicodeFont(doc);

//     doc.setFontSize(16);
//     doc.text("Transaction Details", 14, 18);

//     doc.setFontSize(10);

//     const details = [
//       ["Appointment No.", pdfText(record.normalizedAppointmentNo)],
//       ["Transaction ID", pdfText(record.normalizedTransactionId)],
//       ["Order ID", pdfText(record.normalizedOrderId)],
//       ["Reference ID", pdfText(record.normalizedReference)],
//       [
//         "Date & Time",
//         record.normalizedDate && dayjs(record.normalizedDate).isValid()
//           ? dayjs(record.normalizedDate).format("DD/MM/YYYY hh:mm A")
//           : "—",
//       ],
//       ["Patient", pdfText(record.normalizedPatientName)],
//       ["Patient Number", pdfText(record.normalizedPatientNumber)],
//       ["Doctor", pdfText(record.normalizedDoctorName)],
//       ["Service", pdfText(record.normalizedService)],
//       ["Appointment Mode", pdfText(record.normalizedAppointmentMode)],
//       ["Appointment Type", pdfText(record.normalizedAppointmentType)],
//       ["Payment Mode", pdfText(record.normalizedPaymentMethod)],
//       ["Transaction Type", pdfText(record.normalizedType)],
//       ["Status", pdfText(record.normalizedStatus)],
//       [
//         "Amount",
//         `${
//           record.normalizedType === "Refund" ? "-" : "+"
//         }${formatCurrencyForPdf(
//           Math.abs(toNumber(record.normalizedAmount))
//         )}`,
//       ],
//     ];

//     autoTable(doc, {
//       startY: 28,
//       body: details,
//       theme: "grid",

//       styles: {
//         font: "NotoSans",
//         fontSize: 9,
//         cellPadding: 2,
//         overflow: "linebreak",
//       },

//       columnStyles: {
//         0: { cellWidth: 45, fontStyle: "bold" },
//         1: { cellWidth: 135 },
//       },
//     });

//     doc.save(
//       `transaction-${record.normalizedAppointmentNo || record.key}.pdf`
//     );
//   };

//   /* =======================================================
//      TABLE COLUMNS
//      -------------------------------------------------------
//      Header labels are taken from API `table_headers` when
//      available. DEFAULT_TABLE_HEADERS are used as fallback.
//   ======================================================= */

//   const tableColumns = [
//     {
//       title: tableHeaders.payment,
//       key: "payment",
//       width: 190,

//       render: (_, record) => (
//         <div className="payment-cell">
//           <strong>{record.normalizedPatientName}</strong>
//           <span>{record.normalizedPatientNumber}</span>
//         </div>
//       ),
//     },

//     {
//       title: tableHeaders.dateTime,
//       key: "date",
//       width: 145,

//       render: (_, record) => (
//         <div className="date-time-cell">
//           <span>
//             {record.normalizedDate && dayjs(record.normalizedDate).isValid()
//               ? dayjs(record.normalizedDate).format("DD/MM/YYYY")
//               : "—"}
//           </span>

//           <small>
//             {record.normalizedDate && dayjs(record.normalizedDate).isValid()
//               ? dayjs(record.normalizedDate).format("h:mm A")
//               : ""}
//           </small>
//         </div>
//       ),
//     },

//     {
//       title: tableHeaders.amount,
//       key: "amount",
//       width: 110,

//       render: (_, record) => {
//         const isRefund = record.normalizedType === "Refund";

//         return (
//           <span className={`amount-cell ${isRefund ? "amount-refund" : ""}`}>
//             {isRefund ? "-" : "+"}
//             {formatCurrency(Math.abs(record.normalizedAmount))}
//           </span>
//         );
//       },
//     },

//     {
//       title: tableHeaders.status,
//       key: "status",
//       width: 115,

//       render: (_, record) => {
//         const status = record.normalizedStatus;

//         const statusClass =
//           statusColorMap[String(status).toLowerCase()] || "default";

//         return (
//           <span className={`transaction-status ${statusClass}`}>
//             {getStatusIcon(status)}
//             {status}
//           </span>
//         );
//       },
//     },

//     {
//       title: tableHeaders.doctor,
//       key: "doctor",
//       width: 155,

//       render: (_, record) => (
//         <span className="doctor-cell">{record.normalizedDoctorName}</span>
//       ),
//     },

//     {
//       title: tableHeaders.serviceType,
//       key: "service",
//       width: 170,

//       render: (_, record) => (
//         <span className="service-cell">{record.normalizedService}</span>
//       ),
//     },

//     {
//       title: tableHeaders.paymentMode,
//       key: "paymentMode",
//       width: 130,

//       render: (_, record) => (
//         <span className="payment-mode-cell">
//           {record.normalizedPaymentMethod}
//         </span>
//       ),
//     },

//     {
//       title: tableHeaders.action,
//       key: "action",
//       width: 70,
//       align: "center",

//       render: (_, record) => (
//         <button
//           type="button"
//           className="row-download-button"
//           title="Download transaction"
//           onClick={() => handleDownloadSingleTransaction(record)}
//         >
//           <DownloadOutlined />
//         </button>
//       ),
//     },
//   ];

//   /* =======================================================
//      RENDER
//   ======================================================= */

//   return (
//     <Layout className="billing-layout">
//       <Content className="billing-content">
//         <div className="transactions-page">
//           {/* =================================================
//               PAGE HEADER
//           ================================================= */}

//           <div className="transactions-header">
//             <div className="transactions-heading">
//               <Title level={3} className="transactions-title">
//                 {pageHeader.title}
//               </Title>

//               <Text className="transactions-subtitle">
//                 {pageHeader.subtitle}
//               </Text>
//             </div>

//             <Dropdown
//               menu={{
//                 items: exportItems,
//                 onClick: handleExportMenuClick,
//               }}
//               trigger={["click"]}
//             >
//               <Button type="primary" className="export-button">
//                 <FilePdfOutlined />
//                 Export Report
//                 <DownOutlined />
//               </Button>
//             </Dropdown>
//           </div>

//           {/* =================================================
//               STAT CARDS
//           ================================================= */}

//           <div className="transaction-stat-grid">
//             <StatCard
//               title="Net Amount"
//               value={totals.netAmount}
//               highlighted
//               icon={<span className="stat-icon net-amount-icon">₹</span>}
//               subtitle={`${totalTransactions} Total Transactions`}
//             />

//             <StatCard
//               title="Online Amount"
//               value={totals.onlineAmount}
//               highlighted
//               icon={<span className="stat-icon online-amount-icon">UPI</span>}
//               subtitle="UPI + Card"
//             />

//             <StatCard
//               title="Refund"
//               value={totals.refundAmount}
//               icon={
//                 <span className="stat-icon stat-icon-refund">
//                   <UndoOutlined />
//                 </span>
//               }
//             />

//             <StatCard
//               title="Cash"
//               value={totals.cashAmount}
//               icon={<span className="stat-icon stat-icon-cash">₹</span>}
//             />

//             <StatCard
//               title="Card"
//               value={totals.cardAmount}
//               icon={
//                 <span className="stat-icon stat-icon-card">
//                   <CreditCardOutlined />
//                 </span>
//               }
//             />
//           </div>

//           {/* =================================================
//               TRANSACTION CONTENT PANEL
//           ================================================= */}

//           <div className="transaction-panel">
//             {/* FILTER BAR */}

//             <div className="transaction-filter-bar">
//               <div className="transaction-filters">
//                 {/* DATE */}

//                 <Select
//                   value={dateFilter}
//                   onChange={setDateFilter}
//                   options={dateFilterOptions}
//                   suffixIcon={<DownOutlined />}
//                   className="filter-select"
//                   popupClassName="transaction-select-dropdown"
//                   prefix={<CalendarOutlined />}
//                 />

//                 {/* STATUS */}

//                 <Select
//                   value={appointmentStatus}
//                   onChange={setAppointmentStatus}
//                   className="filter-select"
//                   popupClassName="transaction-select-dropdown"
//                   options={[
//                     { value: "All", label: "Status" },
//                     { value: "Completed", label: "Completed" },
//                     { value: "Pending", label: "Pending" },
//                     { value: "Failed", label: "Failed" },
//                     { value: "Cancelled", label: "Cancelled" },
//                   ]}
//                   suffixIcon={<DownOutlined />}
//                   prefix={<CheckCircleFilled />}
//                 />

//                 {/* DOCTOR */}

//                 <Select
//                   value={doctor}
//                   onChange={setDoctor}
//                   allowClear
//                   placeholder="Doctor"
//                   options={doctorOptions}
//                   notFoundContent="No doctors found"
//                   className="filter-select"
//                   popupClassName="transaction-select-dropdown"
//                   suffixIcon={<DownOutlined />}
//                   prefix={<MedicineBoxOutlined />}
//                 />

//                 {/* PAYMENT METHOD */}

//                 <Select
//                   value={paymentMethod}
//                   onChange={setPaymentMethod}
//                   className="filter-select payment-filter"
//                   popupClassName="transaction-select-dropdown"
//                   options={[
//                     { value: "All", label: "Payment Method" },
//                     { value: "Cash", label: "Cash" },
//                     { value: "Card", label: "Card" },
//                     { value: "Online", label: "Online" },
//                   ]}
//                   suffixIcon={<DownOutlined />}
//                   prefix={<WalletOutlined />}
//                 />
//               </div>

//               {/* SEARCH */}

//               <Input
//                 value={searchValue}
//                 onChange={(event) => setSearchValue(event.target.value)}
//                 allowClear
//                 prefix={<SearchOutlined />}
//                 placeholder="Search"
//                 className="transaction-search"
//               />
//             </div>

//             {/* CUSTOM DATE */}

//             {dateFilter === "custom" && (
//               <div className="custom-date-container">
//                 <DatePicker
//                   value={customDate}
//                   onChange={setCustomDate}
//                   format="DD/MM/YYYY"
//                   placeholder="Select Date"
//                   className="custom-date-picker"
//                 />
//               </div>
//             )}

//             {/* TABLE */}

//             <div className="transaction-table-wrapper">
//               <Table
//                 className="transaction-table"
//                 columns={tableColumns}
//                 dataSource={paginatedTransactions}
//                 loading={loading}
//                 pagination={false}
//                 bordered={false}
//                 rowKey="key"
//                 locale={{
//                   emptyText: (
//                     <Empty
//                       description="No transactions found"
//                       image={Empty.PRESENTED_IMAGE_SIMPLE}
//                     />
//                   ),
//                 }}
//                 scroll={{ x: 1080 }}
//               />

//               {dateFilter !== "custom" && filteredTransactions.length > 10 && (
//                 <div
//                   className="transaction-pagination"
//                   style={{
//                     display: "flex",
//                     justifyContent: "flex-end",
//                     alignItems: "center",
//                     padding: "16px 0",
//                   }}
//                 >
//                   <Pagination
//                     current={currentPage}
//                     pageSize={pageSize}
//                     total={filteredTransactions.length}
//                     showSizeChanger={false}
//                     onChange={(page) => {
//                       setCurrentPage(page);
//                     }}
//                     showTotal={(total, range) =>
//                       `${range[0]}-${range[1]} of ${total} transactions`
//                     }
//                   />
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </Content>
//     </Layout>
//   );
// }





import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Layout,
  Input,
  Button,
  Select,
  Card,
  Statistic,
  Table,
  Typography,
  Empty,
  message,
  DatePicker,
  Dropdown,
  Pagination,
} from "antd";

import {
  SearchOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  FileExcelOutlined,
  DownOutlined,
  CalendarOutlined,
  MedicineBoxOutlined,
  WalletOutlined,
  CreditCardOutlined,
  DownloadOutlined,
  CheckCircleFilled,
  ClockCircleFilled,
  CloseCircleFilled,
  UndoOutlined,
  QrcodeOutlined,
} from "@ant-design/icons";

import axios from "axios";
import dayjs from "dayjs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { useData } from "../../../context/data-context";
import { registerUnicodeFont } from "./pdfFonts";

import "./Index.css";

const { Content } = Layout;
const { Text, Title } = Typography;

/* =========================================================
   CONSTANTS
========================================================= */

const DASHBOARD_URL = "/apiV1/dashboard/";

// Payment rows requested per API page.
// Bigger page = fewer API calls (e.g. 1900 rows: 50 -> 38 calls,
// 200 -> 10 calls). If the backend returns an error for this size,
// lower it (e.g. 100 / 50).
// const PAYMENT_PAGE_SIZE = 200;
const PAYMENT_PAGE_SIZE = 2000;

// How many of the remaining pages are requested at the same time.
// const PAGE_FETCH_CONCURRENCY = 4;

// Auto-refresh on tab focus / visibility will NOT fire again
// within this window (prevents duplicate calls).
const AUTO_REFRESH_MIN_INTERVAL_MS = 60 * 1000;

/* =========================================================
   HELPERS
========================================================= */

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const toArray = (value) => (Array.isArray(value) ? value : []);

const pickFirstValue = (record, keys = []) => {
  for (const key of keys) {
    const value = record?.[key];

    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return null;
};

const formatCurrency = (value) => {
  return `₹${toNumber(value).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

const formatCurrencyForPdf = (value) => {
  return `Rs. ${toNumber(value).toFixed(2)}`;
};

const pdfText = (value, fallback = "—") => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  return String(value);
};

/*
 * Safely reads + parses JSON from localStorage.
 * Never throws.
 */
const readStorageJSON = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
};

/*
 * Converts a value (id / object) into a stable primitive so it can be
 * safely used as a hook dependency. Objects create a NEW reference on
 * every render, which re-creates callbacks and re-triggers effects.
 */
const toPrimitiveId = (value) => {
  if (value && typeof value === "object") {
    return value.id ?? value.value ?? value.branch ?? null;
  }

  return value ?? null;
};

const escapeCsvValue = (value) => {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

const escapeHtml = (value) =>
  String(value === null || value === undefined ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/*
 * Combines the transaction date with the actual appointment time.
 *
 * Example:
 * 2026-09-17 + 14:30:00  ->  2026-09-17 14:30:00
 */
const combineDateAndTime = (dateValue, timeValue) => {
  if (!dateValue) {
    return null;
  }

  if (!timeValue) {
    return dateValue;
  }

  const dateText = String(dateValue).trim();
  const timeText = String(timeValue).trim();

  const parsed = dayjs(`${dateText}T${timeText}`);

  return parsed.isValid() ? parsed.format("YYYY-MM-DD HH:mm:ss") : dateValue;
};

/* =========================================================
   STATUS
========================================================= */

const statusColorMap = {
  completed: "success",
  paid: "success",
  success: "success",
  refunded: "refund",
  refund: "refund",
  reverted: "refund",
  rollback: "refund",
  failed: "failed",
  cancelled: "failed",
  pending: "pending",
  processing: "processing",
};

const normalizeStatus = (record) => {
  const rawStatus = String(
    pickFirstValue(record, [
      "transaction_status",
      "status",
      "payment_status",
      "refund_status",
      "appointment_status",
    ]) || ""
  ).toLowerCase();

  if (
    record?.is_refund ||
    record?.is_reverted ||
    rawStatus.includes("refund") ||
    rawStatus.includes("revert")
  ) {
    return "Refunded";
  }

  if (
    rawStatus.includes("success") ||
    rawStatus.includes("complete") ||
    rawStatus.includes("paid")
  ) {
    return "Completed";
  }

  if (rawStatus.includes("cancel")) {
    return "Cancelled";
  }

  if (rawStatus.includes("pending") || rawStatus.includes("process")) {
    return "Pending";
  }

  if (rawStatus.includes("fail")) {
    return "Failed";
  }

  return rawStatus
    ? rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1)
    : "Completed";
};

/* =========================================================
   TRANSACTION TYPE
========================================================= */

const normalizeType = (record) => {
  const explicitType = String(
    pickFirstValue(record, ["transaction_type", "type", "payment_type"]) || ""
  ).toLowerCase();

  if (record?.is_subscription || explicitType.includes("subscription")) {
    return "Subscription";
  }

  if (
    record?.is_refund ||
    record?.is_reverted ||
    explicitType.includes("refund") ||
    explicitType.includes("revert")
  ) {
    return "Refund";
  }

  return "Payment";
};

/* =========================================================
   PAYMENT METHOD NORMALIZATION
========================================================= */

const isOnlineMethod = (methodLabel) => {
  const method = String(methodLabel || "").toLowerCase();

  return (
    method.includes("phonepe") ||
    method.includes("gpay") ||
    method.includes("google pay") ||
    method.includes("paytm") ||
    method.includes("upi") ||
    method.includes("card") ||
    method.includes("online") ||
    method.includes("net banking") ||
    method.includes("netbanking")
  );
};

const normalizePaymentMethod = (record, matchingAppointment = null) => {
  const rawMethod =
    pickFirstValue(record, [
      "payment_method",
      "paymentMethod",
      "payment_type",
      "paymentType",
      "payment_instrument",
      "paymentInstrument",
      "mode_of_payment",
      "payment_mode",
      "method",
      "mode",
      "gateway",
      "channel",
    ]) ||
    pickFirstValue(matchingAppointment, [
      "payment_method",
      "paymentMethod",
      "payment_type",
      "paymentType",
      "payment_instrument",
      "paymentInstrument",
      "mode_of_payment",
      "payment_mode",
      "method",
      "mode",
    ]);

  if (rawMethod) {
    const rawLower = String(rawMethod).toLowerCase().trim();
    if (
      rawLower === "upi" ||
      rawLower === "gpay" ||
      rawLower === "google pay" ||
      rawLower === "phonepe" ||
      rawLower === "paytm"
    ) {
      return "UPI";
    }
    if (
      rawLower === "card" ||
      rawLower === "credit_card" ||
      rawLower === "debit_card"
    ) {
      return "Card";
    }
    if (rawLower === "cash" || rawLower === "offline") {
      return "Cash";
    }
    if (
      rawLower === "online" ||
      rawLower === "net_banking" ||
      rawLower === "netbanking"
    ) {
      return "Online (UPI)";
    }

    return String(rawMethod)
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  if (record?.is_cash || record?.is_offline || matchingAppointment?.is_cash) {
    return "Cash";
  }

  if (
    record?.is_online ||
    matchingAppointment?.is_online ||
    record?.gateway_transaction_id ||
    matchingAppointment?.gateway_transaction_id
  ) {
    return "Online (UPI)";
  }

  if (
    record?.is_clinic_booking === false ||
    matchingAppointment?.is_clinic_booking === false
  ) {
    return "Online (UPI)";
  }

  const apptMode = String(
    record?.appointment_mode || matchingAppointment?.appointment_mode || ""
  ).toLowerCase();
  if (
    apptMode.includes("walk") ||
    apptMode.includes("offline") ||
    apptMode.includes("clinic") ||
    apptMode.includes("physical")
  ) {
    return "Cash";
  }
  if (
    apptMode.includes("video") ||
    apptMode.includes("tele") ||
    apptMode.includes("online")
  ) {
    return "Online (UPI)";
  }

  return "Cash";
};

/* =========================================================
   AMOUNT
========================================================= */

const normalizeAmount = (record, normalizedType) => {
  if (normalizedType === "Refund") {
    return toNumber(
      pickFirstValue(record, [
        "refund",
        "refund_amount",
        "refunded_amount",
        "amount",
        "net_amount",
        "total",
      ])
    );
  }

  return toNumber(
    pickFirstValue(record, [
      "net_amount",
      "paid_amount",
      "amount",
      "total",
      "charge",
    ])
  );
};

/* =========================================================
   DOCTOR NAME FORMATTER
========================================================= */

const formatDoctorLabel = (doc) => {
  if (!doc) return "";
  if (typeof doc === "string") {
    const trimmed = doc.trim();
    if (!trimmed || trimmed === "—") return "";
    if (/^\d+$/.test(trimmed)) return ""; // raw numeric ID like "195"
    const withoutDr = trimmed.replace(/^dr\.?\s*/i, "").trim();
    return withoutDr ? `Dr. ${withoutDr}` : "";
  }
  const first =
    doc?.user?.first_name ||
    doc?.first_name ||
    doc?.registration?.first_name ||
    "";
  const last =
    doc?.user?.last_name ||
    doc?.last_name ||
    doc?.registration?.last_name ||
    "";
  const combined = `${first} ${last}`.trim();
  const directName =
    doc?.user?.name ||
    doc?.name ||
    doc?.registration?.name ||
    doc?.doctor_name ||
    doc?.doctorName ||
    "";
  const chosen = (combined || directName || "").replace(/^dr\.?\s*/i, "").trim();
  if (chosen && !/^\d+$/.test(chosen)) {
    return `Dr. ${chosen}`;
  }
  return "";
};

/* =========================================================
   PATIENT IDENTIFIER CHECK & EXTRACTION
========================================================= */

const isCodeOrId = (val) => {
  if (!val || typeof val !== "string") return true;
  const s = val.trim();
  if (
    !s ||
    s === "-" ||
    s === "—" ||
    s.toLowerCase() === "null" ||
    s.toLowerCase() === "undefined"
  ) {
    return true;
  }
  if (/^well\d+/i.test(s)) return true;
  if (/^patient\s*#\s*/i.test(s)) return true;
  if (/^patient$/i.test(s)) return true;
  if (/^ord[_-]?\d+/i.test(s)) return true;
  if (/^txn[_-]?\d+/i.test(s)) return true;
  if (/^ref[_-]?\d+/i.test(s)) return true;
  if (/^\d+$/.test(s)) return true;
  return false;
};

const extractPatientName = (obj) => {
  if (!obj) return "";
  if (typeof obj === "string") {
    return isCodeOrId(obj) ? "" : obj.trim();
  }

  // Check nested patient_info (returned from /apiV1/patient-billed-info/)
  if (obj.patient_info && typeof obj.patient_info === "object") {
    const p = obj.patient_info;
    const combined = `${p.first_name || ""} ${p.middle_name || ""} ${p.last_name || ""}`
      .replace(/\s+/g, " ")
      .trim();
    if (combined && !isCodeOrId(combined)) return combined;
    if (p.name && !isCodeOrId(p.name)) return p.name.trim();
    if (p.first_name && !isCodeOrId(p.first_name)) return p.first_name.trim();
  }

  // Check nested patient_details
  if (obj.patient_details && typeof obj.patient_details === "object") {
    const p = obj.patient_details;
    const combined = `${p.first_name || ""} ${p.middle_name || ""} ${p.last_name || ""}`
      .replace(/\s+/g, " ")
      .trim();
    if (combined && !isCodeOrId(combined)) return combined;
    if (p.name && !isCodeOrId(p.name)) return p.name.trim();
    if (p.full_name && !isCodeOrId(p.full_name)) return p.full_name.trim();
    if (p.first_name && !isCodeOrId(p.first_name)) return p.first_name.trim();
  }

  // Check nested patient object
  if (obj.patient && typeof obj.patient === "object") {
    const p = obj.patient;
    const combined = `${p.first_name || ""} ${p.middle_name || ""} ${p.last_name || ""}`
      .replace(/\s+/g, " ")
      .trim();
    if (combined && !isCodeOrId(combined)) return combined;
    if (p.name && !isCodeOrId(p.name)) return p.name.trim();
    if (p.full_name && !isCodeOrId(p.full_name)) return p.full_name.trim();
    if (p.first_name && !isCodeOrId(p.first_name)) return p.first_name.trim();
  }

  // Check patient__first_name (from Django ORM querysets in today_appointments)
  if (obj.patient__first_name) {
    const combined = `${obj.patient__first_name} ${obj.patient__middle_name || ""} ${obj.patient__last_name || ""}`
      .replace(/\s+/g, " ")
      .trim();
    if (combined && !isCodeOrId(combined)) return combined;
  }

  // Check patient_first_name
  if (obj.patient_first_name) {
    const combined = `${obj.patient_first_name} ${obj.patient_last_name || ""}`.trim();
    if (combined && !isCodeOrId(combined)) return combined;
  }

  // Direct name fields
  const directFields = [
    obj.patient_name,
    obj.patientName,
    obj.patient_full_name,
    obj.patient__name,
    obj.name,
    obj.customer_name,
    obj.customerName,
    obj.user_name,
    obj.userName,
  ];

  for (const field of directFields) {
    if (field && typeof field === "string" && !isCodeOrId(field)) {
      return field.trim();
    }
  }

  return "";
};

const extractPatientContact = (obj) => {
  if (!obj) return "";
  return (
    obj.patient_info?.phone ||
    obj.patient_info?.contact ||
    obj.patient_details?.phone ||
    obj.patient_details?.contact ||
    obj.patient?.phone ||
    obj.patient?.contact ||
    obj.patient__contact ||
    obj.patient__phone ||
    obj.patient__mobile ||
    obj.patient_number ||
    obj.patient_phone ||
    obj.patient_contact ||
    obj.phone ||
    obj.mobile ||
    obj.contact ||
    ""
  );
};

/* =========================================================
   NORMALIZE TRANSACTION
========================================================= */

const normalizeTransaction = (
  record,
  index,
  appointmentMap = {},
  patientMap = {},
  defaultDoctorName = "",
  doctorOptions = []
) => {
  const type = normalizeType(record);
  const status = normalizeStatus(record);
  const amount = normalizeAmount(record, type);

  const orderId = pickFirstValue(record, [
    "order_id",
    "reference_id",
    "transaction_id",
    "appointment_or_order_id",
    "id",
  ]);

  const dateValue = pickFirstValue(record, [
    "date",
    "appointment_date",
    "appointmentDate",
    "created_at",
    "updated_at",
    "transaction_date",
  ]);

  // Find appointment keys from transaction
  const apptKeys = [
    record?.appointment_number,
    record?.appointment_no,
    record?.appointmentNo,
    record?.appointment,
    record?.appointment_id,
    record?.order_id,
    record?.reference_id,
    record?.id,
  ]
    .filter(Boolean)
    .map(String);

  let matchingAppointment = null;
  for (const k of apptKeys) {
    if (appointmentMap[k]) {
      matchingAppointment = appointmentMap[k];
      break;
    }
    if (appointmentMap[k.toLowerCase()]) {
      matchingAppointment = appointmentMap[k.toLowerCase()];
      break;
    }
  }

  let matchingPatient = null;
  for (const k of apptKeys) {
    if (patientMap[k]) {
      matchingPatient = patientMap[k];
      break;
    }
    if (patientMap[k.toLowerCase()]) {
      matchingPatient = patientMap[k.toLowerCase()];
      break;
    }
  }
  const pId =
    record?.patient ||
    record?.patient_id ||
    matchingAppointment?.patient ||
    matchingAppointment?.patient_id;
  if (!matchingPatient && pId) {
    matchingPatient = patientMap[String(pId)];
  }

  const appointmentTime =
    pickFirstValue(record, [
      "appointment_time",
      "appointmentTime",
      "time",
      "start_time",
      "startTime",
    ]) ||
    pickFirstValue(matchingAppointment, [
      "appointment_time",
      "appointmentTime",
      "time",
      "start_time",
      "startTime",
    ]);

  const normalizedDateTime = combineDateAndTime(dateValue, appointmentTime);

  // Extract patient name cleanly and never fallback to Patient #WELL...
  let resolvedPatientName =
    extractPatientName(record) ||
    extractPatientName(matchingAppointment) ||
    (matchingPatient?.name && !isCodeOrId(matchingPatient.name)
      ? matchingPatient.name
      : "") ||
    "";

  if (!resolvedPatientName) {
    resolvedPatientName = "Patient";
  }

  // Doctor name resolution:
  let resolvedDoctorName = "";
  const rawDoctor = pickFirstValue(record, ["doctor_name", "doctorName", "doctor"]);
  const matchingDoctor = pickFirstValue(matchingAppointment, ["doctor_name", "doctorName", "doctor"]);

  if (rawDoctor) {
    resolvedDoctorName = formatDoctorLabel(rawDoctor);
    if (!resolvedDoctorName && doctorOptions?.length) {
      const matchOpt = doctorOptions.find((opt) => String(opt.value) === String(rawDoctor));
      if (matchOpt) resolvedDoctorName = matchOpt.label;
    }
  }

  if (!resolvedDoctorName && matchingDoctor) {
    resolvedDoctorName = formatDoctorLabel(matchingDoctor);
    if (!resolvedDoctorName && doctorOptions?.length) {
      const matchOpt = doctorOptions.find((opt) => String(opt.value) === String(matchingDoctor));
      if (matchOpt) resolvedDoctorName = matchOpt.label;
    }
  }

  if (!resolvedDoctorName) {
    resolvedDoctorName = defaultDoctorName || "Doctor";
  }

  const resolvedPatientNumber =
    extractPatientContact(record) ||
    extractPatientContact(matchingAppointment) ||
    matchingPatient?.contact ||
    "—";

  return {
    ...record,

    key: record?.id ?? `${orderId || "transaction"}-${index}`,

    normalizedType: type,
    normalizedStatus: status,
    normalizedAmount: amount,

    // Date + actual time whenever appointment time is available.
    normalizedDate: normalizedDateTime,

    normalizedReference:
      pickFirstValue(record, ["reference_id", "referenceId"]) ||
      orderId ||
      "—",

    normalizedTransactionId:
      pickFirstValue(record, [
        "transaction_id",
        "transactionId",
        "txn_id",
        "txnId",
      ]) || "—",

    normalizedOrderId:
      pickFirstValue(record, ["order_id", "orderId"]) || "—",

    normalizedAppointmentNo:
      pickFirstValue(record, [
        "appointment_no",
        "appointment_number",
        "appointmentNo",
      ]) ||
      matchingAppointment?.appointment_number ||
      matchingAppointment?.appointment_no ||
      "—",

    normalizedAppointmentMode:
      pickFirstValue(record, [
        "appointment_mode",
        "appointmentMode",
        "mode_of_appointment",
      ]) ||
      matchingAppointment?.appointment_mode ||
      "—",

    normalizedDoctorName: resolvedDoctorName,

    normalizedPatientName: resolvedPatientName,

    normalizedPatientNumber: resolvedPatientNumber,

    normalizedService:
      pickFirstValue(record, [
        "service",
        "service_name",
        "serviceName",
        "service_type",
      ]) || "General Consultation",

    normalizedAppointmentType:
      pickFirstValue(record, ["appointment_type", "appointmentType"]) || "—",

    normalizedPaymentMethod: normalizePaymentMethod(record, matchingAppointment),
  };
};

/* =========================================================
   DATE FILTERS
========================================================= */

const dateFilterOptions = [
  { value: "all", label: "All Dates" },
  { value: "today", label: "Today" },
  { value: "custom", label: "Custom Date" },
];

/* =========================================================
   STATUS ICON
========================================================= */

const getStatusIcon = (status) => {
  const normalized = String(status || "").toLowerCase();

  if (normalized === "completed") {
    return <CheckCircleFilled />;
  }

  if (normalized === "pending") {
    return <ClockCircleFilled />;
  }

  if (normalized === "failed" || normalized === "cancelled") {
    return <CloseCircleFilled />;
  }

  if (normalized === "refunded" || normalized === "refund") {
    return <UndoOutlined />;
  }

  return null;
};

/* =========================================================
   STAT CARD
========================================================= */

const StatCard = ({ title, value, icon, highlighted = false, subtitle }) => {
  return (
    <Card
      className={`transaction-stat-card ${
        highlighted ? "transaction-stat-card-highlighted" : ""
      }`}
      bordered={false}
    >
      <div className="stat-card-content">
        <div className="stat-card-top">
          <span className="stat-card-title">
            {icon}
            {title}
          </span>
        </div>

        <div className="stat-card-value">
          <Statistic
            value={value}
            prefix="₹"
            precision={0}
          valueStyle={{
  color: "#143a5d",
}}
          />
        </div>

        {subtitle && <div className="stat-card-subtitle">{subtitle}</div>}
      </div>
    </Card>
  );
};

/* =========================================================
   DYNAMIC TABLE HEADERS
   ---------------------------------------------------------
   Backend can send `table_headers` in the dashboard API.
   If it is not available, these defaults are used so the
   table continues to work without breaking the UI.
========================================================= */

const DEFAULT_TABLE_HEADERS = {
  payment: "PAYMENT",
  dateTime: "DATE & TIME",
  amount: "AMOUNT",
  status: "STATUS",
  doctor: "DOCTOR",
  serviceType: "SERVICE TYPE",
  paymentMode: "PAYMENT MODE",
  action: "ACTION",
};

const DEFAULT_PAGE_HEADER = {
  title: "Transactions",
  subtitle:
    "Track payments, refunds, and settlement status across all appointments",
};

const normalizeTableHeaders = (headers) => {
  if (!headers) {
    return DEFAULT_TABLE_HEADERS;
  }

  // Supports an object returned by the API.
  if (!Array.isArray(headers) && typeof headers === "object") {
    return {
      ...DEFAULT_TABLE_HEADERS,
      payment:
        headers.payment ??
        headers.payment_header ??
        headers.paymentHeader ??
        DEFAULT_TABLE_HEADERS.payment,
      dateTime:
        headers.dateTime ??
        headers.date_time ??
        headers.date_time_header ??
        headers.dateTimeHeader ??
        DEFAULT_TABLE_HEADERS.dateTime,
      amount:
        headers.amount ??
        headers.amount_header ??
        headers.amountHeader ??
        DEFAULT_TABLE_HEADERS.amount,
      status:
        headers.status ??
        headers.status_header ??
        headers.statusHeader ??
        DEFAULT_TABLE_HEADERS.status,
      doctor:
        headers.doctor ??
        headers.doctor_header ??
        headers.doctorHeader ??
        DEFAULT_TABLE_HEADERS.doctor,
      serviceType:
        headers.serviceType ??
        headers.service_type ??
        headers.service_type_header ??
        headers.serviceTypeHeader ??
        DEFAULT_TABLE_HEADERS.serviceType,
      paymentMode:
        headers.paymentMode ??
        headers.payment_mode ??
        headers.payment_mode_header ??
        headers.paymentModeHeader ??
        DEFAULT_TABLE_HEADERS.paymentMode,
      action:
        headers.action ??
        headers.action_header ??
        headers.actionHeader ??
        DEFAULT_TABLE_HEADERS.action,
    };
  }

  // Also supports an array such as:
  // [{ key: "payment", label: "PAYMENT" }, ...]
  if (Array.isArray(headers)) {
    const result = { ...DEFAULT_TABLE_HEADERS };

    headers.forEach((item) => {
      if (!item || typeof item !== "object") {
        return;
      }

      const key = String(item.key ?? item.name ?? item.id ?? "");
      const label = item.label ?? item.title ?? item.value;

      if (!label) {
        return;
      }

      const normalizedKey = key.replace(/[-\s]/g, "_").toLowerCase();

      const keyMap = {
        payment: "payment",
        date: "dateTime",
        date_time: "dateTime",
        datetime: "dateTime",
        amount: "amount",
        status: "status",
        doctor: "doctor",
        service: "serviceType",
        service_type: "serviceType",
        payment_mode: "paymentMode",
        paymentmode: "paymentMode",
        action: "action",
      };

      if (keyMap[normalizedKey]) {
        result[keyMap[normalizedKey]] = String(label);
      }
    });

    return result;
  }

  return DEFAULT_TABLE_HEADERS;
};

/* =========================================================
   BILLING COMPONENT
========================================================= */

export default function Billing() {
  const dataValue = useData();
  const storedData = dataValue?.dataState || {};

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [dateFilter, setDateFilter] = useState("today");
  const [customDate, setCustomDate] = useState(null);

  const [doctor, setDoctor] = useState("All");

  const [tableHeaders, setTableHeaders] = useState(DEFAULT_TABLE_HEADERS);
  const [pageHeader, setPageHeader] = useState(DEFAULT_PAGE_HEADER);

  const [paymentMethod, setPaymentMethod] = useState("All");
  const [transactionType] = useState("All");
  const [appointmentStatus, setAppointmentStatus] = useState("All");
  const [appointmentType] = useState("All");
  const [searchValue, setSearchValue] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);

  const [totalTransactions, setTotalTransactions] = useState(0);

  const [dashboardTotals, setDashboardTotals] = useState({
    offline_transaction_amount: 0,
    online_transaction_amount: 0,
    offline_transaction: 0,
    online_transaction: 0,
    net_amount: 0,
  });

  /* =======================================================
     BRANCH / DOCTOR
  ======================================================= */

  const storedBranchFromContext = storedData?.selectedBranch;
  const storedDoctorFromContext = storedData?.selectedDoctor;

  const selectedBranch = useMemo(() => {
    const branchDetails = readStorageJSON("selectedBranchDetails");

    const value =
      storedBranchFromContext ||
      readStorageJSON("selectedBranch") ||
      branchDetails?.id ||
      branchDetails?.branch;

    return toPrimitiveId(value);
  }, [storedBranchFromContext]);

  const selectedDoctor = useMemo(() => {
    const docDetails =
      storedData?.selectedDoctorDetails ||
      readStorageJSON("selectedDoctorDetails");
    const user = readStorageJSON("user");
    const value =
      storedDoctorFromContext ||
      readStorageJSON("selectedDoctor") ||
      docDetails?.id ||
      (user?.roles?.id === 4 ? user?.id : null);

    return toPrimitiveId(value);
  }, [storedDoctorFromContext, storedData?.selectedDoctorDetails]);

  const selectedDoctorDetails = useMemo(() => {
    return (
      storedData?.selectedDoctorDetails ||
      readStorageJSON("selectedDoctorDetails") ||
      null
    );
  }, [storedData?.selectedDoctorDetails]);

  const defaultDoctorLabel = useMemo(() => {
    const user = readStorageJSON("user");
    return (
      formatDoctorLabel(selectedDoctorDetails) ||
      (user?.roles?.id === 4 ? formatDoctorLabel(user) : "")
    );
  }, [selectedDoctorDetails]);

  const [doctorOptions, setDoctorOptions] = useState(() => {
    const list = [{ value: "All", label: "All Doctors" }];
    const branchDetails = readStorageJSON("selectedBranchDetails");
    const docDetails =
      storedData?.selectedDoctorDetails ||
      readStorageJSON("selectedDoctorDetails");
    const user = readStorageJSON("user");
    const addedKeys = new Set(["all"]);

    const addDoc = (id, label) => {
      if (!label || label === "Doctor") return;
      const key = `${String(id || "").toLowerCase()}_${label.toLowerCase()}`;
      if (!addedKeys.has(key)) {
        addedKeys.add(key);
        list.push({ value: id || label, label });
      }
    };

    const docId = toPrimitiveId(
      storedDoctorFromContext ||
        readStorageJSON("selectedDoctor") ||
        docDetails?.id ||
        (user?.roles?.id === 4 ? user?.id : null)
    );
    const docLabel =
      formatDoctorLabel(docDetails) ||
      (user?.roles?.id === 4 ? formatDoctorLabel(user) : "");
    if (docLabel) {
      addDoc(docId, docLabel);
    }

    const branchDoctors = [
      ...toArray(branchDetails?.doctors),
      ...toArray(branchDetails?.doctor),
      ...toArray(branchDetails?.associated_doctors),
    ];
    branchDoctors.forEach((d) => {
      const id = toPrimitiveId(
        d?.id || d?.doctor || d?.doctor_id || d?.registration?.doctor || d?.user?.id
      );
      const label =
        formatDoctorLabel(d) ||
        formatDoctorLabel(d?.user) ||
        formatDoctorLabel(d?.registration) ||
        (d?.name ? formatDoctorLabel(d.name) : "");
      if (label) {
        addDoc(id, label);
      }
    });

    return list;
  });

  const doctorOptionsRef = useRef(doctorOptions);
  useEffect(() => {
    doctorOptionsRef.current = doctorOptions;
  }, [doctorOptions]);

  // Fetch all branch doctors from team API so the filter contains all doctors in the branch/clinic
  useEffect(() => {
    let isCancelled = false;
    const fetchBranchDoctors = async () => {
      try {
        const res = await axios.get("/apiV1/team/", {
          params: {
            roles: "4,6,7",
            ...(selectedBranch ? { branch: selectedBranch } : {}),
          },
        });
        if (isCancelled) return;
        const teamData = toArray(res?.data?.results || res?.data);
        if (teamData.length > 0) {
          setDoctorOptions((prev) => {
            const currentKeys = new Set(
              prev.map(
                (opt) =>
                  `${String(opt.value || "").toLowerCase()}_${String(
                    opt.label || ""
                  ).toLowerCase()}`
              )
            );
            const currentLabels = new Set(
              prev.map((opt) => String(opt.label || "").toLowerCase())
            );
            const next = [...prev];
            teamData.forEach((d) => {
              const id = toPrimitiveId(
                d?.id ||
                  d?.doctor ||
                  d?.doctor_id ||
                  d?.registration?.doctor ||
                  d?.user?.id
              );
              const label =
                formatDoctorLabel(d) ||
                formatDoctorLabel(d?.user) ||
                formatDoctorLabel(d?.registration) ||
                (d?.name ? formatDoctorLabel(d.name) : "");
              if (label && label !== "Doctor") {
                const key = `${String(id || "").toLowerCase()}_${label.toLowerCase()}`;
                if (!currentKeys.has(key) && !currentLabels.has(label.toLowerCase())) {
                  currentKeys.add(key);
                  currentLabels.add(label.toLowerCase());
                  next.push({ value: id || label, label });
                }
              }
            });
            doctorOptionsRef.current = next;
            return next;
          });
        }
      } catch (err) {
        console.warn("Failed to fetch branch team doctors:", err);
      }
    };
    fetchBranchDoctors();
    return () => {
      isCancelled = true;
    };
  }, [selectedBranch]);

  useEffect(() => {
    if (selectedDoctor !== undefined && selectedDoctor !== null) {
      const label = defaultDoctorLabel || "Doctor";
      if (label && label !== "Doctor") {
        setDoctorOptions((prev) => {
          const exists = prev.some(
            (opt) =>
              String(opt.value).toLowerCase() === String(selectedDoctor).toLowerCase() ||
              String(opt.label).toLowerCase() === label.toLowerCase()
          );
          if (!exists) {
            const next = [...prev, { value: selectedDoctor, label }];
            doctorOptionsRef.current = next;
            return next;
          }
          return prev;
        });
      }
    }
  }, [selectedDoctor, defaultDoctorLabel]);

  /* =======================================================
     FETCH TRANSACTIONS
  ======================================================= */

  const activeControllerRef = useRef(null);
  const isFetchingRef = useRef(false);
  const lastFetchTimeRef = useRef(0);

  const fetchTransactions = useCallback(async () => {
    // Cancel any request that is still running.
    activeControllerRef.current?.abort();

    const controller = new AbortController();
    activeControllerRef.current = controller;
    const { signal } = controller;

    isFetchingRef.current = true;
    lastFetchTimeRef.current = Date.now();
    setLoading(true);

    try {
      const params = {
        ...(selectedBranch ? { branch: selectedBranch } : {}),
      };

      const fetchPage = (page) =>
        axios.get(DASHBOARD_URL, {
          params: {
            ...params,
            payment_page: page,
            payment_page_size: PAYMENT_PAGE_SIZE,
          },
          signal,
        });

      const todayStr = dayjs().format("YYYY-MM-DD");

      // Fetch dashboard transactions, appointments, and billed info in parallel
      const [firstResult, apptResult, todayBilledResult, allBilledResult] =
        await Promise.allSettled([
          fetchPage(1),
          axios
            .get("/apiV1/appointment-received/", {
              params: {
                date_gte: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
                date_lte: todayStr,
                ...(selectedBranch ? { branch: selectedBranch } : {}),
              },
              signal,
            })
            .catch(() => null),
          axios
            .get("/apiV1/patient-billed-info/", {
              params: {
                appointment_date_gte: todayStr,
                appointment_date_lte: todayStr,
                page_size: 100,
                ...(selectedBranch ? { branch: selectedBranch } : {}),
              },
              signal,
            })
            .catch(() => null),
          axios
            .get("/apiV1/patient-billed-info/", {
              params: {
                page_size: 100,
                ...(selectedBranch ? { branch: selectedBranch } : {}),
              },
              signal,
            })
            .catch(() => null),
        ]);

      const firstData =
        firstResult.status === "fulfilled" ? firstResult.value?.data || {} : {};
      const apptData =
        apptResult.status === "fulfilled" && apptResult.value?.data
          ? apptResult.value.data
          : {};
      const todayBilledList = toArray(
        todayBilledResult.status === "fulfilled"
          ? todayBilledResult.value?.data?.results
          : []
      );
      const allBilledListRaw = toArray(
        allBilledResult.status === "fulfilled"
          ? allBilledResult.value?.data?.results
          : []
      );

      const billedResultsMap = new Map();
      [...todayBilledList, ...allBilledListRaw].forEach((b) => {
        const key = b.id || b.appointment_number || b.order_id;
        if (key && !billedResultsMap.has(String(key))) {
          billedResultsMap.set(String(key), b);
        }
      });
      const billedResults = Array.from(billedResultsMap.values());
      const billedData =
        allBilledResult.status === "fulfilled" && allBilledResult.value?.data
          ? allBilledResult.value.data
          : todayBilledResult.status === "fulfilled" && todayBilledResult.value?.data
          ? todayBilledResult.value.data
          : {};

      const rawOnline =
        toNumber(firstData?.online_transaction_amount) ||
        toNumber(billedData?.online_amount);
      const rawOffline = toNumber(firstData?.offline_transaction_amount);
      const actualOnline = rawOnline;
      const actualOffline =
        rawOnline > 0 &&
        rawOffline === toNumber(billedData?.cash_amount) + rawOnline
          ? toNumber(billedData?.cash_amount)
          : toNumber(billedData?.cash_amount) || rawOffline;

      setDashboardTotals({
        offline_transaction_amount: actualOffline,
        online_transaction_amount: actualOnline,
        offline_transaction: toNumber(firstData?.offline_transaction),
        online_transaction:
          toNumber(firstData?.online_transaction) || (actualOnline > 0 ? 1 : 0),
        net_amount: actualOffline + actualOnline,
      });

      const allPaymentOverview = toArray(firstData?.payment_over_view);

      if (signal.aborted) {
        return;
      }

      // ---------- Page header ----------
      const apiPageHeader =
        firstData?.page_header ??
        firstData?.pageHeader ??
        firstData?.page_header_data ??
        null;

      if (apiPageHeader) {
        setPageHeader({
          title:
            apiPageHeader.title ??
            apiPageHeader.heading ??
            DEFAULT_PAGE_HEADER.title,
          subtitle:
            apiPageHeader.subtitle ??
            apiPageHeader.description ??
            DEFAULT_PAGE_HEADER.subtitle,
        });
      }

      // ---------- Table headers ----------
      const apiTableHeaders =
        firstData?.table_headers ??
        firstData?.tableHeaders ??
        firstData?.headers ??
        null;

      setTableHeaders(normalizeTableHeaders(apiTableHeaders));

      // ---------- Doctor Options ----------
      const apiDoctorId = firstData?.doctor_id || selectedDoctor;
      const apiDoctorName =
        formatDoctorLabel(firstData?.doctor_name) ||
        formatDoctorLabel(selectedDoctorDetails);

      if (apiDoctorId && apiDoctorName) {
        setDoctorOptions((prev) => {
          const exists = prev.some(
            (opt) => String(opt.value) === String(apiDoctorId)
          );
          if (!exists) {
            return [...prev, { value: apiDoctorId, label: apiDoctorName }];
          }
          return prev.map((opt) =>
            String(opt.value) === String(apiDoctorId)
              ? { ...opt, label: apiDoctorName }
              : opt
          );
        });
      }

      const activeDoctorName =
        apiDoctorName ||
        formatDoctorLabel(selectedDoctorDetails) ||
        "Doctor";

      // ---------- Appointments & Patient Map ----------
      const allAppts = [
        ...toArray(firstData?.today_appointments),
        ...toArray(apptData?.accepted),
        ...toArray(apptData?.equeue),
        ...toArray(apptData?.delayed),
      ];

      const patientMap = {};
      const appointmentMap = {};

      allAppts.forEach((appointment) => {
        const apptNo = pickFirstValue(appointment, [
          "appointment_number",
          "appointment_no",
          "appointmentNo",
          "order_id",
          "id",
        ]);

        const pName = extractPatientName(appointment);
        const pContact = extractPatientContact(appointment);

        if (apptNo) {
          const strNo = String(apptNo).trim();
          const existing = appointmentMap[strNo];
          const existingTime = pickFirstValue(existing, [
            "appointment_time",
            "appointmentTime",
            "time",
            "start_time",
            "startTime",
          ]);
          const currentTime = pickFirstValue(appointment, [
            "appointment_time",
            "appointmentTime",
            "time",
            "start_time",
            "startTime",
          ]);

          if (!existing || (!existingTime && currentTime)) {
            appointmentMap[strNo] = appointment;
            appointmentMap[strNo.toLowerCase()] = appointment;
          }

          if (pName || pContact) {
            patientMap[strNo] = {
              name: pName || patientMap[strNo]?.name || "",
              contact: pContact || patientMap[strNo]?.contact || "",
            };
            patientMap[strNo.toLowerCase()] = patientMap[strNo];
          }
        }

        const pId = appointment?.patient || appointment?.patient_id;
        if (pId && (pName || pContact)) {
          patientMap[String(pId)] = {
            name: pName || patientMap[String(pId)]?.name || "",
            contact: pContact || patientMap[String(pId)]?.contact || "",
          };
        }
      });

      // ---------- Index Billed Info into BilledMap and PatientMap ----------
      const billedMap = new Map();
      billedResults.forEach((b) => {
        const pName = extractPatientName(b);
        const pContact = extractPatientContact(b);

        const registerKey = (k) => {
          if (!k) return;
          const strK = String(k).trim();
          billedMap.set(strK, b);
          billedMap.set(strK.toLowerCase(), b);
          if (pName || pContact) {
            patientMap[strK] = {
              name: pName || patientMap[strK]?.name || "",
              contact: pContact || patientMap[strK]?.contact || "",
            };
            patientMap[strK.toLowerCase()] = patientMap[strK];
          }
        };

        registerKey(b.id);
        registerKey(b.order_id);
        registerKey(b.appointment_number);
        registerKey(b.appointment_no);
        registerKey(b.appointment);
        registerKey(b.transaction_id);
        registerKey(b.gateway_transaction_id);

        const pId = b.patient || b.patient_id;
        if (pId && (pName || pContact)) {
          patientMap[String(pId)] = {
            name: pName || patientMap[String(pId)]?.name || "",
            contact: pContact || patientMap[String(pId)]?.contact || "",
          };
        }
      });

      const enrichedPaymentOverview = allPaymentOverview.map((item) => {
        const itemKeys = [
          item.id,
          item.order_id,
          item.appointment_no,
          item.appointment_number,
          item.appointment,
        ]
          .filter(Boolean)
          .map(String);

        let match = null;
        for (const k of itemKeys) {
          if (billedMap.has(k)) {
            match = billedMap.get(k);
            break;
          }
          if (billedMap.has(k.toLowerCase())) {
            match = billedMap.get(k.toLowerCase());
            break;
          }
        }

        if (match) {
          return {
            ...match,
            ...item,
            appointment_number:
              match.appointment_number ||
              item.appointment_number ||
              item.order_id,
            appointment_no:
              match.appointment_number ||
              match.appointment_no ||
              item.appointment_no ||
              item.order_id,
            payment_type: match.payment_type || item.payment_type,
            payment_method:
              match.payment_method ||
              match.payment_type ||
              item.payment_method,
            doctor_name: match.doctor_name || item.doctor_name,
            doctor: match.doctor || item.doctor,
            patient_info: match.patient_info || item.patient_info,
            patient_name:
              extractPatientName(match) ||
              extractPatientName(item) ||
              item.patient_name,
            patient_number:
              extractPatientContact(match) ||
              extractPatientContact(item) ||
              item.patient_number,
            transaction_id:
              match.transaction_id ||
              match.gateway_transaction_id ||
              match.transaction_no ||
              item.transaction_id,
            is_online:
              isOnlineMethod(match.payment_method) ||
              isOnlineMethod(match.payment_type) ||
              match.payment_type === "online" ||
              match.is_online ||
              item.is_online,
            is_cash:
              match.payment_type === "cash" ||
              match.payment_method === "cash" ||
              match.is_cash ||
              item.is_cash,
          };
        }
        return item;
      });

      // Include billed transactions (such as today's billed items & online payments) that weren't in payment_over_view
      const existingKeySet = new Set();
      enrichedPaymentOverview.forEach((it) => {
        if (it.id) existingKeySet.add(String(it.id).toLowerCase());
        if (it.order_id) existingKeySet.add(String(it.order_id).toLowerCase());
        if (it.appointment_no)
          existingKeySet.add(String(it.appointment_no).toLowerCase());
        if (it.appointment_number)
          existingKeySet.add(String(it.appointment_number).toLowerCase());
        if (it.transaction_id)
          existingKeySet.add(String(it.transaction_id).toLowerCase());
      });

      const missingBilledRecords = billedResults.filter((b) => {
        const idKey = b.id ? String(b.id).toLowerCase() : null;
        const orderKey = b.order_id ? String(b.order_id).toLowerCase() : null;
        const apptKey = b.appointment_number
          ? String(b.appointment_number).toLowerCase()
          : b.appointment_no
          ? String(b.appointment_no).toLowerCase()
          : null;
        const txnKey = b.transaction_id
          ? String(b.transaction_id).toLowerCase()
          : b.gateway_transaction_id
          ? String(b.gateway_transaction_id).toLowerCase()
          : null;

        const exists =
          (idKey && existingKeySet.has(idKey)) ||
          (orderKey && existingKeySet.has(orderKey)) ||
          (apptKey && existingKeySet.has(apptKey)) ||
          (txnKey && existingKeySet.has(txnKey));

        if (!exists) {
          if (idKey) existingKeySet.add(idKey);
          if (orderKey) existingKeySet.add(orderKey);
          if (apptKey) existingKeySet.add(apptKey);
          if (txnKey) existingKeySet.add(txnKey);
          return true;
        }
        return false;
      });

      // Also convert today's appointments that are paid/billed into transaction records
      const todayPaidAppointments = toArray(firstData?.today_appointments)
        .filter((appt) => {
          const apptNo = pickFirstValue(appt, [
            "appointment_number",
            "appointment_no",
            "order_id",
            "id",
          ]);
          const apptKey = apptNo ? String(apptNo).toLowerCase() : null;
          if (apptKey && existingKeySet.has(apptKey)) return false;

          const isPaid =
            appt.is_paid ||
            appt.payment_status === "completed" ||
            appt.payment_status === "paid";
          const amt = toNumber(
            appt.amount || appt.charge || appt.fee || appt.paid_amount
          );
          return isPaid || amt > 0;
        })
        .map((appt) => {
          const apptNo = pickFirstValue(appt, [
            "appointment_number",
            "appointment_no",
            "order_id",
            "id",
          ]);
          if (apptNo) existingKeySet.add(String(apptNo).toLowerCase());

          return {
            ...appt,
            appointment_number:
              appt.appointment_number || appt.appointment_no || apptNo,
            appointment_no:
              appt.appointment_number || appt.appointment_no || apptNo,
            order_id: apptNo,
            date: appt.date || appt.appointment_date || todayStr,
            appointment_date: appt.appointment_date || appt.date || todayStr,
            amount:
              appt.amount || appt.charge || appt.fee || appt.paid_amount || 0,
            status: appt.is_paid ? "Completed" : appt.status || "Completed",
          };
        });

      const combinedRecords = [
        ...todayPaidAppointments,
        ...missingBilledRecords,
        ...enrichedPaymentOverview,
      ];

      // ---------- Discover Doctors from Transactions ----------
      const currentKeys = new Set(
        doctorOptionsRef.current.map(
          (opt) =>
            `${String(opt.value || "").toLowerCase()}_${String(
              opt.label || ""
            ).toLowerCase()}`
        )
      );
      const currentLabels = new Set(
        doctorOptionsRef.current.map((opt) => String(opt.label || "").toLowerCase())
      );
      const newDiscovered = [];

      [...combinedRecords, ...allAppts].forEach((rec) => {
        const doc =
          rec?.doctor_details ||
          rec?.doctor ||
          rec?.doctor_name ||
          rec?.doctorName;
        const label =
          formatDoctorLabel(doc) ||
          formatDoctorLabel(rec?.doctor_name || rec?.doctorName);
        const id = toPrimitiveId(
          rec?.doctor_id ||
            (typeof doc === "object"
              ? doc?.id || doc?.doctor
              : typeof rec?.doctor === "number"
              ? rec.doctor
              : null)
        );
        if (label && label !== "Doctor") {
          const key = `${String(id || "").toLowerCase()}_${label.toLowerCase()}`;
          if (!currentKeys.has(key) && !currentLabels.has(label.toLowerCase())) {
            currentKeys.add(key);
            currentLabels.add(label.toLowerCase());
            newDiscovered.push({ value: id || label, label });
          }
        }
      });

      if (newDiscovered.length > 0) {
        const updatedOptions = [...doctorOptionsRef.current, ...newDiscovered];
        doctorOptionsRef.current = updatedOptions;
        setDoctorOptions(updatedOptions);
      }

      // ---------- Normalize ----------
      const normalizedTransactions = combinedRecords.map((record, index) =>
        normalizeTransaction(
          record,
          index,
          appointmentMap,
          patientMap,
          activeDoctorName,
          doctorOptionsRef.current
        )
      );

      setTransactions(normalizedTransactions);
      setTotalTransactions(normalizedTransactions.length);
    } catch (error) {
      // Aborted on purpose (a newer request replaced this one) -> ignore.
      if (axios.isCancel(error) || error?.code === "ERR_CANCELED") {
        return;
      }

      console.error("Failed to load transaction history:", error);

      message.error(
        error?.response?.data?.message ||
          "Unable to load payment data. Please try again."
      );
    } finally {
      // Only the latest request is allowed to turn the loader off.
      if (activeControllerRef.current === controller) {
        isFetchingRef.current = false;
        setLoading(false);
      }
    }
  }, [selectedBranch, selectedDoctorDetails]);

  // Initial load + reload only when branch / doctor really changes.
  useEffect(() => {
    fetchTransactions();

    return () => {
      activeControllerRef.current?.abort();
      activeControllerRef.current = null;
      isFetchingRef.current = false;
    };
  }, [fetchTransactions]);

  /* =======================================================
     AUTO REFRESH ON TAB FOCUS
     -------------------------------------------------------
     FIX #5: "visibilitychange" and "focus" fire together
     when the user returns to the tab, so the data was fetched
     twice (x number of pages). A file download / print dialog
     can also trigger "focus".

     Now the refresh is skipped when:
       - a request is already running, or
       - the last fetch was less than 60 seconds ago.
  ======================================================= */

  useEffect(() => {
    const refreshIfStale = () => {
      if (document.visibilityState !== "visible") {
        return;
      }

      if (isFetchingRef.current) {
        return;
      }

      if (
        Date.now() - lastFetchTimeRef.current <
        AUTO_REFRESH_MIN_INTERVAL_MS
      ) {
        return;
      }

      fetchTransactions();
    };

    document.addEventListener("visibilitychange", refreshIfStale);
    window.addEventListener("focus", refreshIfStale);

    return () => {
      document.removeEventListener("visibilitychange", refreshIfStale);
      window.removeEventListener("focus", refreshIfStale);
    };
  }, [fetchTransactions]);

  /* =======================================================
     DATE FILTER (frontend only - no API call)
  ======================================================= */

  const isWithinDateFilter = useCallback(
    (dateValue) => {
      if (dateFilter === "all") {
        return true;
      }

      if (!dateValue) {
        return false;
      }

      const date = dayjs(dateValue);

      if (!date.isValid()) {
        return false;
      }

      if (dateFilter === "today") {
        return date.isSame(dayjs(), "day");
      }

      if (dateFilter === "custom") {
        if (!customDate) {
          return true;
        }

        return date.isSame(customDate, "day");
      }

      return true;
    },
    [dateFilter, customDate]
  );

  /* =======================================================
     FILTER TRANSACTIONS
  ======================================================= */

  const filteredTransactions = useMemo(() => {
    const search = searchValue.trim().toLowerCase();

    return transactions.filter((transaction) => {
      if (!isWithinDateFilter(transaction.normalizedDate)) {
        return false;
      }

      /* Doctor */
      if (doctor && doctor !== "All") {
        const selectedDocOpt = doctorOptions.find(
          (opt) => String(opt.value) === String(doctor)
        );
        const selectedDocLabel = (selectedDocOpt?.label || "").toLowerCase();
        const txDoc = String(
          transaction.normalizedDoctorName || ""
        ).toLowerCase();
        const txRawDoc = String(
          transaction.doctor_id || transaction.doctor || ""
        );

        const matchId = String(doctor) === txRawDoc;
        const matchLabel =
          selectedDocLabel &&
          (txDoc.includes(selectedDocLabel) ||
            selectedDocLabel.includes(txDoc) ||
            selectedDocLabel.replace(/^dr\.?\s*/i, "") ===
              txDoc.replace(/^dr\.?\s*/i, ""));

        if (!matchId && !matchLabel) {
          return false;
        }
      }

      /* Payment method */
      if (paymentMethod !== "All") {
        const method = String(
          transaction.normalizedPaymentMethod || ""
        ).toLowerCase();

        if (paymentMethod.toLowerCase() === "online") {
          if (!isOnlineMethod(method)) {
            return false;
          }
        } else if (!method.includes(paymentMethod.toLowerCase())) {
          return false;
        }
      }

      /* Transaction type */
      if (
        transactionType === "Payments" &&
        transaction.normalizedType === "Refund"
      ) {
        return false;
      }

      if (
        transactionType === "Refunds" &&
        transaction.normalizedType !== "Refund"
      ) {
        return false;
      }

      /* Appointment status */
      if (appointmentStatus !== "All") {
        const statusLower = appointmentStatus.toLowerCase();
        const txStatusLower = String(
          transaction.normalizedStatus || ""
        ).toLowerCase();
        const txTypeLower = String(
          transaction.normalizedType || ""
        ).toLowerCase();

        if (statusLower === "refunded") {
          if (txStatusLower !== "refunded" && txTypeLower !== "refund") {
            return false;
          }
        } else if (txStatusLower !== statusLower) {
          return false;
        }
      }

      /* Appointment type */
      if (appointmentType !== "All") {
        const currentType = String(
          transaction.normalizedAppointmentType || ""
        ).toLowerCase();

        if (!currentType.includes(appointmentType.toLowerCase())) {
          return false;
        }
      }

      /* Search */
      if (search) {
        const haystack = [
          transaction.normalizedReference,
          transaction.normalizedAppointmentNo,
          transaction.normalizedDoctorName,
          transaction.normalizedPatientName,
          transaction.normalizedPatientNumber,
          transaction.normalizedPaymentMethod,
          transaction.normalizedType,
          transaction.normalizedStatus,
          transaction.normalizedService,
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(search)) {
          return false;
        }
      }

      return true;
    });
  }, [
    transactions,
    isWithinDateFilter,
    doctor,
    doctorOptions,
    paymentMethod,
    transactionType,
    appointmentStatus,
    appointmentType,
    searchValue,
  ]);

  /* =======================================================
     FRONTEND PAGINATION
     Custom Date = show all transactions
     Today = show only 10 transactions per page
  ======================================================= */

  const paginatedTransactions = useMemo(() => {
    if (dateFilter === "custom") {
      return filteredTransactions;
    }

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;

    return filteredTransactions.slice(startIndex, endIndex);
  }, [filteredTransactions, currentPage, pageSize, dateFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    dateFilter,
    customDate,
    doctor,
    paymentMethod,
    transactionType,
    appointmentStatus,
    appointmentType,
    searchValue,
  ]);

  /* =======================================================
     TOTALS
  ======================================================= */

  const totals = useMemo(() => {
    const calculated = filteredTransactions.reduce(
      (acc, transaction) => {
        const amount = toNumber(transaction.normalizedAmount);

        const method = String(
          transaction.normalizedPaymentMethod || ""
        ).toLowerCase();

        if (transaction.normalizedType === "Refund") {
          acc.refundAmount += amount;
          return acc;
        }

        acc.netAmount += amount;

        if (isOnlineMethod(method)) {
          acc.onlineAmount += amount;
        }

        if (method.includes("cash")) {
          acc.cashAmount += amount;
        }

        if (method.includes("card")) {
          acc.cardAmount += amount;
        }

        if (method.includes("phonepe")) {
          acc.phonePeAmount += amount;
        }

        if (method.includes("gpay") || method.includes("google pay")) {
          acc.gpayAmount += amount;
        }

        return acc;
      },
      {
        netAmount: 0,
        onlineAmount: 0,
        refundAmount: 0,
        cashAmount: 0,
        cardAmount: 0,
        phonePeAmount: 0,
        gpayAmount: 0,
      }
    );

    // Only synchronize if calculated amounts are 0 and dashboardTotals are positive
    if (
      calculated.onlineAmount === 0 &&
      dashboardTotals.online_transaction_amount > 0
    ) {
      calculated.onlineAmount = dashboardTotals.online_transaction_amount;
    }
    if (
      calculated.cashAmount === 0 &&
      dashboardTotals.offline_transaction_amount > 0
    ) {
      calculated.cashAmount = dashboardTotals.offline_transaction_amount;
    }
    if (calculated.netAmount === 0 && dashboardTotals.net_amount > 0) {
      calculated.netAmount = dashboardTotals.net_amount;
    }

    return calculated;
  }, [filteredTransactions, dashboardTotals]);

  /* =======================================================
     PDF DOWNLOAD
  ======================================================= */

  const handleDownloadPDF = useCallback(() => {
    if (!filteredTransactions.length) {
      message.warning("No data available to export.");
      return;
    }

    try {
      // Standard A4 Portrait (210 x 297 mm) strictly sized for A4 print
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      // Embed Unicode font (Noto Sans Devanagari) so
      // Hindi / non-Latin patient, doctor, service names
      // render correctly instead of garbled characters.
      registerUnicodeFont(doc);

      doc.setFont("NotoSans", "bold");
      doc.setFontSize(15);
      doc.setTextColor(7, 83, 145);
      doc.text("Transactions Report", 10, 13);

      doc.setFont("NotoSans", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(107, 114, 128);
      doc.text(
        `Generated on: ${dayjs().format("DD/MM/YYYY, hh:mm A")}    |    Records in this export: ${filteredTransactions.length}`,
        10,
        18
      );

      // Breakout Stat Cards (matching transaction dashboard)
      const cardY = 21;
      const cardHeight = 13;
      const cardWidth = 44.5;
      const cardGap = 4;
      const cardsData = [
        {
          title: "Net Amount",
          val: `₹ ${formatCurrencyForPdf(totals.netAmount)}`,
          sub: `${filteredTransactions.length} Total Txns`,
          bg: [240, 246, 252],
          border: [186, 218, 245],
          color: [7, 83, 145],
        },
        {
          title: "Online Amount",
          val: `₹ ${formatCurrencyForPdf(totals.onlineAmount)}`,
          sub: "UPI + Card",
          bg: [243, 244, 254],
          border: [205, 213, 248],
          color: [67, 56, 202],
        },
        {
          title: "Cash Amount",
          val: `₹ ${formatCurrencyForPdf(totals.cashAmount)}`,
          sub: "Cash Payments",
          bg: [240, 253, 244],
          border: [187, 247, 208],
          color: [22, 128, 61],
        },
        {
          title: "Refund Amount",
          val: `₹ ${formatCurrencyForPdf(totals.refundAmount)}`,
          sub: "Reversals",
          bg: [254, 242, 242],
          border: [254, 202, 202],
          color: [185, 28, 28],
        },
      ];

      cardsData.forEach((c, idx) => {
        const x = 10 + idx * (cardWidth + cardGap);
        doc.setFillColor(c.bg[0], c.bg[1], c.bg[2]);
        doc.setDrawColor(c.border[0], c.border[1], c.border[2]);
        doc.setLineWidth(0.3);
        doc.roundedRect(x, cardY, cardWidth, cardHeight, 1.5, 1.5, "FD");

        doc.setFont("NotoSans", "normal");
        doc.setFontSize(6.5);
        doc.setTextColor(107, 114, 128);
        doc.text(c.title, x + 2.5, cardY + 3.8);

        doc.setFont("NotoSans", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(c.color[0], c.color[1], c.color[2]);
        doc.text(c.val, x + 2.5, cardY + 7.8);

        doc.setFont("NotoSans", "normal");
        doc.setFontSize(5.5);
        doc.setTextColor(156, 163, 175);
        doc.text(c.sub, x + 2.5, cardY + 11.2);
      });

      // Columns sized strictly to 190 mm (210 mm A4 width - 20 mm margins)
      const head = [
        [
          "S.No.",
          "Appointment No.",
          tableHeaders.dateTime,
          "Patient",
          tableHeaders.doctor,
          tableHeaders.serviceType,
          tableHeaders.paymentMode,
          tableHeaders.status,
          tableHeaders.amount,
        ],
      ];

      const body = filteredTransactions.map((transaction, index) => {
        const patientName = pdfText(transaction.normalizedPatientName);
        const patientNumber =
          transaction.normalizedPatientNumber &&
          transaction.normalizedPatientNumber !== "—"
            ? String(transaction.normalizedPatientNumber)
            : "";
        const patientCell = patientNumber
          ? `${patientName}\n${patientNumber}`
          : patientName;

        const dateStr =
          transaction.normalizedDate &&
          dayjs(transaction.normalizedDate).isValid()
            ? dayjs(transaction.normalizedDate).format("DD/MM/YYYY\nhh:mm A")
            : "Not specified";

        const apptNo = pdfText(
          transaction.normalizedAppointmentNo ||
            transaction.normalizedOrderId ||
            transaction.normalizedTransactionId
        );

        const isRefund = transaction.normalizedType === "Refund";
        const sign = isRefund ? "-" : "+";
        const amountStr = `${sign}${formatCurrencyForPdf(
          Math.abs(toNumber(transaction.normalizedAmount))
        )}`;

        return [
          index + 1,
          apptNo,
          dateStr,
          patientCell,
          pdfText(transaction.normalizedDoctorName),
          pdfText(transaction.normalizedService),
          pdfText(transaction.normalizedPaymentMethod),
          pdfText(transaction.normalizedStatus),
          amountStr,
        ];
      });

      autoTable(doc, {
        head,
        body,
        startY: 38,
        margin: { left: 10, right: 10 },

        styles: {
          font: "NotoSans",
          fontSize: 7.5,
          cellPadding: 2,
          overflow: "linebreak",
          valign: "middle",
        },

        headStyles: {
          font: "NotoSans",
          fontStyle: "bold",
          fontSize: 7.5,
          fillColor: [7, 83, 145],
          textColor: 255,
          valign: "middle",
        },

        // Column widths sum strictly to 190 mm (printable width of A4 portrait):
        // 8 + 24 + 23 + 28 + 24 + 23 + 21 + 18 + 21 = 190 mm
        columnStyles: {
          0: { cellWidth: 8, halign: "center" },
          1: { cellWidth: 24 },
          2: { cellWidth: 23 },
          3: { cellWidth: 28 },
          4: { cellWidth: 24 },
          5: { cellWidth: 23 },
          6: { cellWidth: 21 },
          7: { cellWidth: 18, halign: "center" },
          8: { cellWidth: 21, halign: "right", fontStyle: "bold" },
        },

        foot: [
          [
            {
              content: "Summary Totals",
              colSpan: 4,
              styles: { halign: "left", fontStyle: "bold" },
            },
            {
              content: `Online (UPI): ₹ ${formatCurrencyForPdf(
                totals.onlineAmount
              )}   |   Cash: ₹ ${formatCurrencyForPdf(
                totals.cashAmount
              )}   |   Net: ₹ ${formatCurrencyForPdf(totals.netAmount)}`,
              colSpan: 5,
              styles: { halign: "right", fontStyle: "bold" },
            },
          ],
        ],

        footStyles: {
          font: "NotoSans",
          fontStyle: "bold",
          fontSize: 7.5,
          fillColor: [240, 244, 248],
          textColor: [7, 83, 145],
          valign: "middle",
        },

        didDrawPage: (data) => {
          doc.setFont("NotoSans", "normal");
          doc.setFontSize(7.5);
          doc.setTextColor(156, 163, 175);

          doc.text(
            `Page ${data.pageNumber}`,
            doc.internal.pageSize.getWidth() - 22,
            doc.internal.pageSize.getHeight() - 8
          );
        },
      });

      const finalY = doc.lastAutoTable?.finalY || 30;
      const pageHeight = doc.internal.pageSize.getHeight();

      let totalsY = finalY + 8;

      if (totalsY > pageHeight - 16) {
        doc.addPage();
        totalsY = 20;
      }

      doc.setFont("NotoSans", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(31, 41, 55);

      doc.text(
        `Breakout: Net Amount: ₹ ${formatCurrencyForPdf(
          totals.netAmount
        )}    |    Online (UPI + Card): ₹ ${formatCurrencyForPdf(
          totals.onlineAmount
        )}    |    Cash: ₹ ${formatCurrencyForPdf(
          totals.cashAmount
        )}    |    Refund: ₹ ${formatCurrencyForPdf(totals.refundAmount)}`,
        10,
        totalsY
      );

      const reportDate =
        filteredTransactions.length > 0 &&
        filteredTransactions[0].normalizedDate
          ? dayjs(filteredTransactions[0].normalizedDate).format("YYYY-MM-DD")
          : dayjs().format("YYYY-MM-DD");

      doc.save(`transactions-${reportDate}.pdf`);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      message.error("Unable to generate PDF. Please try again.");
    }
  }, [filteredTransactions, totals, tableHeaders]);

  /* =======================================================
     EXPORT REPORT (CSV / EXCEL)
  ======================================================= */

  // Convert the currently visible/filtered transactions into
  // simple rows that can be used by CSV and Excel exports.
  const getExportRows = useCallback(() => {
    return filteredTransactions.map((record, index) => ({
      "S.No.": index + 1,
      "Appointment No.": record.normalizedAppointmentNo || "—",
      "Transaction ID": record.normalizedTransactionId || "—",
      "Order ID": record.normalizedOrderId || "—",
      [tableHeaders.dateTime]:
        record.normalizedDate && dayjs(record.normalizedDate).isValid()
          ? dayjs(record.normalizedDate).format("DD/MM/YYYY h:mm A")
          : "—",
      [tableHeaders.payment]: record.normalizedPatientName || "—",
      "Patient Number": record.normalizedPatientNumber || "—",
      [tableHeaders.doctor]: record.normalizedDoctorName || "—",
      [tableHeaders.serviceType]: record.normalizedService || "—",
      "Appointment Mode": record.normalizedAppointmentMode || "—",
      "Appointment Type": record.normalizedAppointmentType || "—",
      [tableHeaders.paymentMode]: record.normalizedPaymentMethod || "—",
      "Transaction Type": record.normalizedType || "—",
      [tableHeaders.status]: record.normalizedStatus || "—",
      [tableHeaders.amount]: toNumber(record.normalizedAmount),
    }));
  }, [filteredTransactions, tableHeaders]);

  const handleExportCSV = useCallback(() => {
    try {
      const rows = getExportRows();

      if (!rows.length) {
        message.warning("No transaction data available to export.");
        return;
      }

      const headers = Object.keys(rows[0]);

      const csv = [
        headers.map(escapeCsvValue).join(","),
        ...rows.map((row) =>
          headers.map((header) => escapeCsvValue(row[header])).join(",")
        ),
      ].join("\r\n");

      const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `transactions-${dayjs().format("YYYY-MM-DD")}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      message.success("CSV report exported successfully.");
    } catch (error) {
      console.error("Failed to export CSV:", error);
      message.error("Unable to export CSV report. Please try again.");
    }
  }, [getExportRows]);

  const handleExportExcel = useCallback(() => {
    try {
      const rows = getExportRows();

      if (!rows.length) {
        message.warning("No transaction data available to export.");
        return;
      }

      // Excel-compatible HTML workbook. This does not require
      // adding another npm package to the project.
      const headers = Object.keys(rows[0]);

      const tableRows = [
        `<tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr>`,
        ...rows.map(
          (row) =>
            `<tr>${headers
              .map((header) => `<td>${escapeHtml(row[header])}</td>`)
              .join("")}</tr>`
        ),
      ].join("");

      const excelHtml = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office"
              xmlns:x="urn:schemas-microsoft-com:office:excel"
              xmlns="http://www.w3.org/TR/REC-html40">
          <head>
            <meta charset="UTF-8" />
            <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Transactions</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
            <style>
              table { border-collapse: collapse; }
              th, td { border: 1px solid #d9d9d9; padding: 6px 8px; }
              th { font-weight: bold; }
            </style>
          </head>
          <body>
            <table>${tableRows}</table>
          </body>
        </html>`;

      const blob = new Blob([excelHtml], {
        type: "application/vnd.ms-excel;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `transactions-${dayjs().format("YYYY-MM-DD")}.xls`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      message.success("Excel report exported successfully.");
    } catch (error) {
      console.error("Failed to export Excel:", error);
      message.error("Unable to export Excel report. Please try again.");
    }
  }, [getExportRows]);

  const exportItems = [
    {
      key: "pdf",
      icon: <FilePdfOutlined style={{ color: "#ef4444" }} />,
      label: "Export as PDF",
    },
    {
      key: "csv",
      icon: <FileTextOutlined style={{ color: "#8fd694" }} />,
      label: "Export as CSV",
    },
    {
      key: "excel",
      icon: <FileExcelOutlined style={{ color: "#16803a" }} />,
      label: "Export as Excel",
    },
  ];

  const handleExportMenuClick = ({ key }) => {
    if (key === "pdf") {
      handleDownloadPDF();
    } else if (key === "csv") {
      handleExportCSV();
    } else if (key === "excel") {
      handleExportExcel();
    }
  };

  /* =======================================================
     SINGLE TRANSACTION PDF (row action)
  ======================================================= */

  const handleDownloadSingleTransaction = (record) => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // Same Unicode font fix as the bulk export above,
    // so a single-transaction PDF also renders Hindi
    // patient/doctor names correctly.
    registerUnicodeFont(doc);

    doc.setFontSize(16);
    doc.text("Transaction Details", 14, 18);

    doc.setFontSize(10);

    const details = [
      ["Appointment No.", pdfText(record.normalizedAppointmentNo)],
      ["Transaction ID", pdfText(record.normalizedTransactionId)],
      ["Order ID", pdfText(record.normalizedOrderId)],
      ["Reference ID", pdfText(record.normalizedReference)],
      [
        "Date & Time",
        record.normalizedDate && dayjs(record.normalizedDate).isValid()
          ? dayjs(record.normalizedDate).format("DD/MM/YYYY hh:mm A")
          : "—",
      ],
      ["Patient", pdfText(record.normalizedPatientName)],
      ["Patient Number", pdfText(record.normalizedPatientNumber)],
      ["Doctor", pdfText(record.normalizedDoctorName)],
      ["Service", pdfText(record.normalizedService)],
      ["Appointment Mode", pdfText(record.normalizedAppointmentMode)],
      ["Appointment Type", pdfText(record.normalizedAppointmentType)],
      ["Payment Mode", pdfText(record.normalizedPaymentMethod)],
      ["Transaction Type", pdfText(record.normalizedType)],
      ["Status", pdfText(record.normalizedStatus)],
      [
        "Amount",
        `${
          record.normalizedType === "Refund" ? "-" : "+"
        }${formatCurrencyForPdf(
          Math.abs(toNumber(record.normalizedAmount))
        )}`,
      ],
    ];

    autoTable(doc, {
      startY: 28,
      body: details,
      theme: "grid",

      styles: {
        font: "NotoSans",
        fontSize: 9,
        cellPadding: 2,
        overflow: "linebreak",
      },

      columnStyles: {
        0: { cellWidth: 45, fontStyle: "bold" },
        1: { cellWidth: 135 },
      },
    });

    doc.save(
      `transaction-${record.normalizedAppointmentNo || record.key}.pdf`
    );
  };

  /* =======================================================
     TABLE COLUMNS
     -------------------------------------------------------
     Header labels are taken from API `table_headers` when
     available. DEFAULT_TABLE_HEADERS are used as fallback.
  ======================================================= */

  const tableColumns = [
    {
      title: tableHeaders.payment,
      key: "payment",
      width: 190,

      render: (_, record) => (
        <div className="payment-cell">
          <strong>{record.normalizedPatientName}</strong>
          <span>{record.normalizedPatientNumber}</span>
        </div>
      ),
    },

    {
      title: tableHeaders.dateTime,
      key: "date",
      width: 145,

      render: (_, record) => (
        <div className="date-time-cell">
          <span>
            {record.normalizedDate && dayjs(record.normalizedDate).isValid()
              ? dayjs(record.normalizedDate).format("DD/MM/YYYY")
              : "—"}
          </span>

          <small>
            {record.normalizedDate && dayjs(record.normalizedDate).isValid()
              ? dayjs(record.normalizedDate).format("h:mm A")
              : ""}
          </small>
        </div>
      ),
    },

    {
      title: tableHeaders.amount,
      key: "amount",
      width: 110,

      render: (_, record) => {
        const isRefund = record.normalizedType === "Refund";

        return (
          <span className={`amount-cell ${isRefund ? "amount-refund" : ""}`}>
            {isRefund ? "-" : "+"}
            {formatCurrency(Math.abs(record.normalizedAmount))}
          </span>
        );
      },
    },

    {
      title: tableHeaders.status,
      key: "status",
      width: 115,

      render: (_, record) => {
        const status = record.normalizedStatus;

        const statusClass =
          statusColorMap[String(status).toLowerCase()] || "default";

        return (
          <span className={`transaction-status ${statusClass}`}>
            {getStatusIcon(status)}
            {status}
          </span>
        );
      },
    },

    {
      title: tableHeaders.doctor,
      key: "doctor",
      width: 155,

      render: (_, record) => (
        <span className="doctor-cell">{record.normalizedDoctorName}</span>
      ),
    },

    {
      title: tableHeaders.serviceType,
      key: "service",
      width: 170,

      render: (_, record) => (
        <span className="service-cell">{record.normalizedService}</span>
      ),
    },

    {
      title: tableHeaders.paymentMode,
      key: "paymentMode",
      width: 130,

      render: (_, record) => (
        <span className="payment-mode-cell">
          {record.normalizedPaymentMethod}
        </span>
      ),
    },

    {
      title: tableHeaders.action,
      key: "action",
      width: 70,
      align: "center",

      render: (_, record) => (
        <button
          type="button"
          className="row-download-button"
          title="Download transaction"
          onClick={() => handleDownloadSingleTransaction(record)}
        >
          <DownloadOutlined />
        </button>
      ),
    },
  ];

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <Layout className="billing-layout">
      <Content className="billing-content">
        <div className="transactions-page">
          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <div className="transactions-header">
            <div className="transactions-heading">
              <Title level={3} className="transactions-title">
                {pageHeader.title}
              </Title>

              <Text className="transactions-subtitle">
                {pageHeader.subtitle}
              </Text>
            </div>

            <Dropdown
              menu={{
                items: exportItems,
                onClick: handleExportMenuClick,
              }}
              trigger={["click"]}
            >
              <Button type="primary" className="export-button">
                <FilePdfOutlined />
                Export Report
                <DownOutlined />
              </Button>
            </Dropdown>
          </div>

          {/* =================================================
              STAT CARDS
          ================================================= */}

          <div className="transaction-stat-grid">
            <StatCard
              title="Net Amount"
              value={totals.netAmount}
              highlighted
              icon={<span className="stat-icon net-amount-icon">₹</span>}
              subtitle={`${totalTransactions} Total Transactions`}
            />

            <StatCard
              title="Online Amount"
              value={totals.onlineAmount}
              highlighted
              icon={
                <span className="stat-icon online-amount-icon" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>
                  <QrcodeOutlined />
                </span>
              }
              subtitle="UPI + Card"
            />

            <StatCard
              title="Refund"
              value={totals.refundAmount}
              icon={
                <span className="stat-icon stat-icon-refund">
                  <UndoOutlined />
                </span>
              }
            />

            <StatCard
              title="Cash"
              value={totals.cashAmount}
              icon={<span className="stat-icon stat-icon-cash">₹</span>}
            />

            <StatCard
              title="Card"
              value={totals.cardAmount}
              icon={
                <span className="stat-icon stat-icon-card">
                  <CreditCardOutlined />
                </span>
              }
            />
          </div>

          {/* =================================================
              TRANSACTION CONTENT PANEL
          ================================================= */}

          <div className="transaction-panel">
            {/* FILTER BAR */}

            <div className="transaction-filter-bar">
              <div className="transaction-filters">
                {/* DATE */}

                <Select
                  value={dateFilter}
                  onChange={setDateFilter}
                  options={dateFilterOptions}
                  suffixIcon={<DownOutlined />}
                  className="filter-select"
                  popupClassName="transaction-select-dropdown"
                  prefix={<CalendarOutlined />}
                />

                {/* STATUS */}

                <Select
                  value={appointmentStatus}
                  onChange={setAppointmentStatus}
                  className="filter-select"
                  popupClassName="transaction-select-dropdown"
                  options={[
                    { value: "All", label: "Status" },
                    { value: "Completed", label: "Completed" },
                    { value: "Pending", label: "Pending" },
                    { value: "Failed", label: "Failed" },
                    { value: "Cancelled", label: "Cancelled" },
                    { value: "Refunded", label: "Refunded" },
                  ]}
                  suffixIcon={<DownOutlined />}
                  prefix={<CheckCircleFilled />}
                />

                {/* DOCTOR */}

                <Select
                  value={doctor || "All"}
                  onChange={(val) => setDoctor(val || "All")}
                  allowClear={false}
                  placeholder="Doctor"
                  options={doctorOptions}
                  notFoundContent="No doctors found"
                  className="filter-select"
                  popupClassName="transaction-select-dropdown"
                  suffixIcon={<DownOutlined />}
                  prefix={<MedicineBoxOutlined />}
                />

                {/* PAYMENT METHOD */}

                <Select
                  value={paymentMethod}
                  onChange={setPaymentMethod}
                  className="filter-select payment-filter"
                  popupClassName="transaction-select-dropdown"
                  options={[
                    { value: "All", label: "Payment Method" },
                    { value: "Cash", label: "Cash" },
                    { value: "Card", label: "Card" },
                    { value: "Online", label: "Online" },
                  ]}
                  suffixIcon={<DownOutlined />}
                  prefix={<WalletOutlined />}
                />
              </div>

              {/* SEARCH */}

              <Input
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                allowClear
                prefix={<SearchOutlined />}
                placeholder="Search"
                className="transaction-search"
              />
            </div>

            {/* CUSTOM DATE */}

            {dateFilter === "custom" && (
              <div className="custom-date-container">
                <DatePicker
                  value={customDate}
                  onChange={setCustomDate}
                  format="DD/MM/YYYY"
                  placeholder="Select Date"
                  className="custom-date-picker"
                />
              </div>
            )}

            {/* TABLE */}

            <div className="transaction-table-wrapper">
              <Table
                className="transaction-table"
                columns={tableColumns}
                dataSource={paginatedTransactions}
                loading={loading}
                pagination={false}
                bordered={false}
                rowKey="key"
                locale={{
                  emptyText: (
                    <Empty
                      description="No transactions found"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                  ),
                }}
                scroll={{ x: 1080 }}
              />

              {dateFilter !== "custom" && filteredTransactions.length > 10 && (
                <div
                  className="transaction-pagination"
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    padding: "16px 0",
                  }}
                >
                  <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={filteredTransactions.length}
                    showSizeChanger={false}
                    onChange={(page) => {
                      setCurrentPage(page);
                    }}
                    showTotal={(total, range) =>
                      `${range[0]}-${range[1]} of ${total} transactions`
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </Content>
    </Layout>
  );
}