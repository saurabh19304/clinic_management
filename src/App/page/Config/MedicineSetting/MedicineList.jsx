// import React, { useEffect, useState } from "react";
// import {
//   Table,
//   Button,
//   Drawer,
//   Form,
//   Input,
//   Space,
//   Tag,
//   Popconfirm,
//   message,
// } from "antd";
// import axios from "axios";
// import { useAuth } from "../../../../context/auth-context";
// import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";

// const { TextArea } = Input;
// const { Search } = Input;

// const MedicineList = () => {
//   const [medicines, setMedicines] = useState([]);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [pagination, setPagination] = useState({
//     current: 1,
//     pageSize: 20,
//     total: 0,
//   });
//   const [loading, setLoading] = useState(true);
//   const [isDrawerOpen, setIsDrawerOpen] = useState(false);
//   const [editingMedicine, setEditingMedicine] = useState(null);
//   const [form] = Form.useForm();
//   const { dataState } = useAuth();

//   useEffect(() => {
//     fetchMedicineList({
//       doctor: dataState?.master_data?.id,
//       page: pagination.current,
//       search: searchTerm,
//     });
//   }, [pagination.current, searchTerm]);

//   const fetchMedicineList = (params = {}) => {
//     setLoading(true);
//     axios
//       .get("/apiV1/branch-medicine-catlog/", {
//         params: {
//           page_size: pagination.pageSize,
//           ...params,
//         },
//       })
//       .then((response) => {
//         setMedicines(response.data.results);
//         setPagination((prev) => ({
//           ...prev,
//           total: response.data.count,
//         }));
//       })
//       .catch((error) => {
//         console.error("Error fetching medicines:", error);
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const handleTableChange = (pagination) => {
//     setPagination({
//       ...pagination,
//       current: pagination.current,
//       pageSize: pagination.pageSize,
//     });
//   };

//   const handleSearch = (value) => {
//     setSearchTerm(value);
//     setPagination(prev => ({
//       ...prev,
//       current: 1
//     }));
//   };

//   const handleSearchClear = () => {
//     setSearchTerm("");
//     setPagination(prev => ({
//       ...prev,
//       current: 1
//     }));
//   };

//   const addDrugHandler = (values) => {
//     const apiCall = editingMedicine
//       ? axios.put(`/apiV1/branch-medicine-catlog/${editingMedicine.id}/`, {
//           ...editingMedicine,
//           ...values,
//           doctor: dataState?.master_data?.id,
//         })
//       : axios.post("/apiV1/branch-medicine-catlog/", {
//           ...values,
//           doctor: dataState?.master_data?.id,
//         });

//     apiCall
//       .then((response) => {
//         if (editingMedicine) {
//           setMedicines((prev) =>
//             prev.map((med) =>
//               med.id === editingMedicine.id ? response.data : med
//             )
//           );
//         } else {
//           setMedicines((prev) => [response.data, ...prev]);
//         }
//         form.resetFields();
//         setIsDrawerOpen(false);
//         setEditingMedicine(null);
//         message.success(editingMedicine ? "Medicine updated successfully!" : "Medicine added successfully!");
//       })
//       .catch((error) => {
//         console.error("Error saving medicine:", error);
//         message.error("Failed to save the medicine. Please try again.");
//       });
//   };

//   const deleteMedicineHandler = (id) => {
//     axios
//       .delete(`/apiV1/branch-medicine-catlog/${id}/`)
//       .then(() => {
//         setMedicines((prev) => prev.filter((medicine) => medicine.id !== id));
//         message.success("Medicine deleted successfully!");
//       })
//       .catch((error) => {
//         console.error("Error deleting medicine:", error);
//         message.error("Failed to delete the medicine. Please try again.");
//       });
//   };

//   const openDrawer = (medicine = null) => {
//     setEditingMedicine(medicine);
//     if (medicine) {
//       form.setFieldsValue(medicine);
//     }
//     setIsDrawerOpen(true);
//   };

//   const closeDrawer = () => {
//     setIsDrawerOpen(false);
//     setEditingMedicine(null);
//     form.resetFields();
//   };

//   const columns = [
//     {
//       title: "Product Name",
//       dataIndex: "product_name",
//       key: "product_name",
//     },
//     {
//       title: "Composition Name",
//       dataIndex: "composition_name",
//       key: "composition_name",
//     },
//     {
//       title: "Route Of Administration",
//       dataIndex: "route_of_administration",
//       key: "route_of_administration",
//     },
//     {
//       title: "Intake",
//       dataIndex: "intake",
//       key: "intake",
//     },
//     {
//       title: "Storage",
//       dataIndex: "storage",
//       key: "storage",
//     },
//     {
//       title: "Actions",
//       key: "actions",
//       render: (_, record) => (
//         <Space>
//           <Tag
//             icon={<EditOutlined />}
//             type="link"
//             onClick={() => openDrawer(record)}
//             style={{ cursor: "pointer" }}
//           >
//             Edit
//           </Tag>
//           <Popconfirm
//             title="Are you sure you want to delete this medicine?"
//             onConfirm={() => deleteMedicineHandler(record.id)}
//             okText="Yes"
//             cancelText="No"
//           >
//             <Tag 
//               color="red" 
//               icon={<DeleteOutlined />} 
//               type="link"
//               style={{ cursor: "pointer" }}
//             >
//               Delete
//             </Tag>
//           </Popconfirm>
//         </Space>
//       ),
//     },
//   ];

//   return (
//     <div>
//       <div className="d-flex w-100 justify-content-between mb-2">
//         <p className="m-0 th-16 th-fw-500">Medicine List</p>
//         <Button
//           icon={<PlusOutlined />}
//           type="primary"
//           onClick={() => openDrawer()}
//         >
//           Add Medicine
//         </Button>
//       </div>
      
//       {/* Search Input */}
//       <div className="mb-3">
//         <Search
//           placeholder="Search medicines by product name or composition..."
//           allowClear
//           enterButton={<SearchOutlined />}
//           size="large"
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           onSearch={handleSearch}
//           onClear={handleSearchClear}
//           style={{ maxWidth: 400 }}
//         />
//       </div>

//       <Table
//         columns={columns}
//         dataSource={medicines}
//         rowKey="id"
//         loading={loading}
//         pagination={{
//           current: pagination.current,
//           pageSize: pagination.pageSize,
//           total: pagination.total,
//           showSizeChanger: false,
//           showTotal: (total, range) =>
//             `${range[0]}-${range[1]} of ${total} medicines`,
//         }}
//         onChange={handleTableChange}
//       />
      
//       <Drawer
//         title={editingMedicine ? "Edit Medicine" : "Add Medicine"}
//         open={isDrawerOpen}
//         onClose={closeDrawer}
//         width={400}
//       >
//         <Form
//           name="addDrugForm"
//           form={form}
//           onFinish={addDrugHandler}
//           layout="vertical"
//         >
//           <Form.Item
//             label="Product Name"
//             name="product_name"
//             rules={[{ required: true, message: "Please enter Product Name!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Manufacturer"
//             name="manufacturer"
//             rules={[{ message: "Please enter Manufacturer!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Drug Form"
//             name="drug_form"
//             rules={[{ required: true, message: "Please enter Drug Form!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Composition Name"
//             name="composition_name"
//             rules={[
//               { required: true, message: "Please enter Composition Name!" },
//             ]}
//           >
//             <TextArea rows={3} />
//           </Form.Item>
//           <Form.Item
//             label="Shedule"
//             name="shedule"
//             rules={[{ message: "Please enter Shedule!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Therapeutic Class"
//             name="therapeutic_class"
//             rules={[{ message: "Please enter Therapeutic Class!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Prescription"
//             name="prescription"
//             rules={[{ message: "Please enter Prescription!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Route Of Administration"
//             name="route_of_administration"
//             rules={[{ message: "Please enter Route Of Administration!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Intake"
//             name="intake"
//             rules={[{ message: "Please enter Intake!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item
//             label="Storage"
//             name="storage"
//             rules={[{ message: "Please enter Storage!" }]}
//           >
//             <Input type="text" />
//           </Form.Item>
//           <Form.Item>
//             <Button type="primary" htmlType="submit">
//               {editingMedicine ? "Update" : "Add"}
//             </Button>
//           </Form.Item>
//         </Form>
//       </Drawer>
//     </div>
//   );
// };

// export default MedicineList;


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
  Modal,
  Upload,
} from "antd";
import axios from "axios";
import { useAuth } from "../../../../context/auth-context";
import { DeleteOutlined, EditOutlined, PlusOutlined, SearchOutlined, UploadOutlined } from "@ant-design/icons";
import { InboxOutlined } from "@ant-design/icons";
import * as XLSX from 'xlsx';
import Papa from 'papaparse/papaparse.js';

const { TextArea } = Input;
const { Search } = Input;
const { Dragger } = Upload;

const createFieldLabel = (label, required = false) => (
  <span>
    {label}
    {required && <span style={{ color: "red" }}> *</span>}
  </span>
);

const getMedicineFieldRules = ({
  label,
  required = false,
  max = 100,
  allowNewLines = false,
}) => {
  const pattern = allowNewLines
    ? /^[A-Za-z0-9][A-Za-z0-9\s.,/()+%&-]*$/
    : /^[A-Za-z0-9][A-Za-z0-9\s.,/()+%&-]*$/;

  const rules = [];

  if (required) {
    rules.push({ required: true, message: `Please enter ${label}.` });
    rules.push({ whitespace: true, message: `${label} cannot be empty.` });
  }

  rules.push({ max, message: `${label} cannot exceed ${max} characters.` });
  rules.push({
    validator: (_, value) => {
      const normalizedValue = value?.trim();

      if (!normalizedValue) {
        return Promise.resolve();
      }

      const valueToValidate = allowNewLines
        ? normalizedValue.replace(/\n/g, " ")
        : normalizedValue;

      if (!pattern.test(valueToValidate)) {
        return Promise.reject(
          new Error(
            `${label} can only contain letters, numbers, spaces, and . , / ( ) + % & -`
          )
        );
      }

      return Promise.resolve();
    },
  });

  return rules;
};

const MedicineList = () => {
  const [medicines, setMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [validatingFile, setValidatingFile] = useState(false);
  const [form] = Form.useForm();
  const { dataState } = useAuth();

  const normalizeMedicineName = (value = "") =>
    value.toString().trim().replace(/\s+/g, " ").toLowerCase();

  const getUniqueMedicines = (list = []) => {
    const seen = new Set();

    return list.filter((medicine) => {
      const normalizedName = normalizeMedicineName(medicine?.product_name);

      if (!normalizedName || seen.has(normalizedName)) {
        return false;
      }

      seen.add(normalizedName);
      return true;
    });
  };

  const hasDuplicateMedicineName = (productName) => {
    const normalizedName = normalizeMedicineName(productName);

    if (!normalizedName) {
      return false;
    }

    return medicines.some((medicine) => {
      if (editingMedicine?.id && medicine?.id === editingMedicine.id) {
        return false;
      }

      return normalizeMedicineName(medicine?.product_name) === normalizedName;
    });
  };

  // Required columns for validation
  const requiredColumns = ["product_name", "drug_form", "composition_name", "manufacturer"];

  useEffect(() => {
    fetchMedicineList({
      doctor: dataState?.master_data?.id,
      page: pagination.current,
      search: searchTerm,
    });
  }, [pagination.current, searchTerm]);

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
        setMedicines(getUniqueMedicines(response.data.results));
        setPagination((prev) => ({
          ...prev,
          total: getUniqueMedicines(response.data.results).length,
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
    if (!value?.trim()) {
      message.warning("Please enter a search term");
      return;
    }

    setSearchTerm(value);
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
    if (hasDuplicateMedicineName(values?.product_name)) {
      form.setFields([
        {
          name: "product_name",
          errors: ["This medicine already exists in the list."],
        },
      ]);
      return;
    }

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

  const openUploadModal = () => {
    setIsUploadModalOpen(true);
  };

  const closeUploadModal = () => {
    setIsUploadModalOpen(false);
    setFileList([]);
  };

  // Function to validate file columns
  const validateFileColumns = (file) => {
    return new Promise((resolve, reject) => {
      const fileExtension = file.name.split('.').pop().toLowerCase();
      
      if (fileExtension === 'csv') {
        // Parse CSV file
        Papa.parse(file, {
          header: true,
          complete: (results) => {
            const headers = Object.keys(results.data[0] || {});
            const missingColumns = requiredColumns.filter(col => !headers.includes(col));
            
            if (missingColumns.length > 0) {
              reject(new Error(`Missing required columns: ${missingColumns.join(', ')}`));
            } else {
              resolve(true);
            }
          },
          error: (error) => {
            reject(new Error(`Error parsing CSV file: ${error.message}`));
          }
        });
      } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
        // Parse Excel file
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
            
            if (jsonData.length === 0) {
              reject(new Error('Excel file is empty'));
              return;
            }
            
            const headers = jsonData[0];
            const missingColumns = requiredColumns.filter(col => !headers.includes(col));
            
            if (missingColumns.length > 0) {
              reject(new Error(`Missing required columns: ${missingColumns.join(', ')}`));
            } else {
              resolve(true);
            }
          } catch (error) {
            reject(new Error(`Error parsing Excel file: ${error.message}`));
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        reject(new Error('Unsupported file format. Please upload CSV or Excel files.'));
      }
    });
  };

  const handleUpload = () => {
    if (fileList.length === 0) {
      message.error("Please select a file to upload");
      return;
    }

    const formData = new FormData();
    
    // Get the actual file object
    const file = fileList[0];
    // Append the file to FormData
    formData.append("file", file, file.name);
    
    // Get branch ID from localStorage
    const selectedBranch = localStorage.getItem("selectedBranch");
    if (selectedBranch) {
      formData.append("branch", selectedBranch);
    } else {
      message.error("Branch ID not found in localStorage");
      return;
    }

    setUploading(true);

    axios
      .post("https://apidemo.welldonehealth.in/apiV1/medicine-catlog-upload/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((response) => {
        message.success("Medicines uploaded successfully!");
        closeUploadModal();
        // Refresh the medicine list
        fetchMedicineList({
          doctor: dataState?.master_data?.id,
          page: pagination.current,
          search: searchTerm,
        });
      })
      .catch((error) => {
        console.error("Error uploading medicines:", error);
        if (error.response && error.response.data) {
          message.error(`Upload failed: ${error.response.data.error || "Please try again."}`);
        } else {
          message.error("Failed to upload medicines. Please try again.");
        }
      })
      .finally(() => {
        setUploading(false);
      });
  };

  const uploadProps = {
    onRemove: () => {
      setFileList([]);
    },
    beforeUpload: (file) => {
      // Check if file is CSV or Excel
      const isCSV = file.type === "text/csv";
      const isExcel = file.type === "application/vnd.ms-excel" || 
                     file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
      
      if (!isCSV && !isExcel) {
        message.error("You can only upload CSV or Excel files!");
        return false;
      }
      
      setValidatingFile(true);
      
      // Validate file columns
      validateFileColumns(file)
        .then(() => {
          message.success("File validation successful. All required columns are present.");
          setFileList([file]);
          setValidatingFile(false);
        })
        .catch((error) => {
          message.error(error.message);
          setFileList([]);
          setValidatingFile(false);
        });
      
      return false; // Prevent automatic upload
    },
    fileList,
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
        <Space>
          <Button
            icon={<UploadOutlined />}
            onClick={openUploadModal}
          >
            Add Medicine by CSV/Excel
          </Button>
          <Button
            icon={<PlusOutlined />}
            type="primary"
            onClick={() => openDrawer()}
          >
            Add Medicine
          </Button>
        </Space>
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
          onPressEnter={(e) => {
            if (!e.target.value?.trim()) {
              message.warning("Please enter a search term");
            }
          }}
          style={{ maxWidth: 400 }}
        />
      </div>

      <Table
        columns={columns}
        dataSource={medicines}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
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
            label={createFieldLabel("Product Name", true)}
            name="product_name"
            rules={[
              ...getMedicineFieldRules({ label: "Product Name", required: true, max: 120 }),
              {
                validator: (_, value) =>
                  hasDuplicateMedicineName(value)
                    ? Promise.reject(
                        new Error("This medicine already exists in the list.")
                      )
                    : Promise.resolve(),
              },
            ]}
          >
            <Input type="text" maxLength={120} />
          </Form.Item>
          <Form.Item
            label={createFieldLabel("Manufacturer")}
            name="manufacturer"
            rules={getMedicineFieldRules({ label: "Manufacturer", max: 120 })}
          >
            <Input type="text" maxLength={120} />
          </Form.Item>
          <Form.Item
            label={createFieldLabel("Drug Form", true)}
            name="drug_form"
            rules={getMedicineFieldRules({ label: "Drug Form", required: true, max: 80 })}
          >
            <Input type="text" maxLength={80} />
          </Form.Item>
          <Form.Item
            label={createFieldLabel("Composition Name", true)}
            name="composition_name"
            rules={getMedicineFieldRules({
              label: "Composition Name",
              required: true,
              max: 300,
              allowNewLines: true,
            })}
          >
            <TextArea rows={3} maxLength={300} />
          </Form.Item>
          <Form.Item
            label={createFieldLabel("Schedule")}
            name="shedule"
            rules={getMedicineFieldRules({ label: "Schedule", max: 80 })}
          >
            <Input type="text" maxLength={80} />
          </Form.Item>
          <Form.Item
            label={createFieldLabel("Therapeutic Class")}
            name="therapeutic_class"
            rules={getMedicineFieldRules({ label: "Therapeutic Class", max: 120 })}
          >
            <Input type="text" maxLength={120} />
          </Form.Item>
          <Form.Item
            label={createFieldLabel("Prescription")}
            name="prescription"
            rules={getMedicineFieldRules({ label: "Prescription", max: 120 })}
          >
            <Input type="text" maxLength={120} />
          </Form.Item>
          <Form.Item
            label={createFieldLabel("Route Of Administration")}
            name="route_of_administration"
            rules={getMedicineFieldRules({ label: "Route Of Administration", max: 120 })}
          >
            <Input type="text" maxLength={120} />
          </Form.Item>
          <Form.Item
            label={createFieldLabel("Intake")}
            name="intake"
            rules={getMedicineFieldRules({ label: "Intake", max: 80 })}
          >
            <Input type="text" maxLength={80} />
          </Form.Item>
          <Form.Item
            label={createFieldLabel("Storage")}
            name="storage"
            rules={getMedicineFieldRules({ label: "Storage", max: 120 })}
          >
            <Input type="text" maxLength={120} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              style={{ borderRadius: 8, fontWeight: 600 }}
            >
              {editingMedicine ? "Update Medicine" : "Add Medicine"}
            </Button>
          </Form.Item>
        </Form>
      </Drawer>

      {/* Upload Modal */}
      <Modal
        title="Upload Medicines from CSV/Excel"
        open={isUploadModalOpen}
        onCancel={closeUploadModal}
        footer={[
          <Button key="cancel" onClick={closeUploadModal}>
            Cancel
          </Button>,
          <Button
            key="upload"
            type="primary"
            loading={uploading || validatingFile}
            onClick={handleUpload}
            disabled={fileList.length === 0}
          >
            {uploading ? "Uploading..." : validatingFile ? "Validating..." : "Upload"}
          </Button>,
        ]}
      >
        <div className="mb-3">
          <p>Please select a CSV or Excel file containing medicine data.</p>
          <p className="text-warning">
            <strong>Note:</strong> The file must contain the following columns: 
            {requiredColumns.join(", ")}
          </p>
          <Dragger {...uploadProps}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">Click or drag file to this area to upload</p>
            <p className="ant-upload-hint">
              Support for CSV and Excel files only. File will be validated for required columns before upload.
            </p>
          </Dragger>
        </div>
      </Modal>
    </div>
  );
};

export default MedicineList;
