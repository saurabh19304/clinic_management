import React from 'react'
import { Card, Typography, Row, Col, Button } from "antd";
import { useNavigate } from "react-router-dom";
import {
    UserOutlined, ReadOutlined, FormOutlined, TeamOutlined,
    LaptopOutlined, PartitionOutlined
} from "@ant-design/icons";

const BasicDetails = () => {
    const { Title } = Typography;
    const navigate = useNavigate();

    return (
        <>
            <Row
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "15px",
                }}
            >
                <Row >
                    <Col >
                        <Title level={3} className="mr-4">
                            Start getting patients{" "}
                        </Title>
                    </Col>
                </Row>
                <Col >
                    <Button
                        type={"primary"}
                        onClick={() => {
                            navigate("/dashboard");
                        }}
                    >
                        Go To Dashboard{" "}
                    </Button>
                </Col>
            </Row>
            <Col>
                <Typography className="text-justify ml-3 mr-3 mb-4">
                    The patient builds support and earns income.
                    Patient acquisition fosters professional growth, reputation,
                    and a sense of community trust, contributing to healthcare practice.
                    Attracting patients effectively ensures a sustainable and effective medical career for doctors.{" "}
                </Typography>
            </Col>
            <Card style={{ backgroundColor: "#FAFAFA", margin: '10px' }}>
                <Row gutter={12} style={{ display: "flex", marginTop: '20px' }}>
                    <Col xs={24} sm={24} md={12} lg={8} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/location");
                            }}
                        >
                            <Row style={{ display: 'flex', alignItems: "center", justifyContent: 'space-between' }}>
                                <Col>
                                    <Title level={5}>Location</Title>
                                </Col>
                                <Col span={4} style={{ textAlign: "center" }}>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px", height: '50px', width: '50px' }}>
                                        <FormOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={8} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/timings");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={5}>Timings</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <LaptopOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={8} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/pricing");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={5}>Pricing</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <UserOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={8} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/pan-gst-details");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={5}>Pan / GST Details</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <TeamOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={8} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/bank-details");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={5}>Bank Details</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <PartitionOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                </Row>
            </Card>


        </>
    )
}

export default BasicDetails;
