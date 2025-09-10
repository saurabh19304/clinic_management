import { useState, useEffect } from 'react';
import { 
  message, Typography, Row, Col, Spin, Switch, Space, 
  InputNumber, Slider, Card, Alert, Tooltip, Tag, Divider 
} from 'antd';
import { 
  SettingOutlined, QuestionCircleOutlined, 
  CheckCircleOutlined, WhatsAppOutlined,
  NotificationOutlined, ClockCircleOutlined,
  UserAddOutlined, SafetyCertificateOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { useData } from '../../../../context/data-context';

const { Title, Text } = Typography;

const OPDSettings = () => {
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
      {
        key: 'mask_time_in_whatsapp',
        label: 'Mask Time in WhatsApp Message',
        description: 'Hide appointment time in WhatsApp messages when booking appointments',
        type: 'switch',
        icon: <WhatsAppOutlined />,
        defaultValue: false
      },
      {
        key: 'enable_notifications',
        label: 'Enable Notifications',
        description: 'Receive notifications for new appointments and updates',
        type: 'switch',
        icon: <NotificationOutlined />,
        defaultValue: false
      }
    ],
    // Row 2
    [
      {
        key: 'auto_confirm_appointments',
        label: 'Auto Confirm Appointments',
        description: 'Automatically confirm appointments without manual intervention',
        type: 'switch',
        icon: <SafetyCertificateOutlined />,
        defaultValue: false
      },
      {
        key: 'max_appointments_per_day',
        label: 'Max Appointments Per Day',
        description: 'Maximum number of appointments allowed per day',
        type: 'number',
        icon: <UserAddOutlined />,
        min: 1,
        max: 100,
        defaultValue: 20
      }
    ],
    // Row 3
    [
      {
        key: 'appointment_duration',
        label: 'Default Appointment Duration',
        description: 'Default duration for each appointment slot in minutes',
        type: 'range',
        icon: <ClockCircleOutlined />,
        min: 5,
        max: 120,
        step: 5,
        defaultValue: 15
      },
      {
        key: 'buffer_time',
        label: 'Buffer Time Between Appointments',
        description: 'Time gap between consecutive appointments in minutes',
        type: 'number',
        icon: <ClockCircleOutlined />,
        min: 0,
        max: 60,
        defaultValue: 5
      }
    ]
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Switch
              checked={value}
              loading={isLoading}
              onChange={(checked) => handleInputChange(key, checked, false)}
              disabled={isLoading}
            />
            <Tag color={value ? "green" : "red"}>
              {value ? "Enabled" : "Disabled"}
            </Tag>
          </div>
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
              addonAfter={key.includes('time') ? 'mins' : key.includes('appointment') ? 'slots' : ''}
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
              Current: {value} minutes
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
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '12px', 
        marginBottom: '16px',
        padding: '16px',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        borderRadius: '8px'
      }}>
        <div style={{
          background: '#1890ff',
          borderRadius: '50%',
          width: '48px',
          height: '48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '24px'
        }}>
          <SettingOutlined />
        </div>
        <div>
          <h1 style={{ margin: 0, fontWeight: "bold", color: '#1f1f1f' }}>OPD Settings</h1>
          <Text style={{ color: '#595959' }}>
            Configure your Outpatient Department preferences and workflows
          </Text>
        </div>
      </div>
      
      <Alert 
        message="Changes are saved automatically"
        description="Your settings will be applied to all OPD operations for this practice."
        type="info"
        showIcon
        style={{ marginBottom: '24px' }}
      />
      
      {fetchLoading ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          background: '#fafafa',
          borderRadius: '8px'
        }}>
          <Spin size="large" />
          <div style={{ marginTop: '20px' }}>
            <Text>Loading your current settings...</Text>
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
                  md={12} 
                  lg={12}
                >
                  <Card 
                    size="small"
                    style={{ 
                      height: '100%',
                      borderRadius: '8px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                    }}
                    bodyStyle={{ padding: '16px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <div style={{ 
                        color: '#1890ff', 
                        fontSize: '20px',
                        padding: '8px',
                        background: 'rgba(24, 144, 255, 0.1)',
                        borderRadius: '6px'
                      }}>
                        {config.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                          <Title level={5} style={{ margin: 0, fontSize: '16px' }}>
                            {config.label}
                          </Title>
                          <Tooltip title={config.description}>
                            <QuestionCircleOutlined style={{ color: '#8c8c8c', fontSize: '14px' }} />
                          </Tooltip>
                        </div>
                        <Text type="secondary" style={{ fontSize: '14px', display: 'block', marginBottom: '12px' }}>
                          {config.description}
                        </Text>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: config.type === 'switch' ? 'flex-start' : 'stretch',
                          alignItems: config.type === 'switch' ? 'center' : 'stretch'
                        }}>
                          {renderInputComponent(config)}
                        </div>
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          ))}
        </Space>
      )}

      <div style={{ 
        marginTop: '32px', 
        padding: '16px', 
        backgroundColor: '#f9f9f9', 
        borderRadius: '8px',
        border: '1px dashed #d9d9d9'
      }}>
        <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <CheckCircleOutlined style={{ color: '#52c41a' }} />
          About OPD Settings
        </Title>
        <Text>
          These settings control how your Outpatient Department operates. You can customize appointment management, 
          notification preferences, and other workflow options to match your practice's needs.
        </Text>
      </div>
    </div>
  );
};

export default OPDSettings;