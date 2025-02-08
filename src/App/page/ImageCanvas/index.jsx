import React, { useRef, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
import {
  Button,
  Slider,
  Popover,
  ColorPicker,
  Tooltip,
  Empty,
  notification,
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

  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [imageUrl, setImageUrl] = useState(analogImage || null);
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(
    localPencilStrokeWidth ? Number(localPencilStrokeWidth) : 1
  );
  const [pencilStrokeWidth, setPencilStrokeWidth] = useState(
    localPencilStrokeWidth ? Number(localPencilStrokeWidth) : 1
  ); // Separate state for pencil stroke width
  const [eraserStrokeWidth, setEraserStrokeWidth] = useState(
    localEraserStrokeWidth ? Number(localEraserStrokeWidth) : 15
  ); // Separate state for eraser stroke width
  const [isErasing, setIsErasing] = useState(false);
  const [history, setHistory] = useState([]);
  const [originalImageData, setOriginalImageData] = useState(null);
  const [imageDimensions, setImageDimensions] = useState({
    width: analogDetails.width || 0,
    height: analogDetails.height || 0,
  });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [prescriptionGeneratedModal, setPrescriptionGeneratedModal] =
    useState(false);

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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && imageDimensions.width > 0 && imageDimensions.height > 0) {
      canvas.width = imageDimensions.width * zoomLevel;
      canvas.height = imageDimensions.height * zoomLevel;

      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.crossOrigin = "use-credentials";
      img.src = imageUrl + `?date=${Date.now()}`;

      img.onload = () => {
        try {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          setOriginalImageData(imageData);
          saveHistory();
        } catch (error) {
          console.error(
            "Error: The image cannot be edited due to CORS restrictions."
          );
          // Optionally, show a user-friendly message
        }
      };
    }
  }, [zoomLevel]);

  const deleteImage = () => {
    setImageUrl(null);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHistory([]);
    setImageDimensions({ width: 0, height: 0 });
    setZoomLevel(1);
  };

  const clearDrawing = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (imageUrl) {
      const img = new Image();
      img.src = imageUrl;
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        setOriginalImageData(imageData);
        saveHistory();
      };
    }
  };

  const saveHistory = () => {
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setHistory((prev) => [...prev, imageData]);
    } catch (err) {}
  };

  const undo = () => {
    if (history.length > 1) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const prevState = history[history.length - 2];
      ctx.putImageData(prevState, 0, 0);
      setHistory((prev) => prev.slice(0, -1));
    }
  };

  const toggleEraser = () => {
    setIsErasing(true);
    setStrokeWidth(eraserStrokeWidth); // Set stroke width to eraser width
  };

  const togglePencil = () => {
    setIsErasing(false);
    setStrokeWidth(pencilStrokeWidth); // Restore stroke width to pencil width
  };

  const erase = (x, y) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const radius = eraserStrokeWidth / 2;

    if (originalImageData) {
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

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let x, y;

    if (e.touches) {
      // Handle touch event
      x = (e.touches[0].clientX - rect.left) * scaleX;
      y = (e.touches[0].clientY - rect.top) * scaleY;
    } else {
      // Handle mouse event
      x = (e.clientX - rect.left) * scaleX;
      y = (e.clientY - rect.top) * scaleY;
    }

    const ctx = canvas.getContext("2d");
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let x, y;

    if (e.touches) {
      // Handle touch event
      x = (e.touches[0].clientX - rect.left) * scaleX;
      y = (e.touches[0].clientY - rect.top) * scaleY;
    } else {
      // Handle mouse event
      x = (e.clientX - rect.left) * scaleX;
      y = (e.clientY - rect.top) * scaleY;
    }

    const ctx = canvas.getContext("2d");

    if (isErasing) {
      erase(x, y);
    } else {
      ctx.lineTo(x, y);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    saveHistory();
  };

  const onSubmit = () => {
    const canvas = canvasRef.current;

    // Convert canvas to a data URL (PNG format)
    const dataUrl = canvas.toDataURL("image/png");

    // Convert data URL to a Blob
    const blob = dataURLtoBlob(dataUrl);

    // Convert Blob to a File object
    const file = new File(
      [blob],
      `analog_prescription_${appointment_number}.png`,
      {
        type: "image/png",
      }
    );

    // Create FormData and append the file and other form values
    const formData = new FormData();
    formData.append("analog_prescription", file);
    formData.append("doctor", selectedDoctor);
    formData.append("patient", patient_id);
    formData.append("appointment", appointment_id);
    formData.append("appointment_number", appointment_number);

    // Send the FormData using axios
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
        throw err; // Re-throw to handle in printCanvas if needed
      });
  };

  // Helper function to convert data URL to Blob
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

  const printCanvas = () => {
    onSubmit()
      .then(() => {
        const canvas = canvasRef.current;
        return html2canvas(canvas);
      })
      .then((canvas) => {
        const imgData = canvas.toDataURL("image/png");
        const printWindow = window.open("", "_blank");

        // Write the print content to the new window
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
            setStrokeWidth(value); // Update current stroke width if eraser is active
            localStorage.setItem("eraserStrokeWidth", value);
          } else {
            setPencilStrokeWidth(value);
            setStrokeWidth(value); // Update current stroke width if pencil is active
            localStorage.setItem("pencilStrokeWidth", value);
          }
        }}
      />
    </div>
  );

  const zoomIn = () => {
    setZoomLevel((prevZoom) => Math.min(prevZoom + 0.1, 3));
  };

  const zoomOut = () => {
    setZoomLevel((prevZoom) => Math.max(prevZoom - 0.1, 0.5));
  };

  return (
    <div
      style={{
        padding: "10px",
        display: "flex",
        height: "calc(100vh - 100px)",
        overflow: "hidden",
        position: "relative",
      }}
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
          position: "absolute",
          left: "10px",
          top: "10px",
          zIndex: 1,
        }}
      >
        <Tooltip title="Pencil" placement="right">
          <Button
            type={isErasing ? "default" : "primary"}
            size="large"
            onClick={togglePencil}
          >
            <i className="fas fa-pencil-alt"></i>
          </Button>
        </Tooltip>

        <Tooltip title="Select Color" placement="right">
          <ColorPicker
            value={strokeColor}
            onChange={(e) => setStrokeColor(e.toHexString())}
            className="w-100"
            size="large"
            disabled={!imageUrl}
          />
        </Tooltip>

        <Tooltip title="Eraser" placement="right">
          <Button
            size="large"
            type={isErasing ? "primary" : "default"}
            onClick={toggleEraser}
            disabled={!imageUrl}
          >
            <i className="fas fa-eraser"></i>
          </Button>
        </Tooltip>

        <Tooltip title="Stroke Width" placement="right">
          <Popover content={strokeWidthMenu} trigger="click" placement="right">
            <Button
              size="large"
              className="w-100"
              type="default"
              icon={<i className="fas fa-sliders-h"></i>}
              disabled={!imageUrl}
            />
          </Popover>
        </Tooltip>

        <Tooltip title="Undo" placement="right">
          <Button
            size="large"
            className="w-100"
            type="default"
            icon={<UndoOutlined />}
            onClick={undo}
            disabled={!imageUrl || history.length <= 1}
          />
        </Tooltip>

        <Tooltip title="Clear" placement="right">
          <Button
            type="default"
            size="large"
            className="w-100"
            icon={<DeleteOutlined />}
            onClick={clearDrawing}
            disabled={!imageUrl}
          />
        </Tooltip>

        <Tooltip title="Zoom In" placement="right">
          <Button
            type="default"
            size="large"
            className="w-100"
            icon={<ZoomInOutlined />}
            onClick={zoomIn}
            disabled={!imageUrl}
          />
        </Tooltip>

        <Tooltip title="Zoom Out" placement="right">
          <Button
            type="default"
            size="large"
            className="w-100"
            icon={<ZoomOutOutlined />}
            onClick={zoomOut}
            disabled={!imageUrl}
          />
        </Tooltip>
        <Tooltip title="Print" placement="right">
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
        {/* Empty State or Image Upload */}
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
              <Button
                type="primary"
                icon={<PrinterOutlined />}
                onClick={printCanvas}
              >
                Print Rx
              </Button>
            </div>

            {/* Canvas */}
            <canvas
              ref={canvasRef}
              width={imageDimensions.width * zoomLevel}
              height={imageDimensions.height * zoomLevel}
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
                transform: `scale(${zoomLevel})`,
                transformOrigin: "0 0",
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
