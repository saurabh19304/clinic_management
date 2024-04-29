import React from 'react'
import { Card, Typography, Progress, Row, Col, Button } from "antd";
import { useNavigate } from "react-router-dom";
import {
    UserOutlined, ReadOutlined, SolutionOutlined, TeamOutlined,
    BookOutlined, FileDoneOutlined, AreaChartOutlined, CrownOutlined,
    FileTextOutlined
} from "@ant-design/icons";

const OfficeDetails = () => {
    const { Title } = Typography;
    const navigate = useNavigate();

    return (
        <>
            <Row className='p-4'>
                <Col>
                    <Title level={3} className='mr-4'>Establishment details And verification </Title>
                </Col>
                <Col>
                    <Typography className='text-justify'>Essential for ensuring the legitimacy and quality of healthcare services. Accurate information enables patients to make informed decisions and promotes transparency within the healthcare system. </Typography>
                </Col>
            </Row>
            <Card>
                <Row gutter={12} style={{ display: "flex", marginTop: '20px' }}>
                    <Col xs={24} sm={24} md={12} lg={6} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/clinical_registration");
                            }}
                        >
                            <Row style={{ display: 'flex', alignItems: "center", justifyContent: 'space-between' }}>
                                <Col>
                                    <Title level={4}>Clinical Registarion</Title>
                                </Col>
                                <Col span={4} style={{ textAlign: "center" }}>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <UserOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={6} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/office_details");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Office Details</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <ReadOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={6} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/system_type");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>System Type</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <BookOutlined className="th-24" />

                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={6} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/owner");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Owner</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <FileDoneOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={6} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/person_incharge");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Person In-Charge</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <TeamOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={6} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/service_areas");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Service Areas</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <AreaChartOutlined className="th-24" />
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

export default OfficeDetails
