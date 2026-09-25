
// import React, { useEffect, useState, useCallback } from "react";
// import {
//   Table,
//   Avatar,
//   Typography,
//   Spin,
//   Alert,
//   Space,
//   Tag,
//   Input,
//   Row,
//   Col,
//   Button,
// } from "antd";
// import axios from "axios";
// import {
//   UploadOutlined,
//   SearchOutlined,
//   EditOutlined,
//   CheckCircleOutlined,
// } from "@ant-design/icons";
// import { useNavigate } from "react-router-dom";
// import EditPatientModal from "../../component/EditPatientModal";
// import calculateAge from "../../utils/calculateAge";

// const { Text } = Typography;

// const PatientList = () => {
//   const [patients, setPatients] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [searchText, setSearchText] = useState("");
//   const [searchName, setSearchName] = useState("");
//   const [abhaSyncKey, setAbhaSyncKey] = useState(() => localStorage.getItem('abhaStatusSync') || '');
//   const navigate = useNavigate();
//   const [pageData, setPageData] = useState({
//     page: 1,
//     page_size: 10,
//     total: 0,
//   });
//   const [patientModal, setPatientModal] = useState({
//     show: false,
//     patient: null,
//   });

//   // Function to get age from DOB or age fallback
//   const getAgeFromDOB = (record) => {
//     if (!record) return "N/A";
//     return record.dob 
//       ? calculateAge(record.dob) 
//       : (record.age ? calculateAge(record.age) : "N/A");
//   };

//   const fetchPatientList = useCallback(async (params = {}) => {
//     setLoading(true);
//     try {
//       const response = await axios.get("apiV1/clinic-patient/", {
//         params: {
//           ...params,
//         },
//       });
//       setPatients(response.data.results);
//       setPageData((prev) => ({
//         ...prev,
//         total: response.data.count,
//       }));
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to fetch data");
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchPatientList({
//       page: pageData.page,
//       page_size: pageData.page_size,
//       contact: searchText?.length === 10 ? searchText : null,
//       search: searchName,
//     });
//   }, [fetchPatientList, pageData.page, pageData.page_size]);

//   useEffect(() => {
//     if (searchText?.length === 10 || searchName.length > 0)
//       fetchPatientList({
//         page: 1,
//         page_size: pageData.page_size,
//         contact: searchText,
//         search: searchName,
//       });
//     setPageData((prev) => ({ ...prev, page: 1 }));
//   }, [fetchPatientList, pageData.page_size, searchName, searchText]);

//   useEffect(() => {
//     const refreshPatientList = () => {
//       const newKey = localStorage.getItem("abhaStatusSync") || "";
//       if (!newKey || newKey === abhaSyncKey) {
//         return;
//       }

//       setAbhaSyncKey(newKey);

//       fetchPatientList({
//         page: 1,
//         page_size: pageData.page_size,
//         contact: searchText?.length === 10 ? searchText : null,
//         search: searchName,
//       });

//       setPageData((prev) => (prev.page === 1 ? prev : { ...prev, page: 1 }));
//     };

//     const storageHandler = (event) => {
//       if (event.key === "abhaStatusSync") {
//         refreshPatientList();
//       }
//     };

//     window.addEventListener("focus", refreshPatientList);
//     window.addEventListener("abhaStatusUpdated", refreshPatientList);
//     window.addEventListener("storage", storageHandler);

//     return () => {
//       window.removeEventListener("focus", refreshPatientList);
//       window.removeEventListener("abhaStatusUpdated", refreshPatientList);
//       window.removeEventListener("storage", storageHandler);
//     };
//   }, [abhaSyncKey, fetchPatientList, pageData.page_size, searchName, searchText]);

//   const handleTableChange = (pagination) => {
//     setPageData((prev) => ({
//       ...prev,
//       page: pagination.current,
//       page_size: pagination.pageSize,
//     }));
//   };

//   const handleSearch = (value) => {
//     setPageData((prev) => ({ ...prev, page: 1 }));
//     setSearchText(value);
//   };

//   const isABHAVerified = (record) => {
//     const patient = record?.patient || {};

//     const flagCandidates = [
//       record?.is_abha_verified,
//       record?.abha_verified,
//       record?.isAbhaVerified,
//       record?.abhaIsVerified,
//       record?.patient__is_abha_verified,
//       record?.patient__abha_verified,
//       record?.patient__isAbhaVerified,
//       record?.patient__abhaIsVerified,
//       patient?.is_abha_verified,
//       patient?.abha_verified,
//       patient?.isAbhaVerified,
//       patient?.abhaIsVerified,
//     ];

//     const statusCandidates = [
//       record?.abha_verification_status,
//       record?.abhaVerificationStatus,
//       record?.patient__abha_verification_status,
//       record?.patient__abhaVerificationStatus,
//       patient?.abha_verification_status,
//       patient?.abhaVerificationStatus,
//     ];

//     const explicitFlag = flagCandidates.find(
//       (value) => value !== undefined && value !== null
//     );
//     if (explicitFlag !== undefined) return Boolean(explicitFlag);

//     return statusCandidates.some(
//       (status) =>
//         typeof status === "string" && status.toLowerCase().includes("verified")
//     );
//   };

//   const columns = [
//     {
//       title: "Name",
//       dataIndex: "first_name",
//       key: "first_name",
//       render: (text, record) => (
//         <Space>
//           <Avatar size={40} src={record?.avatar} alt="Avatar" />
//           <Text className="text-capitalize">
//             {record.first_name} {record.middle_name || ""}{" "}
//             {record.last_name || ""}
//           </Text>
//           {isABHAVerified(record) && <Tag color="blue">ABHA</Tag>}
//           <EditOutlined
//             className="th-pointer"
//             onClick={() => {
//               setPatientModal({
//                 show: true,
//                 patient: record?.id,
//               });
//             }}
//           />
//         </Space>
//       ),
//     },
//     {
//       title: "Gender",
//       dataIndex: "gender",
//       key: "gender",
//       render: (gender) => <Text>{gender || "N/A"}</Text>,
//     },
//     {
//       title: "Age",
//       key: "age",
//       render: (record) => <Text>{getAgeFromDOB(record)}</Text>,
//     },
//     {
//       title: "Contact",
//       dataIndex: "contact",
//       key: "contact",
//       render: (contact) => <Text>{contact}</Text>,
//     },
//     {
//       title: "City",
//       dataIndex: "city",
//       key: "city",
//       render: (city) => <Text>{city || "N/A"}</Text>,
//     },
//     {
//       title: "Verified",
//       dataIndex: "is_verified",
//       key: "is_verified",
//       render: (isVerified) => (
//         isVerified ? (
//           <Tag color="success" icon={<CheckCircleOutlined />}>
//             Verified
//           </Tag>
//         ) : (
//           <Tag color="default">
//             Not Verified
//           </Tag>
//         )
//       ),
//     },
//     {
//       title: "Actions",
//       key: "action",
//       fixed: "left",
//       width: "200px",
//       render: (data) => (
//         <Tag
//           color="purple"
//           className="th-14 th-pointer"
//           icon={<UploadOutlined />}
//           onClick={() => {
//             navigate(`/patient-electronic-health-record`, {
//               state: { patient: data },
//             });
//           }}
//         >
//           Electronic Health Record
//         </Tag>
//       ),
//     },
//   ];

//   if (error) {
//     return <Alert message="Error" description={error} type="error" showIcon />;
//   }

//   return (
//     <div style={{ padding: "20px" }}>
//       <div className="d-flex justify-content-between align-items-center">
//         <Typography.Title level={3}>Patient List</Typography.Title>
//         <Button
//           type="primary"
//           onClick={() => {
//             setPatientModal({
//               show: true,
//               patient: null,
//             });
//           }}
//         >
//           Add Patient
//         </Button>
//       </div>
//       <Row gutter={[16, 16]} style={{ marginBottom: "16px" }}>
//         <Col xs={24} md={6}>
//           <Input
//             placeholder="Search by Contact"
//             prefix={<SearchOutlined />}
//             value={searchText}
//             onChange={(e) => handleSearch(e.target.value)}
//           />
//         </Col>
//         <Col xs={24} md={6}>
//           <Input
//             placeholder="Search by Name"
//             prefix={<SearchOutlined />}
//             value={searchName}
//             maxLength={10}
//             allowClear
//             onChange={(e) => setSearchName(e.target.value)}
//           />
//         </Col>
//       </Row>
//       <Table
//         columns={columns}
//         dataSource={patients}
//         rowKey={(record) => record.id}
//         loading={loading}
//         scroll={{ x: "max-content" }}
//         pagination={{
//           current: pageData.page,
//           pageSize: pageData.page_size,
//           total: pageData.total,
//         }}
//         onChange={handleTableChange}
//       />
//       <EditPatientModal
//         open={patientModal.show}
//         onClose={() => {
//           setPatientModal({
//             show: false,
//             patient: null,
//           });
//         }}
//         successCallBack={() => {
//           fetchPatientList({
//             page: pageData.page,
//             page_size: pageData.page_size,
//             contact: searchText?.length === 10 ? searchText : null,
//             search: searchName,
//           });
//         }}
//         patient={patientModal.patient}
//       />
//     </div>
//   );
// };

// export default PatientList;






// import React, { useEffect, useState, useCallback } from "react";
// import {
//   Table,
//   Avatar,
//   Typography,
//   Alert,
//   Input,
//   Button,
//   Tag,
//   Space,
//   Modal,
//   message,
// } from "antd";
// import axios from "axios";
// import {
//   SearchOutlined,
//   EditOutlined,
//   FileTextOutlined,
//   PlusOutlined,
//   CloudUploadOutlined,
//   CheckOutlined,
//   StopOutlined,
//   DownloadOutlined,
//   UploadOutlined,
//   FolderOpenOutlined,
// } from "@ant-design/icons";
// import { useNavigate } from "react-router-dom";
// import EditPatientModal from "../../component/EditPatientModal";
// import calculateAge from "../../utils/calculateAge";
// import "./index.css";

// const { Text } = Typography;

// const PatientList = () => {
//   const [patients, setPatients] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const [searchText, setSearchText] = useState("");
//   const [showImportExportModal, setShowImportExportModal] = useState(false);
// const [exportScope, setExportScope] = useState("csv");
//   const [importExportMode, setImportExportMode] = useState("import");
//   const [selectedImportFile, setSelectedImportFile] = useState(null);
//   const [importing, setImporting] = useState(false);

//   const [abhaSyncKey, setAbhaSyncKey] = useState(
//     () => localStorage.getItem("abhaStatusSync") || ""
//   );

//   const navigate = useNavigate();

//   const [pageData, setPageData] = useState({
//     page: 1,
//     page_size: 10,
//     total: 0,
//   });

//   const [patientModal, setPatientModal] = useState({
//     show: false,
//     patient: null,
//   });

//   const getAgeFromDOB = (record) => {
//     if (!record) return "N/A";

//     if (record.dob) {
//       return calculateAge(record.dob);
//     }

//     if (record.age) {
//       return calculateAge(record.age);
//     }

//     return "N/A";
//   };

//   const fetchPatientList = useCallback(async (params = {}) => {
//     setLoading(true);
//     setError(null);

//     try {
//       const response = await axios.get("apiV1/clinic-patient/", {
//         params,
//       });

//       setPatients(response.data?.results || []);

//       setPageData((prev) => ({
//         ...prev,
//         total: response.data?.count || 0,
//       }));
//     } catch (err) {
//       setPatients([]);

//       setError(
//         err.response?.data?.message ||
//           err.response?.data?.detail ||
//           "Failed to fetch patient data"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   const getSearchParams = useCallback(
//     (page = 1, pageSize = pageData.page_size) => {
//       const value = searchText.trim();

//       const isContact = /^\d{10}$/.test(value);

//       return {
//         page,
//         page_size: pageSize,
//         contact: isContact ? value : null,
//         search: !isContact && value ? value : "",
//       };
//     },
//     [searchText, pageData.page_size]
//   );

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       const value = searchText.trim();

//       const isContact = /^\d{10}$/.test(value);

//       fetchPatientList({
//         page: 1,
//         page_size: pageData.page_size,
//         contact: isContact ? value : null,
//         search: !isContact && value ? value : "",
//       });

//       setPageData((prev) => {
//         if (prev.page === 1) {
//           return prev;
//         }

//         return {
//           ...prev,
//           page: 1,
//         };
//       });
//     }, 400);

//     return () => {
//       clearTimeout(timer);
//     };
//   }, [searchText, pageData.page_size, fetchPatientList]);

//   useEffect(() => {
//     if (pageData.page === 1) {
//       return;
//     }

//     const params = getSearchParams(
//       pageData.page,
//       pageData.page_size
//     );

//     fetchPatientList(params);
//   }, [
//     pageData.page,
//     pageData.page_size,
//     fetchPatientList,
//     getSearchParams,
//   ]);

//   useEffect(() => {
//     const refreshPatientList = () => {
//       const newKey =
//         localStorage.getItem("abhaStatusSync") || "";

//       if (!newKey || newKey === abhaSyncKey) {
//         return;
//       }

//       setAbhaSyncKey(newKey);

//       const value = searchText.trim();
//       const isContact = /^\d{10}$/.test(value);

//       fetchPatientList({
//         page: 1,
//         page_size: pageData.page_size,
//         contact: isContact ? value : null,
//         search: !isContact && value ? value : "",
//       });

//       setPageData((prev) => ({
//         ...prev,
//         page: 1,
//       }));
//     };

//     const storageHandler = (event) => {
//       if (event.key === "abhaStatusSync") {
//         refreshPatientList();
//       }
//     };

//     window.addEventListener("focus", refreshPatientList);
//     window.addEventListener(
//       "abhaStatusUpdated",
//       refreshPatientList
//     );
//     window.addEventListener("storage", storageHandler);

//     return () => {
//       window.removeEventListener("focus", refreshPatientList);
//       window.removeEventListener(
//         "abhaStatusUpdated",
//         refreshPatientList
//       );
//       window.removeEventListener("storage", storageHandler);
//     };
//   }, [
//     abhaSyncKey,
//     fetchPatientList,
//     pageData.page_size,
//     searchText,
//   ]);

//   const handleTableChange = (pagination) => {
//     setPageData((prev) => ({
//       ...prev,
//       page: pagination.current,
//       page_size: pagination.pageSize,
//     }));
//   };

//   const handleSearch = (e) => {
//     const value = e.target.value;

//     setSearchText(value);

//     setPageData((prev) => ({
//       ...prev,
//       page: 1,
//     }));
//   };

//   const isABHAVerified = (record) => {
//     const patient = record?.patient || {};

//     const flagCandidates = [
//       record?.is_abha_verified,
//       record?.abha_verified,
//       record?.isAbhaVerified,
//       record?.abhaIsVerified,

//       record?.patient__is_abha_verified,
//       record?.patient__abha_verified,
//       record?.patient__isAbhaVerified,
//       record?.patient__abhaIsVerified,

//       patient?.is_abha_verified,
//       patient?.abha_verified,
//       patient?.isAbhaVerified,
//       patient?.abhaIsVerified,
//     ];

//     const statusCandidates = [
//       record?.abha_verification_status,
//       record?.abhaVerificationStatus,

//       record?.patient__abha_verification_status,
//       record?.patient__abhaVerificationStatus,

//       patient?.abha_verification_status,
//       patient?.abhaVerificationStatus,
//     ];

//     const explicitFlag = flagCandidates.find(
//       (value) => value !== undefined && value !== null
//     );

//     if (explicitFlag !== undefined) {
//       return Boolean(explicitFlag);
//     }

//     return statusCandidates.some(
//       (status) =>
//         typeof status === "string" &&
//         status.toLowerCase().includes("verified")
//     );
//   };

//   const getPatientName = (record) => {
//     return [
//       record?.first_name,
//       record?.middle_name,
//       record?.last_name,
//     ]
//       .filter(Boolean)
//       .join(" ");
//   };

//   const getFollowUpDate = (record) => {
//     return (
//       record?.follow_up_date ||
//       record?.followUpDate ||
//       record?.next_follow_up_date ||
//       record?.nextFollowUpDate ||
//       "09/06/2026"
//     );
//   };

//   const getReason = (record) => {
//     return (
//       record?.reason ||
//       record?.appointment_reason ||
//       record?.visit_reason ||
//       record?.reason_for_visit ||
//       "Consultation"
//     );
//   };


//   const downloadBlob = (content, fileName, mimeType) => {
//     const blob = new Blob([content], { type: mimeType });
//     const url = window.URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.href = url;
//     link.download = fileName;
//     document.body.appendChild(link);
//     link.click();
//     link.remove();
//     window.URL.revokeObjectURL(url);
//   };

//   const escapeCsvValue = (value) => {
//     if (value === null || value === undefined) return "";
//     const text = typeof value === "object" ? JSON.stringify(value) : String(value);
//     return `"${text.replace(/"/g, '""')}"`;
//   };

//   const getExportPatients = async () => {
//     const params = getSearchParams(1, Math.max(pageData.total || 0, 1));
//     const response = await axios.get("apiV1/clinic-patient/", { params });
//     return response.data?.results || [];
//   };

//   const getExportColumns = (data) => {
//     if (!data.length) return [];

//     if (exportScope === "all") {
//       return Array.from(
//         new Set(data.flatMap((item) => Object.keys(item || {})))
//       );
//     }

//     return [
//       "first_name",
//       "middle_name",
//       "last_name",
//       "gender",
//       "dob",
//       "contact",
//       "additional_contact",
//       "email",
//       "city",
//       "address",
//       "abha_verification_status",
//     ].filter((key) =>
//       data.some(
//         (item) => item && item[key] !== undefined && item[key] !== null
//       )
//     );
//   };

//   const handleCsvExport = async () => {
//     try {
//       const data = await getExportPatients();

//       if (!data.length) {
//         message.warning("No patient data available to export.");
//         return;
//       }

//       const exportColumns = getExportColumns(data);

//       const csvRows = [
//         exportColumns.map(escapeCsvValue).join(","),
//         ...data.map((patient) =>
//           exportColumns.map((column) => escapeCsvValue(patient[column])).join(",")
//         ),
//       ];

//       downloadBlob(
//         csvRows.join("\r\n"),
//         "patients.csv",
//         "text/csv;charset=utf-8;"
//       );

//       message.success("Patient data exported successfully.");
//     } catch (err) {
//       message.error(
//         err.response?.data?.message ||
//           err.response?.data?.detail ||
//           "Failed to export patient data."
//       );
//     }
//   };

//   const handlePdfExport = async () => {
//     try {
//       const data = await getExportPatients();

//       if (!data.length) {
//         message.warning("No patient data available to export.");
//         return;
//       }

//       const exportColumns = getExportColumns(data);
//       const heading = exportScope === "all"
//         ? "Patient List - All Columns"
//         : "Patient List";

//       const tableHead = exportColumns
//         .map((column) => `<th>${column.replace(/_/g, " ")}</th>`)
//         .join("");

//       const tableRows = data
//         .map(
//           (patient) =>
//             `<tr>${exportColumns
//               .map((column) => {
//                 const value = patient[column];
//                 const text =
//                   value === null || value === undefined
//                     ? ""
//                     : typeof value === "object"
//                     ? JSON.stringify(value)
//                     : String(value);
//                 return `<td>${text
//                   .replace(/&/g, "&amp;")
//                   .replace(/</g, "&lt;")
//                   .replace(/>/g, "&gt;")}</td>`;
//               })
//               .join("")}</tr>`
//         )
//         .join("");

//       const printWindow = window.open("", "_blank");

//       if (!printWindow) {
//         message.error("Please allow pop-ups to print the report.");
//         return;
//       }

//       printWindow.document.write(`
//         <!DOCTYPE html>
//         <html>
//           <head>
//             <title>${heading}</title>
//             <style>
//               body {
//                 font-family: Arial, sans-serif;
//                 padding: 24px;
//                 color: #243b53;
//               }
//               h2 {
//                 margin-bottom: 18px;
//               }
//               table {
//                 width: 100%;
//                 border-collapse: collapse;
//                 font-size: 11px;
//               }
//               th, td {
//                 border: 1px solid #d9e5ef;
//                 padding: 7px;
//                 text-align: left;
//                 vertical-align: top;
//               }
//               th {
//                 background: #f1f6fa;
//                 text-transform: uppercase;
//               }
//               @media print {
//                 body {
//                   padding: 0;
//                 }
//               }
//             </style>
//           </head>
//           <body>
//             <h2>${heading}</h2>
//             <table>
//               <thead><tr>${tableHead}</tr></thead>
//               <tbody>${tableRows}</tbody>
//             </table>
//           </body>
//         </html>
//       `);

//       printWindow.document.close();
//       printWindow.focus();
//       printWindow.print();
//       message.success("Print-ready report opened.");
//     } catch (err) {
//       message.error(
//         err.response?.data?.message ||
//           err.response?.data?.detail ||
//           "Failed to create PDF report."
//       );
//     }
//   };

//   const parseCsv = (text) => {
//     const rows = [];
//     let row = [];
//     let value = "";
//     let inQuotes = false;

//     for (let i = 0; i < text.length; i += 1) {
//       const char = text[i];
//       const next = text[i + 1];

//       if (char === '"' && inQuotes && next === '"') {
//         value += '"';
//         i += 1;
//       } else if (char === '"') {
//         inQuotes = !inQuotes;
//       } else if (char === "," && !inQuotes) {
//         row.push(value.trim());
//         value = "";
//       } else if ((char === "\n" || char === "\r") && !inQuotes) {
//         if (char === "\r" && next === "\n") i += 1;

//         row.push(value.trim());
//         value = "";

//         if (row.some((cell) => cell !== "")) {
//           rows.push(row);
//         }
//         row = [];
//       } else {
//         value += char;
//       }
//     }

//     if (value.length || row.length) {
//       row.push(value.trim());
//       if (row.some((cell) => cell !== "")) rows.push(row);
//     }

//     if (rows.length < 2) return [];

//     const headers = rows[0].map((header) =>
//       header.trim().toLowerCase().replace(/\s+/g, "_")
//     );

//     return rows.slice(1).map((values) => {
//       const record = {};
//       headers.forEach((header, index) => {
//         record[header] = values[index] ?? "";
//       });
//       return record;
//     });
//   };

//   const handleImportFileChange = (event) => {
//     const file = event.target.files?.[0];

//     if (!file) return;

//     const extension = file.name.split(".").pop()?.toLowerCase();

//     if (!["csv", "xlsx"].includes(extension)) {
//       message.error("Please select a CSV or XLSX file.");
//       event.target.value = "";
//       return;
//     }

//     setSelectedImportFile(file);
//   };

//   const handleImport = async () => {
//     if (!selectedImportFile) {
//       message.warning("Please select a CSV file first.");
//       return;
//     }

//     const extension = selectedImportFile.name
//       .split(".")
//       .pop()
//       ?.toLowerCase();

//     if (extension === "xlsx") {
//       message.info(
//         "XLSX file selected. Please use CSV for direct browser import, or connect your XLSX import endpoint."
//       );
//       return;
//     }

//     setImporting(true);

//     try {
//       const text = await selectedImportFile.text();
//       const records = parseCsv(text);

//       if (!records.length) {
//         message.error("The CSV file does not contain patient records.");
//         return;
//       }

//       let successCount = 0;

//       for (const record of records) {
//         const formData = new FormData();

//         Object.entries(record).forEach(([key, value]) => {
//           if (value !== undefined && value !== null && value !== "") {
//             formData.append(key, value);
//           }
//         });

//         try {
//           await axios.post("apiV1/clinic-patient/", formData);
//           successCount += 1;
//         } catch (rowError) {
//           console.error("Failed to import patient row:", record, rowError);
//         }
//       }

//       if (successCount > 0) {
//         message.success(
//           `${successCount} patient${successCount > 1 ? "s" : ""} imported successfully.`
//         );

//         const params = getSearchParams(
//           pageData.page,
//           pageData.page_size
//         );
//         await fetchPatientList(params);

//         setSelectedImportFile(null);
//       } else {
//         message.error("No patient records could be imported.");
//       }
//     } catch (err) {
//       message.error(
//         err.response?.data?.message ||
//           err.response?.data?.detail ||
//           "Failed to import patient data."
//       );
//     } finally {
//       setImporting(false);
//     }
//   };

//   const columns = [
//     {
//       title: "PATIENT NAME",
//       key: "patient_name",
//       width: 270,
//       render: (_, record) => {
//         const name = getPatientName(record);
//         const gender = record?.gender || "N/A";
//         const age = getAgeFromDOB(record);

//         return (
//           <div className="patient-name-wrapper">
//             <Avatar
//               size={38}
//               src={record?.avatar}
//               className="patient-avatar"
//             >
//               {name?.charAt(0)?.toUpperCase()}
//             </Avatar>

//             <div className="patient-details">
//               <div className="patient-name-row">
//                 <Text className="patient-name">
//                   {name || "N/A"}
//                 </Text>
//               </div>

//               <div className="patient-basic-info">
//                 <span>{gender}</span>
//                 <span>{age} Yrs</span>
//               </div>
//             </div>
//           </div>
//         );
//       },
//     },

//     {
//       title: "FOLLOW UP DATE",
//       key: "follow_up_date",
//       width: 180,
//       render: (_, record) => (
//         <Text className="table-text">
//           {getFollowUpDate(record)}
//         </Text>
//       ),
//     },

//     {
//       title: "REASON",
//       key: "reason",
//       width: 230,
//       render: (_, record) => (
//         <Text className="table-text">
//           {getReason(record)}
//         </Text>
//       ),
//     },

//     {
//       title: "STATUS",
//       key: "status",
//       width: 190,
//       render: (_, record) => {
//         const verified = isABHAVerified(record);

//         return verified ? (
//           <Tag
//             className="abha-status-tag verified"
//             icon={<CheckOutlined />}
//           >
//             ABHA Verified
//           </Tag>
//         ) : (
//           <Tag
//             className="abha-status-tag not-verified"
//             icon={<StopOutlined />}
//           >
//             Not Verified
//           </Tag>
//         );
//       },
//     },

//     {
//       title: "ACTION",
//       key: "action",
//       width: 180,
//       render: (_, record) => (
//         <Space size={8} className="action-buttons">
//           <Button
//             className="patient-action-btn"
//             icon={<EditOutlined />}
//             onClick={() => {
//               setPatientModal({
//                 show: true,
//                 patient: record?.id,
//                   abhaVerified: isABHAVerified(record),
//               });
//             }}
//           >
//             Edit
//           </Button>

//           <Button
//             className="patient-action-btn"
//             icon={<FileTextOutlined />}
//             onClick={() => {
//               navigate(
//                 "/patient-electronic-health-record",
//                 {
//                   state: {
//                     patient: record,
//                   },
//                 }
//               );
//             }}
//           >
//             EHR
//           </Button>
//         </Space>
//       ),
//     },
//   ];

//   if (error) {
//     return (
//       <div className="patient-list-error">
//         <Alert
//           message="Error"
//           description={error}
//           type="error"
//           showIcon
//         />
//       </div>
//     );
//   }

//   return (
//     <div className="patient-list-page">
//       <div className="patient-list-container">
//         <div className="patient-header-card">
//           <div>
//             <h1 className="patient-page-title">
//               Patient List
//             </h1>

//             <p className="patient-page-subtitle">
//               Track all patient
//             </p>
//           </div>

//           <Button
//             type="primary"
//             className="add-patient-button"
//             icon={<PlusOutlined />}
//             iconPosition="end"
//             onClick={() => {
//               setPatientModal({
//                 show: true,
//                 patient: null,
//                 abhaVerified: false,
//               });
//             }}
//           >
//             Add Patient
//           </Button>
//         </div>

//         <div className="patient-table-card">
//           <div className="patient-table-toolbar">
//             <Input
//               className="patient-search-input"
//               placeholder="Search by contact or patient name"
//               prefix={<SearchOutlined />}
//               value={searchText}
//               allowClear
//               onChange={handleSearch}
//             />

//            <Button
//   className="import-export-button"
//   icon={<CloudUploadOutlined />}
//   onClick={() => setShowImportExportModal(true)}
// >
//   Import / Export
// </Button>
//           </div>

//           <Table
//             className="patient-table"
//             columns={columns}
//             dataSource={patients}
//             rowKey={(record) => record.id}
//             loading={loading}
//             scroll={{ x: 900 }}
//             pagination={{
//               current: pageData.page,
//               pageSize: pageData.page_size,
//               total: pageData.total,
//               showSizeChanger: true,
//               showTotal: (total, range) =>
//                 `${range[0]}-${range[1]} of ${total}`,
//             }}
//             onChange={handleTableChange}
//           />
//         </div>
//       </div>

//       <Modal
//         open={showImportExportModal}
//         onCancel={() => {
//           setShowImportExportModal(false);
//           setSelectedImportFile(null);
//         }}
//         footer={null}
//         width={540}
//         centered
//         className="import-export-modal"
//         title={null}
//       >
//         <div className="import-export-single-card">
//           <div className="import-export-card-header">
//             <span>
//               {importExportMode === "import"
//                 ? "Import Patient Data"
//                 : "Select Export Scope"}
//             </span>

//             <button
//               type="button"
//               className="import-export-close"
//               onClick={() => {
//                 setShowImportExportModal(false);
//                 setSelectedImportFile(null);
//               }}
//             >
//               ×
//             </button>
//           </div>

//           <div className="import-export-tabs">
//             <button
//               type="button"
//               className={`import-export-tab ${
//                 importExportMode === "import" ? "active" : ""
//               }`}
//               onClick={() => setImportExportMode("import")}
//             >
//              <UploadOutlined />
// Import
//             </button>

//             <button
//               type="button"
//               className={`import-export-tab ${
//                 importExportMode === "export" ? "active" : ""
//               }`}
//               onClick={() => setImportExportMode("export")}
//             >
//               <UploadOutlined />
//               Export
//             </button>
//           </div>

//           {importExportMode === "import" ? (
//             <>
//               <label
//                 htmlFor="patient-import-file"
//                 className="import-upload-box"
//               >
//                 <FolderOpenOutlined className="upload-folder-icon" />

//                 <div className="upload-main-text">
//                   {selectedImportFile
//                     ? selectedImportFile.name
//                     : "Click or drag files to upload here"}
//                 </div>

//                 <div className="upload-sub-text">
//                   Supported file formats .csv & .xlsx
//                 </div>

//                 <input
//                   id="patient-import-file"
//                   type="file"
//                   accept=".csv,.xlsx"
//                   onChange={handleImportFileChange}
//                   style={{ display: "none" }}
//                 />
//               </label>

//               <button
//                 type="button"
//                 className="import-export-download-btn"
//                 onClick={handleImport}
//                 disabled={importing}
//               >
//                 <DownloadOutlined />
//                 {importing ? "Importing..." : "Import"}
//               </button>
//             </>
//           ) : (
//             <>
//               <div className="export-options">
//                 <div className="export-title">What to export</div>

//                 <label className="export-radio">
//                   <input
//                     type="radio"
//                     name="exportScope"
//                     value="csv"
//                     checked={exportScope === "csv"}
//                     onChange={(e) => setExportScope(e.target.value)}
//                   />
//                   <span>CSV (Excel compatible)</span>
//                 </label>

//                 <label className="export-radio">
//                   <input
//                     type="radio"
//                     name="exportScope"
//                     value="pdf"
//                     checked={exportScope === "pdf"}
//                     onChange={(e) => setExportScope(e.target.value)}
//                   />
//                   <span>PDF (Print-ready Report)</span>
//                 </label>

//                 <label className="export-radio">
//                   <input
//                     type="radio"
//                     name="exportScope"
//                     value="all"
//                     checked={exportScope === "all"}
//                     onChange={(e) => setExportScope(e.target.value)}
//                   />
//                   <span>All columns (CSV)</span>
//                 </label>
//               </div>

//               <button
//                 type="button"
//                 className="import-export-download-btn"
//                 onClick={() => {
//                   if (exportScope === "pdf") {
//                     handlePdfExport();
//                   } else {
//                     handleCsvExport();
//                   }
//                 }}
//               >
//                 <DownloadOutlined />
//                 Download
//               </button>
//             </>
//           )}
//         </div>
//       </Modal>

//    <EditPatientModal
//   open={patientModal.show}
//   onClose={() => {
//     setPatientModal({
//       show: false,
//       patient: null,
//       abhaVerified: false,
//     });
//   }}
//   successCallBack={() => {
//     const params = getSearchParams(
//       pageData.page,
//       pageData.page_size
//     );

//     fetchPatientList(params);
//   }}
//   patient={patientModal.patient}
//   abhaVerified={patientModal.abhaVerified}
// />
//     </div>
//   );
// };

// export default PatientList;





import React, { useEffect, useState, useCallback } from "react";
import {
  Table,
  Avatar,
  Typography,
  Alert,
  Input,
  Button,
  Tag,
  Space,
  Modal,
  message,
} from "antd";
import axios from "axios";
import {
  SearchOutlined,
  EditOutlined,
  FileTextOutlined,
  PlusOutlined,
  CloudUploadOutlined,
  CheckOutlined,
  StopOutlined,
  DownloadOutlined,
  UploadOutlined,
  FolderOpenOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import EditPatientModal from "../../component/EditPatientModal";
import calculateAge from "../../utils/calculateAge";
import "./index.css";

const { Text } = Typography;

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchText, setSearchText] = useState("");
  const [showImportExportModal, setShowImportExportModal] = useState(false);
const [exportScope, setExportScope] = useState("csv");
  const [importExportMode, setImportExportMode] = useState("import");
  const [selectedImportFile, setSelectedImportFile] = useState(null);
  const [importing, setImporting] = useState(false);

  const [abhaSyncKey, setAbhaSyncKey] = useState(
    () => localStorage.getItem("abhaStatusSync") || ""
  );

  const navigate = useNavigate();

  const [pageData, setPageData] = useState({
    page: 1,
    page_size: 10,
    total: 0,
  });

  const [patientModal, setPatientModal] = useState({
    show: false,
    patient: null,
  });

  const getAgeFromDOB = (record) => {
    if (!record) return "N/A";

    if (record.dob) {
      return calculateAge(record.dob);
    }

    if (record.age) {
      return calculateAge(record.age);
    }

    return "N/A";
  };

  const fetchPatientList = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get("apiV1/clinic-patient/", {
        params,
      });

      setPatients(response.data?.results || []);

      setPageData((prev) => ({
        ...prev,
        total: response.data?.count || 0,
      }));
    } catch (err) {
      setPatients([]);

      setError(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Failed to fetch patient data"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const getSearchParams = useCallback(
    (page = 1, pageSize = pageData.page_size) => {
      const value = searchText.trim();

      const isContact = /^\d{10}$/.test(value);

      return {
        page,
        page_size: pageSize,
        contact: isContact ? value : null,
        search: !isContact && value ? value : "",
      };
    },
    [searchText, pageData.page_size]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      const value = searchText.trim();

      const isContact = /^\d{10}$/.test(value);

      fetchPatientList({
        page: 1,
        page_size: pageData.page_size,
        contact: isContact ? value : null,
        search: !isContact && value ? value : "",
      });

      setPageData((prev) => {
        if (prev.page === 1) {
          return prev;
        }

        return {
          ...prev,
          page: 1,
        };
      });
    }, 400);

    return () => {
      clearTimeout(timer);
    };
  }, [searchText, pageData.page_size, fetchPatientList]);

  useEffect(() => {
    if (pageData.page === 1) {
      return;
    }

    const params = getSearchParams(
      pageData.page,
      pageData.page_size
    );

    fetchPatientList(params);
  }, [
    pageData.page,
    pageData.page_size,
    fetchPatientList,
    getSearchParams,
  ]);

  useEffect(() => {
    const refreshPatientList = () => {
      const newKey =
        localStorage.getItem("abhaStatusSync") || "";

      if (!newKey || newKey === abhaSyncKey) {
        return;
      }

      setAbhaSyncKey(newKey);

      const value = searchText.trim();
      const isContact = /^\d{10}$/.test(value);

      fetchPatientList({
        page: 1,
        page_size: pageData.page_size,
        contact: isContact ? value : null,
        search: !isContact && value ? value : "",
      });

      setPageData((prev) => ({
        ...prev,
        page: 1,
      }));
    };

    const storageHandler = (event) => {
      if (event.key === "abhaStatusSync") {
        refreshPatientList();
      }
    };

    window.addEventListener(
      "abhaStatusUpdated",
      refreshPatientList
    );
    window.addEventListener("storage", storageHandler);

    return () => {
      window.removeEventListener(
        "abhaStatusUpdated",
        refreshPatientList
      );
      window.removeEventListener("storage", storageHandler);
    };
  }, [
    abhaSyncKey,
    fetchPatientList,
    pageData.page_size,
    searchText,
  ]);

  const handleTableChange = (pagination) => {
    setPageData((prev) => ({
      ...prev,
      page: pagination.current,
      page_size: pagination.pageSize,
    }));
  };

  const handleSearch = (e) => {
    const value = e.target.value;

    setSearchText(value);

    setPageData((prev) => ({
      ...prev,
      page: 1,
    }));
  };

  const isABHAVerified = (record) => {
    const patient = record?.patient || {};

    const flagCandidates = [
      record?.is_abha_verified,
      record?.abha_verified,
      record?.isAbhaVerified,
      record?.abhaIsVerified,

      record?.patient__is_abha_verified,
      record?.patient__abha_verified,
      record?.patient__isAbhaVerified,
      record?.patient__abhaIsVerified,

      patient?.is_abha_verified,
      patient?.abha_verified,
      patient?.isAbhaVerified,
      patient?.abhaIsVerified,
    ];

    const statusCandidates = [
      record?.abha_verification_status,
      record?.abhaVerificationStatus,

      record?.patient__abha_verification_status,
      record?.patient__abhaVerificationStatus,

      patient?.abha_verification_status,
      patient?.abhaVerificationStatus,
    ];

    const explicitFlag = flagCandidates.find(
      (value) => value !== undefined && value !== null
    );

    if (explicitFlag !== undefined) {
      return Boolean(explicitFlag);
    }

    return statusCandidates.some(
      (status) =>
        typeof status === "string" &&
        status.toLowerCase().includes("verified")
    );
  };

  const getPatientName = (record) => {
    return [
      record?.first_name,
      record?.middle_name,
      record?.last_name,
    ]
      .filter(Boolean)
      .join(" ");
  };

  const getFollowUpDate = (record) => {
    return (
      record?.follow_up_date ||
      record?.followUpDate ||
      record?.next_follow_up_date ||
      record?.nextFollowUpDate ||
      "09/06/2026"
    );
  };

  const getReason = (record) => {
    return (
      record?.reason ||
      record?.appointment_reason ||
      record?.visit_reason ||
      record?.reason_for_visit ||
      "Consultation"
    );
  };


  const downloadBlob = (content, fileName, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const escapeCsvValue = (value) => {
    if (value === null || value === undefined) return "";
    const text = typeof value === "object" ? JSON.stringify(value) : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };

  const getExportPatients = async () => {
    const params = getSearchParams(1, Math.max(pageData.total || 0, 1));
    const response = await axios.get("apiV1/clinic-patient/", { params });
    return response.data?.results || [];
  };

  const getExportColumns = (data) => {
    if (!data.length) return [];

    if (exportScope === "all") {
      return Array.from(
        new Set(data.flatMap((item) => Object.keys(item || {})))
      );
    }

    return [
      "first_name",
      "middle_name",
      "last_name",
       "old_uhid",
      "gender",
      "dob",
      "contact",
      "additional_contact",
      "email",
      "city",
      "address",
      "abha_verification_status",
    ].filter((key) =>
      data.some(
        (item) => item && item[key] !== undefined && item[key] !== null
      )
    );
  };

const handleDownloadSampleSheet = () => {
 const sampleHeaders = [
  "first_name",
  "middle_name",
  "last_name",
  "old_uhid",
  "gender",
  "dob",
  "contact",
  "additional_contact",
  "email",
  "city",
  "address",
  "abha_verification_status",
];

 const sampleRow = [
  "KAVITA",
  "",
  "PATIL",
  "OLDUHID123",
  "Female",
  "1980-01-01",
  "9657154079",
  "",
  "",
  "Nashik",
  "Nashik",
  "",
];

  const csvContent = [
    sampleHeaders.map(escapeCsvValue).join(","),
    sampleRow.map(escapeCsvValue).join(","),
  ].join("\r\n");

  downloadBlob(
    csvContent,
    "patient_import_sample.csv",
    "text/csv;charset=utf-8;"
  );

  message.success("Sample sheet downloaded successfully.");
};


  const handleCsvExport = async () => {
    try {
      const data = await getExportPatients();

      if (!data.length) {
        message.warning("No patient data available to export.");
        return;
      }

      const exportColumns = getExportColumns(data);

      const csvRows = [
        exportColumns.map(escapeCsvValue).join(","),
        ...data.map((patient) =>
          exportColumns.map((column) => escapeCsvValue(patient[column])).join(",")
        ),
      ];

      downloadBlob(
        csvRows.join("\r\n"),
        "patients.csv",
        "text/csv;charset=utf-8;"
      );

      message.success("Patient data exported successfully.");
    } catch (err) {
      message.error(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Failed to export patient data."
      );
    }
  };

  const handlePdfExport = async () => {
    try {
      const data = await getExportPatients();

      if (!data.length) {
        message.warning("No patient data available to export.");
        return;
      }

      const exportColumns = getExportColumns(data);
      const heading = exportScope === "all"
        ? "Patient List - All Columns"
        : "Patient List";

      const tableHead = exportColumns
        .map((column) => `<th>${column.replace(/_/g, " ")}</th>`)
        .join("");

      const tableRows = data
        .map(
          (patient) =>
            `<tr>${exportColumns
              .map((column) => {
                const value = patient[column];
                const text =
                  value === null || value === undefined
                    ? ""
                    : typeof value === "object"
                    ? JSON.stringify(value)
                    : String(value);
                return `<td>${text
                  .replace(/&/g, "&amp;")
                  .replace(/</g, "&lt;")
                  .replace(/>/g, "&gt;")}</td>`;
              })
              .join("")}</tr>`
        )
        .join("");

      const printWindow = window.open("", "_blank");

      if (!printWindow) {
        message.error("Please allow pop-ups to print the report.");
        return;
      }

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${heading}</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 24px;
                color: #243b53;
              }
              h2 {
                margin-bottom: 18px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                font-size: 11px;
              }
              th, td {
                border: 1px solid #d9e5ef;
                padding: 7px;
                text-align: left;
                vertical-align: top;
              }
              th {
                background: #f1f6fa;
                text-transform: uppercase;
              }
              @media print {
                body {
                  padding: 0;
                }
              }
            </style>
          </head>
          <body>
            <h2>${heading}</h2>
            <table>
              <thead><tr>${tableHead}</tr></thead>
              <tbody>${tableRows}</tbody>
            </table>
          </body>
        </html>
      `);

      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      message.success("Print-ready report opened.");
    } catch (err) {
      message.error(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Failed to create PDF report."
      );
    }
  };

  const parseCsv = (text) => {
    const rows = [];
    let row = [];
    let value = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      const next = text[i + 1];

      if (char === '"' && inQuotes && next === '"') {
        value += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        row.push(value.trim());
        value = "";
      } else if ((char === "\n" || char === "\r") && !inQuotes) {
        if (char === "\r" && next === "\n") i += 1;

        row.push(value.trim());
        value = "";

        if (row.some((cell) => cell !== "")) {
          rows.push(row);
        }
        row = [];
      } else {
        value += char;
      }
    }

    if (value.length || row.length) {
      row.push(value.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
    }

    if (rows.length < 2) return [];

    const headers = rows[0].map((header) =>
      header.trim().toLowerCase().replace(/\s+/g, "_")
    );

    return rows.slice(1).map((values) => {
      const record = {};
      headers.forEach((header, index) => {
        record[header] = values[index] ?? "";
      });
      return record;
    });
  };

  const handleImportFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["csv", "xlsx"].includes(extension)) {
      message.error("Please select a CSV or XLSX file.");
      event.target.value = "";
      return;
    }

    setSelectedImportFile(file);
  };

  const handleImport = async () => {
    if (!selectedImportFile) {
      message.warning("Please select a CSV file first.");
      return;
    }

    const extension = selectedImportFile.name
      .split(".")
      .pop()
      ?.toLowerCase();

    if (extension === "xlsx") {
      message.info(
        "XLSX file selected. Please use CSV for direct browser import, or connect your XLSX import endpoint."
      );
      return;
    }

    setImporting(true);

    try {
      const text = await selectedImportFile.text();
      const records = parseCsv(text);

      if (!records.length) {
        message.error("The CSV file does not contain patient records.");
        return;
      }

      let successCount = 0;

      for (const record of records) {
        const formData = new FormData();

        Object.entries(record).forEach(([key, value]) => {
          let cleanVal = value;
          if (key === "contact") {
            const digits = String(value).replace(/\D/g, "");
            cleanVal = digits.length >= 7 ? digits : null;
          }
          if (cleanVal !== undefined && cleanVal !== null && cleanVal !== "") {
            formData.append(key, cleanVal);
          }
        });

        try {
          await axios.post("apiV1/clinic-patient/", formData);
          successCount += 1;
        } catch (rowError) {
          console.error("Failed to import patient row:", record, rowError);
        }
      }

      if (successCount > 0) {
        message.success(
          `${successCount} patient${successCount > 1 ? "s" : ""} imported successfully.`
        );

        const params = getSearchParams(
          pageData.page,
          pageData.page_size
        );
        await fetchPatientList(params);

        setSelectedImportFile(null);
      } else {
        message.error("No patient records could be imported.");
      }
    } catch (err) {
      message.error(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Failed to import patient data."
      );
    } finally {
      setImporting(false);
    }
  };

  const columns = [
    {
      title: "PATIENT NAME",
      key: "patient_name",
      width: 270,
      render: (_, record) => {
        const name = getPatientName(record);
        const gender = record?.gender || "N/A";
        const age = getAgeFromDOB(record);

        return (
          <div className="patient-name-wrapper">
            <Avatar
              size={38}
              src={record?.avatar}
              className="patient-avatar"
            >
              {name?.charAt(0)?.toUpperCase()}
            </Avatar>

            <div className="patient-details">
              <div className="patient-name-row">
                <Text className="patient-name">
                  {name || "N/A"}
                </Text>
              </div>

              <div className="patient-basic-info">
                <span>{gender}</span>
                <span>{age} Yrs</span>
              </div>
            </div>
          </div>
        );
      },
    },

    {
      title: "FOLLOW UP DATE",
      key: "follow_up_date",
      width: 180,
      render: (_, record) => (
        <Text className="table-text">
          {getFollowUpDate(record)}
        </Text>
      ),
    },

    {
      title: "REASON",
      key: "reason",
      width: 230,
      render: (_, record) => (
        <Text className="table-text">
          {getReason(record)}
        </Text>
      ),
    },

    {
      title: "STATUS",
      key: "status",
      width: 190,
      render: (_, record) => {
        const verified = isABHAVerified(record);

        return verified ? (
          <Tag
            className="abha-status-tag verified"
            icon={<CheckOutlined />}
          >
            ABHA Verified
          </Tag>
        ) : (
          <Tag
            className="abha-status-tag not-verified"
            icon={<StopOutlined />}
          >
            Not Verified
          </Tag>
        );
      },
    },

    {
      title: "ACTION",
      key: "action",
      width: 180,
      render: (_, record) => (
        <Space size={8} className="action-buttons">
          <Button
            className="patient-action-btn"
            icon={<EditOutlined />}
            onClick={() => {
              setPatientModal({
                show: true,
                patient: record?.id,
                  abhaVerified: isABHAVerified(record),
              });
            }}
          >
            Edit
          </Button>

          <Button
            className="patient-action-btn"
            icon={<FileTextOutlined />}
            onClick={() => {
              navigate(
                "/patient-electronic-health-record",
                {
                  state: {
                    patient: record,
                  },
                }
              );
            }}
          >
            EHR
          </Button>
        </Space>
      ),
    },
  ];

  if (error) {
    return (
      <div className="patient-list-error">
        <Alert
          message="Error"
          description={error}
          type="error"
          showIcon
        />
      </div>
    );
  }

  return (
    <div className="patient-list-page">
      <div className="patient-list-container">
        <div className="patient-header-card">
          <div>
            <h1 className="patient-page-title">
              Patient List
            </h1>

            <p className="patient-page-subtitle">
              Track all patient
            </p>
          </div>

          <Button
            type="primary"
            className="add-patient-button"
            icon={<PlusOutlined />}
            iconPosition="end"
            onClick={() => {
              setPatientModal({
                show: true,
                patient: null,
                abhaVerified: false,
              });
            }}
          >
            Add Patient
          </Button>
        </div>

        <div className="patient-table-card">
          <div className="patient-table-toolbar">
            <Input
              className="patient-search-input"
              placeholder="Search by contact or patient name"
              prefix={<SearchOutlined />}
              value={searchText}
              allowClear
              onChange={handleSearch}
            />

           <Button
  className="import-export-button"
  icon={<CloudUploadOutlined />}
  onClick={() => setShowImportExportModal(true)}
>
  Import / Export
</Button>
          </div>

          <Table
            className="patient-table"
            columns={columns}
            dataSource={patients}
            rowKey={(record) => record.id}
            loading={loading}
            scroll={{ x: 900 }}
            pagination={{
              current: pageData.page,
              pageSize: pageData.page_size,
              total: pageData.total,
              showSizeChanger: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total}`,
            }}
            onChange={handleTableChange}
          />
        </div>
      </div>

      <Modal
        open={showImportExportModal}
        onCancel={() => {
          setShowImportExportModal(false);
          setSelectedImportFile(null);
        }}
        footer={null}
        width={540}
        centered
        className="import-export-modal"
        title={null}
      >
        <div className="import-export-single-card">
          <div className="import-export-card-header">
            <span>
              {importExportMode === "import"
                ? "Import Patient Data"
                : "Select Export Scope"}
            </span>

            <button
              type="button"
              className="import-export-close"
              onClick={() => {
                setShowImportExportModal(false);
                setSelectedImportFile(null);
              }}
            >
              ×
            </button>
          </div>

          <div className="import-export-tabs">
            <button
              type="button"
              className={`import-export-tab ${
                importExportMode === "import" ? "active" : ""
              }`}
              onClick={() => setImportExportMode("import")}
            >
             <UploadOutlined />
Import
            </button>

            <button
              type="button"
              className={`import-export-tab ${
                importExportMode === "export" ? "active" : ""
              }`}
              onClick={() => setImportExportMode("export")}
            >
              <UploadOutlined />
              Export
            </button>
          </div>

          {importExportMode === "import" ? (
            <>
              <label
                htmlFor="patient-import-file"
                className="import-upload-box"
              >
                <FolderOpenOutlined className="upload-folder-icon" />

                <div className="upload-main-text">
                  {selectedImportFile
                    ? selectedImportFile.name
                    : "Click or drag files to upload here"}
                </div>

                <div className="upload-sub-text">
                  Supported file formats .csv & .xlsx
                </div>

                <input
                  id="patient-import-file"
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleImportFileChange}
                  style={{ display: "none" }}
                />
              </label>

             <div className="import-buttons-wrapper">
  <button
    type="button"
    className="sample-sheet-btn"
    onClick={handleDownloadSampleSheet}
  >
    <DownloadOutlined />
    Download Sample Sheet
  </button>

  <button
    type="button"
    className="import-export-download-btn"
    onClick={handleImport}
    disabled={importing}
  >
    <UploadOutlined />
    {importing ? "Importing..." : "Import"}
  </button>
</div>
            </>
          ) : (
            <>
              <div className="export-options">
                <div className="export-title">What to export</div>

                <label className="export-radio">
                  <input
                    type="radio"
                    name="exportScope"
                    value="csv"
                    checked={exportScope === "csv"}
                    onChange={(e) => setExportScope(e.target.value)}
                  />
                  <span>CSV (Excel compatible)</span>
                </label>

                <label className="export-radio">
                  <input
                    type="radio"
                    name="exportScope"
                    value="pdf"
                    checked={exportScope === "pdf"}
                    onChange={(e) => setExportScope(e.target.value)}
                  />
                  <span>PDF (Print-ready Report)</span>
                </label>

                <label className="export-radio">
                  <input
                    type="radio"
                    name="exportScope"
                    value="all"
                    checked={exportScope === "all"}
                    onChange={(e) => setExportScope(e.target.value)}
                  />
                  <span>All columns (CSV)</span>
                </label>
              </div>

              <button
                type="button"
                className="import-export-download-btn"
                onClick={() => {
                  if (exportScope === "pdf") {
                    handlePdfExport();
                  } else {
                    handleCsvExport();
                  }
                }}
              >
                <DownloadOutlined />
                Download
              </button>
            </>
          )}
        </div>
      </Modal>

   <EditPatientModal
  open={patientModal.show}
  onClose={() => {
    setPatientModal({
      show: false,
      patient: null,
      abhaVerified: false,
    });
  }}
  successCallBack={() => {
    const params = getSearchParams(
      pageData.page,
      pageData.page_size
    );

    fetchPatientList(params);
  }}
  patient={patientModal.patient}
  abhaVerified={patientModal.abhaVerified}
/>
    </div>
  );
};

export default PatientList;



