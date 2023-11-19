import {
  Button,
  Divider,
  Drawer,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Switch,
  Table,
  Tag,
  message,
} from "antd";
import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  UploadOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import TextArea from "antd/es/input/TextArea";
import { useAuth } from "../../../context/auth-context";
import { useData } from "../../../context/data-context";
import Search from "antd/es/input/Search";

function DrugList() {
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
  const [searchValue, setSearchValue] = useState("");
  const [compId, setCompId] = useState([]);

  useEffect(() => {
    fetchDrugList({
      page: 1,
      branch: dataValue?.dataState?.selectedBranch,
    });
  }, []);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (searchValue?.length > 2) {
        fetchDrugList({
          page: 1,
          branch: dataValue?.dataState?.selectedBranch,
          search: searchValue,
        });
      }
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchValue]);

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
  const onSubmit = (values) => {
    const formData = new FormData();
    Object.keys(values)?.map((key, index) => {
      if (values[key] === undefined) {
        values[key] = null;
      } else {
        formData.append(key, values[key]);
      }
    });

    axios
      .post("apiV1/medicine-catlog-scrap/", formData)
      .then((response) => {
        message?.success(response?.data?.message);
        console.log(response?.data, "response");
        form.resetFields();
      })
      .catch((error) => {
        console.log(error?.message);
      });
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
            branch: dataValue?.dataState?.selectedBranch,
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
      if (compId) {
        formData.append("composition", compId);
      }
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
            branch: dataValue?.dataState?.selectedBranch,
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

  const onDelete = (record) => {
    const { id } = record;

    axios
      .delete(`apiV1/medicine-catlog/${id}/`)
      .then((res) => {
        setPage(1);
        fetchDrugList({
          page: 1,
          branch: dataValue?.dataState?.selectedBranch,
        });
      })
      .catch((error) =>
        message.error(error?.response?.data?.message ?? "Something went wrong!")
      );
  };

  const onDrawerClose = () => {
    setOpenDrawer(false);
    form.resetFields();
    setEditId(null);
  };

  const columns = [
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
      // render: (text) => <Text className="truncate-lines">{text}</Text>,
    },
    {
      title: "Composition Name",
      key: "composition_name",
      dataIndex: "composition_name",
      width: "400px",
      // render: (text) => <Text className="truncate-lines">{text}</Text>,
    },

    {
      title: "Action",
      key: "action",
      // hide: currUserData?.roles?.id == 1 ? true : false,
      render: (_, record) => (
        <Space>
          {currUserData?.roles?.id == 1 && (
            <>
              <Popconfirm
                title="Are you sure you want to delete?"
                onConfirm={() => onDelete(record)}
              >
                <Tag role="button" icon={<DeleteOutlined />} color="error">
                  Delete
                </Tag>
              </Popconfirm>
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
                color="warning"
                icon={<PlusOutlined />}
                onClick={() => {
                  setOpenDrawer(true);
                  setCompId(record.composition);
                  form.setFieldsValue({
                    composition_name: record.composition_name,
                  });
                }}
              >
                Create with same composition
              </Tag>
            </>
          )}
          {currUserData?.roles?.id == 4 && (
            <Tag
              role="button"
              color={record?.is_approved ? "green" : "warning"}
              // icon={<EditOutlined />}
              onClick={() => onUpdate(record)}
            >
              {record?.is_approved ? "Approved" : "Pending"}
            </Tag>
          )}
        </Space>
      ),
    },
  ];
  return (
    <div>
      <div className="d-flex justify-content-between my-1">
        <h4>Drug List</h4>
        <div>
          {currUserData?.roles.id != 4 && (
            <Button type="primary" onClick={() => setIsModalOpen(true)}>
              + Bulk Upload
            </Button>
          )}
          <Button
            className="mx-1"
            onClick={() => {
              setOpenDrawer(true);
            }}
          >
            {" "}
            + Add Drug
          </Button>
        </div>
      </div>
      <div className="row">
        <div className="col-md-4">
          <Input
            placeholder="Search Composition..."
            onChange={(e) => {
              setSearchValue(e.target.value);
            }}
            className="my-3"
          />
        </div>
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
              branch: dataValue?.dataState?.selectedBranch,
              search: searchValue,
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
      <Modal
        title={"Add Bulk Drugs"}
        open={isModalOpen}
        onOk={() => {
          setIsModalOpen(false);
        }}
        onCancel={() => {
          setIsModalOpen(false);
        }}
        footer={null}
      >
        <Form name="syncForm" form={form} onFinish={onSubmit} layout="vertical">
          <Form.Item
            label="Refer"
            name="refer"
            rules={[{ required: true, message: "Please enter CURL-1!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Composition Id"
            name="composition_id"
            rules={[{ required: true, message: "Please enter CURL-2!" }]}
          >
            <Input type="text" />
          </Form.Item>

          {/* .. */}
          <Divider />
          <div className="d-flex">
            <Form.Item
              label="Drug Form"
              className="w-50"
              name="drug_form"
              rules={[{ message: "Please enter Drug Form!" }]}
            >
              <Input type="text" />
            </Form.Item>

            <Form.Item
              label="Shedule"
              className="w-50 ml-1"
              name="shedule"
              rules={[{ message: "Please enter Shedule!" }]}
            >
              <Input type="text" />
            </Form.Item>
          </div>
          <div className="d-flex">
            <Form.Item
              label="Therapeutic Class"
              className="w-50 "
              name="therapeutic_class"
              rules={[{ message: "Please enter Therapeutic Class!" }]}
            >
              <Input type="text" />
            </Form.Item>

            <Form.Item
              label="Prescription"
              className="w-50 ml-1"
              name="prescription"
              rules={[{ message: "Please enter Prescription!" }]}
            >
              <Input type="text" />
            </Form.Item>
          </div>
          <div className="d-flex">
            <Form.Item
              label="Route Of Administration"
              className="w-50"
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
              className="w-50 ml-1"
              name="intake"
              rules={[{ message: "Please enter Intake!" }]}
            >
              <Input type="text" />
            </Form.Item>
          </div>

          <Form.Item
            label="Storage"
            name="storage"
            className="w-50"
            rules={[{ message: "Please enter Storage!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <div className="d-flex justify-content-end">
            <Button type="primary" htmlType="submit" form="syncForm">
              Submit
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

export default DrugList;
