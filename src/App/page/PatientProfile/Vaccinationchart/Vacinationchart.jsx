import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  Table,
  Typography,
  ConfigProvider,
  Avatar,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Radio,
  DatePicker,
  message,
} from "antd";
import { Skeleton } from "antd";
import axios from "axios";
import jsPDF from "jspdf";
import html2pdf from "html2pdf.js";

import {
  CheckCircleFilled,
  ManOutlined,
  WomanOutlined,
  FilterOutlined,
  ExportOutlined,
  PrinterOutlined,
  PlusCircleOutlined,
  DownloadOutlined,
  LeftCircleOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import AddVaccinationform from "./AddVaccinationform";
import { useData } from "../../../../context/data-context";
import { Import } from "lucide-react";
import { isSame } from "../../../utils/timeProvider";
import dayjs from "dayjs";
const { Text } = Typography;

const SkeletonAvatar = Skeleton.Avatar;
const SkeletonInput = Skeleton.Input;

/**
 * ---- INITIAL DATA ----
 * Age columns and vaccine rows both start as state now, since the user
 * can extend either one at runtime ("Add Vaccination" adds a row,
 * the "+" column adds a new age/date column).
//  */
const INITIAL_AGE_COLUMNS = [
  "At Birth",
  "6 weeks",
  "10 weeks",
  "14 weeks",
  "18 weeks",
];




const INITIAL_VACCINE_DATA = [
  {
    key: "tuberculosis",
    name: "Tuberculosis",
    totalDoses: 1,
    doses: {
      "At Birth": {
        label: "TB 1",
        date: "At birth, 01 Feb 2026",
        completed: true,
        status: "vaccinated",
        brand: null,
        batch: null,
      },
    },
  },
  {
    key: "hepatitis-b",
    name: "Hepatitis B",
    totalDoses: 4,
    doses: {
      "At Birth": {
        label: "HB 1",
        date: "01 Feb 2026",
        completed: true,
        status: "vaccinated",
        brand: null,
        batch: null,
      },
      "6 weeks": {
        label: "HB 2",
        date: "15 Mar 2026",
        status: "due",
        brand: null,
        batch: null,
      },
      "10 weeks": {
        label: "HB 3",
        date: "15 Mar 2026",
        status: "due",
        brand: null,
        batch: null,
      },
      "14 weeks": {
        label: "HB 4",
        date: "07 Jun 2026",
        status: "not-started",
        brand: null,
        batch: null,
      },
    },
  },
  {
    key: "polio",
    name: "Polio",
    totalDoses: 5,
    doses: {
      "At Birth": {
        label: "OPV 0",
        date: "01 Feb 2026",
        completed: true,
        status: "vaccinated",
        brand: null,
        batch: null,
      },
      "6 weeks": {
        label: "OPV 1",
        date: "15 Mar 2026",
        status: "due",
        brand: null,
        batch: null,
      },
      "10 weeks": {
        label: "OPV 2",
        date: "15 Mar 2026",
        status: "due",
        brand: null,
        batch: null,
      },
      "14 weeks": {
        label: "OPV 3",
        date: "15 Mar 2026",
        status: "overdue",
        brand: null,
        batch: null,
      },
      "18 weeks": {
        label: "IPV 1",
        date: "07 Jun 2026",
        status: "not-started",
        brand: null,
        batch: null,
      },
    },
  },
  {
    key: "dtp",
    name: "DTP",
    totalDoses: 4,
    doses: {
      "6 weeks": {
        label: "DTP 1",
        date: "15 Mar 2026",
        completed: true,
        status: "vaccinated",
        brand: null,
        batch: null,
      },
      "10 weeks": {
        label: "DTP 2",
        date: "14 Apr 2026",
        status: "overdue",
        brand: null,
        batch: null,
      },
      "14 weeks": {
        label: "DTP 3",
        date: "14 Jun 2026",
        status: "not-started",
        brand: null,
        batch: null,
      },
      "18 weeks": {
        label: "DTP 4",
        date: "07 Jun 2026",
        status: "not-started",
        brand: null,
        batch: null,
      },
    },
  },
];

// Status -> visual style used for both the filter modal and the dose cells
const STATUS_META = {
  vaccinated: { label: "Vaccinated", bg: "#d9f7e8", text: "#16794f" },
  due: { label: "Due for next dose", bg: "#ffe7cf", text: "#c2650a" },
  overdue: { label: "Overdue", bg: "#ffd9d9", text: "#c22b2b" },
  "not-started": { label: "Not started", bg: "#dbeafe", text: "#1d4ed8" },
};

/** Small filled/hollow dot row showing dose progress, e.g. ● ○ ○ ○ */
const DoseDots = ({ total, done }) => (
  <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
    {Array.from({ length: total }).map((_, i) => (
      <span
        key={i}
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          display: "inline-block",
          background: i < done ? "#1d1378" : "#fff",
          border: `1px solid ${i < done ? "#1d1378" : "#d9d9d9"}`,
        }}
      />
    ))}
  </div>
);

/** Cell renderer for a single vaccine dose in a given age column */
const DoseCell = ({ dose, onClick }) => {
  if (!dose) return <div style={{ minHeight: 56 }} />;

  const { label, date, completed, status } = dose;
  const meta = STATUS_META[status] || {};

  return (
    <div
      onClick={onClick}
      style={{
        background: completed ? "#d9f7e8" : meta.bg || "transparent",
        margin: -12,
        padding: 12,
        minHeight: 56,
        position: "relative",
        borderRadius: 4,
        cursor: "pointer",
      }}
      title="Click to update this dose"
    >
      {completed && (
        <CheckCircleFilled
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            color: "#22c55e",
            fontSize: 16,
          }}
        />
      )}
      <Text strong style={{ display: "block", fontSize: 14 }}>
        {label}
      </Text>
      {date && (
        <Text type="secondary" style={{ fontSize: 12 }}>
          {date}
        </Text>
      )}
    </div>
  );
};

/** Header cell for the trailing "+" column that lets the user add a new age/date column */
const AddDateHeaderCell = ({ onAddDate }) => (
  <div
    onClick={onAddDate}
    style={{
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
    title="Add Date"
  >
    <PlusCircleOutlined style={{ fontSize: 18, color: "#1d1378" }} />
  </div>
);

/** Patient info header — avatar, name, gender/age, doctor, and action buttons */
const getInitials = (fullName = "") =>
  fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

const PatientInfoHeader = ({
  patientName = "Navinkumar waghmare",
  patientdata,
  gender = "Male",
  age = 22,
  doctorName = "Dr. Yash Chopra",
  onFilter,
  onSaveDraft,
  onPrintPreview,
  onDownload,
  downloading,
}) => {
  const isMale = gender?.toLowerCase() === "male";
 const navigate =  useNavigate()

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "#fff",
        borderRadius: 16,
        padding: "14px 20px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        marginBottom: 16,
        flexWrap: "wrap",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <LeftCircleOutlined style={{fontSize:"2rem", color:"blue"}} onClick={()=> navigate(-1)}  />
        <Avatar
          size={44}
          style={{
            backgroundColor: "#2563eb",
            color: "#fff",
            fontWeight: 600,
            fontSize: 15,
          }}
        >
          {patientName[0]}
        </Avatar>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Text strong style={{ color: "#1d4ed8", fontSize: 15 }}>
              {patientName}
            </Text>
            {isMale ? (
              <ManOutlined style={{ color: "#2563eb", fontSize: 14 }} />
            ) : (
              <WomanOutlined style={{ color: "#ec4899", fontSize: 14 }} />
            )}
          </div>
          <Text type="secondary" style={{ fontSize: 13, display: "block" }}>
            {gender} |  {age} yrs
          </Text>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Button icon={<FilterOutlined />} onClick={onFilter}>
          Filter
        </Button>
        <Button icon={<ExportOutlined />} onClick={onSaveDraft}>
          Save Draft
        </Button>
        <Button
          icon={<DownloadOutlined />}
          loading={downloading}
          onClick={onDownload}
        >
          Download
        </Button>
        <Button
          type="primary"
          icon={<PrinterOutlined />}
          onClick={onPrintPreview}
          style={{ background: "#2563eb" }}
        >
          Print &amp; Preview
        </Button>
      </div>
    </div>
  );
};

export default function Vaccinationchart({
  patientId,
  onClose,
  handleSubmit,
  details,
  patientName,
  gender,
  age,
  doctorName,
  onFilter,
  onSaveDraft,
  onPrintPreview,
}) {
  const navigate = useNavigate();
  const token_auth = localStorage.getItem('authToken')
  // console.log(token_auth);
  

  const [ageColumns, setAgeColumns] = useState(INITIAL_AGE_COLUMNS);
  const [vaccineData, setVaccineData] = useState(INITIAL_VACCINE_DATA);
  const [open, setOpen] = useState(false);
  const [vitalLoading, setVitalLoading] = useState(true);
  const [vitals, setVitals] = useState();
  const [isAddVaccineOpen, setIsAddVaccineOpen] = useState(false);
  const [isAddDateOpen, setIsAddDateOpen] = useState(false);
  const [addVaccineForm] = Form.useForm();
  const [addDateForm] = Form.useForm();
  const [patientdata, setPatientData] = useState({});

  // ---- Filter modal state ----
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  // ---- Update Vaccines modal state ----
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [updateForm] = Form.useForm();
  const [activeDose, setActiveDose] = useState(null); // { vaccineKey, ageColumn, dose }

  // ---- PDF download state ----
  const [downloading, setDownloading] = useState(false);
  const printRef = useRef(null);

  // ---- Print & Preview state ----
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [vaccinedata, setVaccinedata] = useState(null);
  const previewIframeRef = useRef(null);

  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { settings } = storedData;

  const doctorId =
    storedData?.selectedDoctor || localStorage.getItem("selectedDoctor");
  const appointmentId =
    details?.id || details?.appointment_id || details?.appointment;
  const draftStorageKey =
    doctorId && patientId
      ? `prescription-draft-${doctorId}-${patientId}-${appointmentId || "no-appointment"}`
      : null;
  const hasLocalDraft = draftStorageKey
    ? !!localStorage.getItem(draftStorageKey)
    : false;
  const hasDraft =
    details?.has_prescription_draft || details?.has_draft || hasLocalDraft;

  const fetchVitals = useCallback(async () => {
    if (!patientId) return;
    setVitalLoading(true);

    try {
      const res = await axios.get(`apiV1/patient/${patientId}/`);

      let patientVitals = {
        avatar: res.data?.avatar,
        first_name: res.data?.first_name ?? null,
        last_name: res.data?.last_name ?? null,
        middle_name: res.data?.middle_name ?? null,
        age: res.data?.age ?? null,
        gender: res.data?.gender ?? null,
        dob: res.data?.dob ?? null,
        prefix: res.data?.prefix ?? null,
      };

      console.log("patient data is:", res.data);
      setPatientData(res.data);
      if (
        res.data?.vital_updated_date &&
        isSame(dayjs(res.data.vital_updated_date), "day")
      ) {
        patientVitals = {
          ...patientVitals,
          weight: res.data?.weight,
          high_bp: res.data?.high_bp,
          low_bp: res.data?.low_bp,
          temperature: res.data?.temperature,
          pulse: res.data?.pulse,
          respiratory_rate: res.data?.respiratory_rate,
          height: res.data?.height,
          height_unit: res.data?.height_unit,
          menstrual: res.data?.menstrual,
          glucose_level: res.data?.glucose_level,
          blood_group: res.data?.blood_group,
          referred_by: res.data?.referred_by ?? null,
          medical_history: res.data?.medical_history ?? null,
          allergy: res.data?.allergy ?? null,
        };
      }

      setVitals(patientVitals);
    } catch (error) {
      message.error(error.response?.data?.message || "Something went wrong!");
    } finally {
      setVitalLoading(false);
    }
  }, [patientId]);


  const getVaccineData = async()=>{
    try {
      
      const res = await axios.post(`/apiV1/vaccination/chart ${patientId}`)
      
      console.log(res.data);
      setPatientData(res.data)
     
      
    } catch (error) {

        console.log(error);

        
        
    }
    
  }
  useEffect(() => {
    fetchVitals();
    getVaccineData()

    getManufacture()
    return () => {
      setVitals();
    };
  }, [patientId]);

  /** ---- Add Vaccination modal ---- */
const getManufacture= async()=>{
  try {
    if (!patientId) return;
    
    const res =  await axios.get(`/apiV1/vaccination/manufacturers/`,{
      headers:{
        Authorization:`Bearer ${token_auth}`
      }
    })
    console.log(res.data);
    
  } catch (error) {
    console.log(error);
    
    
  }
}

  const handleAddVaccinationSubmit = () => {
    addVaccineForm
      .validateFields()
      .then((values) => {
        const { vaccineName, doseLabel, ageColumn, doseDate, totalDoses } =
          values;

        const key = vaccineName.trim().toLowerCase().replace(/\s+/g, "-");

        setVaccineData((prev) => {
          const existingIndex = prev.findIndex((v) => v.key === key);
          if (existingIndex !== -1) {
            const updated = [...prev];
            const existing = updated[existingIndex];
            updated[existingIndex] = {
              ...existing,
              totalDoses: totalDoses || existing.totalDoses,
              doses: {
                ...existing.doses,
                [ageColumn]: {
                  label: doseLabel,
                  date: doseDate,
                  status: "not-started",
                },
              },
            };
            return updated;
          }

          return [
            ...prev,
            {
              key,
              name: vaccineName,
              totalDoses: totalDoses || 1,
              doses: {
                [ageColumn]: {
                  label: doseLabel,
                  date: doseDate,
                  status: "not-started",
                },
              },
            },
          ];
        });

        setAgeColumns((prev) =>
          prev.includes(ageColumn) ? prev : [...prev, ageColumn]
        );

        message.success("Vaccination added");
        setIsAddVaccineOpen(false);
      })
      .catch(() => {});
  };

  /** ---- Add Date (new age column) modal ---- */
  const openAddDate = () => {
    addDateForm.resetFields();
    setIsAddDateOpen(true);
  };

  const handleAddDateSubmit = () => {
    addDateForm
      .validateFields()
      .then((values) => {
        const { columnLabel } = values;
        if (ageColumns.includes(columnLabel)) {
          message.warning("That date/age column already exists");
          return;
        }
        setAgeColumns((prev) => [...prev, columnLabel]);
        message.success("Date column added");
        setIsAddDateOpen(false);
      })
      .catch(() => {});
  };

  /** ---- Filter modal ---- */
  const openFilterModal = () => {
    setIsFilterOpen(true);
    onFilter?.();
  };

  const handleApplyFilter = (value) => {
    setStatusFilter(value);
  };

  // Row is kept if ANY of its doses match the selected status (status === "all" keeps everything)
  const visibleVaccineData =
    statusFilter === "all"
      ? vaccineData
      : vaccineData.filter((row) =>
          Object.values(row.doses).some((d) => d.status === statusFilter)
        );

  /** ---- Update Vaccines modal ---- */
  const openUpdateModal = (vaccineKey, ageColumn, dose) => {
    if (!dose) return; // nothing to update in an empty cell
    setActiveDose({ vaccineKey, ageColumn, dose });
    updateForm.setFieldsValue({
      vaccineLabel: dose.label,
      status: dose.status || "not-started",
      doseDate: dose.date ? dayjs(dose.date, ["DD MMM YYYY", "YYYY-MM-DD"]) : null,
      brand: dose.brand || undefined,
      batch: dose.batch || undefined,
    });
    setIsUpdateOpen(true);
  };

  const handleUpdateVaccineSubmit = () => {
    updateForm
      .validateFields()
      .then((values) => {
        const { vaccineKey, ageColumn } = activeDose;
        const { vaccineLabel, status, doseDate, brand, batch } = values;

        setVaccineData((prev) =>
          prev.map((row) => {
            if (row.key !== vaccineKey) return row;
            const existingDose = row.doses[ageColumn] || {};
            return {
              ...row,
              doses: {
                ...row.doses,
                [ageColumn]: {
                  ...existingDose,
                  label: vaccineLabel,
                  status,
                  completed: status === "vaccinated",
                  date: doseDate ? dayjs(doseDate).format("DD MMM YYYY") : existingDose.date,
                  brand,
                  batch,
                },
              },
            };
          })
        );

        message.success("Vaccine record updated");
        setIsUpdateOpen(false);
        setActiveDose(null);
      })
      .catch(() => {});
  };

  /** ---- PDF download (jsPDF + html2pdf) ---- */
  const handleDownload = async () => {
    if (!printRef.current) return;
    setDownloading(true);
    try {
      const fileName = `${(patientdata?.first_name || "patient")}-vaccination-chart.pdf`;
      await html2pdf()
        .set({
          margin: 10,
          filename: fileName,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: "mm", format: "a4", orientation: "landscape" },
        })
        .from(printRef.current)
        .save();
      message.success("Vaccination chart downloaded");
    } catch (error) {
      console.error(error);
      message.error("Could not generate the PDF");
    } finally {
      setDownloading(false);
    }
  };

  /** ---- Print & Preview (builds the same PDF, shows it in-modal, then prints it) ---- */
  const openPrintPreview = async () => {
    if (!printRef.current) return;
    setIsPreviewOpen(true);
    setPreviewLoading(true);
    try {
      const worker = html2pdf().set({
        margin: 10,
        filename: `${patientdata?.first_name || "patient"}-vaccination-chart.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "landscape" },
      }).from(printRef.current);

      const pdfBlob = await worker.toPdf().output("blob");
      const url = URL.createObjectURL(pdfBlob);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch (error) {
      console.error(error);
      message.error("Could not build the print preview");
      setIsPreviewOpen(false);
    } finally {
      setPreviewLoading(false);
    }
  };

  const closePrintPreview = () => {
    setIsPreviewOpen(false);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handlePrintNow = () => {
    const frame = previewIframeRef.current;
    if (!frame) return;
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch (error) {
      console.error(error);
      // Fallback: open the PDF in a new tab so the browser's own print button works
      if (previewUrl) window.open(previewUrl, "_blank");
    }
  };

  useEffect(() => {
    // Revoke the blob URL on unmount to avoid leaking memory
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const columns = [
    {
      title: "Dosage Names",
      dataIndex: "name",
      key: "name",
      fixed: "left",
      width: 190,
      render: (name, record) => (
        <div>
          <Text strong style={{ color: "#1d1378", fontSize: 14 }}>
            {name}
          </Text>
          <DoseDots
            total={record.totalDoses}
            done={Object.values(record.doses).filter((d) => d.completed).length}
          />
        </div>
      ),
    },
    ...ageColumns.map((age) => ({
      title: age,
      dataIndex: age,
      key: age,
      width: 180,
      render: (_, record) => (
        <DoseCell
          dose={record.doses[age]}
          onClick={() => openUpdateModal(record.key, age, record.doses[age])}
        />
      ),
    })),
    {
      title: <AddDateHeaderCell onAddDate={openAddDate} />,
      dataIndex: "__addDate",
      key: "__addDate",
      width: 60,
      render: () => null,
    },
  ];

  const dataSource = visibleVaccineData.map((row) => ({
    ...row,
    ...row.doses,
  }));

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#1677ff",
          borderRadius: 8,
        },
      }}
    >
      <div style={{ padding: 24, background: "#eef2f8", minHeight: "100vh" }}>
        <PatientInfoHeader
          patientdata={patientdata}
          patientName={`${patientdata?.first_name ?? ""} ${patientdata?.last_name ?? ""}`.trim()}
          gender={patientdata.gender}
          age={Math.trunc(patientdata.age)}
          doctorName={doctorName}
          onFilter={openFilterModal}
          onSaveDraft={onSaveDraft}
          onPrintPreview={openPrintPreview}
          onDownload={handleDownload}
          downloading={downloading}
        />

        <div
          ref={printRef}
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: 8,
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
          }}
        >
          <Table
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            bordered
            scroll={{ x: 400, y: 400 }}
            rowKey="key"
            components={{
              header: {
                cell: (props) => (
                  <th
                    {...props}
                    style={{
                      ...props.style,
                      background: "#dbeafe",
                      color: "#1d1378",
                      fontWeight: 600,
                    }}
                  />
                ),
              },
            }}
          />

          {/* "Add Vaccination" action row, below the table */}
          <div style={{ padding: "16px 8px" }}>
            <Button
              type="text"
              icon={<PlusCircleOutlined style={{ fontSize: 20 }} />}
              onClick={() => setOpen(true)}
              style={{
                color: "#1d1378",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                fontSize: "1rem",
              }}
            >
              Add Vaccination
            </Button>
          </div>
        </div>
      </div>

      {/* ---- Add Vaccination Modal ---- */}
      <AddVaccinationform setOpen={setOpen} open={open} patientId={patientId} />

      {/* ---- Add Date Modal ---- */}
      <Modal
        title="Add Date"
        open={isAddDateOpen}
        onCancel={() => setIsAddDateOpen(false)}
        onOk={handleAddDateSubmit}
        okText="Add"
      >
        <Text type="secondary" style={{ display: "block", marginBottom: 12 }}>
          You can add a delayed dose date to increase the vaccination schedule.
        </Text>
        <Form form={addDateForm} layout="vertical">
          <Form.Item
            label="Column Label"
            name="columnLabel"
            rules={[{ required: true, message: "Enter a label for this age/date column" }]}
          >
            <Input placeholder="e.g. 6 months, 9 months, 12 months" />
          </Form.Item>
        </Form>
      </Modal>

      {/* ---- Filter Vaccination Modal ---- */}
      <Modal
        title="Filter Vaccination"
        open={isFilterOpen}
        onCancel={() => setIsFilterOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsFilterOpen(false)}>
            Close
          </Button>,
          <Button
            key="apply"
            type="primary"
            onClick={() => setIsFilterOpen(false)}
          >
            Apply
          </Button>,
        ]}
      >
        <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>
          View the chart as per the selection
        </Text>
        <Radio.Group
          value={statusFilter}
          onChange={(e) => handleApplyFilter(e.target.value)}
          style={{ width: "100%" }}
        >
          {[
            { value: "all", label: "All", bg: "#dbeafe", text: "#1d4ed8" },
            {
              value: "vaccinated",
              label: "Vaccinated",
              bg: STATUS_META.vaccinated.bg,
              text: STATUS_META.vaccinated.text,
            },
            {
              value: "due",
              label: "Due for next dose",
              bg: STATUS_META.due.bg,
              text: STATUS_META.due.text,
            },
            {
              value: "overdue",
              label: "Overdue",
              bg: STATUS_META.overdue.bg,
              text: STATUS_META.overdue.text,
            },
            {
              value: "not-started",
              label: "Not started",
              bg: STATUS_META["not-started"].bg,
              text: STATUS_META["not-started"].text,
            },
          ].map((opt) => (
            <div
              key={opt.value}
              style={{
                background: opt.bg,
                borderRadius: 8,
                padding: "10px 14px",
                marginBottom: 10,
              }}
            >
              <Radio value={opt.value}>
                <Text strong style={{ color: opt.text }}>
                  {opt.label}
                </Text>
              </Radio>
            </div>
          ))}
        </Radio.Group>
      </Modal>

      {/* ---- Print & Preview Modal ---- */}
      <Modal
        title="Print & Preview"
        open={isPreviewOpen}
        onCancel={closePrintPreview}
        width={860}
        footer={[
          <Button key="close" onClick={closePrintPreview}>
            Close
          </Button>,
          <Button
            key="print"
            type="primary"
            icon={<PrinterOutlined />}
            disabled={previewLoading || !previewUrl}
            onClick={handlePrintNow}
            style={{ background: "#2563eb" }}
          >
            Print
          </Button>,
        ]}
      >
        {previewLoading && (
          <div style={{ padding: "60px 0", textAlign: "center" }}>
            <Text type="secondary">Preparing preview…</Text>
          </div>
        )}
        {!previewLoading && previewUrl && (
          <iframe
            ref={previewIframeRef}
            src={previewUrl}
            title="Vaccination chart preview"
            style={{ width: "100%", height: "70vh", border: "none" }}
          />
        )}
      </Modal>

      {/* ---- Update Vaccines Modal ---- */}
      <Modal
        title="Update Vaccines"
        open={isUpdateOpen}
        onCancel={() => {
          setIsUpdateOpen(false);
          setActiveDose(null);
        }}
        onOk={handleUpdateVaccineSubmit}
        okText="Done"
        width={720}
      >
        <Form form={updateForm} layout="vertical">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
              gap: 12,
            }}
          >
            <Form.Item
              label="Vaccine"
              name="vaccineLabel"
              rules={[{ required: true, message: "Required" }]}
            >
              <Input placeholder="Vaccine" />
            </Form.Item>

            <Form.Item
              label="Status"
              name="status"
              rules={[{ required: true, message: "Required" }]}
            >
              <Select
                placeholder="Status"
                options={[
                  { value: "vaccinated", label: "Vaccinated" },
                  { value: "due", label: "Due for next dose" },
                  { value: "overdue", label: "Overdue" },
                  { value: "not-started", label: "Not started" },
                ]}
              />
            </Form.Item>

            <Form.Item label="Date" name="doseDate">
              <DatePicker format="DD MMM YYYY" style={{ width: "100%" }} />
            </Form.Item>

            <Form.Item label="Brand" name="brand">
              <Select
                placeholder="Brand"
                allowClear
                options={[
                  { value: "serum-institute", label: "Serum Institute" },
                  { value: "bharat-biotech", label: "Bharat Biotech" },
                  { value: "glaxosmithkline", label: "GlaxoSmithKline" },
                  { value: "other", label: "Other" },
                ]}
              />
            </Form.Item>

            <Form.Item label="Batch" name="batch">
              <Select
                placeholder="Batch"
                allowClear
                options={[
                  { value: "batch-a1", label: "Batch A1" },
                  { value: "batch-b2", label: "Batch B2" },
                  { value: "batch-c3", label: "Batch C3" },
                ]}
              />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </ConfigProvider>
  );
}