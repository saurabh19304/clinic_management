import React, { useRef, useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ReactSketchCanvas } from "react-sketch-canvas";
import html2canvas from "html2canvas";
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
  const [imageDimensions, setImageDimensions] = useState({ width: 430, height: 600 });
  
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

      // Get image dimensions
      const img = new window.Image();
      img.onload = () => {
        setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.src = event.target.result;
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

  // Utility to merge background and drawing with improved CORS handling
const mergeBackgroundAndDrawing = async (drawingDataUrl, backgroundUrl) => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = imageDimensions.width; // Use actual image dimensions
    canvas.height = imageDimensions.height;
    
    const ctx = canvas.getContext("2d");
    const bgImg = new window.Image();
    const drawingImg = new window.Image();

    // Set crossOrigin for all images regardless of source
    // This is more robust for images that might be redirected
    bgImg.crossOrigin = "anonymous";
    drawingImg.crossOrigin = "anonymous";

    let loaded = 0;
    const checkLoaded = () => {
      loaded++;
      if (loaded === 2) {
        try {
          ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
          ctx.drawImage(drawingImg, 0, 0, canvas.width, canvas.height);
          
          // Try to get the data URL
          const dataUrl = canvas.toDataURL("image/png");
          resolve(dataUrl);
        } catch (err) {
          console.warn("CORS issue when combining images:", err);
          reject(err);
        }
      }
    };

    bgImg.onerror = (e) => {
      console.error("Failed to load background image:", e);
      reject(e);
    };
    
    drawingImg.onerror = (e) => {
      console.error("Failed to load drawing image:", e);
      reject(e);
    };

    bgImg.onload = checkLoaded;
    drawingImg.onload = checkLoaded;
    
    // For data URLs or images that have already been properly loaded
    // we can use them directly
    if (backgroundUrl.startsWith('data:')) {
      bgImg.src = backgroundUrl;
    } else {
      // For URLs, try to use a proxy or add cache busting to avoid cached non-CORS-enabled responses
      // The proxy approach would require a backend endpoint
      const cacheBuster = `?t=${Date.now()}`;
      bgImg.src = `${backgroundUrl}${cacheBuster}`;
    }
    
    drawingImg.src = drawingDataUrl;
  });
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

  // Print the prescription with improved CORS handling
  const printCanvas = async () => {
    try {
      // First save the prescription to the backend
      await onSubmit();
      
      if (!sketchCanvasRef.current) {
        throw new Error("Canvas not found");
      }
      
      // Get the drawing as a data URL
      const drawingDataUrl = await sketchCanvasRef.current.exportImage("png");
      
      console.log("Starting print process with two-tier approach...");
      
      try {
        // First attempt: Use our improved mergeBackgroundAndDrawing utility
        const imgData = await mergeBackgroundAndDrawing(drawingDataUrl, backgroundImage);
        
        // If we get here, the merge was successful - open print window
        const printWindow = window.open("", "_blank");
        printWindow.document.write(`
          <html>
            <head>
              <title>Print Prescription</title>
              <style>
                body {
                  margin: 0;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  height: 100vh;
                }
                img {
                  max-width: 100%;
                  max-height: 100%;
                }
                @media print {
                  @page {
                    size: auto;
                    margin: 0mm;
                  }
                  body {
                    margin: 0;
                  }
                }
              </style>
            </head>
            <body>
              <img src="${imgData}" style="width:100%;" onload="window.print();" />
            </body>
          </html>
        `);
        printWindow.document.close();
        
        // Set a timeout to close the window and show the completion modal
        setTimeout(() => {
          printWindow.close();
          setPrescriptionGeneratedModal(true);
        }, 1000);
        
      } catch (err) {
        console.warn("Primary print method failed, using fallback:", err);
        message.info("Using alternative method for printing...");
        // Fallback to html2canvas as a last resort
        await fallbackPrint();
      }
    } catch (error) {
      console.error("Error during print process:", error);
      message.error("Failed to print prescription.");
    }
  };
  
  // Enhanced fallback print method using html2canvas with better CORS handling
  const fallbackPrint = async () => {
    try {
      console.log("Starting fallback print method with html2canvas...");
      
      // Pre-process the image to ensure CORS compliance
      if (backgroundImage && !backgroundImage.startsWith('data:')) {
        // Load the background image into a canvas to convert to a data URL first
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = () => {
              console.warn("Could not load image with crossOrigin, trying without");
              // If loading with crossOrigin fails, we'll still continue with the fallback
              resolve();
            };
            img.src = `${backgroundImage}?t=${Date.now()}`;
          });
        } catch (err) {
          console.warn("Background image pre-processing failed:", err);
          // Continue with fallback anyway
        }
      }
      
      // Get the container
      const canvasContainer = canvasWrapperRef.current;
      
      if (!canvasContainer) {
        throw new Error("Canvas container not found");
      }
      
      // Enhanced html2canvas options
      const capturedCanvas = await html2canvas(canvasContainer, {
        useCORS: true,
        allowTaint: true,
        scale: 2,
        backgroundColor: null,
        imageTimeout: 15000, // Longer timeout for images
        logging: true, // Enable logging for debugging
        ignoreElements: (element) => {
          // Ignore any elements that might cause CORS issues
          return element.tagName === 'IFRAME' || 
                 element.classList.contains('ignore-print');
        },
        onclone: (clonedDoc) => {
          // You could modify the cloned document here if needed
          // For example, adding special attributes to images
          const images = clonedDoc.getElementsByTagName('img');
          for (let i = 0; i < images.length; i++) {
            images[i].setAttribute('crossorigin', 'anonymous');
          }
        }
      });
      
      // Convert to data URL
      const imgData = capturedCanvas.toDataURL("image/png");
      
      console.log("Fallback captured image successfully");
      
      // Open print window with improved styling for better print quality
      const printWindow = window.open("", "_blank");
      printWindow.document.write(`
        <html>
          <head>
            <title>Print Prescription</title>
            <style>
              body {
                margin: 0;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                background-color: white;
              }
              img {
                max-width: 100%;
                max-height: 100%;
                display: block;
              }
              @media print {
                @page {
                  size: auto;
                  margin: 0mm;
                }
                body {
                  margin: 0;
                }
              }
            </style>
          </head>
          <body>
            <img src="${imgData}" style="width:100%;" onload="window.print();" />
          </body>
        </html>
      `);
      printWindow.document.close();
      
      setTimeout(() => {
        printWindow.close();
        setPrescriptionGeneratedModal(true);
      }, 1000);
      
      console.log("Fallback print completed successfully");
    } catch (error) {
      console.error("Error in fallback print:", error);
      message.error("Failed to print prescription. Please try saving the image instead.");
      
      // Last resort: try to at least show the drawing for manual saving
      try {
        const drawingDataUrl = await sketchCanvasRef.current.exportImage("png");
        const printWindow = window.open("", "_blank");
        printWindow.document.write(`
          <html>
            <head>
              <title>Save Prescription</title>
              <style>
                body {
                  margin: 20px;
                  text-align: center;
                }
                img {
                  max-width: 90%;
                  border: 1px solid #ccc;
                  margin-top: 20px;
                }
                .instructions {
                  margin: 20px 0;
                  padding: 10px;
                  background-color: #f5f5f5;
                  border-radius: 5px;
                }
              </style>
            </head>
            <body>
              <h2>Unable to Print</h2>
              <div class="instructions">
                <p>Right-click on the image below and select "Save image as..." to save your prescription.</p>
              </div>
              <img src="${drawingDataUrl}" />
            </body>
          </html>
        `);
        printWindow.document.close();
      } catch (finalError) {
        console.error("Final fallback also failed:", finalError);
      }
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
            
            // Make sure eraser mode is enabled and the width is immediately applied
            if (sketchCanvasRef.current) {
              sketchCanvasRef.current.eraseMode(true);
              
              // Force a re-render of the canvas to apply the new width
              // This is equivalent to toggling and re-enabling eraser mode
              setTimeout(() => {
                if (sketchCanvasRef.current) {
                  sketchCanvasRef.current.eraseMode(false);
                  sketchCanvasRef.current.eraseMode(true);
                }
              }, 0);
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

  useEffect(() => {
    if (analogImage) {
      const img = new window.Image();
      img.onload = () => {
        setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.src = analogImage;
    }
  }, [analogImage]);

  // Add this new function to your component
  const createTransformedPathData = useCallback((x, y) => {
    // Only apply transformations when not in pointer mode
    if (selectedTool === "pointer" || !canvasContainerRef.current) return { x, y };
    
    // When ReactSketchCanvas passes coordinates to pathDataTransformer,
    // they are already relative to the canvas element.
    // We need to account for both the zoom scale and pan position.
    // Divide by zoom scale to correct for the zoom level
    // and add back any offset from panning (divided by zoom to account for the scaled coordinate system)
    return {
      x: (x - panPosition.x) / zoomScale,
      y: (y - panPosition.y) / zoomScale
    };
  }, [selectedTool, zoomScale, panPosition]);

  // canvas Container width calculator
  const getCanvasContainerWidth = () => {
    // get height width ratio of the image
    const { width, height } = imageDimensions;
    const ratio = width / height;
    const containerHeight = canvasContainerRef.current?.offsetHeight || 0;
    
    // calculate the width of the canvas container based on the image ratio
    const calculatedWidth = containerHeight * ratio;
    return calculatedWidth;
  }

  // Set the canvas container width based on the image ratio
  useEffect(() => {
    if (canvasContainerRef.current) {
      const calculatedWidth = getCanvasContainerWidth();
      canvasContainerRef.current.style.width = `${calculatedWidth}px`;
    }
  }, [imageDimensions]);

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
            height: "calc(100% - 80px)",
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
                  strokeWidth={selectedTool === "eraser" ? eraserWidth : pencilWidth}
                  strokeColor={strokeColor}
                  eraserWidth={eraserWidth}
                  canvasColor="transparent"
                  backgroundImage={backgroundImage}
                  exportWithBackgroundImage={true}
                  preserveBackgroundImageAspectRatio="xMidYMid meet"
                  allowOnlyPointerType="all"
                  withTimestamp={true} /* Add timestamp to help with undo/redo */
                  eraserColor="transparent"
                  style={{
                    border: "none",
                    pointerEvents: selectedTool === "pointer" ? "none" : "auto",
                  }}
                  pathDataTransformer={createTransformedPathData}
                  onStroke={(stroke) => {
                    // This helps ensure any stroke changes are properly
                    // reflected in the component's internal state
                    if (stroke && selectedTool === "eraser") {
                      // Force eraser mode when in eraser tool
                      sketchCanvasRef.current?.eraseMode(true);
                    }
                  }}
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