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
  Alert,
} from "antd";
import axios from "axios";
import { useAuth } from "../../../../context/auth-context";
import { 
  DeleteOutlined, 
  EditOutlined, 
  PlusOutlined, 
  SearchOutlined, 
  UploadOutlined,
  DownloadOutlined
} from "@ant-design/icons";
import { InboxOutlined } from "@ant-design/icons";
import * as XLSX from 'xlsx';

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
  const [uploadResult, setUploadResult] = useState(null);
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
  
  // Optional columns that the backend can also process
  const optionalColumns = ["route_of_administration", "intake", "storage", "shedule", "therapeutic_class", "prescription"];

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
          total: response.data.count || response.data.results.length,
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
    setUploadResult(null);
  };

  const downloadTemplate = () => {
    const allColumns = [...requiredColumns, ...optionalColumns];
    const csvContent = "data:text/csv;charset=utf-8," + allColumns.join(",") + "\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "medicine_upload_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Function to validate file columns
  const validateFileColumns = (file) => {
    return new Promise((resolve, reject) => {
      const fileExtension = file.name.split('.').pop().toLowerCase();
      
      if (fileExtension === 'csv') {
        const reader = new FileReader();
        reader.onload = (e) => {
          const firstLine = e.target.result.split('\n')[0];
          const headers = firstLine.split(',').map(h => h.trim().replace(/"/g, ''));
          const missingColumns = requiredColumns.filter(col => !headers.includes(col));
          if (missingColumns.length > 0) {
            reject(new Error(`Missing required columns: ${missingColumns.join(', ')}`));
          } else {
            resolve(true);
          }
        };
        reader.readAsText(file);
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
        message.success("Medicine file processed!");
        setUploadResult(response.data);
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
        footer={uploadResult ? [
          <Button key="close" type="primary" onClick={closeUploadModal}>
            Close
          </Button>
        ] : [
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
        {uploadResult ? (
          <div>
            <Alert 
              message="Upload Summary" 
              type={uploadResult.failed_count === 0 ? "success" : "warning"} 
              showIcon 
              className="mb-3" 
            />
            <div className="d-flex justify-content-between mb-2">
              <span>Total Records Processed:</span> <strong>{uploadResult.total_records || 0}</strong>
            </div>
            <div className="d-flex justify-content-between mb-2">
              <span>Inserted Successfully:</span> <strong className="text-success">{uploadResult.inserted_count || 0}</strong>
            </div>
            <div className="d-flex justify-content-between mb-3">
              <span>Failed Records:</span> <strong className="text-danger">{uploadResult.failed_count || 0}</strong>
            </div>
            {uploadResult.errors && uploadResult.errors.length > 0 && (
              <div style={{ maxHeight: 250, overflowY: 'auto', border: '1px solid #f0f0f0', borderRadius: '4px' }}>
                <Table 
                   dataSource={uploadResult.errors} 
                   columns={[
                     { title: 'Row', dataIndex: 'row', width: 80, align: 'center' }, 
                     { title: 'Error Details', dataIndex: 'error' }
                   ]}
                   pagination={false}
                   size="small"
                   rowKey="row"
                   sticky
                />
              </div>
            )}
          </div>
        ) : (
          <div className="mb-3">
          <p>Please select a CSV or Excel file containing medicine data.</p>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <p className="text-warning m-0">
              <strong>Note:</strong> The file must contain exactly these columns: <br/>
              <b>{requiredColumns.join(", ")}</b>
            </p>
            <Button 
              type="dashed" 
              icon={<DownloadOutlined />} 
              onClick={downloadTemplate}
              size="small"
            >
              Download Template
            </Button>
          </div>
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
        )}
      </Modal>
    </div>
  );
};

export default MedicineList;