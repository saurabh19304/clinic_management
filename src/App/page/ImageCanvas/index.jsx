import React, { useRef, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
} from "@ant-design/icons";
import { useData } from "../../../context/data-context";
import axios from "axios";
import PostPrescriptionGenerationModal from "../PrescriptionModel/PostPrescriptionGenerationModal";
import "./index.css";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import MyMobile from "../../component/UtilComponents/MyMobile";
import Meta from "antd/es/card/Meta";
import { getTimestamp } from "../../utils/timeProvider";

const { Dragger } = Upload;

const ImageCanvas = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    appointment_id,
    patient_id,
    appointment_number,
    analogImage,
    analogDetails = { height: 0, width: 0 },
    patientName, // coming from location state
    patientList, // coming from location state (array of patients)
  } = location.state || {};

  const localPencilStrokeWidth = localStorage.getItem("pencilStrokeWidth");
  const localEraserStrokeWidth = localStorage.getItem("eraserStrokeWidth");

  const canvasRef = useRef(null);
  const canvasContainerRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [imageUrl, setImageUrl] = useState(analogImage || null);
  const [strokeColor, setStrokeColor] = useState("#000000");
  // Base stroke width that will be adjusted by zoom
  const [baseStrokeWidth, setBaseStrokeWidth] = useState(
    localPencilStrokeWidth ? Number(localPencilStrokeWidth) : 1
  );
  // Actual stroke width after zoom adjustment
  const [strokeWidth, setStrokeWidth] = useState(
    localPencilStrokeWidth ? Number(localPencilStrokeWidth) : 1
  );
  const [pencilStrokeWidth, setPencilStrokeWidth] = useState(
    localPencilStrokeWidth ? Number(localPencilStrokeWidth) : 1
  );
  const [eraserStrokeWidth, setEraserStrokeWidth] = useState(
    localEraserStrokeWidth ? Number(localEraserStrokeWidth) : 15
  );
  // Base eraser width that will be adjusted by zoom
  const [baseEraserStrokeWidth, setBaseEraserStrokeWidth] = useState(
    localEraserStrokeWidth ? Number(localEraserStrokeWidth) : 15
  );
  const [selectedTool, setSelectedTool] = useState("pointer");
  const [isErasing, setIsErasing] = useState(false);
  const [history, setHistory] = useState([]);
  const [originalImageData, setOriginalImageData] = useState(null);
  const [imageDimensions, setImageDimensions] = useState({
    width: analogDetails.width || 0,
    height: analogDetails.height || 0,
  });
  const [fitScale, setFitScale] = useState(1);
  const [zoomScale, setZoomScale] = useState(1);
  const [prescriptionGeneratedModal, setPrescriptionGeneratedModal] =
    useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [showCursor, setShowCursor] = useState(false);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [dpr, setDpr] = useState(window.devicePixelRatio || 1);
  
  // Pinch zoom state
  const [isPinching, setIsPinching] = useState(false);
  const [initialPinchDistance, setInitialPinchDistance] = useState(null);
  const [initialZoomScale, setInitialZoomScale] = useState(1);
  const [pinchCenter, setPinchCenter] = useState({ x: 0, y: 0 });
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });
  const lastTouchRef = useRef({ count: 0, points: [] });

  const dataValue = useData();
  const { selectedDoctor } = dataValue?.dataState;

  // Handle image upload
  const handleImageUpload = (file) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      setImageUrl(event.target.result);
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        setImageDimensions({ width: img.width, height: img.height });
      };
    };
    reader.readAsDataURL(file);
    return false; // Prevent default upload behavior
  };

  // Compute a scaling factor (fitScale) so that the image fits within the viewport
  useEffect(() => {
    const handleResize = () => {
      if (imageDimensions.width && imageDimensions.height) {
        const leftToolbarWidth = 106;
        const availableWidth = window.innerWidth - leftToolbarWidth - 20;
        const availableHeight = window.innerHeight - 150;
        const scale = Math.min(
          availableWidth / imageDimensions.width,
          availableHeight / imageDimensions.height,
          1
        );
        setFitScale(scale);
        setDpr(window.devicePixelRatio || 1);
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // Initial calculation
    return () => window.removeEventListener("resize", handleResize);
  }, [imageDimensions]);

  // Draw the image on the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (
      canvas &&
      imageDimensions.width > 0 &&
      imageDimensions.height > 0 &&
      imageUrl
    ) {
      const scaledWidth = imageDimensions.width * fitScale;
      const scaledHeight = imageDimensions.height * fitScale;
      
      // Set the canvas dimensions for rendering
      canvas.width = scaledWidth * dpr;
      canvas.height = scaledHeight * dpr;
      
      // Set the display size (CSS)
      canvas.style.width = `${scaledWidth}px`;
      canvas.style.height = `${scaledHeight}px`;
      
      const ctx = canvas.getContext("2d");
      
      // Scale all drawing operations by the device pixel ratio
      ctx.scale(dpr, dpr);
      
      ctx.willReadFrequently = true;
      const img = new Image();
      img.crossOrigin = "use-credentials";
      // Cache buster
      img.src = imageUrl + `?date=${getTimestamp()}`;

      img.onload = () => {
        try {
          ctx.clearRect(0, 0, scaledWidth, scaledHeight);
          ctx.drawImage(img, 0, 0, scaledWidth, scaledHeight);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          setOriginalImageData(imageData);
          saveHistory();
        } catch (error) {
          console.error(
            "Error: The image cannot be edited due to CORS restrictions."
          );
        }
      };
    }
  }, [fitScale, imageDimensions, imageUrl, dpr]);

  const deleteImage = () => {
    setImageUrl(null);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHistory([]);
    setImageDimensions({ width: 0, height: 0 });
    setFitScale(1);
    setZoomScale(1);
    setCanvasOffset({ x: 0, y: 0 });
  };

  const clearDrawing = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.willReadFrequently = true;
      
      // Clear the canvas with device pixel ratio in mind
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      
      if (imageUrl) {
        const img = new Image();
        img.src = imageUrl;
        img.onload = () => {
          const scaledWidth = imageDimensions.width * fitScale;
          const scaledHeight = imageDimensions.height * fitScale;
          ctx.drawImage(img, 0, 0, scaledWidth, scaledHeight);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          setOriginalImageData(imageData);
          saveHistory();
        };
      }
    }
  };

  const saveHistory = () => {
    try {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        setHistory((prev) => [...prev, imageData]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const undo = () => {
    setHistory((prevHistory) => {
      if (prevHistory.length < 1) return prevHistory;
      const newHistory = prevHistory.slice(0, -1);
      const previousState = newHistory[newHistory.length - 1];
      const canvas = canvasRef.current;
      if (canvas && previousState) {
        const ctx = canvas.getContext("2d");
        ctx.putImageData(previousState, 0, 0);
      }
      return newHistory;
    });
  };

  // Function to adjust stroke widths based on zoom scale
  const adjustStrokeWidthForZoom = (baseWidth) => {
    // Inverse relationship: as zoom increases, stroke width decreases proportionally
    return baseWidth / zoomScale;
  };

  const togglePointer = () => {
    setSelectedTool("pointer");
    setIsErasing(false);
  };

  const togglePencil = () => {
    setSelectedTool("pencil");
    setIsErasing(false);
    setBaseStrokeWidth(pencilStrokeWidth);
    setStrokeWidth(adjustStrokeWidthForZoom(pencilStrokeWidth));
  };

  const toggleEraser = () => {
    setSelectedTool("eraser");
    setIsErasing(true);
    setBaseStrokeWidth(eraserStrokeWidth);
    setStrokeWidth(adjustStrokeWidthForZoom(eraserStrokeWidth));
  };

  const erase = (x, y) => {
    const canvas = canvasRef.current;
    if (canvas && originalImageData) {
      const ctx = canvas.getContext("2d");
      const radius = eraserStrokeWidth / 2;
      
      // With our corrected coordinates, we don't need to multiply by dpr again
      // since getCanvasCoordinates already accounts for it
      ctx.putImageData(
        originalImageData,
        0,
        0,
        x - radius,
        y - radius,
        eraserStrokeWidth,
        eraserStrokeWidth
      );
    }
  };

  // Calculate distance between two touch points
  const getTouchDistance = (touch1, touch2) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // Calculate midpoint between two touch points
  const getTouchCenter = (touch1, touch2) => {
    return {
      x: (touch1.clientX + touch2.clientX) / 2,
      y: (touch1.clientY + touch2.clientY) / 2,
    };
  };

  // Handle touch start events for drawing or pinch zoom
  const handleTouchStart = (e) => {
    e.preventDefault();
    
    if (e.touches.length === 2) {
      // Start pinch zoom
      setIsPinching(true);
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = getTouchDistance(touch1, touch2);
      const center = getTouchCenter(touch1, touch2);
      
      setInitialPinchDistance(distance);
      setInitialZoomScale(zoomScale);
      setPinchCenter(center);
      
      // Store touch info
      lastTouchRef.current = {
        count: 2,
        points: [
          { x: touch1.clientX, y: touch1.clientY },
          { x: touch2.clientX, y: touch2.clientY }
        ]
      };
      
      // End drawing if it was in progress
      if (isDrawing) {
        setIsDrawing(false);
        saveHistory();
      }
    } else if (e.touches.length === 1) {
      // Single touch - for drawing or scrolling (if pointer tool)
      lastTouchRef.current = {
        count: 1,
        points: [{ x: e.touches[0].clientX, y: e.touches[0].clientY }]
      };
      
      if (selectedTool !== "pointer") {
        startDrawing(e);
      }
      // Pointer tool doesn't start drawing, allowing default touch behavior for scrolling
    }
  };

  // Handle touch move events
  const handleTouchMove = (e) => {
    e.preventDefault();
    
    if (e.touches.length === 2 && lastTouchRef.current.count === 2) {
      // Handle pinch zoom
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const currentDistance = getTouchDistance(touch1, touch2);
      const center = getTouchCenter(touch1, touch2);
      
      if (initialPinchDistance && initialPinchDistance > 0) {
        // Calculate new zoom scale
        const scaleFactor = currentDistance / initialPinchDistance;
        const newZoomScale = Math.max(0.3, Math.min(3, initialZoomScale * scaleFactor));
        
        // Calculate canvas container position
        const canvasContainer = canvasContainerRef.current;
        const containerRect = canvasContainer.getBoundingClientRect();
        
        // Calculate offset adjustment based on pinch center
        const offsetX = canvasOffset.x + (pinchCenter.x - center.x) / zoomScale;
        const offsetY = canvasOffset.y + (pinchCenter.y - center.y) / zoomScale;
        
        setZoomScale(newZoomScale);
        setPinchCenter(center);
        setCanvasOffset({ x: offsetX, y: offsetY });
        
        // Adjust stroke width based on new zoom scale
        if (baseStrokeWidth) {
          setStrokeWidth(adjustStrokeWidthForZoom(baseStrokeWidth));
        }
      }
      
      // End any drawing in progress
      if (isDrawing) {
        setIsDrawing(false);
        saveHistory();
      }
    } else if (e.touches.length === 1 && !isPinching) {
      // Single touch - for drawing or scrolling (if pointer)
      if (isDrawing && selectedTool !== "pointer") {
        draw(e);
      }
      // With pointer tool selected, default touch behavior allows scrolling
    }
  };

  // Handle touch end events
  const handleTouchEnd = (e) => {
    e.preventDefault();
    
    // If we were pinching and now have fewer than 2 touches
    if (isPinching && e.touches.length < 2) {
      setIsPinching(false);
      setInitialPinchDistance(null);
      setInitialZoomScale(zoomScale);
    }
    
    // Update lastTouchRef based on remaining touches
    lastTouchRef.current = {
      count: e.touches.length,
      points: Array.from(e.touches).map(touch => ({ 
        x: touch.clientX, 
        y: touch.clientY 
      }))
    };
    
    // End drawing if needed
    if (isDrawing) {
      stopDrawing(e);
    }
  };

  // Get correct canvas coordinates from mouse or touch events
  const getCanvasCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY, pressure = 0.5; // Default pressure
    
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
      // Use pressure API if available (for stylus)
      if (e.touches[0].force !== undefined) {
        pressure = Math.max(0.1, e.touches[0].force);
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
      // Use pressure API if available (for stylus)
      if (e.pressure !== undefined) {
        pressure = Math.max(0.1, e.pressure);
      }
    }
    
    // Calculate coordinates with correct zoom scale and offset adjustments
    // First calculate the position within the scaled display area
    const scaleDisplayX = (clientX - rect.left) / zoomScale;
    const scaleDisplayY = (clientY - rect.top) / zoomScale;
    
    // Then adjust for any canvas offset and convert to actual canvas coordinates
    const x = (scaleDisplayX - canvasOffset.x) * (canvas.width / (rect.width / zoomScale)) / dpr;
    const y = (scaleDisplayY - canvasOffset.y) * (canvas.height / (rect.height / zoomScale)) / dpr;
    
    return { x, y, pressure };
  };

  const startDrawing = (e) => {
    // If tool is pointer, we don't start drawing
    if (selectedTool === "pointer" || isPinching) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const { x, y, pressure } = getCanvasCoordinates(e);
    
    const ctx = canvas.getContext("2d");
    ctx.beginPath();
    // Using exact coordinates without the +0.5 offset
    ctx.moveTo(x, y);
    setIsDrawing(true);
    
    // Set canvas quality settings for smooth lines
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = strokeColor;
    
    // Adjust stroke width based on pressure and zoom scale
    const zoomAdjustedWidth = strokeWidth; // already adjusted by zoom
    const pressureAdjustedWidth = zoomAdjustedWidth * (0.5 + pressure * 1.5);
    ctx.lineWidth = pressureAdjustedWidth;
    
    // Update cursor position for visual feedback
    updateCursorPosition(e);
  };

  const draw = (e) => {
    if (!isDrawing || isPinching) return;
    
    // If tool is pointer, we don't draw
    if (selectedTool === "pointer") return;
  
    const canvas = canvasRef.current;
    if (!canvas) return;
  
    const { x, y, pressure } = getCanvasCoordinates(e);
  
    // Don't add the 0.5 offset when using high DPR displays, as it can cause misalignment
    // With the corrected coordinates, we don't need to artificially offset
    const alignedX = x;
    const alignedY = y;
  
    const ctx = canvas.getContext("2d");
  
    // Adjust stroke width dynamically based on pressure and zoom
    const zoomAdjustedWidth = strokeWidth; // already adjusted by zoom
    const pressureAdjustedWidth = zoomAdjustedWidth * (0.5 + pressure * 1.5);
    ctx.lineWidth = pressureAdjustedWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = strokeColor;
  
    if (selectedTool === "eraser") {
      erase(alignedX, alignedY);
    } else {
      ctx.lineTo(alignedX, alignedY);
      ctx.stroke();
    }
  
    // Update cursor position for visual feedback
    updateCursorPosition(e);
  };
  

  const updateCursorPosition = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    let clientX, clientY;
    
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    // Just use the raw client coordinates for the cursor
    // This ensures the cursor is always directly under the mouse/touch point
    setCursorPos({ x: clientX, y: clientY });
  };

  const stopDrawing = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    setIsDrawing(false);
    saveHistory();
  };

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

  const onSubmit = () => {
    const canvas = canvasRef.current;
    const dataUrl = canvas.toDataURL("image/png");
    const blob = dataURLtoBlob(dataUrl);
    const file = new File(
      [blob],
      `analog_prescription_${appointment_number}.png`,
      {
        type: "image/png",
      }
    );

    const formData = new FormData();
    formData.append("analog_prescription", file);
    formData.append("doctor", selectedDoctor);
    formData.append("patient", patient_id);
    formData.append("appointment", appointment_id);
    formData.append("appointment_number", appointment_number);

    return axios
      .post(`/apiV1/prescription/`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((res) => {
        message.success("Prescription Created Successfully!");
        return axios.put(`/apiV1/appointment/${appointment_id}/`, {
          is_prescription_generated: true,
          is_accepted: true,
        });
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
        throw err;
      });
  };

  const printCanvas = () => {
    onSubmit()
      .then(() => {
        const canvas = canvasRef.current;
        return html2canvas(canvas);
      })
      .then((canvas) => {
        const imgData = canvas.toDataURL("image/png");
        const printWindow = window.open("", "_blank");
        printWindow.document.write(`
          <html>
            <head>
              <title>Print Canvas</title>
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
        }, 200);
      })
      .catch((error) => {
        console.error("Error during print process:", error);
      });
  };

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

  const strokeWidthMenu = (
    <div style={{ padding: "8px", minWidth: "200px" }}>
      <p className="th-16 m-0">
        Weight: {isErasing ? eraserStrokeWidth : pencilStrokeWidth}{" "}
      </p>
      <Slider
        min={1}
        max={40}
        tooltipVisible={false}
        value={isErasing ? eraserStrokeWidth : pencilStrokeWidth}
        onChange={(value) => {
          if (selectedTool === "eraser") {
            setEraserStrokeWidth(value);
            setBaseEraserStrokeWidth(value);
            // Apply zoom adjustment
            const adjustedWidth = adjustStrokeWidthForZoom(value);
            setStrokeWidth(adjustedWidth);
            localStorage.setItem("eraserStrokeWidth", value);
          } else {
            setPencilStrokeWidth(value);
            setBaseStrokeWidth(value);
            // Apply zoom adjustment
            const adjustedWidth = adjustStrokeWidthForZoom(value);
            setStrokeWidth(adjustedWidth);
            localStorage.setItem("pencilStrokeWidth", value);
          }
        }}
      />
    </div>
  );

  // Prevent pull-to-refresh on touch devices, except when using pointer tool
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      document.body.style.overflow = selectedTool === "pointer" ? 'auto' : 'hidden';
      document.documentElement.style.overflow = selectedTool === "pointer" ? 'auto' : 'hidden';
      
      const preventDefault = (e) => {
        // Only prevent default if not using pointer tool
        if (selectedTool !== "pointer") {
          e.preventDefault();
        }
      };
      
      canvas.addEventListener("touchstart", preventDefault, { passive: false });
      canvas.addEventListener("touchmove", preventDefault, { passive: false });
      
      return () => {
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
        canvas.removeEventListener("touchstart", preventDefault);
        canvas.removeEventListener("touchmove", preventDefault);
      };
    }
  }, [selectedTool]);

  const scaledCanvasWidth = imageDimensions.width * fitScale;
  const scaledCanvasHeight = imageDimensions.height * fitScale;

  // Custom cursor component that correctly follows the mouse position
  const CustomCursor = () => {
    if (!showCursor || selectedTool === "pointer" || !imageUrl) return null;

    const cursorSize = selectedTool === "eraser" ? eraserStrokeWidth : pencilStrokeWidth;
    
    return (
      <div
        style={{
          position: "fixed",
          left: cursorPos.x - cursorSize / 2,
          top: cursorPos.y - cursorSize / 2,
          width: cursorSize,
          height: cursorSize,
          borderRadius: "50%",
          border: `1px solid ${selectedTool === "eraser" ? "#000" : strokeColor}`,
          backgroundColor: selectedTool === "eraser" ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.1)",
          pointerEvents: "none",
          zIndex: 1000,
        }}
      />
    );
  };

  // Helper message for zoom instructions
  const ZoomInstructions = () => {
    if (!imageUrl) return null;
    
    return (
      <div 
        style={{
          position: "absolute",
          bottom: 10,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "rgba(0,0,0,0.6)",
          color: "white",
          padding: "5px 10px",
          borderRadius: "4px",
          fontSize: "12px",
          zIndex: 100,
          pointerEvents: "none",
          opacity: 0.8,
        }}
      >
        Use two fingers to pinch zoom while drawing
      </div>
    );
  };

  return (
    <div
      style={{
        padding: "10px",
        display: "flex",
        height: "calc(100vh - 100px)",
        overflow: "hidden",
        position: "relative",
        alignItems: "center",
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
          zIndex: 1,
        }}
        className="left-toolbar"
      >
        <Button
          type={selectedTool === "pointer" ? "primary" : "default"}
          size="large"
          onClick={togglePointer}
          disabled={!imageUrl}
        >
          <i className="fas fa-mouse-pointer"></i>
        </Button>

        <Button
          type={selectedTool === "pencil" ? "primary" : "default"}
          size="large"
          onClick={togglePencil}
          disabled={!imageUrl}
        >
          <i className="fas fa-pencil-alt"></i>
        </Button>

        <Button
          type={selectedTool === "eraser" ? "primary" : "default"}
          size="large"
          onClick={toggleEraser}
          disabled={!imageUrl}
        >
          <i className="fas fa-eraser"></i>
        </Button>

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
            setSelectedTool("pencil");
          }}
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
            setSelectedTool("pencil");
          }}
        />

        <ColorPicker
          value={strokeColor}
          onChange={(color) => {
            setStrokeColor(color.toHexString());
            setSelectedTool("pencil");
          }}
        />

        <Popover content={strokeWidthMenu} trigger="click" placement="right">
          <Button
            size="large"
            className="w-100"
            type="default"
            icon={<i className="fas fa-sliders-h"></i>}
            disabled={!imageUrl}
          />
        </Popover>

        <Button
          size="large"
          className="w-100"
          icon={<UndoOutlined />}
          onClick={undo}
          disabled={!imageUrl || history.length < 1}
        />

        <Button
          type="default"
          size="large"
          className="w-100"
          icon={<DeleteOutlined />}
          onClick={clearDrawing}
          disabled={!imageUrl}
        />

        <Button
          type="default"
          size="large"
          className="w-100"
          icon={<PrinterOutlined />}
          onClick={printCanvas}
          disabled={!imageUrl}
        />
        <MyDesktop>
          <Button
            type="primary"
            icon={<UnorderedListOutlined />}
            onClick={() => setIsDrawerVisible(true)}
          />
        </MyDesktop>
      </div>
      <MyMobile>
        <FloatButton
          type="primary"
          icon={<UnorderedListOutlined />}
          onClick={() => setIsDrawerVisible(true)}
        />
      </MyMobile>

      {/* Right Section */}
      <div className="w-100">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
          className="mt-3 mb-3"
        >
          <p className="th-fw-500 th-20 m-0">
            Prescription for : {patientName}
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 3,
              gap: 20,
              background: "white",
            }}
            className="px-2 py-2 th-br-10 shadow-md border"
          >
            <Tooltip title="Zoom Out">
              <Button
                onClick={() => {
                  const newZoomScale = Math.max(zoomScale - 0.1, 0.3);
                  setZoomScale(newZoomScale);
                  // Adjust stroke width based on new zoom scale
                  if (baseStrokeWidth) {
                    setStrokeWidth(baseStrokeWidth / newZoomScale);
                  }
                }}
                disabled={zoomScale <= 0.3}
              >
                ➖
              </Button>
            </Tooltip>
            {zoomScale.toFixed(1)}
            <Tooltip title="Zoom In">
              <Button
                onClick={() => {
                  const newZoomScale = Math.min(zoomScale + 0.1, 3);
                  setZoomScale(newZoomScale);
                  // Adjust stroke width based on new zoom scale
                  if (baseStrokeWidth) {
                    setStrokeWidth(baseStrokeWidth / newZoomScale);
                  }
                }}
                disabled={zoomScale >= 3}
              >
                ➕
              </Button>
            </Tooltip>
          </div>
        </div>
        <div
          ref={canvasContainerRef}
          className="canvas-container"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            width: "100%",
            overflow: selectedTool === "pointer" ? "auto" : "hidden",
            marginLeft: "112px",
            position: "relative",
          }}
          onMouseMove={(e) => {
            updateCursorPosition(e);
            setShowCursor(true);
          }}
          onMouseEnter={() => setShowCursor(true)}
          onMouseLeave={() => setShowCursor(false)}
        >
          {imageUrl ? (
            <>
              <div
                style={{
                  transform: `scale(${zoomScale})`,
                  transformOrigin: "top left",
                  width: scaledCanvasWidth,
                  height: scaledCanvasHeight,
                }}
              >
                <canvas
                  id="myCanvas"
                  ref={canvasRef}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseOut={stopDrawing}
                  onTouchStart={handleTouchStart}  
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  style={{
                    border: "1px solid #d9d9d9",
                    display: "block",
                    margin: "0 auto",
                    cursor: selectedTool === "pointer" ? "grab" : "none", // Use grab cursor for pointer tool
                    touchAction: selectedTool === "pointer" ? "auto" : "none", // Allow default touch behavior only with pointer tool
                  }}
                />
              </div>
              <CustomCursor />
            </>
          ) : (
            <Dragger
              accept="image/*"
              beforeUpload={handleImageUpload}
              showUploadList={false}
              style={{ margin: "auto", marginTop: "20%" }}
            >
              <p className="ant-upload-drag-icon">
                <UploadOutlined />
              </p>
              <p className="ant-upload-text">
                Click or drag an image to upload
              </p>
            </Dragger>
          )}
        </div>
      </div>

      <PostPrescriptionGenerationModal
        open={prescriptionGeneratedModal}
        handleNavigatePostCompletion={handleNavigatePostCompletion}
      />

      {/* Drawer for Patient List */}
      <Drawer
        title={
          <div className="d-flex align-items-center" style={{ gap: 10 }}>
            <div>Patient List</div>
            <Badge count={patientList.length} />
          </div>
        }
        placement="right"
        onClose={() => setIsDrawerVisible(false)}
        open={isDrawerVisible}
      >
        {patientList && patientList.length > 0 ? (
          <List
            grid={{ gutter: 16, column: 1 }}
            dataSource={patientList}
            renderItem={(item) => {
              const fullName = [
                item?.patient__first_name,
                item?.patient__last_name,
              ].join(" ");
              return (
                <List.Item>
                  <Card 
                    hoverable 
                    styles={{
                      body:{ padding: "15px 10px" }
                    }}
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
    </div>
  );
};

export default ImageCanvas;