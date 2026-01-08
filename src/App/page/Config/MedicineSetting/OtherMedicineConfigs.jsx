import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Drawer,
  Form,
  Input,
  Popconfirm,
  message,
  Select,
  Tag,
} from "antd";
import axios from "axios";
import { useForm, useWatch } from "antd/es/form/Form";
import { useAuth } from "../../../../context/auth-context";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";

const OtherMedicineConfigs = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [settingTypeFilter, setSettingTypeFilter] = useState();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });
  const [form] = useForm();
  const { dataState } = useAuth();

  const settingType = useWatch("setting_type", form);

  const fetchData = async (params = {}) => {
    setLoading(true);
    try {
      const response = await axios.get(`/apiV1/doctor-medicine-setting/`, {
        params: { ...params },
      });
      setData(response.data.results);
      setPagination({
        ...pagination,
        total: response.data.count,
        current: params.page || 1,
      });
    } catch (error) {
      message.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData({
      doctor: dataState?.master_data?.id,
      page: 1,
      setting_type: settingTypeFilter,
      page_size: pagination.pageSize,
    });
  }, [settingTypeFilter]);

  const handleTableChange = (pagination) => {
    fetchData({
      doctor: dataState?.master_data?.id,
      page: pagination.current,
      setting_type: settingTypeFilter,
      page_size: pagination.pageSize,
    });
  };

  // Check for duplicate entries
  const checkForDuplicate = (values) => {
    // If we're editing, exclude the current item from the check
    const existingItems = editingItem 
      ? data.filter(item => item.id !== editingItem.id)
      : data;
    
    // Check if an item with the same setting_type and title already exists
    const isDuplicate = existingItems.some(
      item => 
        item.setting_type === values.setting_type && 
        item.title.toLowerCase() === values.title.toLowerCase()
    );
    
    return isDuplicate;
  };

  const handleSubmit = async (values) => {
    try {
      // Check for duplicates before submitting
      if (checkForDuplicate(values)) {
        message.error(`A ${values.setting_type?.split('_')?.join(' ')} with the title "${values.title}" already exists.`);
        return;
      }

      if (editingItem) {
        await axios.put(
          `/apiV1/doctor-medicine-setting/${editingItem.id}/`,
          values
        );
        message.success("Medicine updated successfully");
      } else {
        await axios.post(`/apiV1/doctor-medicine-setting/`, {
          ...values,
          doctor: dataState?.master_data?.id,
        });
        message.success("Medicine added successfully");
      }
      fetchData({ 
        doctor: dataState?.master_data?.id, 
        page: 1,
        setting_type: settingTypeFilter,
        page_size: pagination.pageSize,
      });
      setIsDrawerOpen(false);
    } catch (error) {
      message.error("Failed to save medicine");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/apiV1/doctor-medicine-setting/${id}/`);
      message.success("Medicine deleted successfully");
      
      // Calculate if we need to go to previous page after deletion
      const remainingItemsOnCurrentPage = data.length - 1;
      const shouldGoToPreviousPage = remainingItemsOnCurrentPage === 0 && pagination.current > 1;
      
      fetchData({
        doctor: dataState?.master_data?.id,
        page: shouldGoToPreviousPage ? pagination.current - 1 : pagination.current,
        setting_type: settingTypeFilter,
        page_size: pagination.pageSize,
      });
    } catch (error) {
      message.error("Failed to delete medicine");
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setIsDrawerOpen(true);
  };

  const handleEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setIsDrawerOpen(true);
  };

  const columns = [
    {
      title: "Type",
      dataIndex: "setting_type",
      key: "setting_type",
      render: (data) => (
        <span className="text-capitalize">{data?.split("_")?.join(" ")}</span>
      ),
    },
    {
      title: "Title",
      key: "title",
      render: (data) => (
        <span className="text-capitalize">
          {data?.title}
          {data?.setting_type === "route_of_administration" &&
            `(${data?.description})`}
        </span>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <>
          <Tag
            icon={<EditOutlined />}
            type="link"
            onClick={() => handleEdit(record)}
          >
            Edit
          </Tag>
          <Popconfirm
            title="Are you sure you want to delete this item?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Tag icon={<DeleteOutlined />} color="red" type="link" danger>
              Delete
            </Tag>
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <div>
      <div className="w-100 d-flex justify-content-between align-items-center mb-3">
        <Select
          placeholder="Filter by setting type"
          value={settingType}
          onChange={(e) => setSettingTypeFilter(e)}
        >
          <Select.Option value="route_of_administration">
            Route of administration
          </Select.Option>
          <Select.Option value="dosage_frequency">
            Dosage Frequency
          </Select.Option>
          <Select.Option value="instruction">Instruction</Select.Option>
        </Select>
        <Button type="primary" onClick={handleAdd}>
          Add Other Medicine Setting
        </Button>
      </div>
      <Table
        dataSource={data}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: false,
        }}
        onChange={handleTableChange}
      />
      <Drawer
        title={editingItem ? "Edit Medicine" : "Add Medicine"}
        width={400}
        onClose={() => setIsDrawerOpen(false)}
        visible={isDrawerOpen}
      >
        <Form
          layout="vertical"
          form={form}
          onFinish={handleSubmit}
          initialValues={{ name: "", description: "" }}
        >
          <Form.Item
            label="Setting Type"
            name="setting_type"
            rules={[
              { required: true, message: "Please enter the setting type" },
            ]}
          >
            <Select>
              <Select.Option value="route_of_administration">
                Route of administration
              </Select.Option>
              <Select.Option value="dosage_frequency">
                Dosage Frequency
              </Select.Option>
              <Select.Option value="instruction">Instruction</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            label="Title"
            name="title"
            rules={[
              { required: true, message: "Please enter the title" },
              // Add a custom validator to check for duplicates
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || !getFieldValue('setting_type')) {
                    return Promise.resolve();
                  }
                  
                  // Check if we're editing or adding
                  const existingItems = editingItem 
                    ? data.filter(item => item.id !== editingItem.id)
                    : data;
                  
                  // Check if an item with the same setting_type and title already exists
                  const isDuplicate = existingItems.some(
                    item => 
                      item.setting_type === getFieldValue('setting_type') && 
                      item.title.toLowerCase() === value.toLowerCase()
                  );
                  
                  if (isDuplicate) {
                    return Promise.reject(new Error(`This ${getFieldValue('setting_type')?.split('_')?.join(' ')} already exists`));
                  }
                  
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input className="w-100" />
          </Form.Item>
          {settingType === "route_of_administration" && (
            <Form.Item
              label="Description"
              name="description"
              rules={[
                { required: true, message: "Please enter the description" },
              ]}
            >
              <Input />
            </Form.Item>
          )}
          <Form.Item>
            <Button type="primary" htmlType="submit">
              {editingItem ? "Update" : "Add"}
            </Button>
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};

export default OtherMedicineConfigs;
