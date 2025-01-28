import React, { useRef, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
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
} from "antd";
import {
  PrinterOutlined,
  DeleteOutlined,
  UndoOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  UploadOutlined,
} from "@ant-design/icons";

const { Dragger } = Upload;

const ImageCanvas = () => {
  const location = useLocation();
  const {
    appointment_id,
    id,
    appointment_number,
    analogImage,
    analogDetails = { height: 0, width: 0 },
  } = location.state || {};

  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [imageUrl, setImageUrl] = useState(analogImage || null);
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(1);
  const [isErasing, setIsErasing] = useState(false);
  const [history, setHistory] = useState([]);
  const [originalImageData, setOriginalImageData] = useState(null);
  const [imageDimensions, setImageDimensions] = useState({
    width: analogDetails.width || 0,
    height: analogDetails.height || 0,
  });
  const [zoomLevel, setZoomLevel] = useState(1);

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
      const img = new Image(); // Add this line
      img.crossOrigin = "use-credentials";
      img.src =
        `http://localhost:3000/static/media/favIcon.212454f12da9c0677c76.png` +
        `?date=${Date.now()}`;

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
  };

  const togglePencil = () => {
    setIsErasing(false);
  };

  const erase = (x, y) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const radius = strokeWidth / 2;

    if (originalImageData) {
      ctx.putImageData(
        originalImageData,
        0,
        0,
        x - radius,
        y - radius,
        strokeWidth,
        strokeWidth
      );
    }
  };

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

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

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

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

  const printCanvas = () => {
    const canvas = canvasRef.current;

    html2canvas(canvas).then((canvas) => {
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
    });
  };

  const strokeWidthMenu = (
    <div style={{ padding: "8px", minWidth: "200px" }}>
      <p className="th-16 m-0">Weight </p>
      <Slider
        min={1}
        max={20}
        value={strokeWidth}
        onChange={(value) => setStrokeWidth(value)}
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
                Print Canvas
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
              style={{
                border: "1px solid #d9d9d9",
                margin: "0 auto",
                maxWidth: "100%",
                transform: `scale(${zoomLevel})`,
                transformOrigin: "0 0",
              }}
              className={isErasing ? "eraser-cursor" : "pencil-cursor"}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ImageCanvas;
