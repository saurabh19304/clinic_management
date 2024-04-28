import React, { useEffect, useState } from 'react'
import { Card, Typography, Row, Col, Button, Form, Input, DatePicker, Select, Segmented, message } from "antd";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeftOutlined
} from "@ant-design/icons";
import { useForm } from 'antd/es/form/Form';
import axios from 'axios';

const Owner = () => {
    const { Title } = Typography;
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [form] = useForm();
    const [ownershipList, setOwnershipList] = useState([]);
    const [privateSectorList, setPrivateSectorList] = useState([]);


    const ownershipOptions = ownershipList?.map((each) =>
    (<option id={each.id} value={each?.name}>
        {each?.name}
    </option>)
    )
    const privateSectorOptions = privateSectorList?.map((each) =>
    (<option id={each.id} value={each?.name}>
        {each?.name}
    </option>)
    )

    return (
        <>
            <Row className='m-3'>
                <Col xs={22} sm={22} md={18} >
                    <Title level={3}>
                        Details of Clinical Establishment
                    </Title>

                </Col>
                <Col xs={2} sm={2} md={6} className='d-flex justify-content-end'>
                    <Button
                        className='ml-4 my-2'
                        type={'primary'}
                        onClick={() => {
                            navigate("/config");
                        }}
                    ><ArrowLeftOutlined />
                    </Button>
                </Col>
            </Row>
            <Row gutter={12} >

                <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                    <Form.Item name={'establishment_name'} label="Establishment Name" rules={[{ required: 'true', message: "Please enter establishment name" }]}>
                        <Input placeholder='eg. Sai Hospital, Sai Clinic, Sai Nursing Home etc' />
                    </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                    <Form.Item name="branch" label="Branch" rules={[{ required: 'true', message: "Please enter branch" }]} >
                        <Input placeholder='Enter area name or city name' />
                    </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                    <Form.Item name="address" label="Address" rules={[{ required: 'true', message: "Please enter address" }]} >
                        <Input placeholder='Enter address' />
                    </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                    <Form.Item name={'state'} label="State" rules={[{ required: 'true', message: "Please select state" }]} >
                        <Select placeholder={"Selecet State"}>
                            {ownershipOptions}
                        </Select>
                    </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                    <Form.Item name={'district'} label="District" rules={[{ required: 'true', message: "Please select district" }]} >
                        <Select placeholder={"Selecet District"}>
                            {privateSectorOptions}
                        </Select>
                    </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                    <Form.Item name="pincode" label="Pin code" rules={[{ required: 'true', message: "Please enter pincode" }]} >
                        <Input placeholder='Enter pincode' />
                    </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                    <Form.Item name="stdcode" label="STD code" rules={[{ required: 'true', message: "Please enter STD code" }]} >
                        <Input placeholder='Enter STD code' />
                    </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                    <Form.Item name="telephone" label="Telephone" rules={[{ required: 'true', message: "Please enter telephone" }]} >
                        <Input placeholder='Enter telephone' />
                    </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                    <Form.Item name="email" label="Email" rules={[{ required: 'true', message: "Please enter email" }]} >
                        <Input type='email' placeholder='Enter email' />
                    </Form.Item>
                </Col>

            </Row>
        </>
    )
}
export default Owner;
