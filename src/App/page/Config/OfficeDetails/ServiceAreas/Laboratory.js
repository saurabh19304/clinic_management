import { useForm } from 'antd/es/form/Form';
import React, { useEffect, useState } from 'react';
import { Row, Col, Button, Form, Checkbox } from 'antd';
import axios from 'axios';

const Laboratory = () => {
    const [form] = useForm();
    const [isPrefill, setIsPrefill] = useState(false);
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [id, setId] = useState();

    useEffect(() => {
        getLaboratoryData();
    }, []);

    const getLaboratoryData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/type-of-establishment/`)
            .then((res) => {
                console.log("working")
                if (res.status == 200 && res?.data?.length > 0) {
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
        const laboratoryTypes = data?.laboratory_type ? data?.laboratory_type.split(',') : [];
        const checkboxValues = {
            pathology: laboratoryTypes.includes('pathology'),
            hematology: laboratoryTypes.includes('hematology'),
            biochemistry: laboratoryTypes.includes('biochemistry'),
            microbiology: laboratoryTypes.includes('microbiology'),
            genetics: laboratoryTypes.includes('genetics'),
            collection_center: laboratoryTypes.includes('collection_center'),
        };
        form.setFieldsValue({
            ...checkboxValues
        });
    };

    const handleSubmitData = () => {
        const values = form.getFieldsValue();
        let laboratoryArr = [];
        for (const key in values) {
            if (values[key] === true) {
                laboratoryArr.push(key);
            }
        }

        let obj = {
            laboratory_type: laboratoryArr.toString()
        };

        setSubmitLoading(true);
        if (isPrefill) {
            axios
                .put(`/apiV1/type-of-establishment/${id}/`, obj)
                .then((res) => {
                    getLaboratoryData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false);
                });
        } else {
            axios
                .post(`/apiV1/type-of-establishment/`, obj)
                .then((res) => {
                    getLaboratoryData();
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
                        <Form.Item name="pathology" valuePropName="checked">
                            <Checkbox>Pathology</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="hematology" valuePropName="checked">
                            <Checkbox>Hematology</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="biochemistry" valuePropName="checked">
                            <Checkbox>Biochemistry</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="microbiology" valuePropName="checked">
                            <Checkbox>Microbiology</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="genetics" valuePropName="checked">
                            <Checkbox>Genetics</Checkbox>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={6} xl={5} style={{
                        backgroundColor: '#FAFAFA',
                        padding: '15px',
                        margin: '10px',
                        height: '70px',
                        borderRadius: '10px'
                    }}>
                        <Form.Item name="collection_center" valuePropName="checked">
                            <Checkbox>Collection Center</Checkbox>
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

export default Laboratory;
