import { useForm } from 'antd/es/form/Form';
import React, { useEffect, useState } from 'react';
import { Row, Col, Button, Form, Checkbox, message } from 'antd';
import axios from 'axios';

const Laboratory = ({ sharedData, setSharedData }) => {
    const [form] = useForm();

    useEffect(() => {
        handlePrefill(sharedData)
    }, []);

    const handlePrefill = (data) => {
        const laboratoryTypes = data?.laboratory_type ? data?.laboratory_type.split(',') : '';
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

    const handleChange = () => {
        const values = form.getFieldsValue();
        let laboratoryArr = [];
        for (const key in values) {
            if (values[key] === true) {
                laboratoryArr.push(key);
            }
        }
        setSharedData(prevData => ({
            ...prevData,
            laboratory_type: laboratoryArr.toString(),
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
            </Form>
        </>
    );
};

export default Laboratory;
