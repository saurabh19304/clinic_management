import React, { useEffect, useRef, useState, useMemo } from "react";
import { Button, Space, Spin, message, Typography } from "antd";
import {
  PrinterOutlined,
  SaveOutlined,
  UndoOutlined,
  LoadingOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  FullscreenOutlined,
} from "@ant-design/icons";
import { Icon } from "@iconify/react";

import { useData } from "../../../../context/data-context";
import { cleanDoctorId } from "../../../utils/rxSettingsStorage";
import {
  initialVaccinationChartSettings,
  loadVaccinationChartSettingsLocally,
  fetchVaccinationChartSettingsApi,
  saveVaccinationChartSettingsApi,
} from "../../../utils/vaccinationChartSettingsStorage";

import ConfigForm from "./configForm";
import VaccinationChartPreview from "./VaccinationChartPreview";
import { dummyVaccinationData } from "./dummyVaccinationData";
import "./VaccinationChartSettings.css";

const { Title, Text } = Typography;

export default function VaccinationChartSettings() {
  const dataValue = useData();
  const { selectedDoctorDetails, selectedBranchDetails, selectedDoctor } =
    dataValue?.dataState || {};

  const printRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [zoomScale, setZoomScale] = useState(0.85);
  const [viewMode, setViewMode] = useState("both"); // 'both' | 'form' | 'preview'

  const getDoctorId = () => {
    return cleanDoctorId(
      selectedDoctorDetails?.id ||
      (typeof selectedDoctor === "object" ? selectedDoctor?.id : selectedDoctor) ||
      localStorage.getItem("selectedDoctor") ||
      ""
    );
  };

  const activeDoctorId = getDoctorId();

  const getCachedSettings = (docId) => {
    try {
      if (typeof loadVaccinationChartSettingsLocally === "function") {
        return loadVaccinationChartSettingsLocally(docId);
      }
    } catch (e) {}
    return { ...initialVaccinationChartSettings };
  };

  const [settings, setSettings] = useState(() =>
    getCachedSettings(activeDoctorId)
  );
  const [originalSettings, setOriginalSettings] = useState(() =>
    getCachedSettings(activeDoctorId)
  );

  // Load from backend API when doctor changes
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetchVaccinationChartSettingsApi(activeDoctorId)
      .then((loaded) => {
        if (!isMounted) return;
        if (loaded) {
          setSettings(loaded);
          setOriginalSettings(loaded);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeDoctorId]);

  const hasChanges = useMemo(() => {
    return JSON.stringify(settings) !== JSON.stringify(originalSettings);
  }, [settings, originalSettings]);

  const handleChangeSettings = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleDiscard = () => {
    setSettings({ ...originalSettings });
    message.info("Changes discarded");
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await saveVaccinationChartSettingsApi(settings, activeDoctorId);
      if (res?.success) {
        setOriginalSettings({ ...settings });
        message.success(res?.message || "Vaccination chart settings saved successfully!");
      } else {
        message.warning("Saved locally. Backend synchronization will occur once endpoint is live.");
      }
    } catch (err) {
      console.error("Error saving vaccination chart settings:", err);
      message.error("Failed to save settings to server, preserved locally.");
    } finally {
      setSaving(false);
    }
  };

  const handleTestPrint = () => {
    if (!printRef.current) return;
    const printContent = printRef.current.innerHTML;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      message.error("Pop-up blocked. Please allow pop-ups to print preview.");
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Vaccination Chart - Test Print</title>
          <style>
            @page {
              size: ${settings.pageSize} ${settings.orientation};
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
              background: #FFF;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            .vaccination-chart-print-sheet {
              box-shadow: none !important;
              margin: 0 !important;
            }
          </style>
        </head>
        <body>
          ${printContent}
          <script>
            window.onload = function() {
              window.print();
              window.close();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Merge selected doctor & branch details into dummy data
  const previewData = useMemo(() => {
    const doctorObj = selectedDoctorDetails || (typeof selectedDoctor === "object" ? selectedDoctor : null);
    const branchObj = selectedBranchDetails;

    return {
      ...dummyVaccinationData,
      doctor: {
        ...dummyVaccinationData.doctor,
        name: doctorObj?.name || doctorObj?.first_name ? `Dr. ${doctorObj?.first_name || ""} ${doctorObj?.last_name || ""}`.trim() : dummyVaccinationData.doctor.name,
        qualification: doctorObj?.qualification || dummyVaccinationData.doctor.qualification,
        reg_no: doctorObj?.reg_no || doctorObj?.registration_number || dummyVaccinationData.doctor.reg_no,
      },
      clinic: {
        ...dummyVaccinationData.clinic,
        name: branchObj?.name || dummyVaccinationData.clinic.name,
        address: branchObj?.address || dummyVaccinationData.clinic.address,
        phone: branchObj?.contact_no || branchObj?.phone || dummyVaccinationData.clinic.phone,
      },
    };
  }, [selectedDoctorDetails, selectedDoctor, selectedBranchDetails]);

  return (
    <div className={`vac-settings-container ${viewMode === "preview" ? "preview-only" : ""}`}>
      {/* Top Action Bar */}
      <div className="vac-settings-header">
        <div className="vac-header-title-area">
          <div className="vac-header-icon">
            <Icon icon="ph:syringe" width={24} height={24} />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Title level={4} style={{ margin: 0, color: "#1E1B4B", fontWeight: 700 }}>
                Vaccination Chart Settings
              </Title>
              {hasChanges && (
                <span className="vac-chip unsaved">
                  <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#D97706" }} />
                  Unsaved Changes
                </span>
              )}
            </div>
            <div className="vac-header-chips">
              <span className="vac-chip active">
                <Icon icon="ph:squares-four" width={13} />
                {settings.template?.toUpperCase()}
              </span>
              <span className="vac-chip">
                <Icon icon="ph:shield-check" width={13} />
                {settings.scheduleStandard?.toUpperCase()} Protocol
              </span>
              <span className="vac-chip">
                <Icon icon="ph:file" width={13} />
                {settings.pageSize} • {settings.orientation?.toUpperCase()}
              </span>
              <span className="vac-chip">
                <Icon icon="ph:text-aa" width={13} />
                {settings.fontFamily?.split(",")[0]?.replace(/['"]/g, "") || "Inter"} • {settings.fontSize}px
              </span>
              <span className="vac-chip">
                <span
                  style={{
                    display: "inline-block",
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    backgroundColor: settings.accentColor || "#18181B",
                  }}
                />
                {(settings.tableDensity || "normal").toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* View Mode & Actions */}
        <Space size="middle" wrap>
          {hasChanges && (
            <Button icon={<UndoOutlined />} onClick={handleDiscard} style={{ borderRadius: 6 }}>
              Discard
            </Button>
          )}

          <Button icon={<PrinterOutlined />} onClick={handleTestPrint} style={{ borderRadius: 6 }}>
            Print Test Chart
          </Button>

          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            disabled={!hasChanges && !saving}
            onClick={handleSave}
            style={{
              minWidth: 135,
              borderRadius: 6,
              background: hasChanges ? "#18181B" : undefined,
              borderColor: hasChanges ? "#18181B" : undefined,
            }}
          >
            Save Settings
          </Button>
        </Space>
      </div>

      {/* Split Body */}
      <div className="vac-settings-body">
        {/* Left Side: Form Controls */}
        <div className="vac-form-pane">
          {loading ? (
            <div style={{ textAlign: "center", padding: "100px 0" }}>
              <Spin indicator={<LoadingOutlined style={{ fontSize: 32 }} spin />} tip="Loading Settings..." />
            </div>
          ) : (
            <ConfigForm settings={settings} handleChangeSettings={handleChangeSettings} />
          )}
        </div>

        {/* Right Side: Live Canvas Preview */}
        <div className="vac-preview-pane">
          {/* Zoom & Canvas Toolbar */}
          <div className="vac-preview-toolbar">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontWeight: 600, fontSize: 13, color: "#1E293B" }}>
                Live Immunization Chart Canvas
              </span>
              <span style={{ fontSize: 12, color: "#64748B" }}>
                ({settings.pageSize} • {settings.orientation.toUpperCase()})
              </span>
            </div>

            <Space size="small">
              <Button
                size="small"
                icon={<ZoomOutOutlined />}
                onClick={() => setZoomScale((prev) => Math.max(0.4, Number((prev - 0.1).toFixed(2))))}
                title="Zoom Out"
              />
              <span style={{ fontSize: 12, fontWeight: 700, minWidth: 42, textAlign: "center", color: "#334155" }}>
                {Math.round(zoomScale * 100)}%
              </span>
              <Button
                size="small"
                icon={<ZoomInOutlined />}
                onClick={() => setZoomScale((prev) => Math.min(1.4, Number((prev + 0.1).toFixed(2))))}
                title="Zoom In"
              />

              <div style={{ width: 1, height: 16, background: "#E2E8F0", margin: "0 4px" }} />

              <Button
                size="small"
                onClick={() => setZoomScale(0.75)}
                style={{ fontSize: 11 }}
              >
                75%
              </Button>
              <Button
                size="small"
                onClick={() => setZoomScale(1.0)}
                style={{ fontSize: 11 }}
              >
                100%
              </Button>
              <Button
                size="small"
                icon={<FullscreenOutlined />}
                onClick={() => setZoomScale(0.85)}
                title="Fit to View"
                style={{ fontSize: 11 }}
              >
                Fit
              </Button>
            </Space>
          </div>

          {/* Scrollable Viewport */}
          <div className="vac-preview-canvas">
            <div
              className="vac-paper-wrapper"
              style={{
                transform: `scale(${zoomScale})`,
              }}
            >
              <VaccinationChartPreview
                settings={settings}
                data={previewData}
                printRef={printRef}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
