import React, { useState, useEffect } from 'react';
import { Card, Button, Modal, Form, Input, Select, message, Row, Col, Typography, Tag, Space } from 'antd';
import { DeleteOutlined, BankOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const { Option } = Select;
const { Title, Text } = Typography;
const MESSAGE_KEYS = {
    IFSC_REQUIRED: 'bank-details-ifsc-required',
    IFSC_VERIFY: 'bank-details-ifsc-verify',
    IFSC_SUBMIT: 'bank-details-ifsc-submit',
};

const BankDetails = () => {
    const [bankDetails, setBankDetails] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [isIFSCVerified, setIsIFSCVerified] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [resMessage, setResMessage] = useState(null);
    const [selectedBranchDetails] = useState(
        JSON.parse(localStorage.getItem("selectedBranchDetails")) ?? {}
    );
    useEffect(() => {
        fetchBankDetails();
    }, []);

    const fetchBankDetails = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/apiV1/bank-account/', { params: { branch: selectedBranchDetails?.id } });
            setBankDetails(response?.data);
        } catch (error) {
            console.error('Error fetching bank details:', error);
            message.error('Failed to fetch bank details');
        } finally {
            setLoading(false);
        }
    };

    const showModal = () => {
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        message.destroy(MESSAGE_KEYS.IFSC_REQUIRED);
        message.destroy(MESSAGE_KEYS.IFSC_VERIFY);
        message.destroy(MESSAGE_KEYS.IFSC_SUBMIT);
        setIsModalVisible(false);
        form.resetFields();
    };

    const onFinish = async (values) => {
        if (!isIFSCVerified) {
            message.open({
                key: MESSAGE_KEYS.IFSC_SUBMIT,
                type: 'error',
                content: 'Please verify the IFSC Code before submitting',
            });
            return;
        }

        let obj = {
            ...values,
            branch: selectedBranchDetails?.id
        }
        try {
            await axios.post('/apiV1/bank-account/', obj);
            message.success('Bank details added successfully');
            message.destroy(MESSAGE_KEYS.IFSC_REQUIRED);
            message.destroy(MESSAGE_KEYS.IFSC_VERIFY);
            message.destroy(MESSAGE_KEYS.IFSC_SUBMIT);
            setIsModalVisible(false);
            form.resetFields();
            fetchBankDetails();
            setResMessage(null);
        } catch (error) {
            console.error('Error adding bank details:', error);
            message.error('Failed to add bank details');
        }
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/apiV1/bank-account/${id}/`);
            message.success('Bank details deleted successfully');
            fetchBankDetails();
        } catch (error) {
            console.error('Error deleting bank details:', error);
            message.error('Failed to delete bank details');
        }
    };

    const handleSetDefault = async (id) => {
        try {
            await axios.put(`/apiV1/bank-account/${id}/`, { is_default: true });
            message.success('Default bank details updated');
            fetchBankDetails();
        } catch (error) {
            console.error('Error setting default bank:', error);
            message.error('Failed to set default bank');
        }
    };

    const verifyIfscCode = () => {
        const ifscCode = form.getFieldValue('ifsc_code');
        if (!ifscCode) {
            message.open({
                key: MESSAGE_KEYS.IFSC_REQUIRED,
                type: 'error',
                content: 'Please enter IFSC code',
            });
            return;
        }

        setIsVerifying(true);
        const formData = new FormData();
        formData.append('ifsc_code', ifscCode);

        axios.post('/apiV1/ifsc/', formData)
            .then((response) => {
                const { valid, message: apiMessage, status } = response.data;

                if (status == 200) {
                    setIsIFSCVerified(true);
                    message.open({
                        key: MESSAGE_KEYS.IFSC_VERIFY,
                        type: 'success',
                        content: 'IFSC code is verified successfully',
                    });
                    setResMessage(apiMessage)
                } else {
                    setIsIFSCVerified(false);
                    message.open({
                        key: MESSAGE_KEYS.IFSC_VERIFY,
                        type: 'error',
                        content: 'IFSC code verification failed',
                    });
                }
            })
            .catch((error) => {
                console.error('PAN verification error:', error);
                message.open({
                    key: MESSAGE_KEYS.IFSC_VERIFY,
                    type: 'error',
                    content: 'PAN verification failed due to an internal error.',
                });
            })
            .finally(() => {
                setIsVerifying(false);
            });
    };

    return (
        <div className="p-4">
            <Row style={{ display: "flex", justifyContent: "space-between" }}>
                <Col className="d-flex align-items-center">
                    <Title level={3}>Establishment Deposit Method</Title>
                </Col>
                <Col>
                    <Button className="ml-4 my-2" type="primary" onClick={() => navigate('/config/basic-details')}>
                        Go Back
                    </Button>
                </Col>
            </Row>
            <Card style={{ backgroundColor: "#FAFAFA" }} loading={loading}>
                <Row gutter={[16, 16]}>
                    {bankDetails?.length > 0 && bankDetails.map(detail => (
                        <Col xs={24} sm={24} md={12} lg={8} xl={8} key={detail?.id}>
                            <Card hoverable className="h-full">
                                <Card.Meta
                                    avatar={<BankOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
                                    title={<Text strong>{detail?.account_holder_name}</Text>}
                                    description={
                                        <>
                                            <Text type="secondary">Account ending in {detail?.account_number?.slice(-4)}</Text>
                                            <br />
                                            <Text type="secondary">{detail?.bank_name}</Text>
                                        </>
                                    }
                                />
                                <Space className="w-full justify-between mt-4" wrap>
                                    {detail.is_default ? (
                                        <Tag color="success" icon={<CheckCircleOutlined />}>Default for Deposit</Tag>
                                    ) : (
                                        <Button type="primary" onClick={() => handleSetDefault(detail?.id)} style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}>
                                            Set as Default
                                        </Button>
                                    )}
                                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(detail?.id)}>
                                        Delete
                                    </Button>
                                </Space>
                            </Card>
                        </Col>
                    ))}
                </Row>
                <Row justify="end" style={{ marginTop: '20px' }}>
                    <Col>
                        <Button type="primary" onClick={showModal} className="mt-4" icon={<BankOutlined />}>
                            Add new bank details
                        </Button>
                    </Col>
                </Row>

                <Row className='mt-4'>
                    <Col>
                        <Text style={{ color: 'grey' }}>
                            By submitting these bank details, I agree to accept online payment from patients after consultation through weldonehealth.in. Fees received from patients will be credited to this account.
                        </Text>
                    </Col>
                    <Col className='mt-2'>
                        <Text style={{ color: 'grey' }}>
                            <span style={{ color: 'red' }}>Note :</span> On submission of details, ₹1 will be credited to your account. This is to ensure that all your future settlements with Welldone are seamless.
                        </Text>
                    </Col>
                </Row>

            </Card>
            <Modal
                title="Add New Bank Details"
                visible={isModalVisible}
                onCancel={handleCancel}
                footer={null}
            >
                <Form form={form} onFinish={onFinish} layout="vertical">
                    <Form.Item
                        name="account_holder_name"
                        label="Account Holder Name"
                        rules={[
                            { required: true, message: 'Please enter the account holder name' },
                            { min: 2, message: 'Name must be at least 2 characters long' },
                            { pattern: /^[a-zA-Z\s]*$/, message: 'Name should only contain letters and spaces' }
                        ]}
                    >
                        <Input placeholder='Enter Account Holder Name' />
                    </Form.Item>
                    <Form.Item
                        name="account_number"
                        label="Account Number"
                        rules={[
                            { required: true, message: 'Please enter the account number' },
                            { min: 8, message: 'Account number must be at least 8 digits long' },
                            { max: 20, message: 'Account number cannot exceed 20 digits' },
                            { pattern: /^\d+$/, message: 'Account number should only contain digits' }
                        ]}
                    >
                        <Input placeholder='Enter Account Number' />
                    </Form.Item>
                    <Form.Item
                        name="reConfirmAccountNumber"
                        label="Re-Confirm Account Number"
                        dependencies={['account_number']}
                        rules={[
                            { required: true, message: 'Please re-enter the account number' },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('account_number') === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('The account numbers you entered do not match.'));
                                },
                            }),
                        ]}
                    >
                        <Input placeholder='Re-enter Account Number' />
                    </Form.Item>
                    <Form.Item
                        name="bank_name"
                        label="Bank Name"
                        rules={[
                            { required: true, message: 'Please enter the bank name' },
                            { min: 2, message: 'Bank name must be at least 2 characters long' },
                            { max: 50, message: 'Bank name cannot exceed 50 characters' }
                        ]}
                    >
                        <Input placeholder='Enter Bank Name' />
                    </Form.Item>

                    <>
                        <Form.Item
                            name="ifsc_code"
                            label="IFSC Code"
                            rules={[
                                { required: true, message: 'Please enter the IFSC code' },
                                { pattern: /^[A-Z]{4}0[A-Z0-9]{6}$/, message: 'Please enter a valid IFSC code (Example: SBIN0000270)' }
                            ]}
                        >
                            <Input placeholder='Enter 11 digit IFSC code (Example : SBIN0000270)' suffix={
                                <Button
                                    size='small'
                                    onClick={verifyIfscCode}
                                    loading={isVerifying}
                                    style={{
                                        backgroundColor: isIFSCVerified ? 'green' : '#1677ff',
                                        borderColor: isIFSCVerified ? '#52c41a' : undefined,
                                        color: 'white'
                                    }}
                                >
                                    {isIFSCVerified ? 'Verified' : 'Verify'}
                                </Button>
                            } />
                        </Form.Item>
                        {
                            resMessage ?
                                <p className='mb-2 px-4' style={{ marginTop: '-20px', fontSize: '12px', color: 'grey' }}>
                                    {resMessage}
                                </p> : <></>
                        }
                    </>
                    <Form.Item
                        name="account_type"
                        label="Account Type"
                        rules={[{ required: true, message: 'Please select the account type' }]}
                    >
                        <Select placeholder='Select Account Type'>
                            <Option value="Saving">Savings Account</Option>
                            <Option value="Current">Current Account</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item
                        name="branch_name"
                        label="Branch Name"
                        rules={[
                            { required: true, message: 'Please enter the branch name' },
                            { max: 50, message: 'Branch name cannot exceed 50 characters' }
                        ]}
                    >
                        <Input placeholder='Enter Branch Name' />
                    </Form.Item>
                    <Form.Item
                        name="bank_address"
                        label="Bank Address"
                        rules={[
                            { required: true, message: 'Please enter the bank address' },
                            { max: 200, message: 'Address cannot exceed 200 characters' }
                        ]}
                    >
                        <Input.TextArea placeholder='Enter Bank Address' rows={3} />
                    </Form.Item>
                    <Row justify="end" style={{ marginTop: '20px' }}>
                        <Col>
                            <Form.Item>
                                <Button type="primary" htmlType="submit">
                                    Submit
                                </Button>
                            </Form.Item>
                        </Col>
                    </Row>

                </Form>
            </Modal>
        </div>
    );
};

export default BankDetails;
