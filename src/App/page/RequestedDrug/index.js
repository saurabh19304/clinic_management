import { Form, Space, Table, Tag, message } from "antd";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useAuth } from "../../../context/auth-context";
import { useData } from "../../../context/data-context";

function RequestedDrug() {
  const [loading, setLoading] = useState();
  const [drugList, setDrugList] = useState([]);

  //pagination states
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);
  useEffect(() => {
    fetchDrugList({ page: 1, is_approved: false });
  }, []);

  const fetchDrugList = (params = {}) => {
    setLoading(true);

    axios
      .get("apiV1/medicine-catlog/", { params: { ...params } })
      .then((res) => {
        console.log(res);
        setDrugList(res?.data?.results);
        setTotalCount(res?.data?.count);
      })
      .catch((err) => {
        console.log(err?.message);
      })
      .finally(() => setLoading(false));
  };

  const onUpdate = (record) => {
    const { id } = record;

    axios
      .put(`apiV1/medicine-catlog/${id}/`, { is_approved: true })
      .then((res) => {
        fetchDrugList({
          page: 1,
          is_approved: false,
        });
      })
      .catch((error) =>
        message.error(error?.response?.data?.message ?? "Something went wrong!")
      );
  };

  const columns = [
    {
      title: "Requested Branch Name",
      key: "requested_branch",
      dataIndex: "requested_branch",
      width: "500px",
    },
    {
      title: "Product Name",
      key: "product_name",
      dataIndex: "product_name",
      width: "200px",
    },
    {
      title: "Manufacturer",
      key: "manufacturer",
      dataIndex: "manufacturer",
      width: "250px",
    },
    {
      title: "Drug Form",
      key: "drug_form",
      dataIndex: "drug_form",
      width: "150px",
    },
    {
      title: "Composition Name",
      key: "composition_name",
      dataIndex: "composition_name",
      width: "400px",
    },

    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Space>
          <Tag
            role="button"
            color={record?.is_approved ? "green" : "warning"}
            // icon={<EditOutlined />}
            onClick={() => onUpdate(record)}
          >
            {record?.is_approved ? "Approved" : "Pending"}
          </Tag>
        </Space>
      ),
    },
  ];
  return (
    <div>
      <div className="d-flex justify-content-between my-1">
        <h4>Request Drug List</h4>
      </div>
      <Table
        loading={loading}
        columns={columns}
        dataSource={drugList}
        scroll={{ x: "max-content", y: 500 }}
        pagination={{
          showSizeChanger: false,
          defaultPageSize: 50,
          total: totalCount,
          onChange: (current) => {
            setPage({ page: current });
            fetchDrugList({
              page: current,
              is_approved: false,
            });
          },
        }}
      />
    </div>
  );
}

export default RequestedDrug;
