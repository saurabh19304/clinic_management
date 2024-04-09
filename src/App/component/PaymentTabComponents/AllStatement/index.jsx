import React, { useState } from 'react'
import {
    Form, Select, Row, Col, DatePicker, Input, Tag, Table, Typography
} from 'antd';
import { FileExcelOutlined, EditOutlined, SearchOutlined } from '@ant-design/icons'
import axios from 'axios'
import moment from "moment";


export const AllStatement = () => {
    const { RangePicker } = DatePicker;
    const { Title } = Typography;
    const [loading, setLoading] = useState(false);
    const [totalCount, setTotalCount] = useState(1);
    const [page, setPage] = useState(1);
    const [selectedDate, setSelectedDate] = useState([])
    const [tableData, setTableData] = useState([{ start_date: "15 Jan 2024 ", end_date: "22 Jan 2024" },
    { start_date: "15 Jan 2024 ", end_date: "22 Jan 2024" },
    { start_date: "15 Jan 2024 ", end_date: "22 Jan 2024" },
    { start_date: "15 Jan 2024 ", end_date: "22 Jan 2024" }])

    const fetchStatementData = () => {

    }

    const downloadCsv = (id, branch_name) => {

    };
    const columns = [
        {
            title: "Statement Period",
            key: "statement_period",
            dataIndex: "statement_period",
            render: (data) => (
                // <span className="">{`${moment(data)?.format("DD MMM, YYYY")}-${moment(data)?.format("DD MMM, YYYY")}`}</span>
                <span> 15 Jan 2024 - 22 Jan 2024</span>
            ),
        },

        {
            title: "Beginning Balance",
            key: "beginning_balance",
            dataIndex: "beginning_balance",
            render: (data) => (
                <span className="">{"Rs. 0.00"}</span>
            ),
        },
        {
            title: "Services Charges",
            key: "services_charges",
            dataIndex: "services_charges",
            render: (data) => (
                <span className="">{"Rs. 1000.00"}</span>
            ),
        },
        {
            title: "Refunds",
            key: "refunds",
            dataIndex: "refunds",
            render: (data) => (
                <span className="">{"Rs. 0.00"}</span>
            ),
        },
        {
            title: "Expenses",
            key: "expenses",
            dataIndex: "expenses",
            render: (data) => (
                <span className="">{"Rs. 0.00"}</span>
            ),
        },
        {
            title: "Other Total",
            key: "other total",
            dataIndex: "other total",
            render: (data) => (
                <span className="">{"Rs. 0.00"}</span>
            ),
        },
        {
            title: "Deposit Total",
            key: "deposit_total",
            dataIndex: "deposit_total",
            render: (data) => (
                <span className="">{"Rs. 1000.00"}</span>
            ),
        },
        {
            title: "Action",
            key: "action",
            render: (data) =>
                data?.is_paid ? (
                    <a href={data?.report_url} target="_blank">
                        <Tag
                            color="purple"
                            icon={<FileExcelOutlined />}
                            onClick={() => {
                                downloadCsv(data?.id, data?.branch_name);
                            }}
                        >
                            Download Report
                        </Tag>
                    </a>
                ) : (
                    "NA"
                ),
        },
    ];

    return (
        <>
            <Typography >Download Reports generated when Welldone Health settles your account.</Typography>
            <Row style={{ display: 'flex', justifyContent: "space-between", width: "full", marginTop: "20px" }}>
                <Col>
                    <Form
                        name='filterForm'
                        id='filterForm'
                        layout="vertical"
                    >
                        <Row >
                            <Col >
                                <Form.Item name="select_date_range" label="Select Date Range :" >
                                    <RangePicker
                                        style={{ width: '100%' }}
                                        onChange={(e) => {
                                            setSelectedDate(e);
                                        }}
                                    />
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                </Col>
                <Col>
                    <Form
                        name='searchForm'
                        id='searchForm'
                        layout="vertical"
                    >
                        <Row >
                            <Col >
                                <Form.Item name="search" label="Find a Transaction :">
                                    <Input suffix={<SearchOutlined />}
                                        style={{ width: "250px", borderRadius: "5px" }}
                                        placeholder={`Enter Appointment Number`} />
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                </Col>
            </Row>
            <Table
                loading={loading}
                columns={columns}
                dataSource={tableData}
                scroll={{ x: "max-content" }}
                pagination={{
                    showSizeChanger: false,
                    defaultPageSize: 20,
                    total: totalCount,
                    onChange: (current) => {
                        setPage({ page: current });
                        fetchStatementData({
                            page: current,
                        });
                    },
                }}
            />
        </>
    )
}