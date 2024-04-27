import React, { useEffect, useState } from 'react'
import {
    Button, Form, Select, Row, Col, DatePicker, Input, Tag, message, Table,
    Drawer, Space, Checkbox, Switch
} from 'antd';
import { SearchOutlined, FileExcelOutlined, EditOutlined } from '@ant-design/icons'
import { useAuth } from '../../../../context/auth-context';
import { useData } from '../../../../context/data-context';
import dayjs from "dayjs";
import moment from "moment";
import axios from 'axios';
import { saveAs } from "file-saver";

export const TransactionView = () => {
    const { RangePicker } = DatePicker;
    const [form] = Form.useForm();
    const [filterForm] = Form.useForm();
    const userData = useAuth();
    const dataValue = useData();
    const [selectedDoc] = useState(JSON.parse(localStorage?.getItem('selectedDoctorDetails')))
    const [selectedBranchId] = useState(JSON.parse(localStorage?.getItem('selectedBranchDetails')))
    const [selectedDate, setSelectedDate] = useState([]);
    const [loading, setLoading] = useState(false);
    const [payOutList, setPayOutList] = useState([]);
    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(null);
    const [editData, setEditData] = useState();
    const [transactionData, setTransactionData] = useState();
    const [editDrawer, setEditDrawer] = useState(false);
    const [downloadLoading, setDownloadLoading] = useState(false);
    const [settlementPeriodList, setSettlementPeriodList] = useState([]);
    const [btn1, setBtn1] = useState(true);
    const [btn2, setBtn2] = useState(false);
    const [search, setSearch] = useState()
    const [paymentOptions] = useState(
        [
            { id: 1, value: "", label: "All" },
            { id: 2, value: "cash", label: "Cash" },
            { id: 3, value: "online", label: "Online" },
        ]
    )
    const role = userData?.currUser?.roles?.id;
    const storedData = dataValue?.dataState;
    const { selectedBranch } = storedData;
    useEffect(() => {
        fetchPayOut({ page: 1, branch: role == 1 ? null : selectedBranch });
        fetchSettlementPeriodData()
    }, []);

    useEffect(() => {
        let id = setTimeout(() => {
            handleFilter()
        }, 2000)
        return (() => clearInterval(id))
    }, [search])

    useEffect(() => {
        handleFilter()
    }, [selectedDate, btn1, btn2])

    const paymentOptionsList = paymentOptions.map((each) =>
    (<option id={each.id} value={each.value}>
        {each.label}
    </option>)
    )

    const settlementPeriodOptions = settlementPeriodList.map((each) =>
    (<option key={each?.id} id={each?.id} value={`${each?.start_date}|${each?.end_date}`}>
        {`${each?.start_date} to ${each?.end_date}`}
    </option>)
    )

    const downloadCsv = (id, branch_name) => {
        setDownloadLoading(true);
        axios
            .get(`/apiV1/payment-settlement/${id}/`)
            .then((res) => {
                const csvData = res.data;
                const blob = new Blob([csvData], { type: "text/csv" });
                saveAs(
                    blob,
                    `${branch_name?.split(" ")?.join("_")}_payment_settlement.csv`
                );
                message.success("Download started!");
            })
            .catch((error) => {
                message.error(error.response.data.message ?? "Something went wrong!");
            })
            .finally((res) => {
                setDownloadLoading(false);
            });
    };

    const handleButtonChange = (btn) => {
        if (btn == 2) {
            setBtn2(true);
            setBtn1(false);
        } else {
            setBtn1(true);
            setBtn2(false);
        }
    }

    const fetchTransationData = (params = {}) => {
        setLoading(true);
        axios
            .get(`/apiV1/patient-billed-info/`, { params: { ...params } })
            .then((res) => {
                setTransactionData(res?.data?.results);
            })
            .catch((error) => console.log(error))
            .finally(() => setLoading(false));
    };

    const fetchSettlementPeriodData = (params = {}) => {
        setLoading(true);
        axios
            .get(`/apiV1/payment-settlement/`, { params: { branch: selectedBranchId?.id } })
            .then((res) => {
                setSettlementPeriodList(res?.data);
                console.log(res?.data)
            })
            .catch((error) => console.log(error))
            .finally(() => setLoading(false));
    };


    const handleFilter = () => {
        const { transaction_type, settlement_period, search } = filterForm.getFieldsValue();
        let dates = settlement_period?.length && settlement_period?.split("|")
        let obj = {
            payment_method: transaction_type ?? '',
            appointment_date_gte: dates?.length && dates[0] ? dates[0] : '',
            appointment_date_lte: dates?.length && dates[1] ? dates[1] : '',
            is_clinic_booking: btn2 == true ? 'false' : 'true',
            doctor: selectedDoc?.id ?? '',
            is_paid: null,
            search: search ?? '',
        }
        fetchTransationData(obj)
    }

    // Fetch fetchPayOut List
    const fetchPayOut = (params = {}) => {
        setLoading(true);
        axios
            .get(`/apiV1/payment-settlement/`, { params: { ...params } })
            .then((res) => {
                setPayOutList(res?.data?.results);
            })
            .catch((error) => console.log(error))
            .finally(() => setLoading(false));
    };
    const onUpdate = (data) => {
        setEditData(data);
        setEditDrawer(true);
        form.setFieldsValue({
            is_paid: data?.is_paid,
            paid_date: dayjs(data?.paid_date),
            transaction_no: data?.transaction_no,
        });
    };

    const handleClose = () => {
        setEditDrawer(false);
        setEditData(null);
        form.resetFields();
    };


    const handleSubmit = (values) => {
        axios
            .put(`apiV1/payment-settlement/${editData?.id}/`, {
                ...values,
                paid_date: dayjs(values.paid_date).format("YYYY-MM-DD"),
            })
            .then((res) => {
                message.success("Details updated!");
                handleClose();
                fetchPayOut({
                    page: 1,
                });
            })
            .catch((err) => {
                message.error(err?.response?.data?.message ?? "Something went wrong!");
            });
    };

    const columns = [
        {
            title: "Branch",
            key: "branch_name",
            dataIndex: "branch_name",
        },

        {
            title: "start Date",
            key: "start_date",
            dataIndex: "start_date",

            render: (data) => (
                <span className="">{moment(data)?.format("DD MMM, YYYY")}</span>
            ),
        },
        {
            title: "End Date",
            key: "end_date",
            dataIndex: "end_date",

            render: (data) => (
                <span className="">{moment(data)?.format("DD MMM, YYYY")}</span>
            ),
        },
        {
            title: "Status",
            key: "is_paid",
            dataIndex: "is_paid",

            render: (text) => <span className="">{text ? "Paid" : "Not Paid"}</span>,
        },
        {
            title: "Actual Amount",
            key: "actual_amount",
            dataIndex: "actual_amount",
        },
        {
            title: "Paid Amount",
            key: "paid_amount",
            dataIndex: "paid_amount",
        },
        {
            title: "Total Online Booking",
            key: "total_online_booking",
            dataIndex: "total_online_booking",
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

    if (role == 1) {
        columns.push({
            title: "Action",
            key: "action",
            render: (_, record) => (
                <Tag
                    role="button"
                    color="blue"
                    icon={<EditOutlined />}
                    onClick={() => onUpdate(record)}
                >
                    Add Details
                </Tag>
            ),
        });
    }

    return (
        <>
            <Form
                name='filterForm'
                id='filterForm'
                form={filterForm}
                layout="vertical"
            >
                <Row gutter={6} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <Col xs={24} sm={12} md={8} lg={8} xl={6}>
                        <Form.Item name="transaction_type" label="Transaction Type :">
                            <Select
                                showSearch
                                placeholder="Transaction Type"
                                onChange={handleFilter}
                            >
                                {paymentOptionsList}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={8} xl={6}>
                        <Form.Item name="settlement_period" label="Settlement Period :" >
                            {/* <RangePicker
                                style={{ width: '100%' }}
                                onChange={(e) => {
                                    setSelectedDate(e)
                                }}
                            /> */}
                            <Select
                                showSearch
                                placeholder="Settlement Period"
                                onChange={(e) => {
                                    setSelectedDate(e)
                                }}
                            >
                                {settlementPeriodOptions}
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={8} xl={6}>
                        <Form.Item name="doctor_wise" label="Doctor Wise :">
                            <Select
                                showSearch
                                placeholder="Select a doctor"
                                defaultValue={`Dr. ${selectedDoc?.first_name ?? ""} ${selectedDoc?.last_name ?? ""}`}
                                options={[
                                    {
                                        value: `Dr. ${selectedDoc?.first_name ?? ""} ${selectedDoc?.last_name ?? ""}`,
                                        label: `Dr. ${selectedDoc?.first_name ?? ""} ${selectedDoc?.last_name ?? ""}`
                                    },
                                ]}
                                onChange={handleFilter}
                            />
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={8} xl={6} >
                        <Form.Item name="search" label="Search Patient:">
                            <Input onChange={(e) => setSearch(e.target.value)} suffix={<SearchOutlined />} placeholder={`Enter Patient Name/Appointment Number`} style={{ borderRadius: "5px" }} />
                        </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} md={8} lg={8} xl={6} >
                        <Form.Item name="appointment_type" style={{ backgroundColor: '#E8E8E8', textAlign: 'center', borderRadius: "5px" }}>
                            <div>
                                <Button size='small' type={`${btn1 ? "primary" : 'outlined'}`} onClick={() => {
                                    handleButtonChange(1)
                                }}>Patient-to-Clinic</Button>
                                <Button size='small' type={`${btn2 ? "primary" : 'outlined'}`} onClick={() => {
                                    handleButtonChange(2)
                                }}>Patient-to-Welldone-to-Clinic</Button>
                            </div>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
            <Table
                loading={loading}
                columns={columns}
                dataSource={payOutList}
                scroll={{ x: "max-content" }}
                pagination={{
                    showSizeChanger: false,
                    defaultPageSize: 20,
                    total: totalCount,
                    onChange: (current) => {
                        setPage({ page: current });
                        fetchPayOut({
                            page: current,
                        });
                    },
                }}
            />
            <Drawer
                title={
                    <div>
                        <div>Add Details</div>
                        <div className="th-12">{editData?.branch_name}</div>
                    </div>
                }
                open={editDrawer}
                onClose={handleClose}
                closeIcon={false}
                footer={
                    <Space>
                        <Button onClick={handleClose}>Cancel</Button>
                        <Button htmlType="submit" form="detailForm" type="primary">
                            Submit
                        </Button>
                    </Space>
                }
            >
                <Form
                    layout="vertical"
                    form={form}
                    onFinish={handleSubmit}
                    id="detailForm"
                >
                    <Row gutter={16}>
                        <Col md={24}>
                            <Form.Item
                                label={"Paid Status"}
                                name={"is_paid"}
                                valuePropName="checked"
                                initialValue={false}
                                rules={[
                                    { required: true, message: "Payment Status is required!" },
                                ]}
                            >
                                <Checkbox>Is Paid?</Checkbox>
                            </Form.Item>
                        </Col>
                        <Col md={24}>
                            <Form.Item
                                label={"Date of payment"}
                                name={"paid_date"}
                                rules={[
                                    { required: true, message: "Date of payment is required!" },
                                ]}
                            >
                                <DatePicker className="w-100" format={"YYYY-MM-DD"} />
                            </Form.Item>
                        </Col>
                        <Col md={24}>
                            <Form.Item
                                label={"Transaction Number"}
                                name={"transaction_no"}
                                rules={[
                                    {
                                        required: true,
                                        message: "Transaction Number is required!",
                                    },
                                ]}
                            >
                                <Input className="w-100" />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Drawer>
        </>
    )
}
