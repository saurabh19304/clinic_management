import React, { useState } from 'react';
import { Card, Radio, Button, Typography, Row, Col, Modal, Form, Input, Select } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

const { Text } = Typography;
const { Option } = Select;

const BankDetails = () => {
    const [isModalVisible, setIsModalVisible] = useState(false);

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        setIsModalVisible(false);
    };

    const handleSave = () => {
        // Handle save logic here
        setIsModalVisible(false);
    };

    return (
        <div style={{ padding: '20px' }}>
            <Button type="link" style={{ padding: 0, marginBottom: '20px' }}>
                <Text style={{ fontSize: '16px', color: '#1890ff' }}>&lt; Back</Text>
            </Button>
            <Text style={{ display: 'block', marginBottom: '10px', fontSize: '16px' }}>
                Establishment Deposit method <Text type="danger">*</Text>
            </Text>
            <Card>
                <Radio.Group defaultValue="a" style={{ width: '100%' }}>
                    <Card style={{ marginBottom: '10px' }}>
                        <Row align="middle">
                            <Col span={18}>
                                <Radio value="a">
                                    <Text strong>Rakesh Nandre</Text>
                                    <br />
                                    <Text type="secondary">ending in 9874</Text>
                                </Radio>
                            </Col>
                            <Col span={6} style={{ textAlign: 'right' }}>
                                <Button type="primary" size="small">
                                    Default for Deposit
                                </Button>
                            </Col>
                        </Row>
                    </Card>
                    <Card>
                        <Row align="middle">
                            <Col span={18}>
                                <Radio value="b">
                                    <Text strong>Rakesh Nandre</Text>
                                    <br />
                                    <Text type="secondary">ending in 9874</Text>
                                </Radio>
                            </Col>
                            <Col span={6} style={{ textAlign: 'right' }}>
                                <Button type="link" size="small" danger icon={<DeleteOutlined />} />
                            </Col>
                        </Row>
                    </Card>
                </Radio.Group>
            </Card>
            <Button type="primary" style={{ marginTop: '20px' }} onClick={showModal}>
                Add new bank details
            </Button>

            <Modal
                title="Add New Bank Details"
                visible={isModalVisible}
                onCancel={handleCancel}
                footer={[
                    <Button key="cancel" onClick={handleCancel}>
                        Cancel
                    </Button>,
                    <Button key="save" type="primary" onClick={handleSave}>
                        Save
                    </Button>,
                ]}
            >
                <Form layout="vertical">
                    <Form.Item label="Account Holder Name" required>
                        <Input placeholder="Enter Account Holder Name" />
                    </Form.Item>
                    <Form.Item label="Account Number" required>
                        <Input placeholder="Enter Account Number" />
                    </Form.Item>
                    <Form.Item label="Re-Confirm Account Number" required>
                        <Input placeholder="Enter Account Number" />
                    </Form.Item>
                    <Form.Item label="Bank Name" required>
                        <Input placeholder="Enter Bank Name" />
                    </Form.Item>
                    <Form.Item label="IFSC Code" required>
                        <Input placeholder="Enter 11 Digit IFSC code" suffix={<Text type="success">Verified</Text>} />
                    </Form.Item>
                    <Form.Item label="Account Type" required>
                        <Select defaultValue="Saving Account">
                            <Option value="saving">Saving Account</Option>
                            <Option value="current">Current Account</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item label="Branch Address" required>
                        <Input placeholder="Enter Address" suffix={<Text type="success">Verified</Text>} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default BankDetails;

