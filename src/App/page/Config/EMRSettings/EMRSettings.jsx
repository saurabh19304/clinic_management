// import { useState, useEffect } from 'react';
// import { 
//   message, Typography, Row, Col, Spin, Switch, Space, 
//   InputNumber, Slider, Divider, Card, Select, Alert, Tooltip, 
//   Collapse, Badge, Tag
// } from 'antd';
// import { 
//   SettingOutlined, QuestionCircleOutlined, 
//   CheckCircleOutlined, MedicineBoxOutlined,
//   ExperimentOutlined, FileTextOutlined,
//   CalendarOutlined, MessageOutlined,
//   InfoCircleOutlined, DashboardOutlined
// } from '@ant-design/icons';
// import axios from 'axios';
// import { useData } from '../../../../context/data-context';

// const { Title, Text } = Typography;
// const { Panel } = Collapse;

// const EMRSettings = () => {
//   const { dataState } = useData();
//   const { selectedDoctor } = dataState;
  
//   const [fetchLoading, setFetchLoading] = useState(true);
//   const [settings, setSettings] = useState({});
//   const [loadingStates, setLoadingStates] = useState({});
//   const [debounceTimers, setDebounceTimers] = useState({});
//   let url = "/apiV1/emr-settings";

//   // Define EMR items configuration with tree structure for properties
//   const emrItemsConfig = [
//     // Row 1
//     [
//       {
//         key: 'symptoms',
//         label: 'Complaint/Symptoms',
//         description: 'Configure symptoms settings in EMR',
//         icon: <InfoCircleOutlined />,
//         properties: {
//           show: {
//             label: 'Show Symptoms',
//             description: 'Display symptoms section in EMR',
//             type: 'switch',
//             defaultValue: true
//           },
//           mode:{
//             label: 'Mode',
//             description: 'Select mode for symptoms. Pediatric mode is for children with less details, Physician mode is for adults with more details.',
//             type: 'select',
//             options: [
//               { label: 'Pediatric', value: 'pediatric' },
//               { label: 'Physician', value: 'physician' }
//             ],
//             defaultValue: 'physician'
//           }
//         }
//       },
//       {
//         key: 'observations',
//         label: 'Observations',
//         description: 'Configure observations settings in EMR',
//         icon: <ExperimentOutlined />,
//         properties: {
//           show: {
//             label: 'Show Observations',
//             description: 'Display observations section in EMR',
//             type: 'switch',
//             defaultValue: true
//           },
//         }
//       },
//       {
//         key: 'diagnosis',
//         label: 'Diagnosis',
//         description: 'Configure diagnosis settings in EMR',
//         icon: <DashboardOutlined />,
//         properties: {
//           show: {
//             label: 'Show Diagnosis',
//             description: 'Display diagnosis section in EMR',
//             type: 'switch',
//             defaultValue: true
//           }
//         }
//       },
//       {
//         key: "summary",
//         label: "Summary",
//         description: "Configure summary settings in EMR",
//         icon: <FileTextOutlined />,
//         properties: {
//           show: {
//             label: "Show Summary",
//             description: "Display summary section in EMR",
//             type: "switch",
//             defaultValue: true
//           },
//         }
//       }
//     ],
//     // Row 2
//     [
//       {
//         key: 'medicines',
//         label: 'Medicines',
//         description: 'Configure medicines/prescriptions settings',
//         icon: <MedicineBoxOutlined />,
//         properties: {
//           show: {
//             label: 'Show Medicines',
//             description: 'Display medicines section in EMR',
//             type: 'switch',
//             defaultValue: true
//           },
//         }
//       },
//     ],
//     // Row 3
//     [
//       {
//         key: 'next_follow_up',
//         label: 'Next Follow-Up',
//         description: 'Configure next follow-up settings in EMR',
//         icon: <CalendarOutlined />,
//         properties: {
//           show: {
//             label: 'Show Next Follow-Up',
//             description: 'Display next follow-up section in EMR',
//             type: 'switch',
//             defaultValue: true
//           },
//         }
//       },
//       {
//         key: 'advice',
//         label: 'Advice',
//         description: 'Configure patient advice settings',
//         icon: <MessageOutlined />,
//         properties: {
//           show: {
//             label: 'Show Advice',
//             description: 'Display advice section in EMR',
//             type: 'switch',
//             defaultValue: true
//           },
//         }
//       },
//       {
//         key: 'instructions',
//         label: 'Instructions',
//         description: 'Configure instructions settings in EMR',
//         icon: <InfoCircleOutlined />,
//         properties: {
//           show: {
//             label: 'Show Instructions',
//             description: 'Display instructions section in EMR',
//             type: 'switch',
//             defaultValue: true
//           },
//         }
//       }
//     ],
//     // Row 4
//     [
//       {
//         key: 'diagnostics',
//         label: 'Diagnostics',
//         description: 'Configure diagnostics settings in EMR',
//         icon: <ExperimentOutlined />,
//         properties: {
//           show: {
//             label: 'Show Diagnostics',
//             description: 'Display diagnostics section in EMR',
//             type: 'switch',
//             defaultValue: true
//           },
//         }
//       },
//     ]
//   ];

//   // Fetch current settings
//   useEffect(() => {
//     if (selectedDoctor) {
//       fetchCurrentSettings();
//     }
//   }, [selectedDoctor]);

//   const fetchCurrentSettings = async () => {
//     if (!selectedDoctor) {
//       message.error('No branch selected');
//       return;
//     }

//     setFetchLoading(true);
//     try {
//       const response = await axios.get(`${url}/${selectedDoctor}/`);
//       const doctorData = response.data;
      
//       // Initialize settings object with values from API or defaults
//       const initialSettings = {};
//       emrItemsConfig.flat().forEach(item => {
//         initialSettings[item.key] = {};
//         Object.entries(item.properties).forEach(([propKey, propConfig]) => {
//           // Check if the data has nested structure (item.key.propKey) or flat structure
//           const nestedValue = doctorData[item.key]?.[propKey];
//           const flatValue = doctorData[`${item.key}_${propKey}`];
          
//           initialSettings[item.key][propKey] = nestedValue ?? flatValue ?? propConfig.defaultValue;
//         });
//       });
      
//       setSettings(initialSettings);
//     } catch (error) {
//       console.error('Error fetching current settings', error)
//       if (error?.response?.status === 404) {
//         // If no settings found, initialize with defaults
//         initializeSettings();
//       } else {
//         message.error(
//           error?.response?.data?.message || 
//           'Failed to fetch current settings'
//         );
//       }
//     } finally {
//       setFetchLoading(false);
//     }
//   };

//   const initializeSettings = async () => {
//     const initialSettings = {
//       doctor: selectedDoctor
//     };

//     // Initialize settings based on emrItemsConfig
//     emrItemsConfig.flat().forEach(item => {
//       initialSettings[item.key] = {};
//       Object.entries(item.properties).forEach(([propKey, propConfig]) => {
//         initialSettings[item.key][propKey] = propConfig.defaultValue;
//       });
//     });

//     try {
//       await axios.post(`${url}/`, initialSettings);
//       setSettings(initialSettings);
//       message.success('EMR settings initialized successfully!');
//     } catch (postError) {
//       console.error('Error initialising setting:', postError);
//       message.error(
//         postError?.response?.data?.message || 
//         'Failed to initialize EMR settings'
//       );
//     }
//   }

//   const handleInputChange = async (itemKey, propertyKey, newValue, shouldDebounce = false) => {
//     if (!selectedDoctor) {
//       message.error('No branch selected');
//       return;
//     }

//     const inputKey = `${itemKey}.${propertyKey}`;

//     // Update local state immediately for UI responsiveness
//     setSettings(prev => ({
//       ...prev,
//       [itemKey]: {
//         ...prev[itemKey],
//         [propertyKey]: newValue
//       }
//     }));

//     // Handle debouncing for number and range inputs
//     if (shouldDebounce) {
//       // Clear existing timer for this input
//       if (debounceTimers[inputKey]) {
//         clearTimeout(debounceTimers[inputKey]);
//       }

//       // Set new timer
//       const timerId = setTimeout(() => {
//         sendUpdateRequest(itemKey, propertyKey, newValue);
//         // Clean up timer reference
//         setDebounceTimers(prev => {
//           const newTimers = { ...prev };
//           delete newTimers[inputKey];
//           return newTimers;
//         });
//       }, 1000);

//       // Store timer reference
//       setDebounceTimers(prev => ({ ...prev, [inputKey]: timerId }));
//     } else {
//       // For switches, send request immediately
//       await sendUpdateRequest(itemKey, propertyKey, newValue);
//     }
//   };

//   const sendUpdateRequest = async (itemKey, propertyKey, newValue) => {
//     const inputKey = `${itemKey}.${propertyKey}`;
    
//     // Set loading state for this specific input
//     setLoadingStates(prev => ({ ...prev, [inputKey]: true }));

//     try {
//       // Get all current properties for this item to avoid overwriting
//       const currentItemSettings = settings[itemKey] || {};
      
//       // Create the complete item object with the updated property
//       const updatedItemSettings = {
//         ...currentItemSettings,
//         [propertyKey]: newValue
//       };

//       // Send the update with the complete item structure to preserve all properties
//       await axios.put(`${url}/${selectedDoctor}/`, {
//         [itemKey]: updatedItemSettings
//       });
      
//       const item = emrItemsConfig.flat().find(item => item.key === itemKey);
//       const propertyConfig = item?.properties[propertyKey];
//       message.success(`${propertyConfig?.label || propertyKey} updated successfully!`);
//     } catch (error) {
//       console.error(`Error updating ${inputKey}:`, error);
//       const item = emrItemsConfig.flat().find(item => item.key === itemKey);
//       const propertyConfig = item?.properties[propertyKey];
//       message.error(
//         error?.response?.data?.message || 
//         `Failed to update ${propertyConfig?.label || propertyKey}`
//       );
      
//       // Revert local state if API call fails
//       try {
//         const response = await axios.get(`${url}/${selectedDoctor}/`);
//         if (response?.data) {
//           const originalValue = response.data[itemKey]?.[propertyKey] ?? 
//                                response.data[`${itemKey}_${propertyKey}`] ?? 
//                                propertyConfig?.defaultValue;
//           setSettings(prev => ({
//             ...prev,
//             [itemKey]: {
//               ...prev[itemKey],
//               [propertyKey]: originalValue
//             }
//           }));
//         }
//       } catch (revertError) {
//         console.error('Error reverting state:', revertError);
//       }
//     } finally {
//       setLoadingStates(prev => ({ ...prev, [inputKey]: false }));
//     }
//   };

//   const renderInputComponent = (itemKey, propertyKey, propertyConfig) => {
//     const { type, min, max, step, options } = propertyConfig;
//     const inputKey = `${itemKey}.${propertyKey}`;
//     const value = settings[itemKey]?.[propertyKey] ?? propertyConfig.defaultValue;
//     const isLoading = loadingStates[inputKey] || false;
//     const hasPendingUpdate = debounceTimers[inputKey] !== undefined;

//     switch (type) {
//       case 'switch':
//         return (
//           <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
//             <Switch
//               checked={value}
//               loading={isLoading}
//               onChange={(checked) => handleInputChange(itemKey, propertyKey, checked, false)}
//               disabled={isLoading}
//             />
//             <Tag color={value ? "green" : "red"}>
//               {value ? "Enabled" : "Disabled"}
//             </Tag>
//           </div>
//         );
      
//       case 'select':
//         return (
//           <div style={{ width: '100%', position: 'relative' }}>
//             <Select
//               value={value}
//               options={options}
//               onChange={(newValue) => handleInputChange(itemKey, propertyKey, newValue, false)}
//               disabled={isLoading}
//               loading={isLoading}
//               style={{ width: '100%' }}
//               placeholder="Select an option"
//             />
//             {hasPendingUpdate && (
//               <div style={{ 
//                 fontSize: '12px', 
//                 color: '#1890ff', 
//                 marginTop: '4px',
//                 fontStyle: 'italic'
//               }}>
//                 Saving in 1s...
//               </div>
//             )}
//           </div>
//         );
      
//       case 'number':
//         return (
//           <div style={{ width: '100%', position: 'relative' }}>
//             <InputNumber
//               value={value}
//               min={min}
//               max={max}
//               onChange={(newValue) => handleInputChange(itemKey, propertyKey, newValue, true)}
//               disabled={isLoading}
//               style={{ width: '100%' }}
//             />
//             {hasPendingUpdate && (
//               <div style={{ 
//                 fontSize: '12px', 
//                 color: '#1890ff', 
//                 marginTop: '4px',
//                 fontStyle: 'italic'
//               }}>
//                 Saving in 1s...
//               </div>
//             )}
//           </div>
//         );
      
//       case 'range':
//         return (
//           <div style={{ width: '100%' }}>
//             <Slider
//               value={value}
//               min={min}
//               max={max}
//               step={step}
//               onChange={(newValue) => handleInputChange(itemKey, propertyKey, newValue, true)}
//               disabled={isLoading}
//               tooltip={{ formatter: (val) => `${val} min` }}
//             />
//             <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '12px', color: '#666' }}>
//               Current: {value} {type === 'range' && propertyKey.includes('duration') ? 'minutes' : ''}
//               {hasPendingUpdate && (
//                 <span style={{ color: '#1890ff', marginLeft: '8px', fontStyle: 'italic' }}>
//                   (Saving in 1s...)
//                 </span>
//               )}
//             </div>
//           </div>
//         );
      
//       default:
//         return null;
//     }
//   };

//   // Cleanup timers on unmount
//   useEffect(() => {
//     return () => {
//       Object.values(debounceTimers).forEach(timer => {
//         if (timer) clearTimeout(timer);
//       });
//     };
//   }, [debounceTimers]);

//   return (
//     <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
//       <div style={{ 
//         display: 'flex', 
//         alignItems: 'center', 
//         gap: '12px', 
//         marginBottom: '16px',
//         padding: '16px',
//         background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
//         borderRadius: '8px'
//       }}>
//         <div style={{
//           background: '#1890ff',
//           borderRadius: '50%',
//           width: '48px',
//           height: '48px',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           color: 'white',
//           fontSize: '24px'
//         }}>
//           <SettingOutlined />
//         </div>
//         <div>
//           <h1 style={{ margin: 0, fontWeight: "bold", color: '#1f1f1f' }}>EMR Settings</h1>
//           <Text style={{ color: '#595959' }}>
//             Customize your Electronic Medical Record experience
//           </Text>
//         </div>
//       </div>
      
//       <Alert 
//         message="Settings are automatically saved as you make changes"
//         description="Your preferences will be applied to all EMR forms for this practice."
//         type="info"
//         showIcon
//         style={{ marginBottom: '24px' }}
//       />
      
//       {fetchLoading ? (
//         <div style={{ 
//           textAlign: 'center', 
//           padding: '60px 20px',
//           background: '#fafafa',
//           borderRadius: '8px'
//         }}>
//           <Spin size="large" />
//           <div style={{ marginTop: '20px' }}>
//             <Text>Loading your current settings...</Text>
//           </div>
//         </div>
//       ) : (
//         <Collapse 
//           defaultActiveKey={emrItemsConfig.flat().map(item => item.key)}
//           expandIconPosition="end"
//           style={{ background: 'transparent' }}
//           bordered={false}
//         >
//           {emrItemsConfig.flat().map((item) => {
//             const isEnabled = settings[item.key]?.show !== false;
            
//             return (
//               <Panel 
//                 key={item.key}
//                 header={
//                   <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
//                     <div style={{ color: '#1890ff', fontSize: '18px' }}>
//                       {item.icon}
//                     </div>
//                     <div>
//                       <Text strong style={{ fontSize: '16px' }}>{item.label}</Text>
//                       <div>
//                         <Text type="secondary" style={{ fontSize: '13px' }}>
//                           {item.description}
//                         </Text>
//                       </div>
//                     </div>
//                   </div>
//                 }
//                 extra={
//                   <Badge 
//                     status={isEnabled ? "success" : "default"} 
//                     text={isEnabled ? "Enabled" : "Disabled"} 
//                   />
//                 }
//                 style={{
//                   marginBottom: '16px',
//                   borderRadius: '8px',
//                   border: '1px solid #d9d9d9',
//                   overflow: 'hidden'
//                 }}
//               >
//                 <Space direction="vertical" size="middle" style={{ width: '100%' }}>
//                   {Object.entries(item.properties).map(([propertyKey, propertyConfig]) => (
//                     <div key={propertyKey} style={{ padding: '8px 0' }}>
//                       <div style={{ 
//                         display: 'flex', 
//                         justifyContent: 'space-between', 
//                         alignItems: 'flex-start',
//                         marginBottom: '8px',
//                         gap: '16px'
//                       }}>
//                         <div style={{ flex: 1 }}>
//                           <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
//                             <Text strong>{propertyConfig.label}</Text>
//                             <Tooltip title={propertyConfig.description}>
//                               <QuestionCircleOutlined style={{ color: '#8c8c8c', fontSize: '14px' }} />
//                             </Tooltip>
//                           </div>
//                           <Text type="secondary" style={{ fontSize: '13px' }}>
//                             {propertyConfig.description}
//                           </Text>
//                         </div>
//                         <div style={{ minWidth: propertyConfig.type === 'switch' ? 'auto' : '200px' }}>
//                           {renderInputComponent(item.key, propertyKey, propertyConfig)}
//                         </div>
//                       </div>
//                       {propertyKey !== Object.keys(item.properties).slice(-1)[0] && (
//                         <Divider style={{ margin: '12px 0' }} />
//                       )}
//                     </div>
//                   ))}
//                 </Space>
//               </Panel>
//             );
//           })}
//         </Collapse>
//       )}

//       <div style={{ 
//         marginTop: '32px', 
//         padding: '16px', 
//         backgroundColor: '#f9f9f9', 
//         borderRadius: '8px',
//         border: '1px dashed #d9d9d9'
//       }}>
//         <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
//           <CheckCircleOutlined style={{ color: '#52c41a' }} />
//           Need help with these settings?
//         </Title>
//         <Text>
//           These settings control what sections appear in your Electronic Medical Records. 
//           Enable or disable sections based on your practice needs. Changes take effect immediately.
//         </Text>
//       </div>
//     </div>
//   );
// };

// export default EMRSettings;

import { useState, useEffect } from 'react';
import { 
  message, Typography, Row, Col, Spin, Switch, Space, 
  InputNumber, Slider, Divider, Card, Select, Alert, Tooltip, 
  Collapse, Badge, Tag
} from 'antd';
import { 
  SettingOutlined, QuestionCircleOutlined, 
  CheckCircleOutlined, MedicineBoxOutlined,
  ExperimentOutlined, FileTextOutlined,
  CalendarOutlined, MessageOutlined,
  InfoCircleOutlined, DashboardOutlined,
  SearchOutlined, EyeOutlined,
  BulbOutlined, SafetyCertificateOutlined
} from '@ant-design/icons';
import axios from 'axios';
import { useData } from '../../../../context/data-context';
import AccordionTriangleArrow from '../../../assest/images/dashboard/accordion_triangle_arrow.svg';

const { Title, Text } = Typography;
const { Panel } = Collapse;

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
    // Row 1 - Clinical Assessment
    [
      {
        key: 'symptoms',
        label: 'Complaint/Symptoms',
        description: 'Configure symptoms settings in EMR',
        icon: <InfoCircleOutlined />,
        properties: {
          show: {
            label: 'Show Symptoms',
            description: 'Display symptoms section in EMR',
            type: 'switch',
            defaultValue: true
          },
          mode: {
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
        key: 'findings',
        label: 'Findings',
        description: 'Configure clinical findings settings in EMR',
        icon: <BulbOutlined />, // Changed from BinocularsOutlined to BulbOutlined
        properties: {
          show: {
            label: 'Show Findings',
            description: 'Display clinical findings section in EMR',
            type: 'switch',
            defaultValue: true
          },
        }
      },
      {
        key: 'observations',
        label: 'Observations',
        description: 'Configure general observations settings in EMR',
        icon: <EyeOutlined />,
        properties: {
          show: {
            label: 'Show Observations',
            description: 'Display observations subsection in EMR',
            type: 'switch',
            defaultValue: true
          },
        }
      }
    ],
    // Row 2 - Diagnosis & Summary
    [
      {
        key: 'diagnosis',
        label: 'Diagnosis',
        description: 'Configure diagnosis settings in EMR',
        icon: <DashboardOutlined />,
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
        icon: <FileTextOutlined />,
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
    // Row 3 - Treatment
    [
      {
        key: 'medicines',
        label: 'Medicines',
        description: 'Configure medicines/prescriptions settings',
        icon: <MedicineBoxOutlined />,
        properties: {
          show: {
            label: 'Show Medicines',
            description: 'Display medicines section in EMR',
            type: 'switch',
            defaultValue: true
          },
        }
      },
      {
        key: 'diagnostics',
        label: 'Diagnostics',
        description: 'Configure diagnostics settings in EMR',
        icon: <ExperimentOutlined />,
        properties: {
          show: {
            label: 'Show Diagnostics',
            description: 'Display diagnostics section in EMR',
            type: 'switch',
            defaultValue: true
          },
        }
      },
    ],
    // Row 4 - Follow-up & Instructions
    [
      {
        key: 'next_follow_up',
        label: 'Next Follow-Up',
        description: 'Configure next follow-up settings in EMR',
        icon: <CalendarOutlined />,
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
        icon: <MessageOutlined />,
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
        icon: <SafetyCertificateOutlined />, // Changed from InfoCircleOutlined to SafetyCertificateOutlined
        properties: {
          show: {
            label: 'Show Instructions',
            description: 'Display instructions section in EMR',
            type: 'switch',
            defaultValue: true
          },
        }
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Switch
              checked={value}
              loading={isLoading}
              onChange={(checked) => handleInputChange(itemKey, propertyKey, checked, false)}
              disabled={isLoading}
            />
            <Tag color={value ? "green" : "red"}>
              {value ? "Enabled" : "Disabled"}
            </Tag>
          </div>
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
          <h1 style={{ margin: 0, fontWeight: "bold", color: '#1f1f1f' }}>EMR Settings</h1>
          <Text style={{ color: '#595959' }}>
            Customize your Electronic Medical Record experience
          </Text>
        </div>
      </div>
      
      <Alert 
        message="Settings are automatically saved as you make changes"
        description="Your preferences will be applied to all EMR forms for this practice."
        type="info"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      {/* Section Explanation */}
      <Card 
        title="EMR Sections Overview" 
        style={{ marginBottom: '24px' }}
        type="inner"
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <div style={{ padding: '12px', borderLeft: '4px solid #1890ff' }}>
              <Text strong>Findings Section</Text>
              <br />
              <Text type="secondary" style={{ fontSize: '13px' }}>
                Clinical findings and examination results. This is the main findings section for clinical assessment data.
              </Text>
            </div>
          </Col>
          <Col xs={24} md={12}>
            <div style={{ padding: '12px', borderLeft: '4px solid #52c41a' }}>
              <Text strong>Observations Section</Text>
              <br />
              <Text type="secondary" style={{ fontSize: '13px' }}>
                General observations and notes. This is a separate subsection for additional clinical observations.
              </Text>
            </div>
          </Col>
        </Row>
      </Card>
      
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
        <Collapse 
          defaultActiveKey={emrItemsConfig.flat().map(item => item.key)}
          expandIconPosition="end"
          expandIcon={({ isActive }) => (
            <img
              src={AccordionTriangleArrow}
              alt="toggle"
              style={{
                width: 20,
                height: 20,
                transform: `rotate(${isActive ? 180 : 0}deg)`,
                transition: 'transform 0.2s ease',
              }}
            />
          )}
          style={{ background: 'transparent' }}
          bordered={false}
        >
          {emrItemsConfig.flat().map((item) => {
            const isEnabled = settings[item.key]?.show !== false;
            
            return (
              <Panel 
                key={item.key}
                header={
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ 
                      color: item.key === 'findings' ? '#1890ff' : 
                            item.key === 'observations' ? '#52c41a' : '#722ed1',
                      fontSize: '18px' 
                    }}>
                      {item.icon}
                    </div>
                    <div>
                      <Text strong style={{ fontSize: '16px' }}>{item.label}</Text>
                      <div>
                        <Text type="secondary" style={{ fontSize: '13px' }}>
                          {item.description}
                        </Text>
                      </div>
                    </div>
                  </div>
                }
                extra={
                  <Badge 
                    status={isEnabled ? "success" : "default"} 
                    text={isEnabled ? "Enabled" : "Disabled"} 
                  />
                }
                style={{
                  marginBottom: '16px',
                  borderRadius: '8px',
                  border: '1px solid #d9d9d9',
                  overflow: 'hidden'
                }}
              >
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  {Object.entries(item.properties).map(([propertyKey, propertyConfig]) => (
                    <div key={propertyKey} style={{ padding: '8px 0' }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-start',
                        marginBottom: '8px',
                        gap: '16px'
                      }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                            <Text strong>{propertyConfig.label}</Text>
                            <Tooltip title={propertyConfig.description}>
                              <QuestionCircleOutlined style={{ color: '#8c8c8c', fontSize: '14px' }} />
                            </Tooltip>
                          </div>
                          <Text type="secondary" style={{ fontSize: '13px' }}>
                            {propertyConfig.description}
                          </Text>
                        </div>
                        <div style={{ minWidth: propertyConfig.type === 'switch' ? 'auto' : '200px' }}>
                          {renderInputComponent(item.key, propertyKey, propertyConfig)}
                        </div>
                      </div>
                      {propertyKey !== Object.keys(item.properties).slice(-1)[0] && (
                        <Divider style={{ margin: '12px 0' }} />
                      )}
                    </div>
                  ))}
                </Space>
              </Panel>
            );
          })}
        </Collapse>
      )}

      <div style={{ 
        marginTop: '32px', 
        padding: '16px', 
        backgroundColor: '#f9f9f9', 
        borderRadius: '8px',
        border: '1px dashed #d9d9d9'
      }}>
        <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircleOutlined style={{ color: '#52c41a' }} />
          Need help with these settings?
        </Title>
        <Text>
          These settings control what sections appear in your Electronic Medical Records. 
          Enable or disable sections based on your practice needs. Changes take effect immediately.
        </Text>
        <div style={{ marginTop: '12px' }}>
          <Text strong>Key Sections:</Text>
          <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
            <li><Text strong>Findings:</Text> Clinical examination results and assessment findings</li>
            <li><Text strong>Observations:</Text> General clinical observations and additional notes</li>
            <li><Text strong>Diagnosis:</Text> Medical diagnosis and conditions</li>
            <li><Text strong>Medicines:</Text> Prescription and medication management</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EMRSettings;