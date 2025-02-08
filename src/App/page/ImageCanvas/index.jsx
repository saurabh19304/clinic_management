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
} from "antd";
import {
  PrinterOutlined,
  DeleteOutlined,
  UndoOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { useData } from "../../../context/data-context";
import axios from "axios";
import PostPrescriptionGenerationModal from "../PrescriptionModel/PostPrescriptionGenerationModal";
import "./index.css";
import MyDesktop from "../../component/UtilComponents/MyDesktop";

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
  } = location.state || {};

  console.log({ appointment_id, patient_id, appointment_number });

  const localPencilStrokeWidth = localStorage.getItem("pencilStrokeWidth");
  const localEraserStrokeWidth = localStorage.getItem("eraserStrokeWidth");

  // Reference for the main (visible) canvas
  const canvasRef = useRef(null);
  // Off-screen drawing layer (to store user strokes)
  const drawingLayerRef = useRef(null);
  // Reference to store the preloaded base image
  const baseImageRef = useRef(null);

  // State for drawing mode, colors, stroke widths, zoom, etc.
  const [isDrawing, setIsDrawing] = useState(false);
  const [imageUrl, setImageUrl] = useState(analogImage || null);
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(
    localPencilStrokeWidth ? Number(localPencilStrokeWidth) : 1
  );
  const [pencilStrokeWidth, setPencilStrokeWidth] = useState(
    localPencilStrokeWidth ? Number(localPencilStrokeWidth) : 1
  );
  const [eraserStrokeWidth, setEraserStrokeWidth] = useState(
    localEraserStrokeWidth ? Number(localEraserStrokeWidth) : 15
  );
  const [isErasing, setIsErasing] = useState(false);
  // For undo functionality (storing snapshots of the drawing layer)
  const [drawingHistory, setDrawingHistory] = useState([]);
  const [imageDimensions, setImageDimensions] = useState({
    width: analogDetails.width || 0,
    height: analogDetails.height || 0,
  });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [prescriptionGeneratedModal, setPrescriptionGeneratedModal] =
    useState(false);

  const dataValue = useData();
  const { selectedDoctor } = dataValue?.dataState;

  // Handle image upload from the user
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

  // When a new image is loaded, initialize the base image and drawing layer
  useEffect(() => {
    if (imageUrl && imageDimensions.width > 0 && imageDimensions.height > 0) {
      // Create the off-screen drawing layer (if it doesn’t exist yet)
      if (!drawingLayerRef.current) {
        drawingLayerRef.current = document.createElement("canvas");
        drawingLayerRef.current.width = imageDimensions.width;
        drawingLayerRef.current.height = imageDimensions.height;
      }
      // Preload the base image
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = imageUrl + `?date=${Date.now()}`;
      img.onload = () => {
        baseImageRef.current = img;
        // Clear any previous drawing history when a new image is loaded
        setDrawingHistory([]);
        // Draw the composed canvas (base image + drawing layer)
        redrawCanvas();
      };
    }
  }, [imageUrl, imageDimensions]);

  // Redraw the visible canvas by composing the base image and the drawing layer.
  // Both layers are scaled according to the current zoom level.
  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !baseImageRef.current) return;
    const ctx = canvas.getContext("2d");

    // Update the canvas dimensions according to the zoom level
    canvas.width = imageDimensions.width * zoomLevel;
    canvas.height = imageDimensions.height * zoomLevel;

    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw the base image (scaled)
    ctx.drawImage(
      baseImageRef.current,
      0,
      0,
      imageDimensions.width,
      imageDimensions.height,
      0,
      0,
      canvas.width,
      canvas.height
    );

    // Draw the drawing layer (scaled)
    if (drawingLayerRef.current) {
      ctx.drawImage(
        drawingLayerRef.current,
        0,
        0,
        imageDimensions.width,
        imageDimensions.height,
        0,
        0,
        canvas.width,
        canvas.height
      );
    }
  };

  // When zoom level changes, recompose the main canvas.
  useEffect(() => {
    if (baseImageRef.current) {
      redrawCanvas();
    }
  }, [zoomLevel]);

  // Helper to convert event coordinates from the visible (zoomed) canvas
  // back to the original coordinate space of the drawing layer.
  const getRelativeCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    // Get coordinates on the zoomed canvas…
    const xZoomed = (clientX - rect.left) * scaleX;
    const yZoomed = (clientY - rect.top) * scaleY;
    // …then convert them to the original resolution by dividing by zoomLevel.
    return { x: xZoomed / zoomLevel, y: yZoomed / zoomLevel };
  };

  // Drawing handlers that work on the off-screen drawing layer
  const startDrawing = (e) => {
    if (!drawingLayerRef.current) return;
    const { x, y } = getRelativeCoords(e);
    const drawingCtx = drawingLayerRef.current.getContext("2d");
    drawingCtx.beginPath();
    drawingCtx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing || !drawingLayerRef.current) return;
    const { x, y } = getRelativeCoords(e);
    const drawingCtx = drawingLayerRef.current.getContext("2d");
    if (isErasing) {
      const radius = eraserStrokeWidth / 2;
      drawingCtx.clearRect(
        x - radius,
        y - radius,
        eraserStrokeWidth,
        eraserStrokeWidth
      );
    } else {
      drawingCtx.lineTo(x, y);
      drawingCtx.strokeStyle = strokeColor;
      drawingCtx.lineWidth = strokeWidth;
      drawingCtx.lineCap = "round";
      drawingCtx.lineJoin = "round";
      drawingCtx.stroke();
    }
    redrawCanvas();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    // Save a snapshot of the drawing layer for the undo feature
    if (drawingLayerRef.current) {
      const drawingCtx = drawingLayerRef.current.getContext("2d");
      const snapshot = drawingCtx.getImageData(
        0,
        0,
        drawingLayerRef.current.width,
        drawingLayerRef.current.height
      );
      setDrawingHistory((prev) => [...prev, snapshot]);
    }
  };

  // Undo by reverting the drawing layer to the previous snapshot
  const undo = () => {
    if (drawingHistory.length > 0 && drawingLayerRef.current) {
      const newHistory = [...drawingHistory];
      newHistory.pop(); // Remove the latest snapshot
      setDrawingHistory(newHistory);
      const drawingCtx = drawingLayerRef.current.getContext("2d");
      drawingCtx.clearRect(
        0,
        0,
        drawingLayerRef.current.width,
        drawingLayerRef.current.height
      );
      if (newHistory.length > 0) {
        drawingCtx.putImageData(newHistory[newHistory.length - 1], 0, 0);
      }
      redrawCanvas();
    }
  };

  // Clear the drawing layer entirely
  const clearDrawing = () => {
    if (drawingLayerRef.current) {
      const drawingCtx = drawingLayerRef.current.getContext("2d");
      drawingCtx.clearRect(
        0,
        0,
        drawingLayerRef.current.width,
        drawingLayerRef.current.height
      );
      setDrawingHistory([]);
      redrawCanvas();
    }
  };

  // Toggle between pencil and eraser modes.
  const toggleEraser = () => {
    setIsErasing(true);
    setStrokeWidth(eraserStrokeWidth);
  };

  const togglePencil = () => {
    setIsErasing(false);
    setStrokeWidth(pencilStrokeWidth);
  };

  // Zoom in and out update the zoomLevel state.
  const zoomIn = () => {
    setZoomLevel((prevZoom) => Math.min(prevZoom + 0.1, 3));
  };

  const zoomOut = () => {
    setZoomLevel((prevZoom) => Math.max(prevZoom - 0.1, 0.1));
  };

  // Helper: Convert a data URL to a Blob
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

  // onSubmit converts the visible canvas to a file and submits it.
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

  // Print by first submitting then capturing the canvas via html2canvas.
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
        state: {
          filter_date: location?.state?.filter_date,
        },
      });
    } else {
      navigate(`/patient-profile`, {
        state: {
          filter_date: location?.state?.filter_date,
          selectedTab: "Recent",
        },
      });
    }
  };

  // Menu for adjusting stroke width.
  const strokeWidthMenu = (
    <div style={{ padding: "8px", minWidth: "200px" }}>
      <p className="th-16 m-0">Weight </p>
      <Slider
        min={1}
        max={20}
        value={isErasing ? eraserStrokeWidth : pencilStrokeWidth}
        onChange={(value) => {
          if (isErasing) {
            setEraserStrokeWidth(value);
            setStrokeWidth(value);
            localStorage.setItem("eraserStrokeWidth", value);
          } else {
            setPencilStrokeWidth(value);
            setStrokeWidth(value);
            localStorage.setItem("pencilStrokeWidth", value);
          }
        }}
      />
    </div>
  );

  return (
    <div
      style={{
        padding: "10px",
        display: "flex",
        height: "calc(100vh - 100px)",
        overflow: "hidden",
        position: "relative",
      }}
      className="canvas-tools-container"
    >
      {/* Left Toolbar */}
      <div
        className="left-toolbar"
        style={{
          backgroundColor: "#f9f9f9",
          padding: "16px",
          borderRadius: "8px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          border: "1px solid #e0dede",
          position: "absolute",
          left: "10px",
          top: "10px",
          zIndex: 1,
        }}
      >
        <Tooltip title="Pencil" placement="bottom">
          <Button
            type={isErasing ? "default" : "primary"}
            size="large"
            onClick={togglePencil}
          >
            <i className="fas fa-pencil-alt"></i>
          </Button>
        </Tooltip>

        <Tooltip title="Select Color" placement="bottom">
          <ColorPicker
            value={strokeColor}
            onChange={(e) => setStrokeColor(e.toHexString())}
            className="w-100"
            size="large"
            disabled={!imageUrl}
          />
        </Tooltip>

        <Tooltip title="Eraser" placement="bottom">
          <Button
            size="large"
            type={isErasing ? "primary" : "default"}
            onClick={toggleEraser}
            disabled={!imageUrl}
          >
            <i className="fas fa-eraser"></i>
          </Button>
        </Tooltip>

        <Tooltip title="Stroke Width" placement="bottom">
          <Popover content={strokeWidthMenu} trigger="click" placement="bottom">
            <Button
              size="large"
              className="w-100"
              type="default"
              icon={<i className="fas fa-sliders-h"></i>}
              disabled={!imageUrl}
            />
          </Popover>
        </Tooltip>

        <Tooltip title="Undo" placement="bottom">
          <Button
            size="large"
            className="w-100"
            type="default"
            icon={<UndoOutlined />}
            onClick={undo}
            disabled={!imageUrl || drawingHistory.length === 0}
          />
        </Tooltip>

        <Tooltip title="Clear" placement="bottom">
          <Button
            type="default"
            size="large"
            className="w-100"
            icon={<DeleteOutlined />}
            onClick={clearDrawing}
            disabled={!imageUrl}
          />
        </Tooltip>

        <Tooltip title="Zoom In" placement="bottom">
          <Button
            type="default"
            size="large"
            className="w-100"
            icon={<ZoomInOutlined />}
            onClick={zoomIn}
            disabled={!imageUrl}
          />
        </Tooltip>

        <Tooltip title="Zoom Out" placement="bottom">
          <Button
            type="default"
            size="large"
            className="w-100"
            icon={<ZoomOutOutlined />}
            onClick={zoomOut}
            disabled={!imageUrl}
          />
        </Tooltip>

        <Tooltip title="Print" placement="bottom">
          <Button
            type="default"
            size="large"
            className="w-100"
            icon={<PrinterOutlined />}
            onClick={printCanvas}
            disabled={!imageUrl}
          />
        </Tooltip>
      </div>

      {/* Right Section */}
      <div
        className="canvas-container"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          width: "100%",
          maxHeight: "calc(100vh - 150px)",
          overflowY: "scroll",
          marginLeft: "112px",
        }}
      >
        {/* If no image is uploaded, show the uploader */}
        {!imageUrl ? (
          <Dragger
            accept="image/*"
            beforeUpload={handleImageUpload}
            showUploadList={false}
            style={{ margin: "auto", marginTop: "20%" }}
          >
            <p className="ant-upload-drag-icon">
              <UploadOutlined />
            </p>
            <p className="ant-upload-text">Click or drag an image to upload</p>
          </Dragger>
        ) : (
          <>
            <div style={{ marginBottom: "16px" }}>
              <MyDesktop>
                <Button
                  type="primary"
                  icon={<PrinterOutlined />}
                  onClick={printCanvas}
                >
                  Print Rx
                </Button>
              </MyDesktop>
            </div>

            {/* The main visible canvas */}
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseOut={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              style={{
                border: "1px solid #d9d9d9",
                margin: "0 auto",
                maxWidth: "100%",
                display: "block",
                touchAction: "none",
              }}
              className={isErasing ? "eraser-cursor" : "pencil-cursor"}
            />
          </>
        )}
      </div>
      <PostPrescriptionGenerationModal
        open={prescriptionGeneratedModal}
        handleNavigatePostCompletion={handleNavigatePostCompletion}
      />
    </div>
  );
};

export default ImageCanvas;
