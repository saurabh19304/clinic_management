import React, { useEffect, useState } from "react";
import axios from "axios";
import { Button, Drawer, Form, Input, Space, Table, Tag, message } from "antd";
import { useAuth } from "../../../context/auth-context";
import { useData } from "../../../context/data-context";
import { EditOutlined } from "@ant-design/icons";
import TextArea from "antd/es/input/TextArea";

function RequestedDrug() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState();
  const authData = useAuth();
  const currUserData = authData?.currUser;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [drugList, setDrugList] = useState([]);
  const dataValue = useData();
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editId, setEditId] = useState(null);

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

  const addDrugHandler = (values) => {
    const { selectedBranch } = dataValue?.dataState;
    const formData = new FormData();
    Object.keys(values)?.map((key, index) => {
      if (values[key] === undefined) {
        values[key] = null;
      } else {
        formData.append(key, values[key]);
      }
    });
    if (editId) {
      axios
        .put(`apiV1/medicine-catlog/${editId}/`, formData)
        .then((res) => {
          console.log(res?.data, "drugList");
          fetchDrugList({
            page: 1,
            is_approved: false,
          });
          onDrawerClose(true);
          message.success("Drug updated successfully!");
        })
        .catch((error) =>
          message.error(
            error?.response?.data?.message ?? "Something went wrong!"
          )
        );
    } else {
      if (currUserData?.roles?.id == 4) {
        formData.append("branch", selectedBranch);
      }
      formData.append("status", true);

      axios
        .post("apiV1/medicine-catlog/", formData)
        .then((res) => {
          message.success("Drug added successfully!");
          onDrawerClose(true);
          fetchDrugList({
            page: 1,
            is_approved: false,
          });
        })
        .catch((error) =>
          message.error(
            error?.response?.data?.message ?? "Something went wrong!"
          )
        );
    }
  };

  const onUpdate = (record) => {
    const { id } = record;
    console.log("record", record);
    const DrugToBeEdit = drugList.find((drug) => drug.id === id);
    setOpenDrawer(true);
    setEditId(id);
    form.setFieldsValue({
      product_name: DrugToBeEdit.product_name,
      manufacturer: DrugToBeEdit.manufacturer,
      composition_name: DrugToBeEdit.composition_name,
      drug_form: DrugToBeEdit.drug_form,

      drug_form: DrugToBeEdit.drug_form,
      shedule: DrugToBeEdit.shedule,
      therapeutic_class: DrugToBeEdit.therapeutic_class,
      prescription: DrugToBeEdit.prescription,
      route_of_administration: DrugToBeEdit.route_of_administration,
      intake: DrugToBeEdit.intake,
      storage: DrugToBeEdit.storage,
    });
  };

  const onApprove = (record) => {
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
            color="warning"
            icon={<EditOutlined />}
            onClick={() => onUpdate(record)}
          >
            Edit
          </Tag>
          <Tag
            role="button"
            color={record?.is_approved ? "green" : "blue"}
            // icon={<EditOutlined />}
            onClick={() => onApprove(record)}
          >
            {record?.is_approved ? "Approved" : "Pending"}
          </Tag>
        </Space>
      ),
    },
  ];

  const onDrawerClose = () => {
    setOpenDrawer(false);
    form.resetFields();
    setEditId(null);
  };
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

      <Drawer
        title={`${!editId ? "Add" : "Edit"} Drug`}
        closable={false}
        onClose={onDrawerClose}
        open={openDrawer}
        footer={[
          <Button className="mr-2" onClick={onDrawerClose}>
            Cancel
          </Button>,
          <Button type="primary" htmlType="submit" form="addDrugForm">
            {!editId ? "Submit" : "Edit"}
          </Button>,
        ]}
      >
        <Form
          name="addDrugForm"
          form={form}
          onFinish={addDrugHandler}
          layout="vertical"
        >
          <Form.Item
            label="Product Name"
            placeholder="Product Name"
            name="product_name"
            rules={[{ required: true, message: "Please enter Product Name!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Manufacturer"
            placeholder="Manufacturer"
            name="manufacturer"
            rules={[{ message: "Please enter Manufacturer !" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Drug Form"
            placeholder="Drug Form"
            name="drug_form"
            rules={[{ required: true, message: "Please enter Drug Form!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Composition Name"
            placeholder="Composition Name"
            name="composition_name"
            rules={[{ message: "Please enter Composition Name!" }]}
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
            rules={[
              {
                message: "Please enter Route Of Administration!",
              },
            ]}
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
          {/*  */}
        </Form>
      </Drawer>
    </div>
  );
}

export default RequestedDrug;
