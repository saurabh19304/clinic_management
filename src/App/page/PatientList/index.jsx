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
import { useDispatch, useSelector } from "react-redux";
import {
  setPatientListCache,
  invalidatePatientListCache,
} from "../../redux/features/patientListSlice";
import { scorePatientMatch } from "../../utils/patientSearchUtils";
import EditPatientModal from "../../component/EditPatientModal";
import calculateAge from "../../utils/calculateAge";
import "./index.css";

const { Text } = Typography;

const PatientList = () => {
  const dispatch = useDispatch();
  const reduxPatientList = useSelector((state) => state.patientList);

  const initialPatients = reduxPatientList?.patients || [];
  const initialPageData = reduxPatientList?.pageData || {
    page: 1,
    page_size: 10,
    total: 0,
  };
  const isCacheFresh = Boolean(
    reduxPatientList?.lastFetched &&
    Date.now() - reduxPatientList.lastFetched < 60000 &&
    initialPatients.length > 0
  );

  const [patients, setPatients] = useState(initialPatients);
  const [loading, setLoading] = useState(!isCacheFresh && initialPatients.length === 0);
  const [error, setError] = useState(null);

  const [searchText, setSearchText] = useState(reduxPatientList?.searchText || "");
  const [showImportExportModal, setShowImportExportModal] = useState(false);
const [exportScope, setExportScope] = useState("csv");
  const [importExportMode, setImportExportMode] = useState("import");
  const [selectedImportFile, setSelectedImportFile] = useState(null);
  const [importing, setImporting] = useState(false);

  const [abhaSyncKey, setAbhaSyncKey] = useState(
    () => localStorage.getItem("abhaStatusSync") || ""
  );

  const navigate = useNavigate();

  const [pageData, setPageData] = useState(initialPageData);
  const initialMountRef = React.useRef(true);
  const patientsCountRef = React.useRef(patients.length);
  patientsCountRef.current = patients.length;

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

  const fetchPatientList = useCallback(async (params = {}, force = false) => {
    const paramKey = JSON.stringify(params);

    // If cache is fresh and not forced, reuse cached data immediately
    if (
      !force &&
      reduxPatientList?.cacheKey === paramKey &&
      reduxPatientList?.lastFetched &&
      Date.now() - reduxPatientList.lastFetched < 60000 &&
      reduxPatientList.patients.length > 0
    ) {
      setPatients(reduxPatientList.patients);
      setPageData((prev) => ({
        ...prev,
        page: params.page || prev.page,
        total: reduxPatientList.pageData.total,
      }));
      setLoading(false);
      return;
    }

    // Only show full loading spinner if we don't have patients yet (SWR pattern)
    if (patientsCountRef.current === 0) {
      setLoading(true);
    }
    setError(null);

    try {
      const searchStr = params.search ? String(params.search).trim() : "";
      const contactStr = params.contact ? String(params.contact).trim() : "";

      let fetchedPatients = [];
      let totalCount = 0;

      if (searchStr || contactStr) {
        // Elastic search queries: search by full query, individual tokens, and prefixes (to catch spelling mistakes)
        const queryPromises = [
          axios.get("apiV1/clinic-patient/", { params }).catch(() => ({ data: { results: [], count: 0 } })),
        ];

        if (searchStr) {
          const tokens = searchStr.split(/\s+/).filter((t) => t.length >= 2);
          if (tokens.length > 1) {
            tokens.forEach((tok) => {
              const tokenParams = { ...params, search: tok };
              queryPromises.push(
                axios.get("apiV1/clinic-patient/", { params: tokenParams }).catch(() => ({ data: { results: [] } }))
              );
            });
          }
          // Query prefixes (first 3 chars) to catch typos on backend like "rakash" -> "rak", "nadre" -> "nad"
          tokens.forEach((tok) => {
            if (tok.length >= 4) {
              const prefix = tok.slice(0, 3);
              const prefixParams = { ...params, search: prefix };
              queryPromises.push(
                axios.get("apiV1/clinic-patient/", { params: prefixParams }).catch(() => ({ data: { results: [] } }))
              );
            }
          });
        }

        const responses = await Promise.all(queryPromises);
        const patientMap = new Map();

        responses.forEach((res) => {
          const list = res?.data?.results || [];
          if ((res?.data?.count || 0) > totalCount) {
            totalCount = res.data.count;
          }
          list.forEach((p) => {
            const pId = p?.id || p?.patient?.id;
            if (pId && !patientMap.has(pId)) {
              patientMap.set(pId, p);
            }
          });
        });

        fetchedPatients = Array.from(patientMap.values());
        const queryForScore = searchStr || contactStr;

        if (queryForScore) {
          fetchedPatients.forEach((p) => {
            p._matchScore = scorePatientMatch(p, queryForScore);
          });
          if (searchStr) {
            fetchedPatients = fetchedPatients.filter((p) => (p._matchScore || 0) > 15);
          }
          fetchedPatients.sort((a, b) => (b._matchScore || 0) - (a._matchScore || 0));
        }

        totalCount = Math.max(totalCount, fetchedPatients.length);
      } else {
        const response = await axios.get("apiV1/clinic-patient/", {
          params,
        });
        fetchedPatients = response.data?.results || [];
        totalCount = response.data?.count || 0;
      }

      setPatients(fetchedPatients);

      setPageData((prev) => ({
        ...prev,
        page: params.page || prev.page,
        page_size: params.page_size || prev.page_size,
        total: totalCount,
      }));

      // Cache in Redux
      dispatch(
        setPatientListCache({
          patients: fetchedPatients,
          total: totalCount,
          page: params.page || 1,
          page_size: params.page_size || 10,
          searchText: params.search || "",
          cacheKey: paramKey,
        })
      );
    } catch (err) {
      if (patientsCountRef.current === 0) {
        setPatients([]);
        setError(
          err.response?.data?.message ||
            err.response?.data?.detail ||
            "Failed to fetch patient data"
        );
      }
    } finally {
      setLoading(false);
    }
  }, [dispatch, reduxPatientList]);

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
    // If first mount and we already have fresh cached patients for this search, skip initial 400ms debounce
    if (initialMountRef.current) {
      initialMountRef.current = false;
      if (isCacheFresh && searchText === (reduxPatientList?.searchText || "")) {
        return;
      }
    }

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
  }, [searchText, pageData.page_size, fetchPatientList, isCacheFresh, reduxPatientList?.searchText]);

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
    const handlePatientOrApptCreated = () => {
      dispatch(invalidatePatientListCache());
      const params = getSearchParams(pageData.page, pageData.page_size);
      fetchPatientList(params, true);
    };
    window.addEventListener("appointment_created", handlePatientOrApptCreated);
    window.addEventListener("patient_created", handlePatientOrApptCreated);
    return () => {
      window.removeEventListener("appointment_created", handlePatientOrApptCreated);
      window.removeEventListener("patient_created", handlePatientOrApptCreated);
    };
  }, [dispatch, getSearchParams, pageData.page, pageData.page_size, fetchPatientList]);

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

        dispatch(invalidatePatientListCache());
        const params = getSearchParams(
          pageData.page,
          pageData.page_size
        );
        await fetchPatientList(params, true);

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
    dispatch(invalidatePatientListCache());
    const params = getSearchParams(
      pageData.page,
      pageData.page_size
    );

    fetchPatientList(params, true);
  }}
  patient={patientModal.patient}
  abhaVerified={patientModal.abhaVerified}
/>
    </div>
  );
};

export default PatientList;



