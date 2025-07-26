import { useState, useEffect } from 'react';
import { message, Typography, Row, Col, Spin, Switch, Space, InputNumber, Slider } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useData } from '../../../../context/data-context';

const { Title, Text } = Typography;

const EMRSettings = () => {
  const { dataState } = useData();
  const { selectedDoctor } = dataState;
  
  const [fetchLoading, setFetchLoading] = useState(true);
  const [settings, setSettings] = useState({});
  const [loadingStates, setLoadingStates] = useState({});
  const [debounceTimers, setDebounceTimers] = useState({});
  let url = "/apiV1/registration";

  // Define all switches configuration in a scalable 2D array (rows and columns)
  const switchesConfig = [
    // Row 1
    [
    //   {
    //     key: 'mask_time_in_whatsapp',
    //     label: 'Mask Time in WhatsApp Message',
    //     description: 'Hide appointment time in WhatsApp messages when booking appointments',
    //     type: 'switch'
    //   },
    //   {
    //     key: 'enable_notifications',
    //     label: 'Enable Notifications',
    //     description: 'Receive notifications for new appointments and updates',
    //     type: 'switch'
    //   },
    //   {
    //     key: 'enable_notifications',
    //     label: 'Enable Notifications',
    //     description: 'Receive notifications for new appointments and updates',
    //     type: 'switch'
    //   }
    ],
    // // Row 2
    // [
    //   {
    //     key: 'auto_confirm_appointments',
    //     label: 'Auto Confirm Appointments',
    //     description: 'Automatically confirm appointments without manual intervention',
    //     type: 'switch'
    //   },
    //   {
    //     key: 'max_appointments_per_day',
    //     label: 'Max Appointments Per Day',
    //     description: 'Maximum number of appointments allowed per day',
    //     type: 'number',
    //     min: 1,
    //     max: 100,
    //     defaultValue: 20
    //   }
    // ],
    // // Row 3
    // [
    //   {
    //     key: 'appointment_duration',
    //     label: 'Default Appointment Duration (minutes)',
    //     description: 'Default duration for each appointment slot',
    //     type: 'range',
    //     min: 5,
    //     max: 120,
    //     step: 5,
    //     defaultValue: 15
    //   },
    //   {
    //     key: 'buffer_time',
    //     label: 'Buffer Time Between Appointments (minutes)',
    //     description: 'Time gap between consecutive appointments',
    //     type: 'number',
    //     min: 0,
    //     max: 60,
    //     defaultValue: 5
    //   }
    // ]
  ];

  // Fetch current settings
  useEffect(() => {
    if (selectedDoctor) {
      fetchCurrentSettings();
    }
  }, [selectedDoctor]);

  const fetchCurrentSettings = async () => {
    if (!selectedDoctor) {
      message.error('No branch selected');
      return;
    }

    setFetchLoading(true);
    try {
      const response = await axios.get(`${url}/${selectedDoctor}/`);
      const doctorData = response.data;
      
      // Initialize settings object with values from API or defaults
      const initialSettings = {};
      switchesConfig.flat().forEach(config => {
        initialSettings[config.key] = doctorData[config.key] ?? (config.defaultValue || false);
      });
      
      setSettings(initialSettings);
    } catch (error) {
      message.error(
        error?.response?.data?.message || 
        'Failed to fetch Doctor details'
      );
      console.error('Error fetching doctor details', error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleInputChange = async (inputKey, newValue, shouldDebounce = false) => {
    if (!selectedDoctor) {
      message.error('No branch selected');
      return;
    }

    // Update local state immediately for UI responsiveness
    setSettings(prev => ({ ...prev, [inputKey]: newValue }));

    // Handle debouncing for number and range inputs
    if (shouldDebounce) {
      // Clear existing timer for this input
      if (debounceTimers[inputKey]) {
        clearTimeout(debounceTimers[inputKey]);
      }

      // Set new timer
      const timerId = setTimeout(() => {
        sendUpdateRequest(inputKey, newValue);
        // Clean up timer reference
        setDebounceTimers(prev => {
          const newTimers = { ...prev };
          delete newTimers[inputKey];
          return newTimers;
        });
      }, 1000);

      // Store timer reference
      setDebounceTimers(prev => ({ ...prev, [inputKey]: timerId }));
    } else {
      // For switches, send request immediately
      await sendUpdateRequest(inputKey, newValue);
    }
  };

  const sendUpdateRequest = async (inputKey, newValue) => {
    // Set loading state for this specific input
    setLoadingStates(prev => ({ ...prev, [inputKey]: true }));

    try {
      await axios.put(`${url}/${selectedDoctor}/`, {
        [inputKey]: newValue
      });
      
      const configItem = switchesConfig.flat().find(s => s.key === inputKey);
      message.success(`${configItem?.label} updated successfully!`);
    } catch (error) {
      console.error(`Error updating ${inputKey}:`, error);
      const configItem = switchesConfig.flat().find(s => s.key === inputKey);
      message.error(
        error?.response?.data?.message || 
        `Failed to update ${configItem?.label}`
      );
      
      // Revert local state if API call fails
      const response = await axios.get(`${url}/${selectedDoctor}/`).catch(() => null);
      if (response?.data) {
        const originalValue = response.data[inputKey] ?? configItem?.defaultValue ?? false;
        setSettings(prev => ({ ...prev, [inputKey]: originalValue }));
      }
    } finally {
      setLoadingStates(prev => ({ ...prev, [inputKey]: false }));
    }
  };

  const renderInputComponent = (config) => {
    const { key, type, min, max, step } = config;
    const value = settings[key] ?? config.defaultValue ?? false;
    const isLoading = loadingStates[key] || false;
    const hasPendingUpdate = debounceTimers[key] !== undefined;

    switch (type) {
      case 'switch':
        return (
          <Switch
            checked={value}
            loading={isLoading}
            onChange={(checked) => handleInputChange(key, checked, false)}
            disabled={isLoading}
          />
        );
      
      case 'number':
        return (
          <div style={{ width: '100%', position: 'relative' }}>
            <InputNumber
              value={value}
              min={min}
              max={max}
              onChange={(newValue) => handleInputChange(key, newValue, true)}
              disabled={isLoading}
              style={{ width: '100%' }}
            />
            {hasPendingUpdate && (
              <div style={{ 
                fontSize: '12px', 
                color: '#1890ff', 
                marginTop: '4px',
                fontStyle: 'italic'
              }}>
                Saving in 1s...
              </div>
            )}
          </div>
        );
      
      case 'range':
        return (
          <div style={{ width: '100%' }}>
            <Slider
              value={value}
              min={min}
              max={max}
              step={step}
              onChange={(newValue) => handleInputChange(key, newValue, true)}
              disabled={isLoading}
              tooltip={{ formatter: (val) => `${val} min` }}
            />
            <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '12px', color: '#666' }}>
              Current: {value} {type === 'range' && key.includes('duration') ? 'minutes' : ''}
              {hasPendingUpdate && (
                <span style={{ color: '#1890ff', marginLeft: '8px', fontStyle: 'italic' }}>
                  (Saving in 1s...)
                </span>
              )}
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      Object.values(debounceTimers).forEach(timer => {
        if (timer) clearTimeout(timer);
      });
    };
  }, [debounceTimers]);

  return (
    <div style={{ padding: '24px' }}>
        <h1 style={{marginBottom: "8px", fontWeight: "bold"}}> <SettingOutlined /> EMR Settings</h1>
        <hr />
        {fetchLoading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin size="large" />
            <div style={{ marginTop: '16px' }}>
                <Text>Loading current settings...</Text>
            </div>
            </div>
        ) : (
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
            {switchesConfig.map((row, rowIndex) => (
                <Row gutter={[16, 16]} key={rowIndex}>
                {row.map((config) => (
                    <Col 
                    key={config.key} 
                    xs={24} 
                    sm={24} 
                    md={row.length === 1 ? 24 : row.length === 2 ? 12 : 8} 
                    lg={row.length === 1 ? 24 : row.length === 2 ? 12 : 8}
                    xl={row.length === 1 ? 24 : row.length === 2 ? 12 : 8}
                    >
                    <div style={{ 
                        padding: '16px',
                        border: '1px solid #f0f0f0',
                        borderRadius: '8px',
                        backgroundColor: '#fafafa',
                        height: '100%'
                    }}>
                        <div style={{ marginBottom: '12px' }}>
                        <Title level={5} style={{ margin: 0, marginBottom: '4px' }}>
                            {config.label}
                        </Title>
                        <Text type="secondary" style={{ fontSize: '14px' }}>
                            {config.description}
                        </Text>
                        </div>
                        <div style={{ 
                        display: 'flex', 
                        justifyContent: config.type === 'switch' ? 'flex-end' : 'stretch',
                        alignItems: config.type === 'switch' ? 'center' : 'stretch'
                        }}>
                        {renderInputComponent(config)}
                        </div>
                    </div>
                    </Col>
                ))}
                </Row>
            ))}
            </Space>
        )}

    </div>
  );
};

export default EMRSettings;