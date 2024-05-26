import { useForm } from 'antd/es/form/Form';
import React, { useEffect, useState } from 'react';
import { Row, Col, Button, Form, Checkbox } from 'antd';
import axios from 'axios';

const OutPatient = () => {
    const [form] = useForm();
    const [isPrefill, setIsPrefill] = useState(false);
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [id, setId] = useState();

    useEffect(() => {
        getOutpatientData();
    }, []);

    const getOutpatientData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/type-of-establishment/`)
            .then((res) => {
                if (res.status === 200 && res?.data?.length > 0) {
                    setIsPrefill(true);
                    handlePrefill(res?.data[0]);
                    setId(res?.data[0]?.id);
                }
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false);
            });
    };

    const handlePrefill = (data) => {
        const outpatientTypes = data?.outpatient_type ? data?.outpatient_type.split(',') : [];
        const checkboxValues = {
            single_practitioner: outpatientTypes.includes('single_practitioner'),
            polyclinic: outpatientTypes.includes('polyclinic'),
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

    const handleSubmitData = () => {
        const values = form.getFieldsValue();
        let inpatientArr = [];
        for (const key in values) {
            if (values[key] === true) {
                inpatientArr.push(key);
            }
        }
        let obj = {
            outpatient_type: inpatientArr.toString()
        };

        setSubmitLoading(true);
        if (isPrefill) {
            axios
                .put(`/apiV1/type-of-establishment/${id}/`, obj)
                .then((res) => {
                    getOutpatientData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false);
                });
        } else {
            axios
                .post(`/apiV1/type-of-establishment/`, obj)
                .then((res) => {
                    getOutpatientData();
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
                <div className='d-flex justify-content-end mt-4'>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" form="form" loading={submitLoading} onClick={handleSubmitData}>
                            Submit
                        </Button>
                    </Form.Item>
                </div>
            </Form>
        </>
    );
};

export default OutPatient;
