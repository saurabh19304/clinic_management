import React from 'react'
import { Card, Row, Col, Typography } from 'antd';

export const Summary = () => {

    const { Title } = Typography;

    return (
        <>
            {/* <Card style={{ margin: "20px" }}>
                <Row style={{ display: 'flex', justifyContent: 'space-between' }} >
                    <Col>
                        <Title level={4}>Total Balance</Title>
                    </Col>
                    <Col>
                        <Title level={4}>₹ 2800</Title>
                    </Col>
                </Row>
            </Card> */}
            <Row gutter={12} style={{ margin: "10px", display: "flex", justifyContent: "center" }}>
                <Col xs={24} sm={24} md={12} lg={8} xl={8} className='mb-2'>
                    <Card >
                        <Row style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Col>
                                <Title level={4}>Total Balance</Title>
                            </Col>
                            <Col>
                                <Title level={4}>₹ 2800</Title>
                            </Col>
                        </Row>
                    </Card>
                </Col>
                <Col xs={24} sm={24} md={12} lg={8} xl={8} className='mb-2'>
                    <Card >
                        <Row style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Col>
                                <Title level={4}>Available Balance</Title>
                            </Col>
                            <Col>
                                <Title level={4}>₹ 2800</Title>
                            </Col>
                        </Row>
                    </Card>
                </Col>
                <Col xs={24} sm={24} md={12} lg={8} xl={8} className='mb-2'>
                    <Card >
                        <Row style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Col>
                                <Title level={4}>Open Invoice</Title>
                            </Col>
                            <Col>
                                <Title level={4}>₹ 2800</Title>
                            </Col>
                        </Row>
                    </Card>
                </Col>
                <Col xs={24} sm={24} md={12} lg={12} xl={12} className='mb-2'>
                    <Card >
                        <Row style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Col>
                                <Title level={4}>Next Payment</Title>
                                <Title level={5}>20 Jan 2024</Title>
                            </Col>
                            <Col>
                                <Title level={4}>₹ 2800</Title>
                            </Col>
                        </Row>
                    </Card>
                </Col>
                <Col xs={24} sm={24} md={12} lg={12} xl={12} className='mb-2'>
                    <Card >
                        <Row style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Col>
                                <Title level={4}>Recent Payment</Title>
                                <Title level={5}>20 Jan 2024</Title>
                            </Col>
                            <Col>
                                <Title level={4}>₹ 2800</Title>
                            </Col>
                        </Row>
                    </Card>
                </Col>
            </Row>
            {/* <Card style={{ background: "#ebf9ed", margin: "20px", marginTop: "10px" }}>

                <Title level={2} style={{ color: "#4f4f4f" }}>Saving and Benefits Section</Title>
                <Row style={{ display: "flex", justifyContent: "space-between" }}>
                    <Col style={{ width: "45%", marginTop: "20px" }}>
                        <div>
                            <Title level={4} style={{ color: "#4f4f4f" }}>Rewards Point Worth</Title>
                        </div>
                        <Row gutter={6} style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Col
                                xs={24} sm={12} md={8} lg={8} xl={8}
                                style={{ textAlign: "center" }}
                            >
                                <Card >
                                    <Title level={5} style={{ color: 'green' }}>For this month</Title>
                                    <Title level={5} style={{ color: 'green' }}>₹ 2800</Title>
                                </Card>

                            </Col>
                            <Col xs={24} sm={12} md={8} lg={8} xl={8} style={{ textAlign: "center" }}>
                                <Card>
                                    <Title level={5} style={{ color: 'green' }}>For this Year</Title>
                                    <Title level={5} style={{ color: 'green' }}>₹ 2800</Title>
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={8} lg={8} xl={8} style={{ textAlign: "center" }}>
                                <Card>
                                    <Title level={5} style={{ color: 'green' }}>Form joining date</Title>
                                    <Title level={5} style={{ color: 'green' }}>₹ 2800</Title>
                                </Card>
                            </Col>
                        </Row>
                    </Col>
                    <Col style={{ width: "45%", marginTop: "20px" }}>
                        <div>
                            <Title level={4} style={{ color: "#4f4f4f" }}>Online Patients Surcharge Waiver</Title>
                        </div>
                        <Row gutter={6} style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Col
                                xs={24} sm={12} md={8} lg={8} xl={8}
                                style={{ textAlign: "center" }}
                            >
                                <Card >
                                    <Title level={5} style={{ color: 'green' }}>For this month</Title>
                                    <Title level={5} style={{ color: 'green' }}>₹ 2800</Title>
                                </Card>

                            </Col>
                            <Col xs={24} sm={12} md={8} lg={8} xl={8} style={{ textAlign: "center" }}>
                                <Card>
                                    <Title level={5} style={{ color: 'green' }}>For this Year</Title>
                                    <Title level={5} style={{ color: 'green' }}>₹ 2800</Title>
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={8} lg={8} xl={8} style={{ textAlign: "center" }}>
                                <Card>
                                    <Title level={5} style={{ color: 'green' }}>Form joining date</Title>
                                    <Title level={5} style={{ color: 'green' }}>₹ 2800</Title>
                                </Card>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </Card> */}
        </>
    )
}
