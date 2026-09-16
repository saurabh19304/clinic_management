// import React, { useCallback, useEffect, useMemo, useState } from 'react';
// import {
//   Layout,
//   Input,
//   Button,
//   Select,
//   Segmented,
//   Card,
//   Statistic,
//   Table,
//   Row,
//   Col,
//   Typography,
//   Empty,
//   Space,
//   message,
//   Tag,
//   DatePicker,
// } from "antd";

// import {
//   SearchOutlined,
//   FilePdfOutlined,
// } from "@ant-design/icons";
// import { useNavigate } from 'react-router-dom';
// import { DashboardOutlined, ReloadOutlined } from '@ant-design/icons';
// import axios from 'axios';
// import dayjs from 'dayjs';
// import jsPDF from 'jspdf';
// import autoTable from 'jspdf-autotable';
// import { useData } from '../../../context/data-context';
// import './Index.css'

// const { Content } = Layout;
// const { Text, Title } = Typography;
// const { RangePicker } = DatePicker;

// const statusColorMap = {
//   completed: 'green',
//   paid: 'green',
//   success: 'green',
//   refunded: 'red',
//   refund: 'red',
//   reverted: 'red',
//   rollback: 'red',
//   failed: 'red',
//   pending: 'orange',
//   processing: 'blue',
// };
// const toNumber = (value) => {
//   const parsed = Number(value);
//   return Number.isFinite(parsed) ? parsed : 0;
// };
// const pickFirstValue = (record, keys = []) => {
//   for (const key of keys) {
//     const value = record?.[key];
//     if (value !== undefined && value !== null && value !== '') {
//       return value;
//     }
//   }
//   return null;
// };

// const formatCurrency = (value) => `₹${toNumber(value).toFixed(2)}`;

// // jsPDF's built-in fonts (Helvetica/Times) don't include the ₹ glyph. Feeding it
// // into doc.text()/autoTable corrupts not just that character but the digits
// // that follow it (e.g. "₹1200.80" renders as "&- '1&2&0&0&.8&0"). Use a plain
// // ASCII prefix for anything written into the PDF instead.
// const formatCurrencyForPdf = (value) => `Rs. ${toNumber(value).toFixed(2)}`;

// const normalizeStatus = (record) => {
//   const rawStatus = String(
//     pickFirstValue(record, [
//       'transaction_status',
//       'status',
//       'payment_status',
//       'refund_status',
//     ]) || '',
//   ).toLowerCase();

//   if (
//     record?.is_refund ||
//     record?.is_reverted ||
//     rawStatus.includes('refund') ||
//     rawStatus.includes('revert')
//   ) {
//     return 'Refunded';
//   }

//   if (
//     rawStatus.includes('success') ||
//     rawStatus.includes('complete') ||
//     rawStatus.includes('paid')
//   ) {
//     return 'Completed';
//   }

//   if (rawStatus.includes('pending') || rawStatus.includes('process')) {
//     return 'Pending';
//   }

//   if (rawStatus.includes('fail')) {
//     return 'Failed';
//   }

//   return rawStatus
//     ? rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1)
//     : 'Completed';
// };


// const normalizeType = (record) => {
//   const explicitType = String(
//     pickFirstValue(record, ['transaction_type', 'type', 'payment_type']) || '',
//   ).toLowerCase();

//   if (record?.is_subscription || explicitType.includes('subscription')) {
//     return 'Subscription';
//   }

//   if (
//     record?.is_refund ||
//     record?.is_reverted ||
//     explicitType.includes('refund') ||
//     explicitType.includes('revert')
//   ) {
//     return 'Refund';
//   }

//   return 'Payment';
// };


// const normalizePaymentMethod = (record) => {
//   const rawMethod = pickFirstValue(record, [
   
//     'payment_method',
  
//   ]);

//   if (!rawMethod) {
//     return 'Not specified';
//   }

//   return String(rawMethod)
//     .replace(/_/g, ' ')
//     .replace(/\b\w/g, (char) => char.toUpperCase());
// };

// const normalizeAmount = (record, normalizedType) => {
//   if (normalizedType === 'Refund') {
//     return toNumber(
//       pickFirstValue(record, [
//         'refund',
//         'refund_amount',
//         'refunded_amount',
//         'amount',
//         'net_amount',
//         'total',
//       ]),
//     );
//   }

//   return toNumber(
//     pickFirstValue(record, [
//       'net_amount',
//       'paid_amount',
//       'amount',
//       'total',
//       'charge',
//     ]),
//   );
// };

// // ---- helpers to classify a payment method into one of the stat buckets ----
// const isOnlineMethod = (methodLabel) => {
//   const m = String(methodLabel || '').toLowerCase();
//   return (
//     m.includes('phonepe') ||
//     m.includes('gpay') ||
//     m.includes('google pay') ||
//     m.includes('upi') ||
//     m.includes('card') ||
//     m.includes('online') ||
//     m.includes('net banking') ||
//     m.includes('netbanking')
//   );
// };

// const normalizeTransaction = (record, index) => {
//   const type = normalizeType(record);
//   const status = normalizeStatus(record);
//   const amount = normalizeAmount(record, type);
//  const orderId = pickFirstValue(record, [
//   // 'reference_id',
//   'order_id',
//   // 'transaction_id',
//   // 'appointment_or_order_id',
//   // 'id',
// ]);

//   const dateValue = pickFirstValue(record, [
//     'date',
//     'appointment_date',
//     'appointmentDate',
//     'created_at',
//     'updated_at',
//   ]);

//   return {
//     ...record,
//     key: record.id ?? `${orderId || 'transaction'}-${index}`,
//     normalizedType: type,
//     normalizedStatus: status,
//     normalizedAmount: amount,
//     normalizedPaymentMethod: normalizePaymentMethod(record),
//     normalizedDate: dateValue,
//    normalizedReference: orderId || '—',
//     normalizedAppointmentNo: pickFirstValue(record, [
      
//       'appointment_no',
//     ]) || '—',
//     normalizedAppointmentMode: pickFirstValue(record, [
//       'appointment_mode',
//       // 'appointmentMode',
//       // 'mode_of_appointment',
//     ]) || '—',
//     normalizedDoctorName:pickFirstValue(record, [
//       'doctor_name',
      
//     ]) || '—',
  
    
   
//     normalizedPatientName: pickFirstValue(record, [
//       'patient_name',
//       'patientName',
//       'appointment_id',
//       'patient',
//     ]) || '—',
//     normalizedPatientNumber: pickFirstValue(record, [
//       'id',
//       'patientNumber',
//       'patient_phone',
//       'phone',
//     ]) || '—',
//     normalizedService: pickFirstValue(record, [
//       'service',
//       'service_name',
//       'serviceName',
//     ]) || '—',
//     normalizedAppointmentType: pickFirstValue(record, [
//       'appointment_type',
//       'appointmentType',
//     ]) || '—',
//   };
// };


// const dateFilterOptions = [
//   { value: "all", label: "All" },
//   { value: "today", label: "Today" },
//   { value: "yesterday", label: "Yesterday" },
//   { value: "this_week", label: "This Week" },
//   { value: "this_month", label: "This Month" },
//   { value: "custom", label: "Custom Range" },
// ];

// // Reusable stat card matching the flat bordered style in the screenshot
// export const StatCard = ({ label, value }) => (
//   <Card
//     bordered
//     style={{
//       borderRadius: 10,
//       textAlign: "center",
//     }}
//     styles={{ padding: "20px 16px" }}
//   >
//     <Text type="secondary" style={{ fontSize: 14 }}>
//       {label}
//     </Text>
//     <div style={{ marginTop: 6 }}>
//       <Statistic
//         value={value}
//         prefix="₹"
//         precision={2}
//         valueStyle={{
//           color: "#16a34a",
//           fontWeight: 600,
//           fontSize: 20,
//         }}
//       />
//     </div>
//   </Card>
// );

// export default function Billing() {
//   const navigate = useNavigate();
//   const dataValue = useData();
//   const storedData = dataValue?.dataState || {};
//   const [transactions, setTransactions] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [dateFilter, setDateFilter] = useState("all");
//   const [customRange, setCustomRange] = useState(null);
//   const [doctor, setDoctor] = useState(undefined);
//   const [paymentMethod, setPaymentMethod] = useState("All");
//   const [transactionType, setTransactionType] = useState("All");
//   const [appointmentStatus, setAppointmentStatus] = useState("All");
//   const [appointmentType, setAppointmentType] = useState("All");
//   const [searchValue, setSearchValue] = useState("");
//   // ---- Static option data (swap for real API data) ----
//   // const [doctorOptions, setDoctorOptions] = useState("");
//   // ---- Static option data (swap for real API data) ----
// const doctorOptions = [
//   { value: "Abc Nandre", label: "Abc Nandre" },
  
// ];





//   const selectedBranch =
//     storedData?.selectedBranch ||
//     JSON.parse(localStorage.getItem('selectedBranch')) ||
//     JSON.parse(localStorage.getItem('selectedBranchDetails'))?.id ||
//     JSON.parse(localStorage.getItem('selectedBranchDetails'))?.branch;

//   const selectedDoctor =
//     storedData?.selectedDoctor ||
//     JSON.parse(localStorage.getItem('selectedDoctor'));

//   const fetchTransactions = useCallback(async () => {
//     setLoading(true);
//     try {
//       const params = {
//         ...(selectedBranch ? { branch: selectedBranch } : {}),
//         ...(selectedDoctor ? { doctor: selectedDoctor } : {}),
//       };
//       const response = await axios.get('/apiV1/dashboard/', { params });
//       // setDoctorOptions(response.data)
//       console.log(response.data.payment_over_view.doctor_name);
      
//       const normalizedTransactions = (
//         response?.data?.payment_over_view || []
//       ).map(normalizeTransaction);
//       setTransactions(normalizedTransactions);
//     } catch (error) {
//       console.error('Failed to load transaction history:', error);
//       message.error(
//         error?.response?.data?.message ||
//           'Unable to load payment data. Please try again.',
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [selectedBranch, selectedDoctor]);

//   useEffect(() => {
//     fetchTransactions();
//   }, [fetchTransactions]);

//   useEffect(() => {
//     const handleVisibilityRefresh = () => {
//       if (document.visibilityState === 'visible') {
//         fetchTransactions();
//       }
//     };

//     const handleFocusRefresh = () => {
//       fetchTransactions();
//     };

//     document.addEventListener('visibilitychange', handleVisibilityRefresh);
//     window.addEventListener('focus', handleFocusRefresh);

//     return () => {
//       document.removeEventListener('visibilitychange', handleVisibilityRefresh);
//       window.removeEventListener('focus', handleFocusRefresh);
//     };
//   }, [fetchTransactions]);

//   // ---------------- FILTERING ----------------
//   const isWithinDateFilter = useCallback(
//     (dateValue) => {
//       if (dateFilter === 'all') return true;
//       if (!dateValue) return false;
//       const d = dayjs(dateValue);
//       if (!d.isValid()) return false;

//       if (dateFilter === 'today') {
//         return d.isSame(dayjs(), 'day');
//       }
//       if (dateFilter === 'yesterday') {
//         return d.isSame(dayjs().subtract(1, 'day'), 'day');
//       }
//       if (dateFilter === 'this_week') {
//         return d.isSame(dayjs(), 'week');
//       }
//       if (dateFilter === 'this_month') {
//         return d.isSame(dayjs(), 'month');
//       }
//       if (dateFilter === 'custom') {
//         if (!customRange || !customRange[0] || !customRange[1]) return true;
//         return (
//           d.isAfter(customRange[0].startOf('day').subtract(1, 'millisecond')) &&
//           d.isBefore(customRange[1].endOf('day').add(1, 'millisecond'))
//         );
//       }
//       return true;
//     },
//     [dateFilter, customRange],
//   );

//   const filteredTransactions = useMemo(() => {
//     const search = searchValue.trim().toLowerCase();

//     return transactions.filter((t) => {
//       // Date
//       if (!isWithinDateFilter(t.normalizedDate)) return false;

//       // Doctor
//       if (doctor) {
//         const doctorLabel =
//           doctorOptions.find((d) => d.value === doctor)?.label || doctor;
//         const recordDoctor = String(t.normalizedDoctorName || '').toLowerCase();
//         if (
//           !recordDoctor.includes(String(doctorLabel).toLowerCase()) &&
//           !recordDoctor.includes(String(doctor).toLowerCase())
//         ) {
//           return false;
//         }
//       }


//       if (paymentMethod !== 'All') {
//         const method = String(t.normalizedPaymentMethod || '').toLowerCase();
//         if (!method.includes(paymentMethod.toLowerCase())) return false;
//       }

//       // Transaction type (Payments / Refunds)
//       if (transactionType === 'Payments' && t.normalizedType === 'Refund') {
//         return false;
//       }
//       if (transactionType === 'Refunds' && t.normalizedType !== 'Refund') {
//         return false;
//       }

//       // Appointment status
//       if (
//         appointmentStatus !== 'All' &&
//         t.normalizedStatus !== appointmentStatus
//       ) {
//         return false;
//       }

//       // Appointment type
//       if (
//         appointmentType !== 'All' &&
//         t.normalizedAppointmentType !== appointmentType
//       ) {
//         return false;
//       }

//       // Search
//       if (search) {
//         const haystack = [
//           t.normalizedReference,
//           t.normalizedAppointmentNo,
//           t.normalizedDoctorName,
//           t.normalizedPatientName,
//           t.normalizedPatientNumber,
//           t.normalizedPaymentMethod,
//           t.normalizedType,
//           t.normalizedStatus,
//           t.normalizedService,
//         ]
//           .join(' ')
//           .toLowerCase();
//         if (!haystack.includes(search)) return false;
//       }

//       return true;
//     });
//   }, [
//     transactions,
//     isWithinDateFilter,
//     doctor,
//     paymentMethod,
//     transactionType,
//     appointmentStatus,
//     appointmentType,
//     searchValue,
//   ]);

//   const tableColumns = [
//     {
//       title: 'Appointment No.',
//       dataIndex: 'normalizedAppointmentNo',
//       key: 'appointmentNo',
//       align:"center",
//       width: 150,
//     },
//     {
//       title: 'Appointment Date',
//       dataIndex: 'normalizedDate',
//         align:"center",
//       key: 'appointmentDate',
//      render: (value) =>
//   value
//     ? dayjs(value).format("DD/MM/YYYY")
//     : "Not specified",
//       width: 180,
//     },
//     {
//       title: 'Order / Reference',
//       dataIndex: 'normalizedReference',
//         align:"center",
//       key: 'reference',
//       render: (value) => value || '—',
//       width: 170,
//     },
//     {
//       title: 'Transaction Type',
//       dataIndex: 'normalizedType',
//         align:"center",
//       key: 'type',
//       render: (value) => <Text strong>{value}</Text>,
//       width: 140,
//     },
//     {
//       title: 'Appointment Mode',
//       dataIndex: 'normalizedAppointmentMode',
//         align:"center",
//       key: 'appointmentMode',
//       width: 150,
//     },
//     {
//       title: 'Doctor Name',
//       dataIndex: 'normalizedDoctorName',
//         align:"center",
//       key: 'doctorName',
//       width: 150,
//     },
//     {
//       title: 'Patient Name',
//       dataIndex: 'normalizedPatientName',
//         align:"center",
//       key: 'patientName',
//       width: 150,
//     },
//     {
//       title: 'Patient Number',
//       dataIndex: 'normalizedPatientNumber',
//         align:"center",
//       key: 'patientNumber',
//       width: 150,
//     },
//     {
//       title: 'Service',
//       dataIndex: 'normalizedService',
//         align:"center",
//       key: 'service',
//       width: 150,
//     },
//     {
//       title: 'Payment Method',
//       dataIndex: 'normalizedPaymentMethod',
//         align:"center",
//       key: 'paymentMethod',
//       render: (value) => value || 'Not specified',
//       width: 160,
//     },
//     {
//       title: 'Status',
//       dataIndex: 'normalizedStatus',
//         align:"center",
//       key: 'status',
//       render: (value) => {
//         const color = statusColorMap[String(value).toLowerCase()] || 'default';
//         return <Tag color={color}>{value}</Tag>;
//       },
//       width: 130,
//     },
//     {
//       title: 'Amount',
//       dataIndex: 'normalizedAmount',
//       key: 'amount',
//        align:"center",
//       fixed: 'right',
//       render: (value, record) => {
//         const isRefund = record.normalizedType === 'Refund';
//         return (
//           <Text strong style={{ color: isRefund ? '#D80808' : 'green' }}>
//             {isRefund ? '-' : '+'}
//             {formatCurrency(Math.abs(value))}
//           </Text>
//         );
//       },
//       width: 140,
//     },
//   ];


//   const totals = useMemo(() => {
//     return filteredTransactions.reduce(
//       (acc, t) => {
//         const amount = toNumber(t.normalizedAmount);
//         const method = String(t.normalizedPaymentMethod || '').toLowerCase();

//         if (t.normalizedType === 'Refund') {
//           acc.refundAmount += amount;
//           return acc;
//         }

//         acc.netAmount += amount;

//         if (isOnlineMethod(method)) {
//           acc.onlineAmount += amount;
//         } else if (method.includes('cash')) {
//           acc.cashAmount += amount;
//         }

//         if (method.includes('card')) {
//           acc.cardAmount += amount;
//         }
//         if (method.includes('phonepe')) {
//           acc.phonePeAmount += amount;
//         }
//         if (method.includes('gpay') || method.includes('google pay')) {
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
//       },
//     );
//   }, [filteredTransactions]);

//   const stats = [
//     { label: "Net Transaction Amount", value: totals.netAmount },
//     { label: "Online Transaction Amount", value: totals.onlineAmount },
//     { label: "Refund Amount", value: totals.refundAmount },
//     { label: "Cash Counter Amount", value: totals.cashAmount },
//     { label: "Card Payment Amount", value: totals.cardAmount },
//     { label: "PhonePe Payment Amount", value: totals.phonePeAmount },
//     { label: "Gpay Payment Amount", value: totals.gpayAmount },
//   ];

//   // ---------------- PDF DOWNLOAD ----------------
//   const handleDownloadPDF = useCallback(() => {
//     if (!filteredTransactions.length) {
//       message.warning('No data available to export.');
//       return;
//     }

//     try {
//       const doc = new jsPDF({ orientation: 'landscape' });

//       doc.setFontSize(14);
//       doc.text('Transactions History', 14, 15);
//       doc.setFontSize(9);
//       doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 21);

//       const head = [
//         [
//           'Appointment No.',
//           'Appointment Date',
//           'Reference',
//           'Type',
//           'Doctor',
//           'Patient',
//           'Payment Method',
//           'Status',
//           'Amount',
//         ],
//       ];

//       // NOTE: use formatCurrencyForPdf here, not formatCurrency — the ₹ symbol
//       // is not present in jsPDF's default fonts and corrupts the rendered text
//       // (digits after the symbol get mis-encoded, e.g. "&- '1&2&0&0&.8&0").
//       const body = filteredTransactions.map((t) => [
//         t.normalizedAppointmentNo,
//        t.normalizedDate
//   ? dayjs(t.normalizedDate).format("DD/MM/YYYY")
//   : "Not specified",
//         t.normalizedReference,
//         t.normalizedType,
//         t.normalizedDoctorName,
//         t.normalizedPatientName,
//         t.normalizedPaymentMethod,
//         t.normalizedStatus,
//         `${t.normalizedType === 'Refund' ? '-' : '+'}${formatCurrencyForPdf(Math.abs(t.normalizedAmount))}`,
//       ]);

//       autoTable(doc, {
//         head,
//         body,
//         startY: 26,
//         styles: { fontSize: 8 },
//         headStyles: { fillColor: [30, 58, 138] },
//         columnStyles: {
//           // Amount column (0-indexed, last column) — right align for readability
//           8: { halign: 'right' },
//         },
//       });

//       // Summary totals at the bottom, also using the PDF-safe formatter
//       const finalY = doc.lastAutoTable?.finalY || 26;
//       doc.setFontSize(9);
//       doc.text(
//         `Net Amount: ${formatCurrencyForPdf(totals.netAmount)}    Refund Amount: ${formatCurrencyForPdf(totals.refundAmount)}`,
//         14,
//         finalY + 8,
//       );

//       doc.save(`transactions-history-${dayjs().format('YYYY-MM-DD')}.pdf`);
//     } catch (error) {
//       console.error('Failed to generate PDF:', error);
//       message.error('Unable to generate PDF. Please try again.');
//     }
//   }, [filteredTransactions, totals]);

//   return (
//     <Layout style={{ background: "#fff", minHeight: "100%" }}>
//       <Content style={{ padding: 24 }}>
//         {/* Header row */}
//         <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
//           <Col>
//             <Title level={4} style={{ margin: 0 }}>
//               Transactions History
//             </Title>
//           </Col>
//           <Col>
//             <Space size={12}>
//               <Input
//                 placeholder="Search by Appointment, Doctor, Patient..."
//                 prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
//                 value={searchValue}
//                 onChange={(e) => setSearchValue(e.target.value)}
//                 style={{ width: 280 }}
//                 allowClear
//               />
//               <Button
//                 icon={<ReloadOutlined />}
//                 onClick={fetchTransactions}
//                 loading={loading}
//               >
//                 Refresh
//               </Button>
//               <Button
//                 type="primary"
//                 icon={<FilePdfOutlined />}
//                 onClick={handleDownloadPDF}
//               >
//                 Download PDF
//               </Button>
//             </Space>
//           </Col>
//         </Row>

//         {/* Filter row 1 */}
//         <Row gutter={[32, 16]} style={{ marginBottom: 20 }}>
//           <Col flex="220px">
//             <Text strong style={{ display: "block", marginBottom: 8 }}>
//               Date Filter
//             </Text>
//             <Select
//               value={dateFilter}
//               onChange={setDateFilter}
//               options={dateFilterOptions}
//               style={{ width: "100%" }}
//             />
//           </Col>

//           {dateFilter === 'custom' && (
//             <Col flex="280px">
//               <Text strong style={{ display: "block", marginBottom: 8 }}>
//                 Custom Range
//               </Text>
//               <RangePicker
//                 value={customRange}
//                 onChange={setCustomRange}
//                 style={{ width: "100%" }}
//               />
//             </Col>
//           )}

//           <Col flex="260px">
//             <Text strong style={{ display: "block", marginBottom: 8 }}>
//               Select Doctor
//             </Text>
//             <Select
//               value={doctor}
//               onChange={setDoctor}
//                 options={doctorOptions}
//               placeholder="Select Doctor"
//               allowClear
//               style={{ width: "100%" }}
//             />
//           </Col>

//           <Col flex="auto">
//             <Text strong style={{ display: "block", marginBottom: 8 }}>
//               Payment Method
//             </Text>
//             <Segmented
//               value={paymentMethod}
//               onChange={setPaymentMethod}
//               options={["All", "Cash", "Card", "PhonePe", "Gpay"]}
//             />
//           </Col>

//           <Col>
//             <Text strong style={{ display: "block", marginBottom: 8 }}>
//               Transaction Type
//             </Text>
//             <Segmented
//               value={transactionType}
//               onChange={setTransactionType}
//               options={["All", "Payments", "Refunds"]}
//             />
//           </Col>
//         </Row>

//         {/* Filter row 2 */}
//         <Row gutter={32} style={{ marginBottom: 28 }}>
//           <Col>
//             <Text strong style={{ display: "block", marginBottom: 8 }}>
//               Appointment Status
//             </Text>
//             <Segmented
//               value={appointmentStatus}
//               onChange={setAppointmentStatus}
//               options={["All", "Completed", "Pending", "Failed"]}
//             />
//           </Col>

//           <Col>
//             <Text strong style={{ display: "block", marginBottom: 8 }}>
//               Appointment Type
//             </Text>
//             <Segmented
//               value={appointmentType}
//               onChange={setAppointmentType}
//               options={["All", "Patient-to-clinic", "Patient-to-Welldone-to-clinic"]}
//             />
//           </Col>
//         </Row>

//         {/* Stat cards */}
//         <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
//           {stats.map((s) => (
//             <Col xs={24} sm={12} md={6} key={s.label}>
//               <StatCard label={s.label} value={s.value} />
//             </Col>
//           ))}
//         </Row>

//         {/* Table */}
//         <Table
//         size='small'
//         className="custom-table"
//           columns={tableColumns}
//           dataSource={filteredTransactions}
//           loading={loading}
//           pagination={{ pageSize: 10, showSizeChanger: true }}
//           bordered={true}
//           locale={{
//             emptyText: <Empty description="No data" image={Empty.PRESENTED_IMAGE_SIMPLE} />,
//           }}
//           components={{

//             header: {
//               cell: (props) => (
//                 <th

//                   {...props}
//                   style={{
//                     ...props.style,
//                     background: "#1e3a8a",
//                     color: "#fff",
//                     fontWeight: 600,
//                     borderBottom: "none",
//                     padding:"2px 2px "
//                   }}
//                 />
//               ),
//             },
//           }}
//           scroll={{ x: "max-content" }}
//         />
//       </Content>
//     </Layout>
//   );
// }












import React, {
  useCallback,
  useEffect,
  useMemo,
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
  Space,
  message,
  Tag,
  DatePicker,
  Dropdown,
} from "antd";

import {
  SearchOutlined,
  FilePdfOutlined,
  ReloadOutlined,
  DownOutlined,
  CalendarOutlined,
  UserOutlined,
  MedicineBoxOutlined,
  WalletOutlined,
  CreditCardOutlined,
  BankOutlined,
  DownloadOutlined,
  CheckCircleFilled,
  ClockCircleFilled,
  CloseCircleFilled,
  UndoOutlined,
  MoreOutlined,
} from "@ant-design/icons";

import axios from "axios";
import dayjs from "dayjs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { useData } from "../../../context/data-context";

import "./Index.css";

const { Content } = Layout;
const { Text, Title } = Typography;
const { RangePicker } = DatePicker;

/* =========================================================
   HELPERS
========================================================= */

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const pickFirstValue = (record, keys = []) => {
  for (const key of keys) {
    const value = record?.[key];

    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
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

  if (
    rawStatus.includes("cancel")
  ) {
    return "Cancelled";
  }

  if (
    rawStatus.includes("pending") ||
    rawStatus.includes("process")
  ) {
    return "Pending";
  }

  if (rawStatus.includes("fail")) {
    return "Failed";
  }

  return rawStatus
    ? rawStatus.charAt(0).toUpperCase() +
        rawStatus.slice(1)
    : "Completed";
};

/* =========================================================
   TRANSACTION TYPE
========================================================= */

const normalizeType = (record) => {
  const explicitType = String(
    pickFirstValue(record, [
      "transaction_type",
      "type",
      "payment_type",
    ]) || ""
  ).toLowerCase();

  if (
    record?.is_subscription ||
    explicitType.includes("subscription")
  ) {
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
   PAYMENT METHOD
========================================================= */

const normalizePaymentMethod = (record) => {
  const rawMethod = pickFirstValue(record, [
    "payment_method",
    "paymentMethod",
    "mode_of_payment",
    "payment_mode",
  ]);

  if (!rawMethod) {
    return "Not specified";
  }

  return String(rawMethod)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
};

/* =========================================================
   AMOUNT
========================================================= */

const normalizeAmount = (
  record,
  normalizedType
) => {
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
   PAYMENT METHOD CLASSIFICATION
========================================================= */

const isOnlineMethod = (methodLabel) => {
  const method = String(
    methodLabel || ""
  ).toLowerCase();

  return (
    method.includes("phonepe") ||
    method.includes("gpay") ||
    method.includes("google pay") ||
    method.includes("upi") ||
    method.includes("card") ||
    method.includes("online") ||
    method.includes("net banking") ||
    method.includes("netbanking")
  );
};

/* =========================================================
   NORMALIZE TRANSACTION
========================================================= */

const normalizeTransaction = (
  record,
  index
) => {
  const type = normalizeType(record);
  const status = normalizeStatus(record);
  const amount = normalizeAmount(
    record,
    type
  );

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

  return {
    ...record,

    key:
      record?.id ??
      `${orderId || "transaction"}-${index}`,

    normalizedType: type,
    normalizedStatus: status,
    normalizedAmount: amount,
    normalizedPaymentMethod:
      normalizePaymentMethod(record),
    normalizedDate: dateValue,

    normalizedReference:
      orderId || "—",

    normalizedAppointmentNo:
      pickFirstValue(record, [
        "appointment_no",
        "appointment_number",
        "appointmentNo",
      ]) || "—",

    normalizedAppointmentMode:
      pickFirstValue(record, [
        "appointment_mode",
        "appointmentMode",
        "mode_of_appointment",
      ]) || "—",

    normalizedDoctorName:
      pickFirstValue(record, [
        "doctor_name",
        "doctorName",
        "doctor",
      ]) || "—",

    normalizedPatientName:
      pickFirstValue(record, [
        "patient_name",
        "patientName",
        "patient",
        "name",
      ]) || "—",

    normalizedPatientNumber:
      pickFirstValue(record, [
        "patientNumber",
        "patient_phone",
        "phone",
        "mobile",
      ]) || "—",

    normalizedService:
      pickFirstValue(record, [
        "service",
        "service_name",
        "serviceName",
        "service_type",
      ]) || "General Consultation",

    normalizedAppointmentType:
      pickFirstValue(record, [
        "appointment_type",
        "appointmentType",
      ]) || "—",
  };
};

/* =========================================================
   DATE FILTERS
========================================================= */

const dateFilterOptions = [
  {
    value: "all",
    label: "All",
  },
  {
    value: "today",
    label: "Today",
  },
  {
    value: "yesterday",
    label: "Yesterday",
  },
  {
    value: "this_week",
    label: "This Week",
  },
  {
    value: "this_month",
    label: "This Month",
  },
  {
    value: "custom",
    label: "Custom Range",
  },
];

/* =========================================================
   STATUS ICON
========================================================= */

const getStatusIcon = (status) => {
  const normalized = String(
    status || ""
  ).toLowerCase();

  if (normalized === "completed") {
    return <CheckCircleFilled />;
  }

  if (normalized === "pending") {
    return <ClockCircleFilled />;
  }

  if (
    normalized === "failed" ||
    normalized === "cancelled"
  ) {
    return <CloseCircleFilled />;
  }

  if (
    normalized === "refunded" ||
    normalized === "refund"
  ) {
    return <UndoOutlined />;
  }

  return null;
};

/* =========================================================
   STAT CARD
========================================================= */

const StatCard = ({
  title,
  value,
  icon,
  highlighted = false,
  subtitle,
}) => {
  return (
    <Card
      className={`transaction-stat-card ${
        highlighted
          ? "transaction-stat-card-highlighted"
          : ""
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
              color: highlighted
                ? "#ffffff"
                : "#143a5d",
            }}
          />
        </div>

        {subtitle && (
          <div className="stat-card-subtitle">
            {subtitle}
          </div>
        )}
      </div>
    </Card>
  );
};

/* =========================================================
   BILLING COMPONENT
========================================================= */

export default function Billing() {
  const dataValue = useData();

  const storedData =
    dataValue?.dataState || {};

  const [transactions, setTransactions] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [dateFilter, setDateFilter] =
    useState("all");

  const [customRange, setCustomRange] =
    useState(null);

  const [doctor, setDoctor] =
    useState(undefined);

  const [paymentMethod, setPaymentMethod] =
    useState("All");

  const [transactionType, setTransactionType] =
    useState("All");

  const [appointmentStatus, setAppointmentStatus] =
    useState("All");

  const [appointmentType, setAppointmentType] =
    useState("All");

  const [searchValue, setSearchValue] =
    useState("");

  /* =======================================================
     DOCTOR OPTIONS
  ======================================================= */

  const doctorOptions = [
    {
      value: "Abc Nandre",
      label: "Abc Nandre",
    },
  ];

  /* =======================================================
     BRANCH / DOCTOR
  ======================================================= */

  const selectedBranch =
    storedData?.selectedBranch ||
    JSON.parse(
      localStorage.getItem(
        "selectedBranch"
      ) || "null"
    ) ||
    JSON.parse(
      localStorage.getItem(
        "selectedBranchDetails"
      ) || "null"
    )?.id ||
    JSON.parse(
      localStorage.getItem(
        "selectedBranchDetails"
      ) || "null"
    )?.branch;

  const selectedDoctor =
    storedData?.selectedDoctor ||
    JSON.parse(
      localStorage.getItem(
        "selectedDoctor"
      ) || "null"
    );

  /* =======================================================
     FETCH TRANSACTIONS
  ======================================================= */

  const fetchTransactions =
    useCallback(async () => {
      setLoading(true);

      try {
        const params = {
          ...(selectedBranch
            ? {
                branch: selectedBranch,
              }
            : {}),

          ...(selectedDoctor
            ? {
                doctor: selectedDoctor,
              }
            : {}),
        };

        const response =
          await axios.get(
            "/apiV1/dashboard/",
            {
              params,
            }
          );

        const paymentOverview =
          response?.data
            ?.payment_over_view || [];

        const normalizedTransactions =
          Array.isArray(paymentOverview)
            ? paymentOverview.map(
                normalizeTransaction
              )
            : [];

        setTransactions(
          normalizedTransactions
        );
      } catch (error) {
        console.error(
          "Failed to load transaction history:",
          error
        );

        message.error(
          error?.response?.data?.message ||
            "Unable to load payment data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }, [
      selectedBranch,
      selectedDoctor,
    ]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    const handleVisibilityRefresh =
      () => {
        if (
          document.visibilityState ===
          "visible"
        ) {
          fetchTransactions();
        }
      };

    const handleFocusRefresh = () => {
      fetchTransactions();
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityRefresh
    );

    window.addEventListener(
      "focus",
      handleFocusRefresh
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityRefresh
      );

      window.removeEventListener(
        "focus",
        handleFocusRefresh
      );
    };
  }, [fetchTransactions]);

  /* =======================================================
     DATE FILTER
  ======================================================= */

  const isWithinDateFilter =
    useCallback(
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
          return date.isSame(
            dayjs(),
            "day"
          );
        }

        if (dateFilter === "yesterday") {
          return date.isSame(
            dayjs().subtract(1, "day"),
            "day"
          );
        }

        if (dateFilter === "this_week") {
          return date.isSame(
            dayjs(),
            "week"
          );
        }

        if (dateFilter === "this_month") {
          return date.isSame(
            dayjs(),
            "month"
          );
        }

        if (dateFilter === "custom") {
          if (
            !customRange ||
            !customRange[0] ||
            !customRange[1]
          ) {
            return true;
          }

          return (
            date.isAfter(
              customRange[0]
                .startOf("day")
                .subtract(
                  1,
                  "millisecond"
                )
            ) &&
            date.isBefore(
              customRange[1]
                .endOf("day")
                .add(
                  1,
                  "millisecond"
                )
            )
          );
        }

        return true;
      },
      [
        dateFilter,
        customRange,
      ]
    );

  /* =======================================================
     FILTER TRANSACTIONS
  ======================================================= */

  const filteredTransactions =
    useMemo(() => {
      const search =
        searchValue
          .trim()
          .toLowerCase();

      return transactions.filter(
        (transaction) => {
          if (
            !isWithinDateFilter(
              transaction.normalizedDate
            )
          ) {
            return false;
          }

          /* Doctor */
          if (doctor) {
            const doctorLabel =
              doctorOptions.find(
                (item) =>
                  item.value === doctor
              )?.label || doctor;

            const recordDoctor =
              String(
                transaction.normalizedDoctorName ||
                  ""
              ).toLowerCase();

            if (
              !recordDoctor.includes(
                String(
                  doctorLabel
                ).toLowerCase()
              ) &&
              !recordDoctor.includes(
                String(
                  doctor
                ).toLowerCase()
              )
            ) {
              return false;
            }
          }

          /* Payment method */
          if (
            paymentMethod !== "All"
          ) {
            const method =
              String(
                transaction.normalizedPaymentMethod ||
                  ""
              ).toLowerCase();

            if (
              !method.includes(
                paymentMethod.toLowerCase()
              )
            ) {
              return false;
            }
          }

          /* Transaction type */
          if (
            transactionType ===
              "Payments" &&
            transaction.normalizedType ===
              "Refund"
          ) {
            return false;
          }

          if (
            transactionType ===
              "Refunds" &&
            transaction.normalizedType !==
              "Refund"
          ) {
            return false;
          }

          /* Appointment status */
          if (
            appointmentStatus !==
              "All" &&
            transaction.normalizedStatus
              .toLowerCase() !==
              appointmentStatus.toLowerCase()
          ) {
            return false;
          }

          /* Appointment type */
          if (
            appointmentType !==
              "All"
          ) {
            const currentType =
              String(
                transaction.normalizedAppointmentType ||
                  ""
              ).toLowerCase();

            const selectedType =
              appointmentType
                .toLowerCase();

            if (
              !currentType.includes(
                selectedType
              )
            ) {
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

            if (
              !haystack.includes(search)
            ) {
              return false;
            }
          }

          return true;
        }
      );
    }, [
      transactions,
      isWithinDateFilter,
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
    return filteredTransactions.reduce(
      (acc, transaction) => {
        const amount = toNumber(
          transaction.normalizedAmount
        );

        const method = String(
          transaction.normalizedPaymentMethod ||
            ""
        ).toLowerCase();

        if (
          transaction.normalizedType ===
          "Refund"
        ) {
          acc.refundAmount += amount;
          return acc;
        }

        acc.netAmount += amount;

        if (
          isOnlineMethod(method)
        ) {
          acc.onlineAmount += amount;
        }

        if (
          method.includes("cash")
        ) {
          acc.cashAmount += amount;
        }

        if (
          method.includes("card")
        ) {
          acc.cardAmount += amount;
        }

        if (
          method.includes("phonepe")
        ) {
          acc.phonePeAmount += amount;
        }

        if (
          method.includes("gpay") ||
          method.includes("google pay")
        ) {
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
  }, [filteredTransactions]);

  /* =======================================================
     PDF DOWNLOAD
  ======================================================= */

  const handleDownloadPDF =
    useCallback(() => {
      if (
        !filteredTransactions.length
      ) {
        message.warning(
          "No data available to export."
        );
        return;
      }

      try {
        const doc = new jsPDF({
          orientation: "landscape",
        });

        doc.setFontSize(16);

        doc.text(
          "Transactions",
          14,
          15
        );

        doc.setFontSize(9);

        doc.text(
          `Generated on: ${new Date().toLocaleString()}`,
          14,
          21
        );

        const head = [
          [
            "Date & Time",
            "Status",
            "Payment",
            "Amount",
            "Doctor",
            "Service Type",
            "Payment Mode",
          ],
        ];

        const body =
          filteredTransactions.map(
            (transaction) => [
              transaction.normalizedDate
                ? dayjs(
                    transaction.normalizedDate
                  ).format(
                    "DD/MM/YYYY hh:mm A"
                  )
                : "Not specified",

              transaction.normalizedStatus,

              transaction.normalizedPatientName,

              `${
                transaction.normalizedType ===
                "Refund"
                  ? "-"
                  : "+"
              }${formatCurrencyForPdf(
                Math.abs(
                  transaction.normalizedAmount
                )
              )}`,

              transaction.normalizedDoctorName,

              transaction.normalizedService,

              transaction.normalizedPaymentMethod,
            ]
          );

        autoTable(doc, {
          head,
          body,
          startY: 28,
          styles: {
            fontSize: 8,
          },
          headStyles: {
            fillColor: [
              7,
              83,
              145,
            ],
          },
        });

        const finalY =
          doc.lastAutoTable
            ?.finalY || 28;

        doc.setFontSize(9);

        doc.text(
          `Net Amount: ${formatCurrencyForPdf(
            totals.netAmount
          )}    Refund Amount: ${formatCurrencyForPdf(
            totals.refundAmount
          )}`,
          14,
          finalY + 8
        );

        doc.save(
          `transactions-${dayjs().format(
            "YYYY-MM-DD"
          )}.pdf`
        );
      } catch (error) {
        console.error(
          "Failed to generate PDF:",
          error
        );

        message.error(
          "Unable to generate PDF. Please try again."
        );
      }
    }, [
      filteredTransactions,
      totals,
    ]);

  /* =======================================================
     EXPORT MENU
  ======================================================= */

  const exportItems = [
    {
      key: "pdf",
      icon: <FilePdfOutlined />,
      label: "Export PDF",
    },
  ];

  const handleExportMenuClick =
    ({ key }) => {
      if (key === "pdf") {
        handleDownloadPDF();
      }
    };

  /* =======================================================
     TABLE COLUMNS
  ======================================================= */

  const tableColumns = [

     {
      title: "PAYMENT",
      key: "payment",
      width: 190,
      render: (_, record) => (
        <div className="payment-cell">
          <strong>
            {record.normalizedPatientName}
          </strong>

          <span>
            {record.normalizedPatientNumber}
          </span>
        </div>
      ),
    },
    {
      title: "DATE & TIME",
      key: "date",
      width: 145,
      render: (_, record) => (
        <div className="date-time-cell">
          <span>
            {record.normalizedDate
              ? dayjs(
                  record.normalizedDate
                ).format(
                  "DD/MM/YYYY"
                )
              : "—"}
          </span>

          <small>
            {record.normalizedDate
              ? dayjs(
                  record.normalizedDate
                ).format(
                  "h:mm A"
                )
              : ""}
          </small>
        </div>
      ),
    },


    {
      title: "AMOUNT",
      key: "amount",
      width: 110,
      render: (_, record) => {
        const isRefund =
          record.normalizedType ===
          "Refund";

        return (
          <span
            className={`amount-cell ${
              isRefund
                ? "amount-refund"
                : ""
            }`}
          >
            {isRefund ? "-" : "+"}
            {formatCurrency(
              Math.abs(
                record.normalizedAmount
              )
            )}
          </span>
        );
      },
    },

    {
      title: "STATUS",
      key: "status",
      width: 115,
      render: (_, record) => {
        const status =
          record.normalizedStatus;

        const statusClass =
          statusColorMap[
            String(status).toLowerCase()
          ] || "default";

        return (
          <span
            className={`transaction-status ${statusClass}`}
          >
            {getStatusIcon(status)}
            {status}
          </span>
        );
      },
    },

    {
      title: "DOCTOR",
      key: "doctor",
      width: 155,
      render: (_, record) => (
        <span className="doctor-cell">
          {record.normalizedDoctorName}
        </span>
      ),
    },

    {
      title: "SERVICE TYPE",
      key: "service",
      width: 170,
      render: (_, record) => (
        <span className="service-cell">
          {record.normalizedService}
        </span>
      ),
    },

    {
      title: "PAYMENT MODE",
      key: "paymentMode",
      width: 130,
      render: (_, record) => (
        <span className="payment-mode-cell">
          {record.normalizedPaymentMethod}
        </span>
      ),
    },

    {
      title: "ACTION",
      key: "action",
      width: 70,
      align: "center",
      render: (_, record) => (
        <button
          type="button"
          className="row-download-button"
          title="Download transaction"
          onClick={() => {
            const doc =
              new jsPDF();

            doc.setFontSize(16);

            doc.text(
              "Transaction Details",
              14,
              18
            );

            doc.setFontSize(10);

            const details = [
              [
                "Appointment No.",
                record.normalizedAppointmentNo,
              ],
              [
                "Date",
                record.normalizedDate
                  ? dayjs(
                      record.normalizedDate
                    ).format(
                      "DD/MM/YYYY hh:mm A"
                    )
                  : "—",
              ],
              [
                "Patient",
                record.normalizedPatientName,
              ],
              [
                "Patient Number",
                record.normalizedPatientNumber,
              ],
              [
                "Doctor",
                record.normalizedDoctorName,
              ],
              [
                "Service",
                record.normalizedService,
              ],
              [
                "Payment Mode",
                record.normalizedPaymentMethod,
              ],
              [
                "Status",
                record.normalizedStatus,
              ],
              [
                "Amount",
                `${
                  record.normalizedType ===
                  "Refund"
                    ? "-"
                    : "+"
                }${formatCurrencyForPdf(
                  Math.abs(
                    record.normalizedAmount
                  )
                )}`,
              ],
            ];

            autoTable(doc, {
              startY: 28,
              body: details,
              styles: {
                fontSize: 9,
              },
            });

            doc.save(
              `transaction-${
                record.normalizedAppointmentNo ||
                record.key
              }.pdf`
            );
          }}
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
              <Title
                level={3}
                className="transactions-title"
              >
                Transactions
              </Title>

              <Text className="transactions-subtitle">
                Track payments, refunds, and
                settlement status across all
                appointments
              </Text>
            </div>

            <Dropdown
              menu={{
                items: exportItems,
                onClick:
                  handleExportMenuClick,
              }}
              trigger={["click"]}
            >
              <Button
                type="primary"
                className="export-button"
              >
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

            {/* <StatCard
              title="Net Amount"
              value={totals.netAmount}
              highlighted
              icon={
                <span className="stat-icon">
                  ₹
                </span>
              }
              subtitle={
                filteredTransactions.filter(
                  (item) =>
                    item.normalizedType !==
                    "Refund"
                ).length +
                " Transaction" +
                (filteredTransactions.filter(
                  (item) =>
                    item.normalizedType !==
                    "Refund"
                ).length === 1
                  ? ""
                  : "s")
              }
            />

            <StatCard
              title="Online Amount"
              value={totals.onlineAmount}
              highlighted
              icon={
                <span className="stat-icon">
                  <WalletOutlined />
                </span>
              }
              subtitle="UPI + Card"
            /> */}

            <StatCard
  title="Net Amount"
  value={totals.netAmount}
  highlighted
  icon={
    <span className="stat-icon net-amount-icon">
      ₹
    </span>
  }
  subtitle={`${totals.transactionCount} Transaction`}
/>

<StatCard
  title="Online Amount"
  value={totals.onlineAmount}
  highlighted
  icon={
    <span className="stat-icon online-amount-icon">
      UPI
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
              icon={
                <span className="stat-icon stat-icon-cash">
                  ₹
                </span>
              }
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
                  suffixIcon={
                    <DownOutlined />
                  }
                  className="filter-select"
                  popupClassName="transaction-select-dropdown"
                  prefix={
                    <CalendarOutlined />
                  }
                />

                {/* STATUS */}

                <Select
                  value={
                    appointmentStatus
                  }
                  onChange={
                    setAppointmentStatus
                  }
                  className="filter-select"
                  popupClassName="transaction-select-dropdown"
                  options={[
                    {
                      value: "All",
                      label: "Status",
                    },
                    {
                      value:
                        "Completed",
                      label:
                        "Completed",
                    },
                    {
                      value: "Pending",
                      label:
                        "Pending",
                    },
                    {
                      value: "Failed",
                      label:
                        "Failed",
                    },
                    {
                      value:
                        "Cancelled",
                      label:
                        "Cancelled",
                    },
                  ]}
                  suffixIcon={
                    <DownOutlined />
                  }
                  prefix={
                    <CheckCircleFilled />
                  }
                />

                {/* DOCTOR */}

                <Select
                  value={doctor}
                  onChange={setDoctor}
                  allowClear
                  placeholder="Doctor"
                  options={
                    doctorOptions
                  }
                  className="filter-select"
                  popupClassName="transaction-select-dropdown"
                  suffixIcon={
                    <DownOutlined />
                  }
                  prefix={
                    <MedicineBoxOutlined />
                  }
                />

                {/* PAYMENT METHOD */}

                <Select
                  value={paymentMethod}
                  onChange={
                    setPaymentMethod
                  }
                  className="filter-select payment-filter"
                  popupClassName="transaction-select-dropdown"
                  options={[
                    {
                      value: "All",
                      label:
                        "Payment Method",
                    },
                    {
                      value: "Cash",
                      label: "Cash",
                    },
                    {
                      value: "Card",
                      label: "Card",
                    },
                    {
                      value: "PhonePe",
                      label: "PhonePe",
                    },
                    {
                      value: "Gpay",
                      label: "GPay",
                    },
                  ]}
                  suffixIcon={
                    <DownOutlined />
                  }
                  prefix={
                    <WalletOutlined />
                  }
                />

              </div>

              {/* SEARCH */}

              <Input
                value={searchValue}
                onChange={(event) =>
                  setSearchValue(
                    event.target.value
                  )
                }
                allowClear
                prefix={
                  <SearchOutlined />
                }
                placeholder="Search"
                className="transaction-search"
              />

            </div>

            {/* CUSTOM RANGE */}

            {dateFilter === "custom" && (
              <div className="custom-range-container">
                <RangePicker
                  value={customRange}
                  onChange={
                    setCustomRange
                  }
                  className="custom-range-picker"
                />
              </div>
            )}

            {/* TABLE */}

            <div className="transaction-table-wrapper">

              <Table
                className="transaction-table"
                columns={tableColumns}
                dataSource={
                  filteredTransactions
                }
                loading={loading}
                pagination={false}
                bordered={false}
                rowKey="key"
                locale={{
                  emptyText: (
                    <Empty
                      description="No transactions found"
                      image={
                        Empty.PRESENTED_IMAGE_SIMPLE
                      }
                    />
                  ),
                }}
                scroll={{
                  x: 1080,
                }}
              />

            </div>

          </div>

        </div>
      </Content>
    </Layout>
  );
}