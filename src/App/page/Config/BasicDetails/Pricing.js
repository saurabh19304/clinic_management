import React, { useState, useEffect } from 'react';
import { Card, Input, Button, List, Typography, message, Row, Col, Tag, Spin, Select } from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, SaveOutlined, CloseOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BackButton from "../../../component/BackButton/BackButton";

const { Text } = Typography;
const MESSAGE_KEYS = {
    CHARGE_WARNING: 'pricing-charge-warning',
};

// gst is a plain string field on ServiceCharge (not a related object,
// not a separate id) — backend returns e.g. gst: "cgst/sgst" directly.
const TAX_TYPE_OPTIONS = [
    { value: 'igst', label: 'IGST' },
    { value: 'cgst/sgst', label: 'CGST/SGST' },
    { value: 'other', label: 'Other' },
];

// ---- Validation rules -------------------------------------------------
// Service Name : required, 3-50 chars, letters/numbers/spaces/hyphen only
// Charge       : required, numeric only, > 0, max 7 digits
// GST %        : optional, numeric only, 0-100, max 2 decimal places
const SERVICE_NAME_REGEX = /^[A-Za-z0-9\s-]{3,50}$/;
const CHARGE_REGEX = /^\d{1,7}$/;
const GST_PERCENTAGE_REGEX = /^\d{1,3}(\.\d{1,2})?$/;

const isServiceNameValid = (name) => SERVICE_NAME_REGEX.test((name ?? '').trim());

const isChargeValid = (charge) => {
    if (!charge) return false;
    if (!CHARGE_REGEX.test(charge)) return false;
    return parseInt(charge, 10) > 0;
};

// GST percentage is optional — an empty value is considered valid.
const isGSTPercentageValid = (pct) => {
    if (pct === '' || pct === undefined || pct === null) return true;
    if (!GST_PERCENTAGE_REGEX.test(pct)) return false;
    const num = parseFloat(pct);
    return num >= 0 && num <= 100;
};
// ------------------------------------------------------------------------

const Pricing = () => {
    const [services, setServices] = useState([]);
    const [newService, setNewService] = useState('');
    const [newCharge, setNewCharge] = useState('');
    const [newGST, setNewGST] = useState(undefined); // holds selected tax type string
    const [newGSTPercentage, setNewGSTPercentage] = useState('');
    const [loading, setLoading] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [editServiceName, setEditServiceName] = useState('');
    const [editChargeValue, setEditChargeValue] = useState('');
    const [editGST, setEditGST] = useState(undefined); // holds selected tax type string
    const [editGSTPercentage, setEditGSTPercentage] = useState('');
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

    // Strips everything except digits — used for the Charge field.
    const sanitizeChargeInput = (value) => {
        return value?.replace(/\D/g, '') ?? '';
    };

    // Keeps letters, numbers, spaces and hyphens — used for Service Name.
    const sanitizeServiceNameInput = (value) => {
        return (value ?? '').replace(/[^A-Za-z0-9\s-]/g, '').slice(0, 50);
    };

    // Allows digits + a single decimal point, capped at 2 decimal places
    // and a max value of 100 — used for the GST % field.
    const sanitizeDecimalInput = (value) => {
        let v = (value ?? '').replace(/[^0-9.]/g, '');

        const parts = v.split('.');
        if (parts.length > 2) {
            v = parts[0] + '.' + parts.slice(1).join('');
        }

        const [whole, decimal] = v.split('.');
        if (decimal?.length > 2) {
            v = `${whole}.${decimal.slice(0, 2)}`;
        }

        if (parseFloat(v) > 100) {
            v = '100';
        }

        return v;
    };

    const preventNonDigitKey = (event) => {
        if (event.key.length === 1 && !/[0-9]/.test(event.key)) {
            event.preventDefault();
        }
    };

    const preventNonDigitPaste = (event) => {
        const pasted = event.clipboardData.getData('text');
        if (pasted && !/^\d+$/.test(pasted)) {
            event.preventDefault();
        }
    };

    // Derived validity for the "Add" form
    const isAddServiceNameValid = isServiceNameValid(newService);
    const isAddChargeValid = isChargeValid(newCharge);
    const isAddGSTPercentageValid = isGSTPercentageValid(newGSTPercentage);
    const isAddFormValid = isAddServiceNameValid && isAddChargeValid && isAddGSTPercentageValid;

    // Derived validity for the "Edit" form
    const isEditServiceNameValid = isServiceNameValid(editServiceName);
    const isEditChargeValid = isChargeValid(editChargeValue);
    const isEditGSTPercentageValid = isGSTPercentageValid(editGSTPercentage);
    const isEditFormValid = isEditServiceNameValid && isEditChargeValid && isEditGSTPercentageValid;

    const addService = async () => {
        if (!isAddFormValid) {
            if (!isAddServiceNameValid) {
                message.open({ key: MESSAGE_KEYS.CHARGE_WARNING, type: 'warning', content: 'Service name must be 3-50 characters (letters, numbers, spaces, hyphens only)' });
            } else if (!isAddChargeValid) {
                message.open({ key: MESSAGE_KEYS.CHARGE_WARNING, type: 'warning', content: 'Charge is required and must be a number greater than 0 (max 7 digits)' });
            } else {
                message.open({ key: MESSAGE_KEYS.CHARGE_WARNING, type: 'warning', content: 'GST percentage must be between 0 and 100, with up to 2 decimal places' });
            }
            return;
        }

        setLoading(true);
        try {
            const gstPercentage = newGSTPercentage ? parseFloat(newGSTPercentage) : null;
            const response = await axios.post('/apiV1/service-charge/', {
                branch: selectedBranch?.id,
                service: newService.trim(),
                charge: parseInt(newCharge, 10),
                gst: {
                    label: newGST,
                    tax_type: newGST ?? null,
                    percentage: gstPercentage,
                },
            });

            setServices([...services, response.data]);
            setNewService('');
            setNewCharge('');
            setNewGST(undefined);
            setNewGSTPercentage('');

            message.destroy(MESSAGE_KEYS.CHARGE_WARNING);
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

    const editService = async (id, updatedService) => {
        setLoading(true);
        try {
            const response = await axios.put(`/apiV1/service-charge/${id}/`, updatedService);
            setServices(services.map(service => service.id === id ? response.data : service));
            message.success('Service updated successfully');
        } catch (error) {
            console.error('Failed to update service:', error);
            message.error('Failed to update service');
        } finally {
            setLoading(false);
        }
    };

    const startEdit = (item) => {
        if (editingItem) {
            message.warning('Please finish editing the current item first');
            return;
        }
        setEditingItem(item.id);
        setEditServiceName(item.service);
        setEditChargeValue(sanitizeChargeInput(item.charge?.toString()));
        setEditGST(item.gst?.tax_type ?? undefined);
        setEditGSTPercentage(item.gst?.percentage != null ? String(item.gst.percentage) : '');
    };

    const cancelEdit = () => {
        setEditingItem(null);
        setEditServiceName('');
        setEditChargeValue('');
        setEditGST(undefined);
        setEditGSTPercentage('');
    };

    const saveEdit = async () => {
        if (!isEditFormValid) {
            if (!isEditServiceNameValid) {
                message.open({ key: MESSAGE_KEYS.CHARGE_WARNING, type: 'warning', content: 'Service name must be 3-50 characters (letters, numbers, spaces, hyphens only)' });
            } else if (!isEditChargeValid) {
                message.open({ key: MESSAGE_KEYS.CHARGE_WARNING, type: 'warning', content: 'Charge is required and must be a number greater than 0 (max 7 digits)' });
            } else {
                message.open({ key: MESSAGE_KEYS.CHARGE_WARNING, type: 'warning', content: 'GST percentage must be between 0 and 100, with up to 2 decimal places' });
            }
            return;
        }

        const updatedService = {
            id: editingItem,
            service: editServiceName.trim(),
            charge: parseInt(editChargeValue, 10),
            gst: {
                label: editGST,
                tax_type: editGST ?? null,
                percentage: editGSTPercentage ? parseFloat(editGSTPercentage) : null,
            },
        };

        await editService(editingItem, updatedService);
        cancelEdit();
        message.destroy(MESSAGE_KEYS.CHARGE_WARNING);
    };

    const errorTextStyle = { color: '#ff4d4f', fontSize: '12px', display: 'block', marginTop: '-4px', marginBottom: '8px' };

    return (
        <>
            <Row style={{ display: "flex", justifyContent: "space-between", padding: "10px" }}>
                <Col className="d-flex align-items-center">
                    <Typography.Title level={3} className="ml-3 my-2">
                        Charge of Services Fees
                    </Typography.Title>
                </Col>
                <Col>
                    <BackButton
                        className="ml-4 my-2"
                        onClick={() => navigate('/config/basic-details')}
                    />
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
                                    actions={editingItem === item.id ? [
                                        <SaveOutlined
                                            onClick={isEditFormValid ? saveEdit : undefined}
                                            style={{
                                                color: isEditFormValid ? 'green' : 'lightgray',
                                                cursor: isEditFormValid ? 'pointer' : 'not-allowed'
                                            }}
                                            title={isEditFormValid ? "Save changes" : "Fix validation errors before saving"}
                                        />,
                                        <CloseOutlined
                                            onClick={cancelEdit}
                                            style={{ color: 'gray', cursor: 'pointer' }}
                                            title="Cancel edit"
                                        />
                                    ] : [
                                        <EditOutlined
                                            onClick={() => startEdit(item)}
                                            style={{
                                                color: editingItem ? 'lightgray' : 'blue',
                                                cursor: editingItem ? 'not-allowed' : 'pointer'
                                            }}
                                            title={editingItem ? "Finish editing current item first" : "Edit service"}
                                            disabled={editingItem && editingItem !== item.id}
                                        />,
                                        <DeleteOutlined
                                            onClick={() => removeService(item.id)}
                                            style={{ color: 'red', cursor: 'pointer' }}
                                            title="Delete service"
                                        />

                                    ]}
                                >
                                    {editingItem === item.id ? (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', gap: '8px', flexWrap: 'wrap' }}>
                                            <div style={{ flex: 1, minWidth: '140px' }}>
                                                <Input
                                                    value={editServiceName}
                                                    onChange={(e) => setEditServiceName(sanitizeServiceNameInput(e.target.value))}
                                                    placeholder="Service name"
                                                    maxLength={50}
                                                    status={editServiceName && !isEditServiceNameValid ? 'error' : ''}
                                                />
                                                {editServiceName && !isEditServiceNameValid && (
                                                    <Text style={errorTextStyle}>3-50 characters, letters/numbers/spaces/hyphen only</Text>
                                                )}
                                            </div>
                                            <div style={{ width: '120px' }}>
                                                <Input
                                                    value={editChargeValue}
                                                    onChange={(e) => setEditChargeValue(sanitizeChargeInput(e.target.value))}
                                                    inputMode="numeric"
                                                    pattern="[0-9]*"
                                                    maxLength={7}
                                                    onKeyDown={preventNonDigitKey}
                                                    onPaste={preventNonDigitPaste}
                                                    placeholder="Charge"
                                                    prefix="₹"
                                                    status={editChargeValue && !isEditChargeValid ? 'error' : ''}
                                                />
                                                {editChargeValue && !isEditChargeValid && (
                                                    <Text style={errorTextStyle}>Must be &gt; 0</Text>
                                                )}
                                            </div>
                                            <Select
                                                value={editGST}
                                                onChange={setEditGST}
                                                options={TAX_TYPE_OPTIONS}
                                                style={{ width: '180px' }}
                                                placeholder="Select GST"
                                                allowClear
                                            />
                                            <div style={{ width: '100px' }}>
                                                <Input
                                                    value={editGSTPercentage}
                                                    onChange={(e) => setEditGSTPercentage(sanitizeDecimalInput(e.target.value))}
                                                    inputMode="decimal"
                                                    maxLength={6}
                                                    placeholder="GST %"
                                                    suffix="%"
                                                    status={editGSTPercentage && !isEditGSTPercentageValid ? 'error' : ''}
                                                />
                                                {editGSTPercentage && !isEditGSTPercentageValid && (
                                                    <Text style={errorTextStyle}>0-100, max 2 decimals</Text>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div style={{ display: 'grid', width: '100%', gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
                                            <Text style={{ fontSize: '14px' }}>
                                                <strong>{item.service}</strong>
                                            </Text>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "8px",
                                                    flexWrap: "wrap",
                                                    justifyContent: "flex-end",
                                                }}
                                            >

                                                <Tag style={{ fontSize: '14px', width: '100px', textAlign: 'center', marginRight: '8px' }} color='green'>
                                                    ₹ {item.charge}
                                                </Tag>
                                                {item.gst?.tax_type && (
                                                    <Tag color="purple">
                                                        Tax type: {item.gst.tax_type}
                                                    </Tag>
                                                )}


                                                {item.gst?.percentage != null && <Tag color="blue">{item.gst.percentage}%</Tag>}
                                            </div>
                                        </div>
                                    )}
                                </List.Item>
                            )}
                        />
                    )}

                    <div style={{ marginTop: 16 }}>
                        <Row gutter={16}>
                            <Col xs={24} sm={24} md={7}>
                                <Input
                                    placeholder="Enter Service Name"
                                    value={newService}
                                    onChange={(e) => setNewService(sanitizeServiceNameInput(e.target.value))}
                                    maxLength={50}
                                    status={newService && !isAddServiceNameValid ? 'error' : ''}
                                    style={{ marginBottom: '4px' }}
                                />
                                {newService && !isAddServiceNameValid && (
                                    <Text style={errorTextStyle}>3-50 characters, letters/numbers/spaces/hyphen only</Text>
                                )}
                            </Col>
                            <Col xs={24} sm={12} md={5}>
                                <Input
                                    placeholder="Enter Charge (₹)"
                                    value={newCharge}
                                    onChange={(e) => setNewCharge(sanitizeChargeInput(e.target.value))}
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    maxLength={7}
                                    onKeyDown={preventNonDigitKey}
                                    onPaste={preventNonDigitPaste}
                                    status={newCharge && !isAddChargeValid ? 'error' : ''}
                                    style={{ marginBottom: '4px' }}
                                />
                                {newCharge && !isAddChargeValid && (
                                    <Text style={errorTextStyle}>Must be a number &gt; 0 (max 7 digits)</Text>
                                )}
                            </Col>
                            <Col xs={24} sm={12} md={5}>
                                <Select
                                    value={newGST}
                                    onChange={setNewGST}
                                    options={TAX_TYPE_OPTIONS}
                                    placeholder="Select GST"
                                    style={{ width: '100%', marginBottom: '8px' }}
                                    allowClear
                                />
                            </Col>
                            <Col xs={24} sm={12} md={3}>
                                <Input
                                    placeholder="GST %"
                                    value={newGSTPercentage}
                                    onChange={(e) => setNewGSTPercentage(sanitizeDecimalInput(e.target.value))}
                                    inputMode="decimal"
                                    maxLength={6}
                                    suffix="%"
                                    status={newGSTPercentage && !isAddGSTPercentageValid ? 'error' : ''}
                                    style={{ marginBottom: '4px' }}
                                />
                                {newGSTPercentage && !isAddGSTPercentageValid && (
                                    <Text style={errorTextStyle}>0-100, max 2 decimals</Text>
                                )}
                            </Col>
                            <Col xs={24} sm={24} md={4}>
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={addService}
                                    style={{ width: '100%' }}
                                    disabled={!!editingItem || !isAddFormValid}
                                    title={editingItem ? "Finish editing current item first" : (!isAddFormValid ? "Fill in all required fields correctly" : "Add new service")}
                                >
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