import React, { useRef, useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ReactSketchCanvas } from "react-sketch-canvas";
import {
  Button,
  Slider,
  Popover,
  ColorPicker,
  Tooltip,
  Upload,
  message,
  Drawer,
  List,
  FloatButton,
  Avatar,
  Card,
  Badge,
} from "antd";
import {
  PrinterOutlined,
  DeleteOutlined,
  UndoOutlined,
  UploadOutlined,
  UnorderedListOutlined,
  DragOutlined
} from "@ant-design/icons";
import { useData } from "../../../context/data-context";
import axios from "axios";
import PostPrescriptionGenerationModal from "../PrescriptionModel/PostPrescriptionGenerationModal";
import "./index.css";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import MyMobile from "../../component/UtilComponents/MyMobile";
import Meta from "antd/es/card/Meta";

const { Dragger } = Upload;

const ImageCanvas = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    appointment_id,
    patient_id,
    appointment_number,
    analogImage,
    patientName,
    patientList,
  } = location.state || {};

  // Refs
  const sketchCanvasRef = useRef(null);
  const canvasContainerRef = useRef(null);
  const canvasWrapperRef = useRef(null);
  
  // Tool and drawing state
  const [selectedTool, setSelectedTool] = useState("pencil");
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [pencilWidth, setPencilWidth] = useState(
    Number(localStorage.getItem("pencilStrokeWidth")) || 3
  );
  const [eraserWidth, setEraserWidth] = useState(
    Number(localStorage.getItem("eraserStrokeWidth")) || 15
  );
  
  // Image and view state
  const [zoomScale, setZoomScale] = useState(1);
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  const [backgroundImage, setBackgroundImage] = useState(analogImage || null);
  const [isPanning, setIsPanning] = useState(false);
  const [startPanPos, setStartPanPos] = useState({ x: 0, y: 0 });
  
  // UI state
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [prescriptionGeneratedModal, setPrescriptionGeneratedModal] = useState(false);

  const dataValue = useData();
  const { selectedDoctor } = dataValue?.dataState;

  // Get current stroke width based on tool
  const getCurrentStrokeWidth = () => {
    return selectedTool === "eraser" ? eraserWidth : pencilWidth;
  };

  // Handle image upload
  const handleImageUpload = (file) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      setBackgroundImage(event.target.result);
    };
    reader.readAsDataURL(file);
    return false; // Prevent default upload behavior
  };

  // Tool selection handlers
  const selectPointer = () => {
    setSelectedTool("pointer");
    if (sketchCanvasRef.current) {
      sketchCanvasRef.current.eraseMode(false);
    }
  };

  const selectPencil = () => {
    setSelectedTool("pencil");
    if (sketchCanvasRef.current) {
      sketchCanvasRef.current.eraseMode(false);
    }
  };

  const selectEraser = () => {
    setSelectedTool("eraser");
    if (sketchCanvasRef.current) {
      sketchCanvasRef.current.eraseMode(true);
    }
  };

  // Canvas operations
  const clearCanvas = () => {
    if (sketchCanvasRef.current) {
      sketchCanvasRef.current.clearCanvas();
    }
  };

  const undoCanvas = () => {
    if (sketchCanvasRef.current) {
      sketchCanvasRef.current.undo();
    }
  };

  // Pan handling
  const handlePanStart = (e) => {
    if (selectedTool !== "pointer" || !backgroundImage) return;
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    setIsPanning(true);
    setStartPanPos({
      x: clientX - panPosition.x,
      y: clientY - panPosition.y
    });
  };

  const handlePanMove = (e) => {
    if (!isPanning) return;
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    setPanPosition({
      x: clientX - startPanPos.x,
      y: clientY - startPanPos.y
    });
  };

  const handlePanEnd = () => {
    setIsPanning(false);
  };

  // Convert data URL to Blob
  const dataURLtoBlob = (dataUrl) => {
    const arr = dataUrl.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  };

  // Handle prescription submission
  const onSubmit = async () => {
    if (!sketchCanvasRef.current || !backgroundImage) {
      message.error("No image to save");
      return;
    }

    try {
      // Export the canvas as a PNG
      const dataUrl = await sketchCanvasRef.current.exportImage("png");
      
      // Convert data URL to a File object
      const blob = dataURLtoBlob(dataUrl);
      const file = new File(
        [blob],
        `prescription_${appointment_number}.png`,
        { type: "image/png" }
      );

      // Prepare form data
      const formData = new FormData();
      formData.append("analog_prescription", file);
      formData.append("doctor", selectedDoctor);
      formData.append("patient", patient_id);
      formData.append("appointment", appointment_id);
      formData.append("appointment_number", appointment_number);

      // Submit to API
      await axios.post(`/apiV1/prescription/`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      
      message.success("Prescription Created Successfully!");
      
      // Update appointment status
      await axios.put(`/apiV1/appointment/${appointment_id}/`, {
        is_prescription_generated: true,
        is_accepted: true,
      });
      
      return dataUrl;
    } catch (err) {
      message.error(err?.response?.data?.message ?? "Something went wrong!");
      throw err;
    }
  };

  // Print the prescription
  const printCanvas = async () => {
    try {
      const dataUrl = await onSubmit();
      
      // Open print window
      const printWindow = window.open("", "_blank");
      printWindow.document.write(`
        <html>
          <head>
            <title>Print Prescription</title>
            <style>
              body { margin: 0; padding: 0; }
              img { max-width: 100%; }
            </style>
          </head>
          <body>
            <img src="${dataUrl}" onload="window.print(); setTimeout(() => window.close(), 500);" />
          </body>
        </html>
      `);
      printWindow.document.close();
      
      // Show completion modal
      setTimeout(() => {
        setPrescriptionGeneratedModal(true);
      }, 1000);
    } catch (error) {
      console.error("Error during print process:", error);
    }
  };

  // Navigation after prescription completion
  const handleNavigatePostCompletion = (next = true) => {
    if (next) {
      navigate(`/patient-profile`, {
        state: { filter_date: location?.state?.filter_date },
      });
    } else {
      navigate(`/patient-profile`, {
        state: {
          filter_date: location?.state?.filter_date,
          selectedTab: "Recent",
          patientId: patient_id,
        },
      });
    }
  };

  // Stroke width settings menu
  const strokeWidthMenu = (
    <div style={{ padding: "12px", minWidth: "240px" }}>
      <p style={{ margin: "0 0 8px 0", fontSize: "16px" }}>
        {selectedTool === "eraser" ? "Eraser Width" : "Pencil Width"}: {selectedTool === "eraser" ? eraserWidth : pencilWidth}
      </p>
      <Slider
        min={1}
        max={40}
        value={selectedTool === "eraser" ? eraserWidth : pencilWidth}
        onChange={(value) => {
          if (selectedTool === "eraser") {
            setEraserWidth(value);
            localStorage.setItem("eraserStrokeWidth", value);
            if (sketchCanvasRef.current) {
              sketchCanvasRef.current.eraseMode(true);
            }
          } else {
            setPencilWidth(value);
            localStorage.setItem("pencilStrokeWidth", value);
          }
        }}
      />
    </div>
  );
  
  // Mouse events for canvas container
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;
    
    const handleMouseDown = (e) => handlePanStart(e);
    const handleMouseMove = (e) => handlePanMove(e);
    const handleMouseUp = () => handlePanEnd();
    
    if (selectedTool === "pointer") {
      container.addEventListener("mousedown", handleMouseDown);
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      
      // Touch events
      container.addEventListener("touchstart", handleMouseDown, { passive: false });
      document.addEventListener("touchmove", handleMouseMove, { passive: false });
      document.addEventListener("touchend", handleMouseUp);
    }
    
    return () => {
      container.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      
      container.removeEventListener("touchstart", handleMouseDown);
      document.removeEventListener("touchmove", handleMouseMove);
      document.removeEventListener("touchend", handleMouseUp);
    };
  }, [selectedTool, isPanning, startPanPos]);

  // Prevent default behaviors
  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;
    
    const preventDefault = (e) => {
      if (e.touches && e.touches.length > 1) {
        e.preventDefault();
      }
    };
    
    container.addEventListener("touchstart", preventDefault, { passive: false });
    
    return () => {
      container.removeEventListener("touchstart", preventDefault);
    };
  }, []);

  // Add this new function to your component
  const createTransformedPathData = useCallback((x, y) => {
    // Only apply transformations when not in pointer mode
    if (selectedTool === "pointer" || !canvasContainerRef.current) return { x, y };
    
    // When ReactSketchCanvas passes coordinates to pathDataTransformer,
    // they are already relative to the canvas element.
    // We just need to account for the zoom scale and pan position.
    return {
      x: x / zoomScale,
      y: y / zoomScale
    };
  }, [selectedTool, zoomScale]);

  return (
    <div
      style={{
        padding: "10px",
        display: "flex",
        height: "calc(100vh - 100px)",
        overflow: "hidden",
        position: "relative",
      }}
      className="canvas-tools-container py-2"
    >
      {/* Left Toolbar */}
      <div
        style={{
          width: "80px",
          backgroundColor: "#f9f9f9",
          padding: "16px",
          borderRadius: "8px",
          marginRight: "16px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          border: "1px solid #e0dede",
          zIndex: 10,
        }}
        className="left-toolbar"
      >
        <Button
          type={selectedTool === "pointer" ? "primary" : "default"}
          size="large"
          icon={<DragOutlined />}
          onClick={selectPointer}
          disabled={!backgroundImage}
          title="Pan Tool"
        />

        <Button
          type={selectedTool === "pencil" ? "primary" : "default"}
          size="large"
          icon={<i className="fas fa-pencil-alt"></i>}
          onClick={selectPencil}
          disabled={!backgroundImage}
          title="Pencil Tool"
        />

        <Button
          type={selectedTool === "eraser" ? "primary" : "default"}
          size="large"
          icon={<i className="fas fa-eraser"></i>}
          onClick={selectEraser}
          disabled={!backgroundImage}
          title="Eraser Tool"
        />

        <Button
          shape="circle"
          style={{
            backgroundColor: "#0571d3",
            width: "32px",
            height: "32px",
            border: "none",
          }}
          onClick={() => {
            setStrokeColor("#0571d3");
            selectPencil();
          }}
          disabled={!backgroundImage}
        />

        <Button
          shape="circle"
          style={{
            backgroundColor: "#e7191f",
            width: "32px",
            height: "32px",
            border: "none",
          }}
          onClick={() => {
            setStrokeColor("#e7191f");
            selectPencil();
          }}
          disabled={!backgroundImage}
        />

        <ColorPicker
          value={strokeColor}
          onChange={(color) => {
            setStrokeColor(color.toHexString());
            selectPencil();
          }}
          disabled={!backgroundImage}
        />

        <Popover 
          content={strokeWidthMenu} 
          trigger="click" 
          placement="right"
          disabled={!backgroundImage}
        >
          <Button
            size="large"
            className="w-100"
            type="default"
            icon={<i className="fas fa-sliders-h"></i>}
            disabled={!backgroundImage}
            title="Stroke Width"
          />
        </Popover>

        <Button
          size="large"
          className="w-100"
          icon={<UndoOutlined />}
          onClick={undoCanvas}
          disabled={!backgroundImage}
          title="Undo"
        />

        <Button
          type="default"
          size="large"
          className="w-100"
          icon={<DeleteOutlined />}
          onClick={clearCanvas}
          disabled={!backgroundImage}
          title="Clear Canvas"
        />

        <Button
          type="default"
          size="large"
          className="w-100"
          icon={<PrinterOutlined />}
          onClick={printCanvas}
          disabled={!backgroundImage}
          title="Print & Save"
        />
        
        <MyDesktop>
          <Button
            type="primary"
            icon={<UnorderedListOutlined />}
            onClick={() => setIsDrawerVisible(true)}
            title="Patient List"
          />
        </MyDesktop>
      </div>

      {/* Mobile Patient List Button */}
      <MyMobile>
        <FloatButton
          type="primary"
          icon={<UnorderedListOutlined />}
          onClick={() => setIsDrawerVisible(true)}
        />
      </MyMobile>

      {/* Main Canvas Section */}
      <div className="w-100">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
          className="mt-3 mb-3"
        >
          <p className="th-fw-500 th-20 m-0">
            Prescription for: {patientName || "Patient"}
          </p>
          
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "20px",
              background: "white",
              padding: "8px 16px",
              borderRadius: "10px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
              border: "1px solid #eee",
            }}
          >
            <Tooltip title="Zoom Out">
              <Button
                onClick={() => setZoomScale((prev) => Math.max(prev - 0.1, 0.3))}
                disabled={zoomScale <= 0.3 || !backgroundImage}
              >
                ➖
              </Button>
            </Tooltip>
            
            <span style={{
              fontSize: "16px",
              fontWeight: "500",
              minWidth: "40px",
              textAlign: "center"
            }}>
              {zoomScale.toFixed(1)}x
            </span>
            
            <Tooltip title="Zoom In">
              <Button
                onClick={() => setZoomScale((prev) => Math.min(prev + 0.1, 3))}
                disabled={zoomScale >= 3 || !backgroundImage}
              >
                ➕
              </Button>
            </Tooltip>
          </div>
        </div>

        {/* Canvas Container */}
        <div
          ref={canvasContainerRef}
          style={{
            width: "100%",
            maxWidth: "430px",
            height: "calc(100% - 100px)",
            position: "relative",
            overflow: "hidden",
            border: "1px solid #ddd",
            borderRadius: "8px",
            cursor: selectedTool === "pointer" ? "grab" : "default",
          }}
        >
          {backgroundImage ? (
            <div 
              style={{
                position: "relative",
                width: "100%", 
                height: "100%",
                overflow: "hidden",
              }}
            >
              <div 
                ref={canvasWrapperRef}
                style={{
                  position: "absolute",
                  transform: `translate(${panPosition.x}px, ${panPosition.y}px) scale(${zoomScale})`,
                  transformOrigin: "0 0",
                  width: "100%",
                  height: "100%",
                  touchAction: selectedTool === "pointer" ? "none" : "auto"
                }}
                className="canvas-inner-conxtainer"
              >
                <ReactSketchCanvas
                  ref={sketchCanvasRef}
                  width="100%"
                  height="100%"
                  strokeWidth={getCurrentStrokeWidth()}
                  strokeColor={strokeColor}
                  eraserWidth={eraserWidth}
                  canvasColor="transparent"
                  backgroundImage={backgroundImage}
                  exportWithBackgroundImage={true}
                  preserveBackgroundImageAspectRatio="xMidYMid meet"
                  allowOnlyPointerType="all"
                  style={{
                    border: "none",
                    pointerEvents: selectedTool === "pointer" ? "none" : "auto",
                  }}
                  pathDataTransformer={createTransformedPathData}
                />
              </div>
              
              {selectedTool === "pointer" && (
                <div /* existing tooltip styles */ >
                  Drag to pan the canvas
                </div>
              )}
            </div>
          ) : (
            <Dragger
              name="file"
              multiple={false}
              beforeUpload={handleImageUpload}
              showUploadList={false}
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                border: "none",
                background: "#f0f0f0",
                borderRadius: "8px",
              }}
            >
              <p className="ant-upload-drag-icon">
                <UploadOutlined />
              </p>
              <p className="ant-upload-text">Click or drag file to this area to upload</p>
            </Dragger>
          )}
        </div>
      </div>

      {/* Patient List Drawer */}
      <Drawer
        title="Patient List"
        placement="right"
        onClose={() => setIsDrawerVisible(false)}
        visible={isDrawerVisible}
        width={320}
      >
        {patientList && patientList.length > 0 ? (
          <List
            itemLayout="horizontal"
            dataSource={patientList}
            renderItem={(patient) => {
              const fullName = `${patient.first_name} ${patient.last_name}`;
              return (
                <List.Item
                  key={patient.id}
                  onClick={() => {
                    navigate(`/patient-profile/${patient.id}`);
                    setIsDrawerVisible(false);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <Card
                    style={{ width: "100%" }}
                    bodyStyle={{ display: "flex", alignItems: "center" }}
                  >
                    <Meta
                      style={{ alignItems: "center" }}
                      avatar={
                        <Avatar
                          size={40}
                          style={{ backgroundColor: "#87d068" }}
                        >
                          {fullName.charAt(0)}
                        </Avatar>
                      }
                      title={fullName}
                    />
                  </Card>
                </List.Item>
              );
            }}
          />
        ) : (
          <p>No patient data available.</p>
        )}
      </Drawer>

      {/* Completion Modal */}
      <PostPrescriptionGenerationModal
        open={prescriptionGeneratedModal}
        handleNavigatePostCompletion={handleNavigatePostCompletion}
      />
    </div>
  );
};

export default ImageCanvas;