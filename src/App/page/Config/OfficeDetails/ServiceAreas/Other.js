import { useForm } from 'antd/es/form/Form';
import React, { useEffect, useState } from 'react'
import { Row, Col, Button, Form, Input } from "antd";
import axios from 'axios';
const Other = () => {
    const [form] = useForm();
    const [isPrefill, setIsPrefill] = useState(false);
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [id, setId] = useState();

    useEffect(() => {
        getOtherData();
    }, []);

    const getOtherData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/type-of-establishment/`)
            .then((res) => {
                if (res.status == 200 && res?.data?.length > 0) {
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
        form.setFieldsValue({ others: data?.others })
    }

    const handleSubmitData = () => {
        const { others } = form.getFieldsValue()
        let obj = { others: others }

        setSubmitLoading(true);
        if (isPrefill) {
            axios
                .put(`/apiV1/type-of-establishment/${id}/`, obj)
                .then((res) => {
                    getOtherData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false);
                })
        } else {
            axios
                .post(`/apiV1/type-of-establishment/`, obj)
                .then((res) => {
                    getOtherData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        }
    };


    return (
        <>
            <Form
                form={form}
                id='form'
                layout="vertical"
            >
                <Row>
                    <Col xs={24} sm={24} md={12} style={{ margin: '10px', marginTop: '20px' }}>
                        <Form.Item name="others" label="Any other (please specify)" >
                            <Input.TextArea rows={4} />
                        </Form.Item>
                    </Col>
                </Row>
                <div className='d-flex justify-content-end mt-4'>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" form={'form'} onClick={handleSubmitData} loading={submitLoading}>
                            Submit
                        </Button>
                    </Form.Item>
                </div>
            </Form>
        </>
    )
}

export default Other