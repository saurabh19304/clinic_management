import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Drawer,
  Form,
  Input,
  Select,
  Switch,
  Space,
  Tag,
  Popconfirm,
  message,
  Row,
  Col,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import axios from "axios";

const { Option } = Select;

const VaccineMaster = () => {
  const [vaccines, setVaccines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingVaccine, setEditingVaccine] = useState(null); // holds the full record being edited (null = create mode)
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const token_auth = localStorage.getItem("authToken");

  // ---------- Fetch list ----------
  const fetchVaccines = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/apiV1/vaccination/vaccines/", {
        headers: {
          Authorization: `Bearer ${token_auth}`,
        },
      });
      setVaccines(res.data.data);
      message.destroy();
      message.success("Data Fetch Successfully!");
    } catch (err) {
      message.destroy();
      message.error("Failed to load vaccines");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVaccines();
  }, []);

  // ---------- Drawer open/close ----------
  const openAddDrawer = () => {
    setEditingVaccine(null);
    form.resetFields();
    form.setFieldsValue({
      gender: "both",
      is_mandatory: true,
      is_active: true,
    });
    setDrawerOpen(true);
  };

  const openEditDrawer = (record) => {
    setEditingVaccine(record); // store the whole record so we know we're editing, and have its id
    form.setFieldsValue(record);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setEditingVaccine(null);
    form.resetFields();
  };

  // ---------- Create / Update ----------
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      if (editingVaccine) {
        await axios.put(
          `/apiV1/vaccination/vaccines/${editingVaccine.id}/`,
          values,
          {
            headers: {
              Authorization: `Bearer ${token_auth}`,
            },
          }
        );
        message.success("Vaccine updated successfully");
      } else {
        await axios.post(`/apiV1/vaccination/vaccines/`, values, {
          headers: {
            Authorization: `Bearer ${token_auth}`,
          },
        });
        message.success(`Vaccine created successfully`);
      }

      closeDrawer();
      fetchVaccines();
    } catch (err) {
      if (err?.errorFields) return; // validation error, already shown by AntD
      message.error("Failed to save vaccine");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // ---------- Delete ----------
  const handleDelete = async (id) => {
    try {
      await axios.delete(`/apiV1/vaccination/vaccines/${id}/`, {
        headers: {
          Authorization: `Bearer ${token_auth}`,
        },
      });
      message.destroy();
      message.success("Vaccine deleted");
      fetchVaccines();
    } catch (err) {
      message.destroy();
      message.error("Failed to delete vaccine");
      console.error(err);
    }
  };

  // ---------- Table columns ----------
  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 70,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Short Name",
      dataIndex: "short_name",
      key: "short_name",
    },
    {
      title: "Gender",
      dataIndex: "gender",
      key: "gender",
      render: (gender) => (
        <Tag color={gender === "both" ? "blue" : gender === "male" ? "geekblue" : "magenta"}>
          {gender?.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: "Mandatory",
      dataIndex: "is_mandatory",
      key: "is_mandatory",
      render: (val) => (val ? <Tag color="orange">Mandatory</Tag> : <Tag>Optional</Tag>),
    },
    {
      title: "Status",
      dataIndex: "is_active",
      key: "is_active",
      render: (val) => (val ? <Tag color="green">Active</Tag> : <Tag color="red">Inactive</Tag>),
    },
    {
      title: "Actions",
      key: "actions",
      width: 140,
      render: (_, record) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            size="small"
            onClick={() => openEditDrawer(record)}
          />
          <Popconfirm
            title="Delete this vaccine?"
            description="This action cannot be undone."
            onConfirm={() => handleDelete(record.id)}
            okText="Delete"
            okButtonProps={{ danger: true }}
          >
            <Button icon={<DeleteOutlined />} size="small" danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <h2 style={{ margin: 0 }}>Vaccine Master</h2>
        </Col>
        <Col>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAddDrawer}>
            Add Vaccine
          </Button>
        </Col>
      </Row>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={vaccines}
        loading={loading}
        bordered
        pagination={{ pageSize: 10 }}
      />

      <Drawer
        title={editingVaccine ? "Edit Vaccine" : "Add Vaccine"}
        width={420}
        open={drawerOpen}
        onClose={closeDrawer}
        destroyOnHidden
        extra={
          <Space>
            <Button onClick={closeDrawer}>Cancel</Button>
            <Button type="primary" loading={saving} onClick={handleSubmit}>
              {editingVaccine ? "Update" : "Create"}
            </Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Vaccine Name"
            name="name"
            rules={[{ required: true, message: "Please enter vaccine name" }]}
          >
            <Input placeholder="e.g. Hepatitis B Vaccine" />
          </Form.Item>

          <Form.Item
            label="Short Name"
            name="short_name"
            rules={[{ required: true, message: "Please enter short name" }]}
          >
            <Input placeholder="e.g. HepB" />
          </Form.Item>

          <Form.Item
            label="Gender"
            name="gender"
            rules={[{ required: true, message: "Please select gender" }]}
          >
            <Select>
              <Option value="both">Both</Option>
              <Option value="male">Male</Option>
              <Option value="female">Female</Option>
            </Select>
          </Form.Item>

          <Form.Item label="Mandatory" name="is_mandatory" valuePropName="checked">
            <Switch checkedChildren="Yes" unCheckedChildren="No" />
          </Form.Item>

          <Form.Item label="Active" name="is_active" valuePropName="checked">
            <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};

export default VaccineMaster;