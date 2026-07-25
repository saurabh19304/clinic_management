import React, { useState, useCallback, useEffect} from "react";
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
  message,
} from "antd";
import { Skeleton } from "antd";
import axios from "axios";


import {
  CheckCircleFilled,
  ManOutlined,
  WomanOutlined,
  FilterOutlined,
  ExportOutlined,
  PrinterOutlined,
  PlusCircleOutlined,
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
 */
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
      "At Birth": { label: "TB 1", date: "At birth, 01 Feb 2026", completed: true },
    },
  },
  {
    key: "hepatitis-b",
    name: "Hepatitis B",
    totalDoses: 4,
    doses: {
      "At Birth": { label: "HB 1", date: "01 Feb 2026", completed: true },
      "6 weeks": { label: "HB 2", date: "15 Mar 2026" },
      "10 weeks": { label: "HB 3", date: "15 Mar 2026" },
      "14 weeks": { label: "HB 4", date: "07 Jun 2026" },
    },
  },
  {
    key: "polio",
    name: "Polio",
    totalDoses: 5,
    doses: {
      "At Birth": { label: "OPV 0", date: "01 Feb 2026", completed: true },
      "6 weeks": { label: "OPV 1", date: "15 Mar 2026" },
      "10 weeks": { label: "OPV 2", date: "15 Mar 2026" },
      "14 weeks": { label: "OPV 3", date: "15 Mar 2026" },
      "18 weeks": { label: "IPV 1", date: "07 Jun 2026" },
    },
  },
  {
    key: "dtp",
    name: "DTP",
    totalDoses: 4,
    doses: {
      "6 weeks": { label: "DTP 1", date: "15 Mar 2026", completed: true },
      "10 weeks": { label: "DTP 2", date: "14 Apr 2026" },
      "14 weeks": { label: "DTP 3", date: "14 Jun 2026" },
      "18 weeks": { label: "DTP 4", date: "07 Jun 2026" },
    },
  },
 
];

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
const DoseCell = ({ dose }) => {
  if (!dose) return <div style={{ minHeight: 56 }} />;

  const { label, date, completed } = dose;

  return (
    <div
      style={{
        background: completed ? "#d9f7e8" : "transparent",
        margin: -12,
        padding: 12,
        minHeight: 56,
        position: "relative",
        borderRadius: 4,
      }}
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
}) => {
  const isMale = gender?.toLowerCase() === "male";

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

 

    const dataValue = useData();
    const storedData = dataValue?.dataState;
     const { settings } = storedData;
  
  
  const doctorId = storedData?.selectedDoctor || localStorage.getItem('selectedDoctor');
  // const patientId = details?.patient;
  const appointmentId = details?.id || details?.appointment_id || details?.appointment;
  const draftStorageKey = doctorId && patientId
    ? `prescription-draft-${doctorId}-${patientId}-${appointmentId || 'no-appointment'}`
    : null;
  const hasLocalDraft = draftStorageKey ? !!localStorage.getItem(draftStorageKey) : false;
  const hasDraft = (details?.has_prescription_draft) || (details?.has_draft) || hasLocalDraft;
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
     setPatientData(res.data)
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

    setVitals(patientVitals)
   
    
  } catch (error) {
    message.error(error.response?.data?.message || "Something went wrong!");
  } finally {
    setVitalLoading(false);
  }
}, [patientId]);

      useEffect(() => {
        fetchVitals();
         
        return () => {
          setVitals();
        };
      }, [patientId]);
      

  /** ---- Add Vaccination modal ---- */
  const openAddVaccination = () => {
    addVaccineForm.resetFields();
    setIsAddVaccineOpen(true);
  };

  const handleAddVaccinationSubmit = () => {
    addVaccineForm
      .validateFields()
      .then((values) => {
        const { vaccineName, doseLabel, ageColumn, doseDate, totalDoses } =
          values;

        const key = vaccineName.trim().toLowerCase().replace(/\s+/g, "-");

        // If the vaccine already exists, add/update the dose in that column;
        // otherwise create a brand new row.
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
                [ageColumn]: { label: doseLabel, date: doseDate },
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
                [ageColumn]: { label: doseLabel, date: doseDate },
              },
            },
          ];
        });

        // If the chosen age column doesn't exist yet, add it too.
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
      render: (_, record) => <DoseCell dose={record.doses[age]} />,
    })),
    {
      title: <AddDateHeaderCell onAddDate={openAddDate} />,
      dataIndex: "__addDate",
      key: "__addDate",
      width: 60,
      render: () => null,
    },
  ];

  const dataSource = vaccineData.map((row) => ({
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
        patientdata= {patientdata}
          patientName={`${patientdata?.first_name ?? ""} ${patientdata?.last_name ?? ""}`.trim()}
          gender={patientdata.gender}
          age={Math.trunc(patientdata.age)}
          doctorName={doctorName}
          onFilter={onFilter}
          onSaveDraft={onSaveDraft}
          onPrintPreview={onPrintPreview}
        />

        <div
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
          <div style={{ padding: " 16px 8px",}}>
            <Button
              type="text"
              icon={<PlusCircleOutlined style={{ fontSize:20 }} />}
              onClick={()=>setOpen(true)}
              style={{
                color: "#1d1378",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                fontSize:"1rem"
                
              }}
            >
              Add Vaccination
            </Button>
          </div>
        </div>
      </div>

      {/* ---- Add Vaccination Modal ---- */}
      <AddVaccinationform setOpen = {setOpen} open = {open}/>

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
    </ConfigProvider>
  );
}