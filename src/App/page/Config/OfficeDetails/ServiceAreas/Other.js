import { useForm } from 'antd/es/form/Form';
import React, { useEffect, useState } from 'react'
import { Row, Col, Button, Form, Input } from "antd";
import axios from 'axios';

const Other = ({ sharedData, setSharedData }) => {
    const [form] = useForm();

    useEffect(() => {
        handlePrefill(sharedData)
    }, []);

    const handlePrefill = (data) => {
        form.setFieldsValue({ others: data?.others ?? '' })
    }

    const handleChange = () => {
        const { others } = form.getFieldsValue()
        setSharedData(prevData => ({
            ...prevData,
            others: others
        }));
    };

    return (
        <>
            <Form
                form={form}
                id='form'
                layout="vertical"
                onValuesChange={handleChange}
            >
                <Row>
                    <Col xs={24} sm={24} md={12} style={{ margin: '10px', marginTop: '20px' }}>
                        <Form.Item name="others" label="Any other (please specify)" >
                            <Input.TextArea rows={4} />
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </>
    )
}

export default Other