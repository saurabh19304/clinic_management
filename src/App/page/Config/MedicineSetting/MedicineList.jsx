import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Drawer,
  Form,
  Input,
  Space,
  Tag,
  Popconfirm,
  message,
} from "antd";
import axios from "axios";
import { useAuth } from "../../../../context/auth-context";
import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";

const { TextArea } = Input;
const { Search } = Input;

const MedicineList = () => {
  const [medicines, setMedicines] = useState([]);
  const [filteredMedicines, setFilteredMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [form] = Form.useForm();
  const { dataState } = useAuth();

  useEffect(() => {
    fetchMedicineList({
      doctor: dataState?.master_data?.id,
      page: pagination.current,
    });
  }, [pagination.current]);

  useEffect(() => {
    // Filter medicines based on search term (product name and composition name)
    if (searchTerm.trim() === "") {
      setFilteredMedicines(medicines);
    } else {
      const filtered = medicines.filter((medicine) =>
        medicine.product_name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        medicine.composition_name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase())
      );
      setFilteredMedicines(filtered);
    }
  }, [medicines, searchTerm]);

  const fetchMedicineList = (params = {}) => {
    setLoading(true);
    axios
      .get("/apiV1/branch-medicine-catlog/", {
        params: {
          page_size: pagination.pageSize,
          ...params,
        },
      })
      .then((response) => {
        setMedicines(response.data.results);
        setPagination((prev) => ({
          ...prev,
          total: response.data.count,
        }));
      })
      .catch((error) => {
        console.error("Error fetching medicines:", error);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleTableChange = (pagination) => {
    setPagination({
      ...pagination,
      current: pagination.current,
      pageSize: pagination.pageSize,
    });
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
    // Reset pagination to first page when searching
    setPagination(prev => ({
      ...prev,
      current: 1
    }));
  };

  const handleSearchClear = () => {
    setSearchTerm("");
    setPagination(prev => ({
      ...prev,
      current: 1
    }));
  };

  const addDrugHandler = (values) => {
    const apiCall = editingMedicine
      ? axios.put(`/apiV1/branch-medicine-catlog/${editingMedicine.id}/`, {
          ...editingMedicine,
          ...values,
          doctor: dataState?.master_data?.id,
        })
      : axios.post("/apiV1/branch-medicine-catlog/", {
          ...values,
          doctor: dataState?.master_data?.id,
        });

    apiCall
      .then((response) => {
        if (editingMedicine) {
          setMedicines((prev) =>
            prev.map((med) =>
              med.id === editingMedicine.id ? response.data : med
            )
          );
        } else {
          setMedicines((prev) => [response.data, ...prev]);
        }
        form.resetFields();
        setIsDrawerOpen(false);
        setEditingMedicine(null);
        message.success(editingMedicine ? "Medicine updated successfully!" : "Medicine added successfully!");
      })
      .catch((error) => {
        console.error("Error saving medicine:", error);
        message.error("Failed to save the medicine. Please try again.");
      });
  };

  const deleteMedicineHandler = (id) => {
    axios
      .delete(`/apiV1/branch-medicine-catlog/${id}/`)
      .then(() => {
        setMedicines((prev) => prev.filter((medicine) => medicine.id !== id));
        message.success("Medicine deleted successfully!");
      })
      .catch((error) => {
        console.error("Error deleting medicine:", error);
        message.error("Failed to delete the medicine. Please try again.");
      });
  };

  const openDrawer = (medicine = null) => {
    setEditingMedicine(medicine);
    if (medicine) {
      form.setFieldsValue(medicine);
    }
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setEditingMedicine(null);
    form.resetFields();
  };

  const columns = [
    {
      title: "Product Name",
      dataIndex: "product_name",
      key: "product_name",
    },
    {
      title: "Composition Name",
      dataIndex: "composition_name",
      key: "composition_name",
    },
    {
      title: "Route Of Administration",
      dataIndex: "route_of_administration",
      key: "route_of_administration",
    },
    {
      title: "Intake",
      dataIndex: "intake",
      key: "intake",
    },
    {
      title: "Storage",
      dataIndex: "storage",
      key: "storage",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Tag
            icon={<EditOutlined />}
            type="link"
            onClick={() => openDrawer(record)}
            style={{ cursor: "pointer" }}
          >
            Edit
          </Tag>
          <Popconfirm
            title="Are you sure you want to delete this medicine?"
            onConfirm={() => deleteMedicineHandler(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Tag 
              color="red" 
              icon={<DeleteOutlined />} 
              type="link"
              style={{ cursor: "pointer" }}
            >
              Delete
            </Tag>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex w-100 justify-content-between mb-2">
        <p className="m-0 th-16 th-fw-500">Medicine List</p>
        <Button
          icon={<PlusOutlined />}
          type="primary"
          onClick={() => openDrawer()}
        >
          Add Medicine
        </Button>
      </div>
      
      {/* Search Input */}
      <div className="mb-3">
        <Search
          placeholder="Search medicines by product name or composition..."
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onSearch={handleSearch}
          onClear={handleSearchClear}
          style={{ maxWidth: 400 }}
        />
        {searchTerm && (
          <div className="mt-2">
            <span className="text-muted">
              Found {filteredMedicines.length} medicine(s) matching "{searchTerm}"
            </span>
          </div>
        )}
      </div>

      <Table
        columns={columns}
        dataSource={filteredMedicines}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: searchTerm ? filteredMedicines.length : pagination.total,
          showSizeChanger: false,
          showTotal: (total, range) =>
            `${range[0]}-${range[1]} of ${total} medicines`,
        }}
        onChange={handleTableChange}
      />
      
      <Drawer
        title={editingMedicine ? "Edit Medicine" : "Add Medicine"}
        open={isDrawerOpen}
        onClose={closeDrawer}
        width={400}
      >
        <Form
          name="addDrugForm"
          form={form}
          onFinish={addDrugHandler}
          layout="vertical"
        >
          <Form.Item
            label="Product Name"
            name="product_name"
            rules={[{ required: true, message: "Please enter Product Name!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Manufacturer"
            name="manufacturer"
            rules={[{ message: "Please enter Manufacturer!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Drug Form"
            name="drug_form"
            rules={[{ required: true, message: "Please enter Drug Form!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Composition Name"
            name="composition_name"
            rules={[
              { required: true, message: "Please enter Composition Name!" },
            ]}
          >
            <TextArea rows={3} />
          </Form.Item>
          <Form.Item
            label="Shedule"
            name="shedule"
            rules={[{ message: "Please enter Shedule!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Therapeutic Class"
            name="therapeutic_class"
            rules={[{ message: "Please enter Therapeutic Class!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Prescription"
            name="prescription"
            rules={[{ message: "Please enter Prescription!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Route Of Administration"
            name="route_of_administration"
            rules={[{ message: "Please enter Route Of Administration!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Intake"
            name="intake"
            rules={[{ message: "Please enter Intake!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Storage"
            name="storage"
            rules={[{ message: "Please enter Storage!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              {editingMedicine ? "Update" : "Add"}
            </Button>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};

export default MedicineList;