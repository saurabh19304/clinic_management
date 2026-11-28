import React, { useState, useEffect } from 'react';
import { Card, Button, Modal, Form, Input, Select, message, Row, Col, Typography, Tag, Space, Empty } from 'antd';
import { DeleteOutlined, BankOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BackButton from "../../../component/BackButton/BackButton";

const { Option } = Select;
const { Title, Text } = Typography;
const MESSAGE_KEYS = {
    IFSC_REQUIRED: 'bank-details-ifsc-required',
    IFSC_VERIFY: 'bank-details-ifsc-verify',
    IFSC_SUBMIT: 'bank-details-ifsc-submit',
    GENERAL: 'bank-details-general',
};

const BankDetails = () => {
    const [bankDetails, setBankDetails] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const [messageApi, contextHolder] = message.useMessage();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [isIFSCVerified, setIsIFSCVerified] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [resMessage, setResMessage] = useState(null);
   const getSelectedBranchDetails = () => {
    try {
        const raw = localStorage.getItem("selectedBranchDetails");
        return raw ? JSON.parse(raw) : {};
    } catch (e) {
        console.error("Corrupted selectedBranchDetails in localStorage:", e);
        return {};
    }
};

const [selectedBranchDetails] = useState(getSelectedBranchDetails);

    useEffect(() => {
        fetchBankDetails();
    }, []);

    const fetchBankDetails = async () => {
        setLoading(true);
        try {
            const branchId = selectedBranchDetails?.id || localStorage.getItem("selectedBranch") || localStorage.getItem("branchId");
            const response = await axios.get('/apiV1/bank-account/', { 
                params: branchId ? { branch: branchId } : {} 
            });
            const data = response?.data;
            const list = Array.isArray(data)
                ? data
                : (Array.isArray(data?.results) ? data.results : (Array.isArray(data?.result) ? data.result : (Array.isArray(data?.data) ? data.data : [])));
            setBankDetails(list);
        } catch (error) {
            console.error('Error fetching bank details:', error);
            messageApi.open({
                key: MESSAGE_KEYS.GENERAL,
                type: 'error',
                content: 'Failed to fetch bank details',
            });
        } finally {
            setLoading(false);
        }
    };

    const showModal = () => {
        messageApi.destroy(MESSAGE_KEYS.IFSC_REQUIRED);
        messageApi.destroy(MESSAGE_KEYS.IFSC_VERIFY);
        messageApi.destroy(MESSAGE_KEYS.IFSC_SUBMIT);
        setIsIFSCVerified(false);
        setResMessage(null);
        setIsModalVisible(true);
    };

    const handleCancel = () => {
        messageApi.destroy(MESSAGE_KEYS.IFSC_REQUIRED);
        messageApi.destroy(MESSAGE_KEYS.IFSC_VERIFY);
        messageApi.destroy(MESSAGE_KEYS.IFSC_SUBMIT);
        setIsModalVisible(false);
        form.resetFields();
    };

    const onFinish = async (values) => {
        if (!isIFSCVerified) {
            messageApi.open({
                key: MESSAGE_KEYS.IFSC_SUBMIT,
                type: 'error',
                content: 'Please verify the IFSC Code before submitting',
            });
            return;
        }

        const branchId = selectedBranchDetails?.id || localStorage.getItem("selectedBranch") || localStorage.getItem("branchId");
        let obj = {
            ...values,
            ifsc_code: values?.ifsc_code?.trim()?.toUpperCase(),
            branch: branchId
        };
        setSubmitLoading(true);
        try {
            await axios.post('/apiV1/bank-account/', obj);
            messageApi.open({
                key: MESSAGE_KEYS.GENERAL,
                type: 'success',
                content: 'Bank details added successfully',
            });
            messageApi.destroy(MESSAGE_KEYS.IFSC_REQUIRED);
            messageApi.destroy(MESSAGE_KEYS.IFSC_VERIFY);
            messageApi.destroy(MESSAGE_KEYS.IFSC_SUBMIT);
            setIsModalVisible(false);
            form.resetFields();
            fetchBankDetails();
            setResMessage(null);
        } catch (error) {
            console.error('Error adding bank details:', error);
            messageApi.open({
                key: MESSAGE_KEYS.GENERAL,
                type: 'error',
                content: 'Failed to add bank details',
            });
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/apiV1/bank-account/${id}/`);
            messageApi.open({
                key: MESSAGE_KEYS.GENERAL,
                type: 'success',
                content: 'Bank details deleted successfully',
            });
            fetchBankDetails();
        } catch (error) {
            console.error('Error deleting bank details:', error);
            messageApi.open({
                key: MESSAGE_KEYS.GENERAL,
                type: 'error',
                content: 'Failed to delete bank details',
            });
        }
    };

    const handleSetDefault = async (id) => {
        try {
            await axios.put(`/apiV1/bank-account/${id}/`, { is_default: true });
            messageApi.open({
                key: MESSAGE_KEYS.GENERAL,
                type: 'success',
                content: 'Default bank details updated',
            });
            fetchBankDetails();
        } catch (error) {
            console.error('Error setting default bank:', error);
            messageApi.open({
                key: MESSAGE_KEYS.GENERAL,
                type: 'error',
                content: 'Failed to set default bank',
            });
        }
    };

    // ---- FIXED VERIFICATION LOGIC ----
    const verifyIfscCode = () => {
        const ifscCodeRaw = form.getFieldValue('ifsc_code');
        const ifscCode = ifscCodeRaw?.trim()?.toUpperCase();
        form.setFieldValue('ifsc_code', ifscCode);

        if (!ifscCode) {
            messageApi.open({
                key: MESSAGE_KEYS.IFSC_REQUIRED,
                type: 'error',
                content: 'Please enter IFSC code',
            });
            return;
        }
        if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) {
            setIsIFSCVerified(false);
            messageApi.open({
                key: MESSAGE_KEYS.IFSC_VERIFY,
                type: 'error',
                content: 'Please enter a valid IFSC code (Example: SBIN0000270)',
            });
            return;
        }

        setIsVerifying(true);

       
        axios.post('/apiV1/ifsc/', { ifsc_code: ifscCode })
            .then((response) => {
               
                console.log('IFSC verify raw response:', response?.data);
                setResMessage(response?.data)

                const apiData = response?.data || {};

                
                const hasExplicitError =
                    apiData?.error === true ||
                    apiData?.success === false ||
                    (typeof apiData?.status === 'boolean' && apiData.status === false);

                const verificationPassed = response?.status === 200 && !hasExplicitError;

                if (verificationPassed) {
                    setIsIFSCVerified(true);
                    messageApi.open({
                        key: MESSAGE_KEYS.IFSC_VERIFY,
                        type: 'success',
                        content: 'IFSC code is verified successfully',
                    });
                    // Show whatever human-readable info the backend gave back
                    // (bank name / branch / address), not just a "message" field.
                  
                     const payload = apiData?.data || apiData;
                    const info = [payload?.BANK || payload?.bank_name, payload?.BRANCH || payload?.branch, payload?.ADDRESS || payload?.address]
                        .filter(Boolean)
                        .join(', ') || null;
                    setResMessage(info || null);
                } else {
                    setIsIFSCVerified(false);
                    messageApi.open({
                        key: MESSAGE_KEYS.IFSC_VERIFY,
                        type: 'error',
                        content: apiData?.message || 'IFSC code verification failed',
                    });
                    setResMessage(null);
                }
            })
            .catch((error) => {
                console.error('IFSC verification error:', error?.response?.data || error);
                setIsIFSCVerified(false);
                setResMessage(null);
                messageApi.open({
                    key: MESSAGE_KEYS.IFSC_VERIFY,
                    type: 'error',
                    content: error?.response?.data?.message || 'IFSC verification failed due to an internal error.',
                });
            })
            .finally(() => {
                setIsVerifying(false);
            });
    };

    return (
        <div className="p-4">
            {contextHolder}
            <Row style={{ display: "flex", justifyContent: "space-between" }}>
                <Col className="d-flex align-items-center">
                    <Title level={3}>Establishment Deposit Method</Title>
                </Col>
                <Col>
                    <BackButton
                        className="ml-4 my-2"
                        onClick={() => navigate('/config/basic-details')}
                    />
                </Col>
            </Row>
            <Card style={{ backgroundColor: "#FAFAFA" }} loading={loading}>
                <Row gutter={[16, 16]}>
                    {Array.isArray(bankDetails) && bankDetails.length > 0 ? (
                        bankDetails.map(detail => (
                            <Col xs={24} sm={24} md={12} lg={8} xl={8} key={detail?.id}>
                                <Card hoverable className="h-full">
                                    <Card.Meta
                                        avatar={<BankOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
                                        title={<Text strong>{detail?.account_holder_name}</Text>}
                                        description={
                                            <>
                                                <Text type="secondary">
                                                    Account ending in {String(detail?.account_number || '').slice(-4)}
                                                </Text>
                                                <br />
                                                <Text type="secondary">{detail?.bank_name}</Text>
                                            </>
                                        }
                                    />
                                    <Space className="w-full justify-between mt-4" wrap>
                                        {Boolean(detail?.is_default) ? (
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
                        ))
                    ) : (
                        !loading && (
                            <Col span={24} style={{ textAlign: "center", padding: "32px 0" }}>
                                <Empty description="No bank details added yet" />
                            </Col>
                        )
                    )}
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
                open={isModalVisible}
                visible={isModalVisible}
                onCancel={handleCancel}
                footer={null}
            >
                <Form
                    form={form}
                    onFinish={onFinish}
                    layout="vertical"
                    onValuesChange={(changedValues) => {
                        if (Object.prototype.hasOwnProperty.call(changedValues, 'ifsc_code')) {
                            setIsIFSCVerified(false);
                            setResMessage(null);
                            messageApi.destroy(MESSAGE_KEYS.IFSC_VERIFY);
                            messageApi.destroy(MESSAGE_KEYS.IFSC_SUBMIT);
                        }
                    }}
                >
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
                            <Input
                                placeholder='Enter 11 digit IFSC code (Example : SBIN0000270)'
                                maxLength={11}
                                onChange={(e) => {
                                    const normalized = e.target.value?.toUpperCase()?.replace(/[^A-Z0-9]/g, '').slice(0, 11);
                                    form.setFieldValue('ifsc_code', normalized);
                                }}
                                suffix={
                                <Button
                                    size='small'
                                    type='primary'
                                    htmlType='button'
                                    onClick={verifyIfscCode}
                                    loading={isVerifying}
                                    disabled={isVerifying}
                                    style={{
                                        backgroundColor: isIFSCVerified ? 'green' : '#1677ff',
                                        borderColor: isIFSCVerified ? '#52c41a' : undefined,
                                        color: 'white'
                                    }}
                                >
                                    {isIFSCVerified ? 'Verified' : 'Verify'}
                                </Button>
                            }
                            />
                        </Form.Item>
                        {
                            resMessage ?
                                <p className='mb-2 px-4' style={{ marginTop: '-20px', fontSize: '12px', color: 'red'  }}>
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
                                <Button type="primary" htmlType="submit" loading={submitLoading} disabled={submitLoading}>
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
