import { useForm } from 'antd/es/form/Form';
import React, { useEffect, useState } from 'react';
import { Row, Col, Button, Form, Checkbox } from 'antd';

const ImagingCenter = ({ sharedData, setSharedData }) => {
    const [form] = useForm();

    useEffect(() => {
        handlePrefill(sharedData);
    }, []);

    const handlePrefill = (data) => {
        const imagingCenterTypes = data?.imaging_center_type ? data?.imaging_center_type.split(',') : '';
        const checkboxValues = {
            x_ray: imagingCenterTypes.includes('x_ray'),
            ecg: imagingCenterTypes.includes('ecg'),
            ultra_sound: imagingCenterTypes.includes('ultra_sound'),
            ct_scan: imagingCenterTypes.includes('ct_scan'),
            mri: imagingCenterTypes.includes('mri'),
            any_other: imagingCenterTypes.includes('any_other'),
        };
        form.setFieldsValue({
            ...checkboxValues
        });
    };

    const handleChange = () => {
        const values = form.getFieldsValue();
        let imagingCenterArr = [];
        for (const key in values) {
            if (values[key] === true) {
                imagingCenterArr.push(key);
            }
        }

        setSharedData(prevData => ({
            ...prevData,
            imaging_center_type: imagingCenterArr.toString(),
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
                        <Form.Item name="x_ray" valuePropName="checked">
                            <Checkbox>X Ray</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="ecg" valuePropName="checked">
                            <Checkbox>Electro Cardio Graph (ECG)</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="ultra_sound" valuePropName="checked">
                            <Checkbox>Ultra Sound</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="ct_scan" valuePropName="checked">
                            <Checkbox>CT Scan</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="mri" valuePropName="checked">
                            <Checkbox>Magnetic Resonance Imaging(MRI)</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="any_other" valuePropName="checked">
                            <Checkbox>Any Other</Checkbox>
                        </Form.Item>
                    </Col>
                </Row>

            </Form>
        </>
    );
};

export default ImagingCenter;
