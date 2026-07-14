import React, { useState, useEffect } from 'react';
import { Card, Input, Button, List, Typography, message, Row, Col, Tag, Spin, Select } from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, SaveOutlined, CloseOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BackButton from "../../../component/BackButton/BackButton";
// import { getValue } from '@testing-library/user-event/dist/utils';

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

    const sanitizeChargeInput = (value) => {
        return value?.replace(/\D/g, '') ?? '';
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
    //  const gstNormalize = [{
    //     label: editGST,
    //     percentage: newGST,
    //     tax_type: newGSTPercentage,

    // }]
   
const addService = async () => {
    const normalizedCharge = sanitizeChargeInput(newCharge);
    if (!newService || !normalizedCharge) {
        message.open({ key: MESSAGE_KEYS.CHARGE_WARNING, type: 'warning', content: 'Please enter both service name and charge' });
        return;
    }

    setLoading(true);
    try {
        // DELETE the extra gstvalue12 GET call
        const response = await axios.post('/apiV1/service-charge/', {
            branch: selectedBranch?.id,
            service: newService,
            charge: parseInt(normalizedCharge),
            gst: {
                label:newGST,
                tax_type: newGST ?? null,
                percentage: newGSTPercentage ? parseFloat(newGSTPercentage) : null,
            },
        });

        setServices([...services, response.data]);
        setNewService('');
        setNewCharge('');
        setNewGST(undefined);
        setNewGSTPercentage('');
        // DELETE console.log(gstvalue12.data)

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
    setEditGST(item.gst?.tax_type ?? undefined);                     // ✅ read tax_type from the gst object
    setEditGSTPercentage(item.gst?.percentage != null ? String(item.gst.percentage) : ''); // ✅ read percentage from the gst object
};

    const cancelEdit = () => {
        setEditingItem(null);
        setEditServiceName('');
        setEditChargeValue('');
        setEditGST(undefined);
        setEditGSTPercentage('');
    };

const saveEdit = async () => {
    const normalizedEditCharge = sanitizeChargeInput(editChargeValue);
    if (!editServiceName || !normalizedEditCharge) {
        message.open({
            key: MESSAGE_KEYS.CHARGE_WARNING,
            type: 'warning',
            content: 'Please enter both service name and charge',
        });
        return;
    }

    const updatedService = {
        id: editingItem,
        service: editServiceName,
        charge: parseInt(normalizedEditCharge),
        gst: {
            label: editGST,
            tax_type: editGST ?? null,
            percentage: editGSTPercentage ? parseFloat(editGSTPercentage) : null,
        },
    };

    await editService(editingItem, updatedService);
    cancelEdit();
    message.destroy(MESSAGE_KEYS.CHARGE_WARNING);


        await editService(editingItem, updatedService);
        cancelEdit();
        message.destroy(MESSAGE_KEYS.CHARGE_WARNING);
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
                                            onClick={saveEdit}
                                            style={{ color: 'green', cursor: 'pointer' }}
                                            title="Save changes"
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
                                            <Input
                                                value={editServiceName}
                                                onChange={(e) => setEditServiceName(e.target.value)}
                                                placeholder="Service name"
                                                style={{ flex: 1, minWidth: '140px' }}
                                            />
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
                                                style={{ width: '120px' }}
                                            />
                                            <Select
                                                value={editGST}
                                                onChange={setEditGST}
                                                options={TAX_TYPE_OPTIONS}
                                                style={{ width: '180px' }}
                                                placeholder="Select GST"
                                                allowClear
                                            />
                                            <Input
                                                value={editGSTPercentage}
                                                onChange={(e) => setEditGSTPercentage(sanitizeChargeInput(e.target.value))}
                                                inputMode="numeric"
                                                pattern="[0-9]*"
                                                maxLength={6}
                                                placeholder="GST %"
                                                suffix="%"
                                                style={{ width: '100px' }}
                                            />
                                        </div>
                                    ) : (
                                        <div  style={{ display: 'grid',  width: '100%', gridTemplateColumns:"repeat(auto-fit, minmax(300px, 1fr)", gap: "20px" }}>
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
                                    onChange={(e) => setNewService(e.target.value)}
                                    style={{ marginBottom: '8px' }}
                                    maxLength={20}
                                />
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
                                    style={{ marginBottom: '8px' }}
                                />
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
                                    onChange={(e) => setNewGSTPercentage(sanitizeChargeInput(e.target.value))}
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    maxLength={6}
                                    suffix="%"
                                    style={{ marginBottom: '8px' }}
                                />
                            </Col>
                            <Col xs={24} sm={24} md={4}>
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={addService}
                                    style={{ width: '100%' }}
                                    disabled={editingItem}
                                    title={editingItem ? "Finish editing current item first" : "Add new service"}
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