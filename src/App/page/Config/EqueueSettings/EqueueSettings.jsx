import React, { useState, useEffect } from 'react';
import { Card, InputNumber, Button, message, Form, Typography, Row, Col, Spin, Alert, Steps } from 'antd';
import { SaveOutlined, SettingOutlined, InfoCircleOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useData } from '../../../../context/data-context';

const { Title, Text } = Typography;
const { Step } = Steps;

const EqueueSettings = () => {
  const [form] = Form.useForm();
  const { dataState } = useData();
  const { selectedBranch } = dataState;
  
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [currentPosition, setCurrentPosition] = useState(null);

  // Fetch current preferred queue position
  useEffect(() => {
    if (selectedBranch) {
      fetchCurrentPosition();
    }
  }, [selectedBranch]);

  const fetchCurrentPosition = async () => {
    if (!selectedBranch) {
      message.error('No branch selected');
      return;
    }

    setFetchLoading(true);
    try {
      const response = await axios.get(`/apiV1/user-branch/${selectedBranch}/`);
      const position = response.data?.preferred_queue_position;
      setCurrentPosition(position);
      form.setFieldsValue({ 
        preferred_queue_position: position 
      });
    } catch (error) {
      console.error('Error fetching queue position:', error);
      
      // Handle 404 error by creating a new entry with value 0
      if (error?.response?.status === 404) {
        try {
          await axios.post(`/apiV1/user-branch/${selectedBranch}/`, {
            preferred_queue_position: 0
          });
          setCurrentPosition(0);
          form.setFieldsValue({ 
            preferred_queue_position: 0 
          });
          message.info('Queue position initialized to default value');
        } catch (postError) {
          console.error('Error creating queue position:', postError);
          message.error(
            postError?.response?.data?.message || 
            'Failed to initialize queue position'
          );
        }
      } else {
        message.error(
          error?.response?.data?.message || 
          'Failed to fetch current queue position'
        );
      }
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSubmit = async (values) => {
    if (!selectedBranch) {
      message.error('No branch selected');
      return;
    }

    setLoading(true);
    try {
      await axios.put(`/apiV1/user-branch/${selectedBranch}/`, {
        preferred_queue_position: values.preferred_queue_position
      });
      
      setCurrentPosition(values.preferred_queue_position);
      message.success('Your preferred position has been saved successfully!');
    } catch (error) {
      console.error('Error updating queue position:', error);
      message.error(
        error?.response?.data?.message || 
        'Failed to update your preferred position'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    form.setFieldsValue({ 
      preferred_queue_position: currentPosition 
    });
  };

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <Row justify="center">
        <Col xs={24}>
          <Card
            title={

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                <h1 style={{ margin: 0, fontWeight: "bold", color: '#1f1f1f' }}>Queue Settings</h1>
              </div>
            }
            bordered={false}
            style={{ 
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              borderRadius: '12px'
            }}
          >
            {fetchLoading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px' }}>
                  <Text>Loading your settings...</Text>
                </div>
              </div>
            ) : (
              <>
                <Alert
                  message="How Queue Positions Work"
                  description={
                    <div>
                      <p>Your preferred position determines where you'll start in the queue when creating new appointments.</p>
                      <p style={{ marginTop: '8px', marginBottom: 0 }}>
                        <strong>Example:</strong> If you set this to 5, your next appointment will start at position 5 in the queue.
                      </p>
                    </div>
                  }
                  type="info"
                  showIcon
                  icon={<InfoCircleOutlined />}
                  style={{ marginBottom: '24px', borderRadius: '8px' }}
                />
                
                <div style={{ marginBottom: '24px' }}>
                  <Steps 
                    progressDot 
                    current={-1} 
                    size="small"
                    style={{ marginBottom: '20px' }}
                  >
                    <Step title="Set Preference" />
                    <Step title="Create Appointment" />
                    <Step title="Start at Your Position" />
                  </Steps>
                  
                  <Title level={5} style={{ marginBottom: '8px', color: '#262626' }}>
                    Your Preferred Starting Position
                  </Title>
                  <Text type="secondary" style={{ fontSize: '14px' }}>
                    Enter a number that represents where you'd like to begin in the queue line.
                    Lower numbers mean you'll be served earlier.
                  </Text>
                </div>

                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleSubmit}
                  style={{ width: '100%' }}
                >
                  <Form.Item
                    label={
                      <span style={{ fontWeight: 500 }}>
                        Position Number 
                        <span style={{ color: '#ff4d4f', marginLeft: '4px' }}>*</span>
                      </span>
                    }
                    name="preferred_queue_position"
                    rules={[
                      {
                        required: true,
                        message: 'Please enter your preferred position number'
                      },
                      {
                        type: 'number',
                        min: 1,
                        message: 'Position must be at least 1'
                      }
                    ]}
                    extra="Enter a number between 1 and 9999"
                  >
                    <InputNumber
                      placeholder="e.g., 5"
                      style={{ width: '100%' }}
                      min={1}
                      max={9999}
                      size="large"
                      prefix={<span style={{ color: '#bfbfbf' }}>#</span>}
                    />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0, marginTop: '32px' }}>
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <Button
                          type="primary"
                          htmlType="submit"
                          loading={loading}
                          size="large"
                          style={{ 
                            width: '100%',
                            backgroundColor: '#1890ff',
                            borderColor: '#1890ff',
                            borderRadius: '6px',
                            height: '44px',
                            fontWeight: 500
                          }}
                          icon={<SaveOutlined />}
                        >
                          Save Preference
                        </Button>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Button
                          type="default"
                          onClick={handleReset}
                          size="large"
                          style={{ 
                            width: '100%',
                            borderRadius: '6px',
                            height: '44px'
                          }}
                          disabled={loading}
                        >
                          Cancel Changes
                        </Button>
                      </Col>
                    </Row>
                  </Form.Item>
                </Form>

                {currentPosition !== null && (
                  <div style={{ 
                    marginTop: '32px', 
                    padding: '16px', 
                    backgroundColor: '#f6ffed', 
                    borderRadius: '8px',
                    border: '1px solid #b7eb8f'
                  }}>
                    <Text strong style={{ color: '#389e0d' }}>Current Setting: </Text>
                    <Text 
                      style={{ 
                        backgroundColor: '#389e0d',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        marginLeft: '8px',
                        fontWeight: 'bold'
                      }}
                    >
                      Position #{currentPosition}
                    </Text>
                    <div style={{ marginTop: '8px', color: '#389e0d', fontSize: '14px' }}>
                      This is your currently saved preference for new appointments.
                    </div>
                  </div>
                )}
              </>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default EqueueSettings;
