import { useForm } from 'antd/es/form/Form';
import React, { useEffect } from 'react';
import { Row, Col, Form, Checkbox, Input } from 'antd';

const InPatient = ({ sharedData, setSharedData }) => {
    const [form] = useForm();

    useEffect(() => {
        handlePrefill(sharedData);
    }, []);

    const handlePrefill = (data) => {
        const inpatientTypes = data?.inpatient_type ? data?.inpatient_type.split(',') : '';
        const checkboxValues = {
            hospital: inpatientTypes.includes('hospital'),
            nursing_home: inpatientTypes.includes('nursing_home'),
            maternity_home: inpatientTypes.includes('maternity_home'),
            primary_health_center: inpatientTypes.includes('primary_health_center'),
            community_health_center: inpatientTypes.includes('community_health_center'),
            sanatorium: inpatientTypes.includes('sanatorium'),
            palliative_care: inpatientTypes.includes('palliative_care')
        };
        form.setFieldsValue({
            ...checkboxValues,
            inpatient_no_of_beds: data?.inpatient_no_of_beds
                ? String(data?.inpatient_no_of_beds)
                : undefined
        });
    };


    const handleChange = () => {
        const values = form.getFieldsValue();
        let inpatientArr = [];
        for (const key in values) {
            if (values[key] === true) {
                inpatientArr.push(key);
            }
        }

        setSharedData(prevData => ({
            ...prevData,
            inpatient_type: inpatientArr.toString(),
            inpatient_no_of_beds: (() => {
                const bedValue = values?.inpatient_no_of_beds;
                if (typeof bedValue === 'number' && Number.isFinite(bedValue)) {
                    return bedValue;
                }
                if (typeof bedValue === 'string' && /^\d+$/.test(bedValue)) {
                    return Number(bedValue);
                }
                return null;
            })()
        }));

        // This child form is not directly submitted, so validate on change to surface errors.
        form.validateFields(['inpatient_no_of_beds']).catch(() => { });
    };

    return (
        <>
            <Form
                form={form}
                id='form'
                layout="vertical"
                onValuesChange={handleChange}
            // onFinish={handleSubmitData}
            >
                <Row gutter={18} style={{ margin: 'auto', padding: 'auto' }}>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="hospital" valuePropName="checked">
                            <Checkbox>Hospital</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="nursing_home" valuePropName="checked">
                            <Checkbox>Nursing Home</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="maternity_home" valuePropName="checked">
                            <Checkbox>Maternity Home</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="primary_health_center" valuePropName="checked">
                            <Checkbox>Primary Health Center</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="community_health_center" valuePropName="checked">
                            <Checkbox>Community Health Center</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="sanatorium" valuePropName="checked">
                            <Checkbox>Sanatorium</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="palliative_care" valuePropName="checked">
                            <Checkbox>Palliative Care</Checkbox>
                        </Form.Item>
                    </Col>
                </Row>

                <Row>
                    <Col xs={24} sm={12} md={8} lg={8} xl={8} style={{ margin: '10px', marginTop: '20px' }}>
                        <Form.Item
                            name="inpatient_no_of_beds"
                            label="Number of Beds"
                            validateTrigger={['onChange', 'onBlur']}
                            normalize={(value) =>
                                (value || '').replace(/\D/g, '').slice(0, 4)
                            }
                            rules={[
                                { required: true, message: 'Number of beds is required' },
                                {
                                    validator: (_, value) => {
                                        if (value === undefined || value === null || value === '') {
                                            return Promise.resolve();
                                        }
                                        if (typeof value !== 'string' || !/^\d+$/.test(value)) {
                                            return Promise.reject(new Error('Please enter digits only'));
                                        }
                                        const numberValue = Number(value);
                                        if (numberValue < 1) {
                                            return Promise.reject(new Error('Number of beds must be at least 1'));
                                        }
                                        if (numberValue > 5000) {
                                            return Promise.reject(new Error('Number of beds cannot exceed 5000'));
                                        }
                                        return Promise.resolve();
                                    },
                                },
                            ]}
                        >
                            <Input
                                placeholder="No. of beds"
                                maxLength={4}
                                inputMode="numeric"
                                pattern="[0-9]*"
                            />
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </>
    );
};

export default InPatient;

