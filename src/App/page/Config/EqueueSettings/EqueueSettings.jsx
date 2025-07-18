import React, { useState, useEffect } from 'react';
import { Card, InputNumber, Button, message, Form, Typography, Row, Col, Spin } from 'antd';
import { SaveOutlined, SettingOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useData } from '../../../../context/data-context';

const { Title, Text } = Typography;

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
          message.info('Queue position initialized to 0');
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
      message.success('Queue position updated successfully!');
    } catch (error) {
      console.error('Error updating queue position:', error);
      message.error(
        error?.response?.data?.message || 
        'Failed to update queue position'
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
    <div style={{ padding: '24px' }}>
      <Row justify="center">
        <Col xs={24} sm={20} md={16} lg={12} xl={10}>
          <Card
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <SettingOutlined />
                <span>Equeue Position Control</span>
              </div>
            }
            bordered={false}
            style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          >
            {fetchLoading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" />
                <div style={{ marginTop: '16px' }}>
                  <Text>Loading current settings...</Text>
                </div>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: '24px' }}>
                  <Title level={5} style={{ marginBottom: '8px' }}>
                    Current Queue Position
                  </Title>
                  <Text type="secondary">
                    Set your preferred starting position in the queue. This will be used 
                    when creating new appointments.
                  </Text>
                </div>

                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleSubmit}
                  style={{ width: '100%' }}
                >
                  <Form.Item
                    label="Preferred Queue Position"
                    name="preferred_queue_position"
                    rules={[
                      {
                        required: true,
                        message: 'Please enter a queue position'
                      },
                      {
                        type: 'number',
                        min: 1,
                        message: 'Position must be at least 1'
                      }
                    ]}
                  >
                    <InputNumber
                      placeholder="Enter position number"
                      style={{ width: '100%' }}
                      min={1}
                      max={9999}
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0 }}>
                    <Row gutter={[16, 16]}>
                      <Col xs={24} sm={12}>
                        <Button
                          type="primary"
                          htmlType="submit"
                          loading={loading}
                          size="large"
                          style={{ width: '100%' }}
                          icon={<SaveOutlined />}
                        >
                          Save Position
                        </Button>
                      </Col>
                      <Col xs={24} sm={12}>
                        <Button
                          type="default"
                          onClick={handleReset}
                          size="large"
                          style={{ width: '100%' }}
                          disabled={loading}
                        >
                          Reset
                        </Button>
                      </Col>
                    </Row>
                  </Form.Item>
                </Form>

                {currentPosition !== null && (
                  <div style={{ 
                    marginTop: '24px', 
                    padding: '16px', 
                    backgroundColor: '#f6f8fa', 
                    borderRadius: '8px',
                    border: '1px solid #e1e8ed'
                  }}>
                    <Text strong>Current Setting: </Text>
                    <Text code>{currentPosition}</Text>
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