import { useState, useEffect } from 'react';
import { message, Typography, Row, Col, Spin, Switch, Space, InputNumber, Slider, Divider, Card, Select } from 'antd';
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
  let url = "/apiV1/emr-settings";

  // Define EMR items configuration with tree structure for properties
  const emrItemsConfig = [
    // Row 1
    [
      {
        key: 'symptoms',
        label: 'Complaint/Symptoms',
        description: 'Configure symptoms settings in EMR',
        properties: {
          show: {
            label: 'Show Symptoms',
            description: 'Display symptoms section in EMR',
            type: 'switch',
            defaultValue: true
          },
          mode:{
            label: 'Mode',
            description: 'Select mode for symptoms. Pediatric mode is for children with less details, Physician mode is for adults with more details.',
            type: 'select',
            options: [
              { label: 'Pediatric', value: 'pediatric' },
              { label: 'Physician', value: 'physician' }
            ],
            defaultValue: 'physician'
          }
        }
      },
      {
        key: 'observations',
        label: 'Observations',
        description: 'Configure observations settings in EMR',
        properties: {
          show: {
            label: 'Show Observations',
            description: 'Display observations section in EMR',
            type: 'switch',
            defaultValue: true
          },
        }
      },
      {
        key: 'diagnosis',
        label: 'Diagnosis',
        description: 'Configure diagnosis settings in EMR',
        properties: {
          show: {
            label: 'Show Diagnosis',
            description: 'Display diagnosis section in EMR',
            type: 'switch',
            defaultValue: true
          }
        }
      },
      {
        key: "summary",
        label: "Summary",
        description: "Configure summary settings in EMR",
        properties: {
          show: {
            label: "Show Summary",
            description: "Display summary section in EMR",
            type: "switch",
            defaultValue: true
          },
        }
      }
    ],
    // Row 2
    [
      {
        key: 'medicines',
        label: 'Medicines',
        description: 'Configure medicines/prescriptions settings',
        properties: {
          show: {
            label: 'Show Medicines',
            description: 'Display medicines section in EMR',
            type: 'switch',
            defaultValue: true
          },
          // showDosage: {
          //   label: 'Show Dosage',
          //   description: 'Display dosage information',
          //   type: 'switch',
          //   defaultValue: true
          // },
          // showDuration: {
          //   label: 'Show Duration',
          //   description: 'Display treatment duration',
          //   type: 'switch',
          //   defaultValue: true
          // },
          // maxMedicines: {
          //   label: 'Max Medicines',
          //   description: 'Maximum number of medicines allowed',
          //   type: 'number',
          //   min: 1,
          //   max: 50,
          //   defaultValue: 20
          // }
        }
      },
    ],
    // Row 3
    [
      {
        key: 'next_follow_up',
        label: 'Next Follow-Up',
        description: 'Configure next follow-up settings in EMR',
        properties: {
          show: {
            label: 'Show Next Follow-Up',
            description: 'Display next follow-up section in EMR',
            type: 'switch',
            defaultValue: true
          },
        }
      },
      {
        key: 'advice',
        label: 'Advice',
        description: 'Configure patient advice settings',
        properties: {
          show: {
            label: 'Show Advice',
            description: 'Display advice section in EMR',
            type: 'switch',
            defaultValue: true
          },
        }
      },
      {
        key: 'instructions',
        label: 'Instructions',
        description: 'Configure instructions settings in EMR',
        properties: {
          show: {
            label: 'Show Instructions',
            description: 'Display instructions section in EMR',
            type: 'switch',
            defaultValue: true
          },
        }
      }
    ],
    // Row 4
    [
      {
        key: 'diagnostics',
        label: 'Diagnostics',
        description: 'Configure diagnostics settings in EMR',
        properties: {
          show: {
            label: 'Show Diagnostics',
            description: 'Display diagnostics section in EMR',
            type: 'switch',
            defaultValue: true
          },
        }
      },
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
      emrItemsConfig.flat().forEach(item => {
        initialSettings[item.key] = {};
        Object.entries(item.properties).forEach(([propKey, propConfig]) => {
          // Check if the data has nested structure (item.key.propKey) or flat structure
          const nestedValue = doctorData[item.key]?.[propKey];
          const flatValue = doctorData[`${item.key}_${propKey}`];
          
          initialSettings[item.key][propKey] = nestedValue ?? flatValue ?? propConfig.defaultValue;
        });
      });
      
      setSettings(initialSettings);
    } catch (error) {
      console.error('Error fetching current settings', error)
      if (error?.response?.status === 404) {
        // If no settings found, initialize with defaults
        initializeSettings();
      } else {
        message.error(
          error?.response?.data?.message || 
          'Failed to fetch current settings'
        );
      }
    } finally {
      setFetchLoading(false);
    }
  };

  const initializeSettings = async () => {
    const initialSettings = {
      doctor: selectedDoctor
    };

    // Initialize settings based on emrItemsConfig
    emrItemsConfig.flat().forEach(item => {
      initialSettings[item.key] = {};
      Object.entries(item.properties).forEach(([propKey, propConfig]) => {
        initialSettings[item.key][propKey] = propConfig.defaultValue;
      });
    });

    try {
      await axios.post(`${url}/`, initialSettings);
      setSettings(initialSettings);
      message.success('EMR settings initialized successfully!');
    } catch (postError) {
      console.error('Error initialising setting:', postError);
      message.error(
        postError?.response?.data?.message || 
        'Failed to initialize EMR settings'
      );
    }
  }

  const handleInputChange = async (itemKey, propertyKey, newValue, shouldDebounce = false) => {
    if (!selectedDoctor) {
      message.error('No branch selected');
      return;
    }

    const inputKey = `${itemKey}.${propertyKey}`;

    // Update local state immediately for UI responsiveness
    setSettings(prev => ({
      ...prev,
      [itemKey]: {
        ...prev[itemKey],
        [propertyKey]: newValue
      }
    }));

    // Handle debouncing for number and range inputs
    if (shouldDebounce) {
      // Clear existing timer for this input
      if (debounceTimers[inputKey]) {
        clearTimeout(debounceTimers[inputKey]);
      }

      // Set new timer
      const timerId = setTimeout(() => {
        sendUpdateRequest(itemKey, propertyKey, newValue);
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
      await sendUpdateRequest(itemKey, propertyKey, newValue);
    }
  };

  const sendUpdateRequest = async (itemKey, propertyKey, newValue) => {
    const inputKey = `${itemKey}.${propertyKey}`;
    
    // Set loading state for this specific input
    setLoadingStates(prev => ({ ...prev, [inputKey]: true }));

    try {
      // Get all current properties for this item to avoid overwriting
      const currentItemSettings = settings[itemKey] || {};
      
      // Create the complete item object with the updated property
      const updatedItemSettings = {
        ...currentItemSettings,
        [propertyKey]: newValue
      };

      // Send the update with the complete item structure to preserve all properties
      await axios.put(`${url}/${selectedDoctor}/`, {
        [itemKey]: updatedItemSettings
      });
      
      const item = emrItemsConfig.flat().find(item => item.key === itemKey);
      const propertyConfig = item?.properties[propertyKey];
      message.success(`${propertyConfig?.label || propertyKey} updated successfully!`);
    } catch (error) {
      console.error(`Error updating ${inputKey}:`, error);
      const item = emrItemsConfig.flat().find(item => item.key === itemKey);
      const propertyConfig = item?.properties[propertyKey];
      message.error(
        error?.response?.data?.message || 
        `Failed to update ${propertyConfig?.label || propertyKey}`
      );
      
      // Revert local state if API call fails
      try {
        const response = await axios.get(`${url}/${selectedDoctor}/`);
        if (response?.data) {
          const originalValue = response.data[itemKey]?.[propertyKey] ?? 
                               response.data[`${itemKey}_${propertyKey}`] ?? 
                               propertyConfig?.defaultValue;
          setSettings(prev => ({
            ...prev,
            [itemKey]: {
              ...prev[itemKey],
              [propertyKey]: originalValue
            }
          }));
        }
      } catch (revertError) {
        console.error('Error reverting state:', revertError);
      }
    } finally {
      setLoadingStates(prev => ({ ...prev, [inputKey]: false }));
    }
  };

  const renderInputComponent = (itemKey, propertyKey, propertyConfig) => {
    const { type, min, max, step, options } = propertyConfig;
    const inputKey = `${itemKey}.${propertyKey}`;
    const value = settings[itemKey]?.[propertyKey] ?? propertyConfig.defaultValue;
    const isLoading = loadingStates[inputKey] || false;
    const hasPendingUpdate = debounceTimers[inputKey] !== undefined;

    switch (type) {
      case 'switch':
        return (
          <Switch
            checked={value}
            loading={isLoading}
            onChange={(checked) => handleInputChange(itemKey, propertyKey, checked, false)}
            disabled={isLoading}
          />
        );
      
      case 'select':
        return (
          <div style={{ width: '100%', position: 'relative' }}>
            <Select
              value={value}
              options={options}
              onChange={(newValue) => handleInputChange(itemKey, propertyKey, newValue, false)}
              disabled={isLoading}
              loading={isLoading}
              style={{ width: '100%' }}
              placeholder="Select an option"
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
      
      case 'number':
        return (
          <div style={{ width: '100%', position: 'relative' }}>
            <InputNumber
              value={value}
              min={min}
              max={max}
              onChange={(newValue) => handleInputChange(itemKey, propertyKey, newValue, true)}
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
              onChange={(newValue) => handleInputChange(itemKey, propertyKey, newValue, true)}
              disabled={isLoading}
              tooltip={{ formatter: (val) => `${val} min` }}
            />
            <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '12px', color: '#666' }}>
              Current: {value} {type === 'range' && propertyKey.includes('duration') ? 'minutes' : ''}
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
            {emrItemsConfig.map((row, rowIndex) => (
                <Row gutter={[16, 16]} key={rowIndex}>
                {row.map((item) => (
                    <Col 
                    key={item.key} 
                    xs={24} 
                    sm={24} 
                    md={row.length === 1 ? 24 : row.length === 2 ? 12 : 8} 
                    lg={row.length === 1 ? 24 : row.length === 2 ? 12 : 8}
                    xl={row.length === 1 ? 24 : row.length === 2 ? 12 : 8}
                    >
                    <Card 
                        title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <SettingOutlined style={{ color: '#1890ff' }} />
                            <span>{item.label}</span>
                        </div>
                        }
                        size="small"
                        style={{ height: '100%' }}
                    >
                        <Text type="secondary" style={{ fontSize: '14px', display: 'block', marginBottom: '16px' }}>
                        {item.description}
                        </Text>
                        
                        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                        {Object.entries(item.properties).map(([propertyKey, propertyConfig], index) => (
                            <div key={propertyKey}>
                            {index > 0 && <Divider style={{ margin: '12px 0' }} />}
                            <div style={{ marginBottom: '8px' }}>
                                <Title level={5} style={{ margin: 0, marginBottom: '4px', fontSize: '14px' }}>
                                {propertyConfig.label}
                                </Title>
                                <Text type="secondary" style={{ fontSize: '12px' }}>
                                {propertyConfig.description}
                                </Text>
                            </div>
                            <div style={{ 
                                display: 'flex', 
                                justifyContent: propertyConfig.type === 'switch' ? 'flex-end' : 'stretch',
                                alignItems: ['switch'].includes(propertyConfig.type) ? 'center' : 'stretch'
                            }}>
                                {renderInputComponent(item.key, propertyKey, propertyConfig)}
                            </div>
                            </div>
                        ))}
                        </Space>
                    </Card>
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