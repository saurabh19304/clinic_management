import React, { useState, useEffect, useCallback, useRef } from "react";
import { Table, Switch, message, Spin, Typography } from "antd";
import axios from "axios";
import { useData } from "../../../../context/data-context";

const { Text } = Typography;

const RX_COLUMNS = [
  {
    key: "complaints",
    label: "Rx - Complaints/Symptoms",
    description: "Patient complaints and symptoms section on prescription",
  },
  {
    key: "medicalHistory",
    label: "Rx - Medical History",
    description: "Patient medical history section on prescription",
  },
  {
    key: "vitalSigns",
    label: "Rx - Vital Signs",
    description: "Vital signs (BP, temp, pulse, etc.) on prescription",
  },
  {
    key: "finding",
    label: "Rx - Finding",
    description: "Clinical findings section on prescription",
  },
  {
    key: "diagnosis",
    label: "Rx - Diagnosis",
    description: "Diagnosis section on prescription",
  },
  {
    key: "medicines",
    label: "Rx - Medicines",
    description: "Medicines/drugs section on prescription",
  },
  {
    key: "investigation",
    label: "Rx - Investigation",
    description: "Investigation results section on prescription",
  },
  {
    key: "diagnosticTests",
    label: "Diagnostic Tests",
    description: "Diagnostic tests section on prescription",
  },
  {
    key: "advice",
    label: "Rx - Advice",
    description: "Doctor's advice section on prescription",
  },
  {
    key: "instructions",
    label: "Rx - Instructions",
    description: "Instructions section on prescription",
  },
  {
    key: "followUp",
    label: "Rx - Follow Up",
    description: "Next follow-up date section on prescription",
  },
];

const getDefaultVisibility = () => {
  const defaults = {};
  RX_COLUMNS.forEach((col) => {
    defaults[col.key] = true;
  });
  return defaults;
};

const RxColumnSettings = () => {
  const dataValue = useData();
  const { selectedBranch } = dataValue?.dataState || {};

  const [columnVisibility, setColumnVisibility] = useState(getDefaultVisibility());
  const [loading, setLoading] = useState(false);
  const [savingKey, setSavingKey] = useState(null);

  const isInitialLoad = useRef(true);
  const lastFetchedBranch = useRef(null);

  const fetchSettings = useCallback(async (branchId) => {
    if (!branchId) return;

    setLoading(true);
    try {
      const response = await axios.get(
        `/apiV1/equeue-column-settings/?branch=${branchId}&settings_type=rx_column`
      );

      let latestRecord = null;
      if (Array.isArray(response.data)) {
        if (response.data.length > 0) {
          const sortedData = response.data.sort((a, b) => b.id - a.id);
          latestRecord = sortedData[0];
        }
      } else if (response.data) {
        latestRecord = response.data;
      }

      if (latestRecord) {
        const settings = latestRecord.settings_json;
        const parsedSettings = typeof settings === "string" ? JSON.parse(settings) : settings;
        
        const visibilityState = {};
        parsedSettings.forEach((setting) => {
          visibilityState[setting.column] = setting.show;
        });
        setColumnVisibility((prev) => ({ ...prev, ...visibilityState }));
      } else {
        setColumnVisibility(getDefaultVisibility());
      }
    } catch (error) {
      console.error("Error fetching Rx column settings:", error);
      setColumnVisibility(getDefaultVisibility());
    } finally {
      setLoading(false);
      isInitialLoad.current = false;
    }
  }, []);

  const saveSettings = useCallback(async (branchId, settings, keyModified) => {
    if (!branchId) return;

    setSavingKey(keyModified);
    try {
      const settingsArray = Object.entries(settings).map(([column, show]) => ({
        column,
        show,
      }));

      const payload = {
        branch: branchId,
        settings_json: settingsArray,
        is_active: true,
        settings_type: "rx_column",
      };

      await axios.post(`/apiV1/equeue-column-settings/`, payload);
      message.success("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving Rx column settings:", error);
      message.error("Failed to save settings");
    } finally {
      setSavingKey(null);
    }
  }, []);

  useEffect(() => {
    const currentBranch = String(selectedBranch || "");
    const lastBranch = String(lastFetchedBranch.current || "");

    if (selectedBranch && currentBranch !== lastBranch) {
      isInitialLoad.current = true;
      fetchSettings(selectedBranch);
      lastFetchedBranch.current = selectedBranch;
    }
  }, [selectedBranch, fetchSettings]);

  const handleToggle = (key, checked) => {
    const newVisibility = { ...columnVisibility, [key]: checked };
    setColumnVisibility(newVisibility);
    
    // Save immediately on toggle
    if (selectedBranch) {
      saveSettings(selectedBranch, newVisibility, key);
    }
  };

  const columns = [
    {
      title: "Setting Name",
      dataIndex: "label",
      key: "label",
      width: "30%",
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      width: "50%",
      render: (text) => <Text type="secondary">{text}</Text>,
    },
    {
      title: "Status",
      key: "status",
      width: "20%",
      render: (_, record) => (
        <Switch
          checked={columnVisibility[record.key]}
          onChange={(checked) => handleToggle(record.key, checked)}
          loading={savingKey === record.key}
        />
      ),
    },
  ];

  return (
    <div>
      <Table
        dataSource={RX_COLUMNS}
        columns={columns}
        rowKey="key"
        loading={loading}
        pagination={false}
        bordered
      />
    </div>
  );
};

export default RxColumnSettings;
