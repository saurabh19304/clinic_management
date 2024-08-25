import { useForm } from 'antd/es/form/Form';
import React, { useEffect, useState } from 'react';
import { Row, Col, Button, Form, Checkbox, message } from 'antd';
import axios from 'axios';

const OutPatient = ({ sharedData, setSharedData }) => {
    const [form] = useForm();

    useEffect(() => {
        if (sharedData) {
            handlePrefill(sharedData);
        }
    }, [sharedData]);

    const handlePrefill = (data) => {
        const outpatientTypes = Array.isArray(data?.outpatient_type) ? data.outpatient_type : [];
        const checkboxValues = {
            single_practitioner: outpatientTypes.includes('single_practitioner'),
            polyclinic: outpatientTypes.includes('polyclinic') || outpatientTypes.includes('poly_clinic'),
            sub_center: outpatientTypes.includes('sub_center'),
            physiotherapy_clinic: outpatientTypes.includes('physiotherapy_clinic'),
            infertility_clinic: outpatientTypes.includes('infertility_clinic'),
            mobile_clinic: outpatientTypes.includes('mobile_clinic'),
            dental_clinic: outpatientTypes.includes('dental_clinic'),
            dispensary: outpatientTypes.includes('dispensary'),
            day_care_center: outpatientTypes.includes('day_care_center'),
            dialysis_center: outpatientTypes.includes('dialysis_center'),
        };
        form.setFieldsValue({
            ...checkboxValues
        });
    };

    const handleChange = () => {
        const values = form.getFieldsValue();
        let outpatientArr = [];
        for (const key in values) {
            if (values[key] === true) {
                outpatientArr.push(key);
            }
        }

        setSharedData(prevData => ({
            ...prevData,
            outpatient_type: outpatientArr
        }));
    };

    return (
        <>
            <Form
                form={form}
                id="form"
                layout="vertical"
                onValuesChange={handleChange}
            >
                <Row gutter={18} style={{ margin: 'auto', padding: 'auto' }}>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="single_practitioner" valuePropName="checked">
                            <Checkbox>Single Practitioner</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="polyclinic" valuePropName="checked">
                            <Checkbox>Polyclinic</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="sub_center" valuePropName="checked">
                            <Checkbox>Sub-Center</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="physiotherapy_clinic" valuePropName="checked">
                            <Checkbox>Physiotherapy / Occupational Therapy Clinic</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="infertility_clinic" valuePropName="checked">
                            <Checkbox>Infertility Clinic</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="mobile_clinic" valuePropName="checked">
                            <Checkbox>Mobile Clinic</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="dental_clinic" valuePropName="checked">
                            <Checkbox>Dental Clinic</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="dispensary" valuePropName="checked">
                            <Checkbox>Dispensary</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="day_care_center" valuePropName="checked">
                            <Checkbox>Day Care Center</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="dialysis_center" valuePropName="checked">
                            <Checkbox>Dialysis Center</Checkbox>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </>
    );
};

export default OutPatient;
