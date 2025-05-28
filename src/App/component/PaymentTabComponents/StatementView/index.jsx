import React, { useEffect, useState } from 'react'
import {
    Button, Form, Select, Row, Col, DatePicker, Modal, Typography, Card,
    Statistic
} from 'antd';
import { FieldTimeOutlined, ArrowUpOutlined } from '@ant-design/icons'
import SkeletonInput from "antd/es/skeleton/Input";

export const StatementView = () => {
    const { RangePicker } = DatePicker;
    const { Title } = Typography;
    const [filterForm] = Form.useForm();
    const [loading, setLoading] = useState(false)
    const [selectedDate, setSelectedDate] = useState([]);
    const [totalCount, setTotalCount] = useState(0)
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [billingList, setBillingList] = useState(null);
    const [paymentOptions] = useState(
        [
            { id: 1, value: "", label: "All" },
            { id: 2, value: "cash", label: "Cash" },
            { id: 3, value: "online", label: "Online" },
        ]
    )
    const showModal = () => {
        setIsModalOpen(true);
    };
    const handleOk = () => {
        setIsModalOpen(false);
    };
    const handleCancel = () => {
        setIsModalOpen(false);
    };

    const paymentOptionsList = paymentOptions.map((each) =>
    (<option id={each.id} value={each.value}>
        {each.label}
    </option>)
    )


    return (
        <>
            <Form
                name='filterForm'
                id={filterForm}
                layout="vertical"
            >
                <Row gutter={6} style={{ display: 'flex', alignItems: "center", marginBottom: "10px" }}>
                    <Col xs={24} sm={12} md={8} lg={8} xl={6}>
                        <Form.Item name="transaction_type" label="Transaction Type :">
                            <Select
                                showSearch
                                placeholder="Transaction Type"
                            >
                                {paymentOptionsList}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={12} lg={8} xl={6}>
                        <Button onClick={showModal} icon={<FieldTimeOutlined />} type='primary'>My Settlement Cycle</Button>
                    </Col>
                </Row>
            </Form>
            <Modal title="Settlement Cycle" open={isModalOpen} onOk={handleOk} onCancel={handleCancel}>
                <p>Some contents...</p>
                <p>Some contents...</p>
            </Modal>

            <Card >
                <Row gutter={18} className="my-3 m-auto p-auto">
                    <Col xs={24} sm={12} md={8} className="m-auto p-auto">
                        <Card className="mb-2" hoverable >
                            {loading ? (
                                <>
                                    <SkeletonInput className="w-100 mb-2" />
                                    <SkeletonInput />
                                </>
                            ) : (
                                <Statistic
                                    title="Transaction Count"
                                    value={totalCount ?? 0}
                                    valueStyle={{ color: "#3f8600" }}
                                    prefix={<ArrowUpOutlined />}
                                />
                            )}
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={8} className="m-auto p-auto">
                        <Card hoverable className="mb-2">
                            {loading ? (
                                <>
                                    <SkeletonInput className="w-100 mb-2" />
                                    <SkeletonInput />
                                </>
                            ) : (
                                <Statistic
                                    title="Total Transaction Amount"
                                    value={totalCount > 0 ? billingList[0]?.total_amount : 0}
                                    valueStyle={{ color: "#3f8600" }}
                                    prefix={<i className="fas fa-rupee-sign"></i>}
                                />
                            )}
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={8} className="m-auto p-auto">
                        <Card hoverable className="h-100 mb-2">
                            {loading ? (
                                <>
                                    <SkeletonInput className="w-100 mb-2" />
                                    <SkeletonInput />
                                </>
                            ) : (
                                <Statistic
                                    title="Total Transaction Amount"
                                    value={totalCount > 0 ? billingList[0]?.total_amount : 0}
                                    valueStyle={{ color: "#3f8600" }}
                                    prefix={<i className="fas fa-rupee-sign"></i>}
                                />
                            )}
                        </Card>
                    </Col>
                </Row>
                <Row gutter={18} className="my-3" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Col xs={24} sm={12} md={8} className="m-auto p-auto">
                        <Card hoverable className="mb-2">
                            <Card style={{ marginBottom: "10px" }}>
                                {loading ? (
                                    <>
                                        <SkeletonInput className="w-100 mb-2" />
                                        <SkeletonInput />
                                    </>
                                ) : (
                                    <Statistic
                                        title="Transaction Count"
                                        value={totalCount ?? 0}
                                        valueStyle={{ color: "#3f8600" }}
                                        prefix={<ArrowUpOutlined />}
                                    />
                                )}
                            </Card>
                            <Row gutter={12} style={{ display: "flex", justifyContent: "space-between" }}>
                                <Col>
                                    <Typography>Sales/Service Charges</Typography>
                                </Col>
                                <Col>
                                    <Typography>₹.10,000 </Typography>
                                </Col>
                            </Row>
                            <Row gutter={12} style={{ display: "flex", justifyContent: "space-between" }}>
                                <Col>
                                    <Typography>Tax</Typography>
                                </Col>
                                <Col>
                                    <Typography>₹.10,000 </Typography>
                                </Col>
                            </Row>
                            <Row gutter={12} style={{ display: "flex", justifyContent: "space-between" }}>
                                <Col>
                                    <Typography>Other</Typography>
                                </Col>
                                <Col>
                                    <Typography>₹.10,000 </Typography>
                                </Col>
                            </Row>

                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={8} className="m-auto p-auto">
                        <Card hoverable className="h-100 mb-2">
                            <Card style={{ marginBottom: "10px" }}>
                                {loading ? (
                                    <>
                                        <SkeletonInput className="w-100 mb-2" />
                                        <SkeletonInput />
                                    </>
                                ) : (
                                    <Statistic
                                        title="Transaction Count"
                                        value={totalCount ?? 0}
                                        valueStyle={{ color: "#3f8600" }}
                                        prefix={<ArrowUpOutlined />}
                                    />
                                )}
                            </Card>
                            <Row gutter={12} style={{ display: "flex", justifyContent: "space-between" }}>
                                <Col>
                                    <Typography>Sales/Service Charges</Typography>
                                </Col>
                                <Col>
                                    <Typography>₹.10,000 </Typography>
                                </Col>
                            </Row>
                            <Row gutter={12} style={{ display: "flex", justifyContent: "space-between" }}>
                                <Col>
                                    <Typography>Tax</Typography>
                                </Col>
                                <Col>
                                    <Typography>₹.10,000 </Typography>
                                </Col>
                            </Row>
                            <Row gutter={12} style={{ display: "flex", justifyContent: "space-between" }}>
                                <Col>
                                    <Typography>Other</Typography>
                                </Col>
                                <Col>
                                    <Typography>₹.10,000 </Typography>
                                </Col>
                            </Row>

                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={8} className="m-auto p-auto">
                        <Card hoverable className="h-100 mb-2">
                            <Card style={{ marginBottom: "10px" }}>
                                {loading ? (
                                    <>
                                        <SkeletonInput className="w-100 mb-2" />
                                        <SkeletonInput />
                                    </>
                                ) : (
                                    <Statistic
                                        title="Transaction Count"
                                        value={totalCount ?? 0}
                                        valueStyle={{ color: "#3f8600" }}
                                        prefix={<ArrowUpOutlined />}
                                    />
                                )}
                            </Card>
                            <Row gutter={12} style={{ display: "flex", justifyContent: "space-between" }}>
                                <Col >
                                    <Typography>Sales/Service Charges</Typography>
                                </Col>
                                <Col>
                                    <Typography>₹.10,000 </Typography>
                                </Col>
                            </Row>
                            <Row gutter={12} style={{ display: "flex", justifyContent: "space-between" }}>
                                <Col>
                                    <Typography>Tax</Typography>
                                </Col>
                                <Col>
                                    <Typography>₹.10,000 </Typography>
                                </Col>
                            </Row>
                            <Row gutter={12} style={{ display: "flex", justifyContent: "space-between" }}>
                                <Col >
                                    <Typography>Other</Typography>
                                </Col>
                                <Col>
                                    <Typography>₹.10,000 </Typography>
                                </Col>
                            </Row>

                        </Card>
                    </Col>
                </Row>
            </Card>
        </>
    )

}
