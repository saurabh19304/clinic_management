import React, { useEffect, useState } from "react";
import {
  Table,
  Avatar,
  Typography,
  Spin,
  Alert,
  Space,
  Tag,
  Input,
  Row,
  Col,
} from "antd";
import axios from "axios";
import { UploadOutlined, SearchOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Text } = Typography;

const PatientList = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchText, setSearchText] = useState(""); // Search text state
  const [searchName, setSearchName] = useState("");
  const navigate = useNavigate();
  const [pageData, setPageData] = useState({
    page: 1,
    page_size: 10,
    total: 0,
  });

  const fetchPatientList = async (params = {}) => {
    setLoading(true);
    try {
      const response = await axios.get("apiV1/clinic-patient/", {
        params: {
          ...params,
          // Pass search query as `contact`
        },
      });
      setPatients(response.data.results);
      setPageData((prev) => ({
        ...prev,
        total: response.data.count,
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientList({
      page: pageData.page,
      page_size: pageData.page_size,
      contact: searchText?.length === 10 ? searchText : null,
      search: searchName,
    });
  }, [pageData.page, pageData.page_size]);

  useEffect(() => {
    if (searchText?.length === 10 || searchName.length > 0)
      fetchPatientList({
        page: 1,
        page_size: pageData.page_size,
        contact: searchText,
        search: searchName,
      });
    setPageData((prev) => ({ ...prev, page: 1 }));
  }, [searchText, searchName]);

  const handleTableChange = (pagination) => {
    setPageData((prev) => ({
      ...prev,
      page: pagination.current,
      page_size: pagination.pageSize,
    }));
  };

  const handleSearch = (value) => {
    setPageData((prev) => ({ ...prev, page: 1 })); // Reset to page 1
    setSearchText(value);
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "first_name",
      key: "first_name",
      render: (text, record) => (
        <Space>
          <Avatar size={40} src={record?.avatar} alt="Avatar" />
          <Text>
            {record.first_name} {record.middle_name || ""}{" "}
            {record.last_name || ""}
          </Text>
        </Space>
      ),
    },
    {
      title: "Gender",
      dataIndex: "gender",
      key: "gender",
      render: (gender) => <Text>{gender}</Text>,
    },
    {
      title: "Age",
      dataIndex: "age",
      key: "age",
      render: (age) => <Text>{age || "N/A"}</Text>,
    },
    {
      title: "Contact",
      dataIndex: "contact",
      key: "contact",
      render: (contact) => <Text>{contact}</Text>,
    },
    {
      title: "City",
      dataIndex: "city",
      key: "city",
      render: (city) => <Text>{city || "N/A"}</Text>,
    },
    {
      title: "Actions",
      key: "action",
      fixed: "left",
      width: "200px",
      render: (data) => (
        <Tag
          color="purple"
          className="th-14 th-pointer"
          icon={<UploadOutlined />}
          onClick={() => {
            navigate(`/patient-electronic-health-record`, {
              state: { patient: data },
            });
          }}
        >
          Electronic Health Record
        </Tag>
      ),
    },
  ];

  if (error) {
    return <Alert message="Error" description={error} type="error" showIcon />;
  }

  return (
    <div style={{ padding: "20px" }}>
      <Typography.Title level={3}>Patient List</Typography.Title>
      <Row gutter={[16, 16]} style={{ marginBottom: "16px" }}>
        <Col xs={24} md={6}>
          <Input
            placeholder="Search by Contact"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </Col>
        <Col xs={24} md={6}>
          <Input
            placeholder="Search by Name"
            prefix={<SearchOutlined />}
            value={searchName}
            maxLength={10}
            onChange={(e) => setSearchName(e.target.value)}
          />
        </Col>
      </Row>
      <Table
        columns={columns}
        dataSource={patients}
        rowKey={(record) => record.id}
        loading={loading}
        scroll={{ x: "max-content" }}
        pagination={{
          current: pageData.page,
          pageSize: pageData.page_size,
          total: pageData.total,
        }}
        onChange={handleTableChange}
      />
    </div>
  );
};

export default PatientList;
