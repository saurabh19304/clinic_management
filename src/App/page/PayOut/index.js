import React, { useRef, useEffect } from "react";

import {
  Button,
  Checkbox,
  Col,
  DatePicker,
  Drawer,
  Form,
  Input,
  Row,
  Space,
  Table,
  Tag,
  message,
} from "antd";
import { useData } from "../../../context/data-context";
import {
  EditOutlined,
  EyeOutlined,
  FileExcelOutlined,
} from "@ant-design/icons";
import { useState } from "react";
import axios from "axios";
import moment from "moment";
import dayjs from "dayjs";
import { useAuth } from "../../../context/auth-context";
import { saveAs } from "file-saver";
function PayOut() {
  const [form] = Form.useForm();
  const [payOutList, setPayOutList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editDrawer, setEditDrawer] = useState(false);
  //pagination states
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  const [editData, setEditData] = useState();
  const [downloadLoading, setDownloadLoading] = useState(false);
  const dataValue = useData();
  const userData = useAuth();
  const storedData = dataValue?.dataState;
  const role = userData?.currUser?.roles?.id;
  const { selectedBranch } = storedData;
  useEffect(() => {
    fetchPayOut({ page: 1, branch: role == 1 ? null : selectedBranch });
  }, []);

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

  return (
    <React.Fragment>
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
    </React.Fragment>
  );
}

export default PayOut;
