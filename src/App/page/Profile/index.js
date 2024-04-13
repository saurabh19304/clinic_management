import React from 'react'
import { Card, Typography, Progress, Row, Col, Button } from "antd";
import { useNavigate } from "react-router-dom";
import {
    UserOutlined, ReadOutlined, SolutionOutlined, TeamOutlined,
    BookOutlined, FileDoneOutlined, AreaChartOutlined, CrownOutlined,
    FileTextOutlined
} from "@ant-design/icons";

const Profile = () => {
    const { Title } = Typography;
    const navigate = useNavigate();

    return (
        <>
            <Row style={{ display: 'flex', justifyContent: 'space-between', padding: "10px" }}>

                <Col className='d-flex align-items-center'>
                    <Title level={3} className='mr-4'>Doctor Profile</Title>
                    <Progress size={'small'} type="dashboard" percent={75} gapDegree={30} />
                </Col>
                <Col>
                    <Button
                        type={'primary'}
                        onClick={() => {
                            navigate("/dashboard");
                        }}
                    >Go To Dashboard </Button>
                </Col>
            </Row>
            <Card>
                <Row>
                    <Col>
                        <Typography className='mx-2 text-justify'>Accurate information ensures that patients receive correct and reliable medical advice, patient safety and trust. Contribute to the overall quality of healthcare. </Typography>
                    </Col>
                </Row>
                <Row gutter={12} style={{ display: "flex", marginTop: '20px' }}>
                    <Col xs={24} sm={24} md={12} lg={6} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/display_profile");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Display Profile</Title>
                                </Col>
                                <Col>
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
                                navigate("/rmp_authorization");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>RMP Authorization</Title>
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
                                navigate("/qualification");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Qualification</Title>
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
                                navigate("/experience");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Experience</Title>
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
                                navigate("/membership");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Membership</Title>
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
                                navigate("/achievement");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Achievement</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <AreaChartOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={6} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/accomplishment");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Accomplishment</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <CrownOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={6} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/biography");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Biography</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <SolutionOutlined className="th-24" />
                                    </div>
                                </Col>
                            </Row>
                        </Card>
                    </Col>
                    <Col xs={24} sm={24} md={12} lg={6} xl={6} className='mb-2'>
                        <Card hoverable
                            onClick={() => {
                                navigate("/profile_documents");
                            }}
                        >
                            <Row style={{ display: 'flex', justifyContent: 'space-between', alignItems: "center" }}>
                                <Col>
                                    <Title level={4}>Profile Documents</Title>
                                </Col>
                                <Col>
                                    <div style={{ background: "#E8E8E8", borderRadius: "50%", padding: "10px" }}>
                                        <FileTextOutlined className="th-24" />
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

export default Profile;