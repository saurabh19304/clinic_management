import React, { useState, useEffect } from "react";
import {
  Modal, Upload, Select, Button, Tag, Input, Typography,
  Row, Col, Space, message, Image
} from "antd";
import {
  CloudUploadOutlined, FileTextOutlined, PictureOutlined,
  CheckCircleOutlined, SyncOutlined, CloseOutlined, FilePdfOutlined,
  ExperimentOutlined, FileImageOutlined, FullscreenOutlined,
  UploadOutlined
} from "@ant-design/icons";
import axios from "axios";

const { Dragger } = Upload;
const { Text } = Typography;
const { TextArea } = Input;

const getBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });

const FileUploadModal = ({
  open,
  onClose,
  handleSubmit,
  patientId,
  fetchExtraFiles,
  initialFile,
  onAutoFillInvestigations // NEW: callback prop replacing localStorage handoff
}) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [extractedData, setExtractedData] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [documentType, setDocumentType] = useState(null);
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);
  const [pdfHover, setPdfHover] = useState(false);

  useEffect(() => {
    if (initialFile) {
      setSelectedFile(initialFile);
      getBase64(initialFile).then(setPreviewImage).catch(() => {});
    }
  }, [initialFile]);

  const docTypeOptions = [
    { value: "pdf", label: "PDF" },
    { value: "jpg", label: "JPG" },
    { value: "jpeg", label: "JPEG" },
    { value: "png", label: "PNG" }
  ];

  // Map a File's actual type/extension to one of the supported document_type values.
  // The upload-extract endpoint appears to rely on this matching the real file —
  // a mismatch (e.g. a .png sent with document_type=pdf) is a likely cause of
  // "File uploaded; text extraction failed." responses.
  function inferDocumentType(file) {
    if (!file) return null;
    if (file.type === "application/pdf") return "pdf";
    if (file.type === "image/png") return "png";
    if (file.type === "image/jpeg") {
      // Prefer the extension when available since both jpg/jpeg map to image/jpeg
      const ext = file.name?.split(".").pop()?.toLowerCase();
      return ext === "jpeg" ? "jpeg" : "jpg";
    }
    return null;
  }

  const uploadProps = {
    name: "file",
    multiple: false,
    showUploadList: false,
    beforeUpload: (file) => {
      const isAllowed = file.type === "application/pdf" || file.type.includes("image/");
      if (!isAllowed) {
        message.error("You can only upload PDF, JPG, PNG, or JPEG files!");
        return Upload.LIST_IGNORE;
      }
      if (file.size > 10 * 1024 * 1024) {
        message.warning({
          content: `"${file.name}" is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed size is 10 MB. Please compress or crop the file.`,
          duration: 6,
        });
        return Upload.LIST_IGNORE;
      }
      setSelectedFile(file);
      setDocumentType(inferDocumentType(file)); // auto-set, still user-overridable via Select
      getBase64(file).then(setPreviewImage).catch(() => {});
      return false; // prevent AntD's own upload behavior
    }
  };

  // Upload + extract in one call using the new unified endpoint.
  // POST /apiV1/patient/{id}/ehr-documents/extract-investigations/ (multipart/form-data)
  // The backend saves the file into the patient's EHR record AND extracts investigations.
  // Response shape:
  // {
  //   success: true,
  //   message: "...",
  //   extracted_text: "...",
  //   extracted_data: { medications: "", investigations: [ { parameter, result, unit, reference_range, is_abnormal } ] }
  // }
  // Note: the EHR record is created/updated server-side — no separate save step needed.
  async function uploadAndExtract(file) {
    const formData = new FormData();
    formData.append("file", file);
    if (documentType) {
      formData.append("document_type", documentType);
    }

    const response = await axios.post(
      `/apiV1/patient/${patientId}/ehr-documents/extract-investigations/`,
      formData
    );
    const responseData = response.data;

    if (!responseData || !responseData.success) {
      console.error("Unexpected API response:", responseData);
      throw new Error(responseData?.message || "Invalid response from server");
    }

    return responseData;
  }

  function extractionSucceeded(responseData) {
    const text = responseData.extracted_text?.trim();
    const investigations = responseData.extracted_data?.investigations || [];
    const medications = responseData.extracted_data?.medications?.trim();
    return Boolean(text || investigations.length > 0 || medications);
  }

  async function handleUploadAndExtract(fileToUpload) {
    const file = fileToUpload || selectedFile;
    if (!file) {
       message.destroy()
      message.warning("Please upload a file first.");
      return;
    }
    if (!documentType) {
      message.destroy()
      message.warning("Please select a document type before uploading.");
      return;
    }

    setFileLoading(true);
    setIsExtracting(true);

    try {
      const responseData = await uploadAndExtract(file);

      setExtractedData(responseData.extracted_data || { medications: "", investigations: [] });

      if (extractionSucceeded(responseData)) {
         message.destroy()
        message.success(`${file.name} uploaded and text extracted successfully.`);
      } else {
        // File uploaded/saved fine (ehr_id present), but OCR/extraction found nothing.
         message.destroy()
        message.warning(
          responseData.message ||
            `${file.name} was uploaded and saved, but text extraction failed. You can fill investigations in manually.`
        );
      }

      if (typeof fetchExtraFiles === "function") {
        fetchExtraFiles();
      }
    } catch (error) {
      if (error?.response?.status === 413) {
        message.destroy();
        message.warning({
          content: `"${file.name}" is too large for the server. Please compress or reduce the file size and try again.`,
          duration: 6,
        });
      } else if (!error?.response) {
        // CORS / network error
        message.destroy();
        message.error("Upload failed. Please check your connection and try again.");
      } else {
        message.destroy();
        message.error(
          error?.response?.data?.message || error.message || `${file.name} file upload failed.`
        );
      }
    } finally {
      setFileLoading(false);
      setIsExtracting(false);
    }
  }

  const handleFillAutoInvestigation = () => {
    if (!extractedData || !extractedData.investigations || extractedData.investigations.length === 0) {
      message.warning("No investigation data available to autofill.");
      return;
    }

    const data = extractedData.investigations.map((inv) => ({
      parameter: inv.type || inv.parameter,
      result: inv.result,
      unit: inv.unit,
      reference_range: inv.reference || inv.reference_range
    }));

    if (typeof onAutoFillInvestigations === "function") {
      onAutoFillInvestigations({ patientId, timestamp: Date.now(), data });
    } else {
      // Fallback so nothing breaks if the parent hasn't wired the callback yet.
      console.warn(
        "onAutoFillInvestigations prop not provided — falling back to localStorage handoff."
      );
      localStorage.setItem(
        "pendingInvestigations",
        JSON.stringify({ patientId, timestamp: Date.now(), data })
      );
    }

    message.success("Investigations successfully prepared for autofill!");
    handleModalClose();
  };

  const handleModalClose = () => {
    setSelectedFile(null);
    setPreviewImage("");
    setExtractedData(null);
    setIsExtracting(false);
    setDocumentType(null);
    onClose();
  };

  return (
    <Modal
      width={1000}
      title={
        <div
          style={{
            fontFamily: "Roboto, sans-serif",
            fontWeight: 500,
            fontSize: "20px",
            lineHeight: "100%",
            letterSpacing: "-0.02em",
            color: "#0F172A"
          }}
        >
          Upload EHR Document
        </div>
      }
      open={open}
      onCancel={handleModalClose}
      footer={null}
      centered
      styles={{ body: { paddingTop: "20px" } }}
    >
      <style>{`
        .gradient-btn {
          background: linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%) !important;
          color: #FFFFFF !important;
          border: none !important;
          box-shadow: none !important;
          transition: all 0.2s ease !important;
        }
        .gradient-btn:hover, .gradient-btn:focus, .gradient-btn:active {
          background: linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%) !important;
          opacity: 0.9 !important;
          color: #FFFFFF !important;
          box-shadow: none !important;
        }
        .secondary-outline-btn {
          border: 1px solid #01549A !important;
          color: #01549A !important;
          font-family: 'Roboto', sans-serif !important;
          font-weight: 500 !important;
          font-size: 16px !important;
          line-height: 100% !important;
          letter-spacing: -0.02em !important;
          text-align: center !important;
          background-color: #ffffff !important;
          box-shadow: none !important;
          transition: all 0.2s ease !important;
        }
        .secondary-outline-btn:hover, .secondary-outline-btn:focus, .secondary-outline-btn:active {
          background-color: #F8FAFC !important;
          color: #01549A !important;
          border-color: #01549A !important;
        }
        .custom-dragger,
        .custom-dragger .ant-upload-drag,
        .custom-dragger:hover .ant-upload-drag,
        .custom-dragger.ant-upload-drag-hover .ant-upload-drag {
          border: none !important;
          background: transparent !important;
          padding: 0 !important;
        }
        .custom-dragger .ant-upload-btn {
          background: #F8FAFC !important;
          border: 1px dashed #BFDBFE !important;
          border-radius: 10px !important;
          padding: 20px !important;
          transition: all 0.2s ease !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          height: 100% !important;
          width: 100% !important;
        }
        .custom-dragger:hover .ant-upload-btn,
        .custom-dragger.ant-upload-drag-hover .ant-upload-btn {
          background: #EFF6FF !important;
          border-color: #3B82F6 !important;
        }
        .ehr-doc-type-select .ant-select-selector {
          border: 1px solid var(--border-for-preview, #C3D4EA) !important;
          border-radius: 10px !important;
        }
        .ehr-extracted-textarea.ant-input {
          border: 1px solid var(--border-for-preview, #C3D4EA) !important;
          border-radius: 10px !important;
          padding: 12px 16px !important;
        }
        .ehr-extracted-textarea.ant-input-disabled {
          border: 1px solid var(--border-for-preview, #C3D4EA) !important;
          border-radius: 10px !important;
          background: #fafafa !important;
          color: rgba(0, 0, 0, 0.25) !important;
          padding: 12px 16px !important;
        }
        .ant-modal-content {
          border-radius: 10px !important;
        }
        .ehr-extracted-textarea::placeholder,
        .ehr-extracted-textarea:-ms-input-placeholder,
        .ehr-extracted-textarea::-ms-input-placeholder {
          font-family: 'Roboto', sans-serif !important;
          font-weight: 400 !important;
          font-style: normal !important;
          font-size: 12px !important;
          line-height: 1.5 !important;
          letter-spacing: 0% !important;
          color: #64748B !important;
          opacity: 1 !important;
        }
        .ehr-doc-type-select .ant-select-selection-placeholder {
          font-family: 'Roboto', sans-serif !important;
          font-weight: 400 !important;
          font-style: normal !important;
          font-size: 16px !important;
          line-height: 100% !important;
          letter-spacing: -0.02em !important;
          color: #64748B !important;
          opacity: 1 !important;
        }
        .ehr-doc-type-select,
        .ehr-doc-type-select .ant-select-selector,
        .ehr-doc-type-select .ant-select-selection-item,
        .ehr-doc-type-select .ant-select-selection-search-input,
        .ant-select-dropdown .ant-select-item-option-content {
          font-family: 'Roboto', sans-serif !important;
          font-weight: 400 !important;
          font-style: normal !important;
          font-size: 16px !important;
          line-height: 100% !important;
          letter-spacing: -0.02em !important;
        }
        .ehr-doc-type-select .ant-select-selector {
          display: flex !important;
          align-items: center !important;
        }
        .ant-modal-close {
          width: 36px !important;
          height: 36px !important;
          border: 1px solid #BFDBFE !important;
          border-radius: 50px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          background: transparent !important;
          transition: all 0.2s ease !important;
          top: 15px !important;
          right: 24px !important;
          padding: 0 !important;
        }
        .ant-modal-close:hover {
          background: #EFF6FF !important;
          border-color: #3B82F6 !important;
        }
        .ant-modal-close .ant-modal-close-x {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          font-size: 14px !important;
          color: #004E90 !important;
        }
        .ant-modal-close:hover .ant-modal-close-x {
          color: #006CC7 !important;
        }
      `}</style>

      {isExtracting && selectedFile && (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
          <div
            style={{
              background: "#dcfce7",
              color: "#166534",
              padding: "6px 16px",
              borderRadius: "20px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "14px",
              fontWeight: 500
            }}
          >
            <CheckCircleOutlined />
            <span>"{selectedFile.name}" uploaded! Extracting text...</span>
          </div>
        </div>
      )}

      <Row gutter={32} style={{ display: "flex", alignItems: "stretch" }}>
        {/* LEFT COLUMN */}
        <Col span={12} style={{ display: "flex", flexDirection: "column" }}>
          <Dragger
            {...uploadProps}
            data={{ key: "files" }}
            className="custom-dragger"
            style={{ width: "100%", maxWidth: "435px", height: "192px" }}
          >
            <p className="ant-upload-drag-icon" style={{ margin: 0, pointerEvents: "none" }}>
              <CloudUploadOutlined style={{ color: "#9ca3af", fontSize: "40px" }} />
            </p>
            <p
              className="ant-upload-text"
              style={{
                fontFamily: "'Roboto', sans-serif",
                fontWeight: 500,
                fontSize: "16px",
                color: "#000000",
                lineHeight: "100%",
                margin: 0,
                pointerEvents: "none"
              }}
            >
              Drop files here or click to browse
            </p>
            <p className="ant-upload-hint" style={{ color: "#6b7280", fontSize: "13px", margin: 0, pointerEvents: "none" }}>
              Supports PDF, JPG, PNG, JPEG
            </p>
            <p className="ant-upload-hint" style={{ color: "#6b7280", fontSize: "13px", margin: 0, pointerEvents: "none" }}>
              Max file size: 5 MB
            </p>
          </Dragger>

          {selectedFile && (
            <div
              style={{
                marginTop: "16px",
                background: "#f3f4f6",
                padding: "8px 12px",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                maxWidth: "435px"
              }}
            >
              <Space>
                <div
                  style={{
                    background: selectedFile.type?.includes("image/") ? "#e0f2fe" : "#fee2e2",
                    padding: "8px",
                    borderRadius: "10px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  {selectedFile.type?.includes("image/") ? (
                    <FileImageOutlined style={{ color: "#3b82f6", fontSize: "20px" }} />
                  ) : (
                    <FilePdfOutlined style={{ color: "#ef4444", fontSize: "20px" }} />
                  )}
                </div>
                <Text style={{ fontSize: "14px", fontWeight: 500 }}>{selectedFile.name}</Text>
              </Space>
              <Button
                type="text"
                icon={<CloseOutlined />}
                onClick={() => {
                  setSelectedFile(null);
                  setPreviewImage("");
                  setExtractedData(null);
                }}
              />
            </div>
          )}

          <div style={{ marginTop: "24px", marginBottom: "24px" }}>
            <Text strong style={{ display: "block", marginBottom: "8px", fontSize: "14px" }}>
              Select Document Type
            </Text>
            <Select
              className="ehr-doc-type-select"
              placeholder="Select"
              style={{ width: "100%", maxWidth: "435px" }}
              options={docTypeOptions}
              size="large"
              value={documentType}
              onChange={setDocumentType}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", maxWidth: "435px", marginTop: "auto" }}>
            <Button
              size="large"
              onClick={handleModalClose}
              className="secondary-outline-btn"
              style={{
                width: "48%",
                borderRadius: "10px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              Cancel
            </Button>
            <Button
              className={selectedFile ? "gradient-btn" : ""}
              size="large"
              icon={<UploadOutlined />}
              style={{
                width: "48%",
                borderRadius: "10px",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 500,
                fontSize: "16px",
                lineHeight: "100%",
                letterSpacing: "-0.02em",
                textAlign: "center",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                ...(selectedFile ? {} : { backgroundColor: "#e5e7eb", borderColor: "#e5e7eb", color: "#9ca3af" })
              }}
              disabled={!selectedFile || !documentType}
              loading={fileLoading || isExtracting}
              onClick={() => handleUploadAndExtract()}
            >
              Upload & Extract Text
            </Button>
          </div>
        </Col>

        {/* RIGHT COLUMN */}
        <Col span={12} style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <Space>
              <FileTextOutlined style={{ fontSize: "20px", color: "#1677ff" }} />
              <Text strong style={{ fontSize: "16px" }}>Generated Text Preview</Text>
            </Space>
            {isExtracting ? (
              <Tag icon={<SyncOutlined spin />} color="processing" style={{ borderRadius: "12px", padding: "2px 10px" }}>
                Extracting
              </Tag>
            ) : extractedData ? (
              <Tag color="success" style={{ borderRadius: "12px", padding: "2px 10px", border: "0", background: "#f0fdf4", color: "#16a34a" }}>
                Extracted
              </Tag>
            ) : selectedFile ? (
              <Tag color="warning" style={{ borderRadius: "12px", padding: "2px 10px", border: "0", background: "#fef3c7", color: "#d97706" }}>
                Waiting
              </Tag>
            ) : null}
          </div>

          {!extractedData ? (
            <>
              <div
                style={{
                  height: "200px",
                  background: "#f3f4f6",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "16px",
                  overflow: "hidden",
                  border: "1px solid var(--border-for-preview, #C3D4EA)"
                }}
              >
                {previewImage ? (
                  selectedFile?.type === "application/pdf" ? (
                    <>
                      <div
                        style={{
                          width: "100%",
                          height: "200px",
                          background: "#e5e7eb",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          position: "relative",
                          overflow: "hidden"
                        }}
                        onClick={() => setPdfPreviewOpen(true)}
                        onMouseEnter={() => setPdfHover(true)}
                        onMouseLeave={() => setPdfHover(false)}
                      >
                        <iframe
                          src={`${previewImage}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                          title="PDF Thumbnail"
                          width="100%"
                          height="100%"
                          style={{ border: "none", pointerEvents: "none" }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            inset: 0,
                            background: "rgba(0,0,0,0.5)",
                            color: "#fff",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            opacity: pdfHover ? 1 : 0,
                            transition: "opacity 0.3s"
                          }}
                        >
                          <FullscreenOutlined style={{ fontSize: "24px", marginBottom: "8px" }} />
                          <span style={{ fontSize: "14px", fontWeight: 500 }}>View In Full Size</span>
                          <span style={{ fontSize: "12px", marginTop: "8px", opacity: 0.8 }}>{selectedFile?.name}</span>
                        </div>
                      </div>
                      <Modal
                        open={pdfPreviewOpen}
                        onCancel={() => setPdfPreviewOpen(false)}
                        footer={null}
                        width={800}
                        centered
                        styles={{ body: { height: "80vh", padding: 0 } }}
                        title={selectedFile?.name}
                      >
                        <iframe
                          src={`${previewImage}#toolbar=0&navpanes=0&scrollbar=0`}
                          title="PDF Full Preview"
                          width="100%"
                          height="100%"
                          style={{ border: "none" }}
                        />
                      </Modal>
                    </>
                  ) : (
                    <Image
                      src={previewImage}
                      style={{ maxHeight: "200px", maxWidth: "100%", objectFit: "contain" }}
                      preview={{
                        mask: (
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "16px" }}>
                            <FullscreenOutlined style={{ fontSize: "24px", marginBottom: "8px" }} />
                            <span style={{ fontSize: "14px", fontWeight: 500 }}>View In Full Size</span>
                            <span style={{ fontSize: "12px", marginTop: "8px", opacity: 0.8 }}>{selectedFile?.name}</span>
                          </div>
                        )
                      }}
                    />
                  )
                ) : (
                  <div style={{ textAlign: "center", color: "#9ca3af" }}>
                    <PictureOutlined style={{ fontSize: "36px", marginBottom: "12px" }} />
                    <div style={{ fontSize: "14px" }}>File Preview Will Appear Here</div>
                  </div>
                )}
              </div>

              <TextArea
                rows={5}
                placeholder="Extracted text will appear here after uploaded..."
                disabled
                className="ehr-extracted-textarea"
                style={{ marginBottom: "8px", flex: 1, borderRadius: "10px" }}
              />
            </>
          ) : (
            <div style={{ flex: 1, overflowY: "auto", paddingRight: "8px" }}>
              <div style={{ border: "1px solid var(--border-for-preview, #C3D4EA)", borderRadius: "10px", padding: "16px", marginBottom: "16px" }}>
                <Text strong style={{ fontSize: "12px", color: "#6b7280", display: "block", marginBottom: "8px" }}>
                  MEDICATIONS
                </Text>
                <div style={{ fontSize: "13px", whiteSpace: "pre-wrap", color: "#374151" }}>
                  {extractedData.medications}
                </div>
              </div>

              <div style={{ border: "1px solid var(--border-for-preview, #C3D4EA)", borderRadius: "10px", padding: "16px", marginBottom: "16px" }}>
                <Space style={{ marginBottom: "16px" }}>
                  <ExperimentOutlined style={{ color: "#1677ff", fontSize: "18px" }} />
                  <Text strong>Investigation Extracted</Text>
                </Space>

                {(extractedData.investigations || []).map((inv, idx) => (
                  <div
                    key={idx}
                    style={{
                      border: "1px solid #f0f0f0",
                      borderRadius: "10px",
                      padding: "12px",
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "16px"
                    }}
                  >
                    <div>
                      <Text type="secondary" style={{ fontSize: "11px", display: "block", marginBottom: "4px" }}>
                        TYPE
                      </Text>
                      <Text strong style={{ fontSize: "14px" }}>{inv.type}</Text>
                    </div>
                    <div>
                      <Text type="secondary" style={{ fontSize: "11px", display: "block", marginBottom: "4px" }}>
                        RESULT
                      </Text>
                      <Space>
                        <Text strong style={{ color: inv.resultBadge === "High" ? "#ea580c" : "#000", fontSize: "16px" }}>
                          {inv.result}
                        </Text>
                        <Text type="secondary" style={{ fontSize: "12px" }}>{inv.resultNote}</Text>
                        {inv.resultBadge && (
                          <Tag
                            color="warning"
                            style={{ borderRadius: "10px", margin: 0, padding: "0 8px", fontSize: "10px", border: "1px solid #fed7aa", background: "#fff7ed", color: "#ea580c" }}
                          >
                            {inv.resultBadge}
                          </Tag>
                        )}
                      </Space>
                    </div>
                    <div>
                      <Text type="secondary" style={{ fontSize: "11px", display: "block", marginBottom: "4px" }}>
                        REFERENCE VALUE
                      </Text>
                      <Space>
                        <Text strong style={{ fontSize: "14px", color: "#16a34a" }}>{inv.reference}</Text>
                        {inv.referenceBadge && (
                          <Tag
                            color="success"
                            style={{ borderRadius: "10px", margin: 0, padding: "0 8px", fontSize: "10px", border: "1px solid #bbf7d0", background: "#f0fdf4", color: "#16a34a" }}
                          >
                            {inv.referenceBadge}
                          </Tag>
                        )}
                      </Space>
                    </div>
                    <div>
                      <Text type="secondary" style={{ fontSize: "11px", display: "block", marginBottom: "4px" }}>
                        UNIT
                      </Text>
                      <Text strong style={{ fontSize: "14px", color: "#16a34a" }}>{inv.unit}</Text>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: "auto" }}>
            <Text type="secondary" style={{ fontSize: "12px", marginBottom: "16px", color: "#6b7280", display: "block" }}>
              * Once text is generated here, run auto fill button to fill data in required fields...
            </Text>

            <Button
              className={extractedData ? "gradient-btn" : ""}
              size="large"
              style={{
                width: "100%",
                borderRadius: "10px",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 500,
                fontSize: "16px",
                lineHeight: "100%",
                letterSpacing: "-0.02em",
                textAlign: "center",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                ...(extractedData ? {} : { backgroundColor: "#e5e7eb", borderColor: "#e5e7eb", color: "#9ca3af" })
              }}
              onClick={handleFillAutoInvestigation}
              disabled={!extractedData}
            >
              Fill in Auto Investigation
            </Button>
          </div>
        </Col>
      </Row>
    </Modal>
  );
};

export default FileUploadModal;