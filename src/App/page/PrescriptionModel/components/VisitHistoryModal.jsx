import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Drawer,
  Button,
  Card,
  Table,
  Tag,
  Space,
  Typography,
  Divider,
  Timeline,
  message,
} from "antd";
import {
  CloseOutlined,
  CopyOutlined,
  PrinterOutlined,
  WhatsAppOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  UserOutlined,
  FileTextOutlined,
  HeartOutlined,
  MedicineBoxOutlined,
  ExperimentOutlined,
  BulbOutlined,
  FileDoneOutlined,
  ScheduleOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";
import dayjs from "dayjs";
import axios from "axios";
import "./VisitHistoryModal.css";

const { Title, Text } = Typography;

/**
 * Visit History Modal - Shows patient visit details with copy functionality
 * Based on Figma design with Ant Design components
 */
const VisitHistoryModal = ({
  open,
  onClose,
  visitData,
  patientId,
  onUseAsTemplate,
  onLastCaseFollowUp,
}) => {
  const [loading, setLoading] = useState(false);
  const [visitDetails, setVisitDetails] = useState(null);

  // Fetch visit details when modal opens
  useEffect(() => {
    if (open && visitData?.id) {
      fetchVisitDetails(visitData.id);
    }
  }, [open, visitData?.id]);

  const fetchVisitDetails = async (visitId) => {
    setLoading(true);
    try {
      const response = await axios.get(`/apiV1/patient-visit/${visitId}/`);
      setVisitDetails(response.data);
    } catch (error) {
      console.error("Error fetching visit details:", error);
      message.error("Failed to load visit details");
    } finally {
      setLoading(false);
    }
  };

  // Copy data to clipboard
  const handleCopy = async (section, data) => {
    try {
      const text = JSON.stringify(data, null, 2);
      await navigator.clipboard.writeText(text);
      message.success(`${section} copied to clipboard`);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      message.error("Failed to copy to clipboard. Please try again.");
    }
  };

  // Copy to current form
  const handleCopyToForm = (sectionData) => {
    if (onUseAsTemplate) {
      onUseAsTemplate(sectionData);
      message.success("Data copied to current form");
    }
  };

  // Render section card with green left border
  const renderSection = ({
    title,
    icon: Icon,
    children,
    copyData,
    className = "",
  }) => (
    <Card
      className={`visit-history-section ${className}`}
      loading={loading}
      extra={
        <Button
          type="default"
          size="small"
          icon={<CopyOutlined />}
          onClick={() => handleCopy(title, copyData)}
          className="copy-btn"
        >
          Copy
        </Button>
      }
    >
      <div className="section-content">
        <div className="section-icon-wrapper">
          {Icon && <Icon className="section-icon" />}
        </div>
        <div className="section-body">
          <div className="section-title">{title}</div>
          <div className="section-data">{children}</div>
        </div>
      </div>
    </Card>
  );

  // Vitals data render
  const renderVitals = (vitals) => {
    if (!vitals || vitals.length === 0) return <Text type="secondary">No vitals recorded</Text>;
    
    return (
      <div className="vitals-list">
        {vitals.map((vital, index) => (
          <Tag key={index} className="vital-tag">
            <span className="vital-label">{vital.label}</span>
            <span className="vital-value">{vital.value}</span>
            {vital.unit && <span className="vital-unit">{vital.unit}</span>}
          </Tag>
        ))}
      </div>
    );
  };

  // Complaints render
  const renderComplaints = (complaints) => {
    if (!complaints || complaints.length === 0) return <Text type="secondary">No complaints recorded</Text>;

    return (
      <div className="complaints-list">
        {complaints.map((complaint, index) => (
          <Tag key={index} className="complaint-tag">
            {complaint}
          </Tag>
        ))}
      </div>
    );
  };

  // Diagnosis render
  const renderDiagnosis = (diagnosis) => {
    if (!diagnosis || diagnosis.length === 0) return <Text type="secondary">No diagnosis recorded</Text>;

    return (
      <div className="diagnosis-list">
        {diagnosis.map((d, index) => (
          <Text key={index} className="diagnosis-item">{d}</Text>
        ))}
      </div>
    );
  };

  // Medicine table columns
  const medicineColumns = [
    { title: "Type", dataIndex: "type", key: "type", width: 60 },
    { 
      title: "Drug & Composition", 
      key: "drug", 
      render: (_, record) => {
        const nameStr = record.drug_name || record.name || '';
        const compStr = record.composition_name || '';
        
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div>
              <Text style={{ fontWeight: 600 }} className="drug-name">{nameStr}</Text>
              {record.isTapering && (
                <Tag color="warning" style={{ marginLeft: 8, fontSize: '10px' }}>Tapering</Tag>
              )}
            </div>
            {compStr && (
              <div style={{ fontSize: '11px', color: '#6B7280' }}>
                {compStr}
              </div>
            )}
            {(record.route_of_administration || record.quantity || record.unit || record.date_range || record.internal_notes || record.dose_unit_mapping) && (
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '2px' }}>
                {record.route_of_administration && (
                  <span style={{ fontSize: '10px', background: '#F8FAFC', color: '#475569', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: '3px', fontWeight: 500 }}>
                    Route: {record.route_of_administration}
                  </span>
                )}
                {record.quantity && (
                  <span style={{ fontSize: '10px', background: '#F8FAFC', color: '#475569', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: '3px', fontWeight: 500 }}>
                    Qty: {record.quantity}
                  </span>
                )}
                {record.unit && (
                  <span style={{ fontSize: '10px', background: '#F8FAFC', color: '#475569', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: '3px', fontWeight: 500 }}>
                    Strength: {record.unit}
                  </span>
                )}
                {record.date_range && (
                  <span style={{ fontSize: '10px', background: '#F8FAFC', color: '#475569', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: '3px', fontWeight: 500 }}>
                    Dates: {record.date_range}
                  </span>
                )}
                {record.dose_unit_mapping && (
                  <span style={{ fontSize: '10px', background: '#F8FAFC', color: '#475569', border: '1px solid #E2E8F0', padding: '1px 5px', borderRadius: '3px', fontWeight: 500 }}>
                    Dose Mapping: {record.dose_unit_mapping}
                  </span>
                )}
                {record.internal_notes && (
                  <span style={{ fontSize: '10px', background: '#FFF1F2', color: '#E11D48', border: '1px solid #FECDD3', padding: '1px 5px', borderRadius: '3px', fontWeight: 500 }}>
                    Note: {record.internal_notes}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      }
    },
    { title: "Dosage frequency", dataIndex: "dosage", key: "dosage", width: 120 },
    { title: "Instruction", dataIndex: "instruction", key: "instruction", width: 100 },
    { title: "Duration", dataIndex: "duration", key: "duration", width: 80 },
    { title: "Type", dataIndex: "durationType", key: "durationType", width: 60 },
  ];

  // Investigation table columns
  const investigationColumns = [
    { title: "Type", dataIndex: "parameter", key: "parameter", width: 150 },
    { title: "Ref. Range", dataIndex: "refRange", key: "refRange", width: 100 },
    { title: "Unit", dataIndex: "unit", key: "unit", width: 80 },
    { title: "Result Today", dataIndex: "result", key: "result", width: 100 },
    { title: "Date", dataIndex: "date", key: "date", width: 100, render: (date) => dayjs(date).format("DD MMM YYYY") },
    {
      title: "",
      key: "calendar",
      width: 40,
      render: () => <CalendarOutlined className="calendar-icon" />,
    },
  ];

  // Advice/Instructions render
  const renderAdviceList = (items) => {
    if (!items || items.length === 0) return <Text type="secondary">No records</Text>;

    return (
      <div className="advice-list">
        {items.map((item, index) => (
          <div key={index} className="advice-item">
            <CheckCircleFilled className="advice-check" />
            <Text>{item}</Text>
          </div>
        ))}
      </div>
    );
  };

  // Tests for next visit render
  const renderTests = (tests) => {
    if (!tests || tests.length === 0) return <Text type="secondary">No tests scheduled</Text>;

    return (
      <div className="tests-list">
        <Text className="tests-text">{tests.join(", ")}</Text>
      </div>
    );
  };

  const data = visitDetails || visitData;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={720}
      className="visit-history-drawer"
      closable={false}
      title={null}
      footer={null}
    >
      <div className="visit-history-container">
        {/* Header */}
        <div className="visit-history-header">
          <Title level={4} className="header-title">
            Last 5 visits since {dayjs(data?.date).format("MMM DD, YYYY")}
          </Title>
          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={onClose}
            className="close-btn"
          />
        </div>

        {/* Visit Info Bar */}
        <Card className="visit-info-bar" size="small">
          <div className="visit-info-content">
            <div className="visit-info-left">
              <Space split={<Divider type="vertical" />}>
                <Text className="visit-time">
                  <ClockCircleOutlined /> {dayjs(data?.date).format("h:mm A")}
                </Text>
                <Text className="visit-date">
                  <CalendarOutlined /> {dayjs(data?.date).format("DD MMM YYYY")}
                </Text>
                <Text className="visit-doctor">
                  <UserOutlined /> Appointment with{" "}
                  <span className="doctor-name">Dr. {data?.doctor_name || "Doctor"}</span>
                </Text>
              </Space>
            </div>
            <div className="visit-info-actions">
              <Button
                type="default"
                className="action-btn"
                onClick={() => handleCopyToForm(data)}
              >
                Use as template
              </Button>
              <Button
                type="default"
                className="action-btn primary"
                onClick={() => onLastCaseFollowUp?.(data)}
              >
                Last case follow up
              </Button>
              <Button
                type="text"
                icon={<PrinterOutlined className="action-icon" />}
                className="icon-btn"
              />
              <Button
                type="text"
                icon={<WhatsAppOutlined className="action-icon whatsapp" />}
                className="icon-btn"
              />
            </div>
          </div>
        </Card>

        {/* Sections */}
        <div className="visit-history-content">
          {renderSection({
            title: "Vitals Signs",
            icon: HeartOutlined,
            copyData: data?.vitals,
            children: renderVitals(data?.vitals),
          })}

          {renderSection({
            title: "Complaints",
            icon: FileTextOutlined,
            copyData: data?.complaints,
            children: renderComplaints(data?.complaints),
          })}

          {renderSection({
            title: "Diagnosis",
            icon: FileDoneOutlined,
            copyData: data?.diagnosis,
            children: renderDiagnosis(data?.diagnosis),
          })}

          {/* Medicine Table */}
          <Card
            className="visit-history-section medicine-section"
            loading={loading}
            extra={
              <Button
                type="default"
                size="small"
                icon={<CopyOutlined />}
                onClick={() => handleCopy("Medicine", data?.medicines)}
                className="copy-btn"
              >
                Copy
              </Button>
            }
          >
            <div className="section-content">
              <div className="section-icon-wrapper">
                <MedicineBoxOutlined className="section-icon" />
              </div>
              <div className="section-body full-width">
                <div className="section-title">Medicines</div>
                <Table
                  dataSource={data?.medicines || []}
                  columns={medicineColumns}
                  pagination={false}
                  size="small"
                  className="medicine-table"
                  rowKey="id"
                />
              </div>
            </div>
          </Card>

          {/* Investigation Table */}
          <Card
            className="visit-history-section investigation-section"
            loading={loading}
            extra={
              <Button
                type="default"
                size="small"
                icon={<CopyOutlined />}
                onClick={() => handleCopy("Investigation", data?.investigations)}
                className="copy-btn"
              >
                Copy
              </Button>
            }
          >
            <div className="section-content">
              <div className="section-icon-wrapper">
                <ExperimentOutlined className="section-icon" />
              </div>
              <div className="section-body full-width">
                <div className="section-title">Investigation</div>
                <Table
                  dataSource={data?.investigations || []}
                  columns={investigationColumns}
                  pagination={false}
                  size="small"
                  className="investigation-table"
                  rowKey="id"
                />
              </div>
            </div>
          </Card>

          {renderSection({
            title: "Advice",
            icon: BulbOutlined,
            copyData: data?.advice,
            children: renderAdviceList(data?.advice),
          })}

          {renderSection({
            title: "Instructions",
            icon: FileDoneOutlined,
            copyData: data?.instructions,
            children: renderAdviceList(data?.instructions),
          })}

          {renderSection({
            title: "Test for next visit",
            icon: ScheduleOutlined,
            copyData: data?.next_tests,
            children: renderTests(data?.next_tests),
          })}
        </div>
      </div>
    </Drawer>
  );
};

VisitHistoryModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  visitData: PropTypes.object,
  patientId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onUseAsTemplate: PropTypes.func,
  onLastCaseFollowUp: PropTypes.func,
};

export default VisitHistoryModal;
