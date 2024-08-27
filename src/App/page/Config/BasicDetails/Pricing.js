import React, { useState, useEffect } from 'react';
import { Card, Input, Button, List, Typography, message, Row, Col, Tag, Spin } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const { Text } = Typography;

const Pricing = () => {
    const [services, setServices] = useState([]);
    const [newService, setNewService] = useState('');
    const [newCharge, setNewCharge] = useState('');
    const [newGST, setNewGST] = useState('1');
    const [loading, setLoading] = useState(false);
    const [selectedBranch] = useState(
        JSON.parse(localStorage.getItem("selectedBranchDetails"))
    );
    const navigate = useNavigate();

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`/apiV1/service-charge/`, {
                params: { branch: selectedBranch?.id }
            });
            if (response.status === 200) {
                setServices(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch services:', error);
            message.error('Failed to fetch services');
        } finally {
            setLoading(false);
        }
    };

    const addService = async () => {
        if (!newService || !newCharge) {
            message.warning('Please enter both service name and charge');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('/apiV1/service-charge/', {
                service: newService,
                charge: parseInt(newCharge),
                // gst: newGST ? parseFloat(newGST) : undefined,
                gst: 1,
                branch: selectedBranch?.id,
            });

            setServices([...services, response.data]);
            setNewService('');
            setNewCharge('');
            setNewGST('');
            message.success('Service added successfully');
        } catch (error) {
            console.error('Failed to add service:', error);
            message.error('Failed to add service');
        } finally {
            setLoading(false);
        }
    };

    const removeService = async (id) => {
        setLoading(true);
        try {
            await axios.delete(`/apiV1/service-charge/${id}/`);
            setServices(services.filter(service => service.id !== id));
            message.success('Service removed successfully');
        } catch (error) {
            console.error('Failed to remove service:', error);
            message.error('Failed to remove service');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Row style={{ display: "flex", justifyContent: "space-between", padding: "10px" }}>
                <Col className="d-flex align-items-center">
                    <Typography.Title level={3} className="ml-3 my-2">
                        Charge of Services Fees
                    </Typography.Title>
                </Col>
                <Col>
                    <Button
                        className="ml-4 my-2"
                        type="primary"
                        onClick={() => navigate('/config/basic-details')}
                    >
                        Go Back
                    </Button>
                </Col>
            </Row>
            <Card style={{ backgroundColor: '#FAFAFA', margin: '20px' }}>
                <Spin spinning={loading}>
                    {services.length > 0 && (
                        <List
                            dataSource={services}
                            renderItem={(item) => (
                                <List.Item
                                    style={{ backgroundColor: 'white', padding: '8px 16px', borderRadius: '4px', width: '100%', marginBottom: '8px' }}
                                    actions={[
                                        <DeleteOutlined onClick={() => removeService(item.id)} style={{ color: 'red' }} />
                                    ]}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                                        <Text style={{ fontSize: '14px' }}>
                                            <strong>{item.service}</strong>
                                        </Text>
                                        <div>
                                            <Tag style={{ fontSize: '14px', width: '100px', textAlign: 'center', marginRight: '8px' }} color='green'>
                                                ₹ {item.charge}
                                            </Tag>
                                            {item.gst && (
                                                <Tag style={{ fontSize: '14px', width: '100px', textAlign: 'center' }} color='blue'>
                                                    GST: {item.gst}
                                                </Tag>
                                            )}
                                        </div>
                                    </div>
                                </List.Item>
                            )}
                        />
                    )}

                    <div style={{ marginTop: 16 }}>
                        <Row gutter={16}>
                            <Col xs={24} sm={24} md={8}>
                                <Input
                                    placeholder="Enter Service Name"
                                    value={newService}
                                    onChange={(e) => setNewService(e.target.value)}
                                    style={{ marginBottom: '8px' }}
                                />
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Input
                                    placeholder="Enter Charge (₹)"
                                    value={newCharge}
                                    onChange={(e) => setNewCharge(e.target.value)}
                                    style={{ marginBottom: '8px' }}
                                />
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Input
                                    placeholder="Enter GST (%)"
                                    defaultValue={'0 %'}
                                    disabled={true}
                                    // value={newGST}
                                    // onChange={(e) => setNewGST(e.target.value)}
                                    style={{ marginBottom: '8px' }}
                                />
                            </Col>
                            <Col xs={24} sm={24} md={4}>
                                <Button type="primary" icon={<PlusOutlined />} onClick={addService} style={{ width: '100%' }}>
                                    Add
                                </Button>
                            </Col>
                        </Row>
                    </div>

                    <Text type="secondary" style={{ display: 'block', marginTop: 16 }}>
                        These charges are reported by the practitioner for informational purposes only.
                        Finally, it can vary depending on the type of treatment performed in the office, the
                        number of consultations and the additional procedures required. If prices are
                        exceeded, the practitioner should already have an element of caution for the
                        patient.
                    </Text>
                </Spin>
            </Card>
        </>
    );
};

export default Pricing;