import { useForm } from 'antd/es/form/Form';
import React, { useEffect, useState } from 'react';
import { Row, Col, Button, Form, Checkbox } from 'antd';
import axios from 'axios';

const ImagingCenter = () => {
    const [form] = useForm();
    const [isPrefill, setIsPrefill] = useState(false);
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [id, setId] = useState();

    useEffect(() => {
        getImagingCenterData();
    }, []);

    const getImagingCenterData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/type-of-establishment/`)
            .then((res) => {
                console.log("working")
                if (res.status === 200 && res?.data?.length > 0) {
                    setIsPrefill(true);
                    handlePrefill(res?.data[0]);
                    setId(res?.data[0]?.id);
                    console.log('++', res?.data[0])
                } else {
                    console.log("++2")
                }
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false);
            });
    };

    const handlePrefill = (data) => {
        const imagingCenterTypes = data?.imaging_center_type ? data?.imaging_center_type.split(',') : [];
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

    const handleSubmitData = () => {
        const values = form.getFieldsValue();
        let imagingCenterArr = [];
        for (const key in values) {
            if (values[key] === true) {
                imagingCenterArr.push(key);
            }
        }

        let obj = {
            imaging_center_type: imagingCenterArr.toString()
        };

        setSubmitLoading(true);
        if (isPrefill) {
            axios
                .put(`/apiV1/type-of-establishment/${id}/`, obj)
                .then((res) => {
                    getImagingCenterData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false);
                });
        } else {
            axios
                .post(`/apiV1/type-of-establishment/`, obj)
                .then((res) => {
                    getImagingCenterData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false);
                });
        }
    };

    return (
        <>
            <Form
                form={form}
                id="form"
                layout="vertical"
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

                <div className='d-flex justify-content-end mt-4'>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" form="form" onClick={handleSubmitData} loading={submitLoading}>
                            Submit
                        </Button>
                    </Form.Item>
                </div>
            </Form>
        </>
    );
};

export default ImagingCenter;
