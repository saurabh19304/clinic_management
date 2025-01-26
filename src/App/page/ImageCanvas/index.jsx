import React, { useRef, useState, useEffect } from "react";
import html2canvas from "html2canvas";
import { Upload, Button, Slider, Popover, ColorPicker, Tooltip } from "antd";
import {
  UploadOutlined,
  PrinterOutlined,
  DeleteOutlined,
  UndoOutlined,
} from "@ant-design/icons";

const { Dragger } = Upload;

const ImageCanvas = () => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [strokeColor, setStrokeColor] = useState("#000000"); // Default stroke color
  const [strokeWidth, setStrokeWidth] = useState(5); // Default stroke width
  const [isErasing, setIsErasing] = useState(false); // Eraser mode
  const [history, setHistory] = useState([]); // Store canvas history for undo
  const [originalImageData, setOriginalImageData] = useState(null); // Store original image data

  // Update cursor based on the selected tool
  // useEffect(() => {
  //   const canvas = canvasRef.current;
  //   if (canvas) {
  //     if (isErasing) {
  //       canvas.classList.remove("pencil-cursor");
  //       canvas.classList.add("eraser-cursor");
  //     } else {
  //       canvas.classList.remove("eraser-cursor");
  //       canvas.classList.add("pencil-cursor");
  //     }
  //   }
  // }, [isErasing]);

  // Handle image upload
  const handleImageUpload = (file) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      setImageUrl(event.target.result);
    };
    reader.readAsDataURL(file);
    return false; // Prevent default upload behavior
  };

  // Delete/remove the current image
  const deleteImage = () => {
    setImageUrl(null);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear the canvas
    setHistory([]); // Clear history
  };

  // Clear the drawing (keep the image)
  const clearDrawing = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (imageUrl) {
      const img = new Image();
      img.src = imageUrl;
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        // Save the original image data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        setOriginalImageData(imageData);
        saveHistory(); // Save the initial state
      };
    }
  };

  // Save canvas state to history
  const saveHistory = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory((prev) => [...prev, imageData]);
  };

  // Undo the last action
  const undo = () => {
    if (history.length > 1) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const prevState = history[history.length - 2]; // Get the previous state
      ctx.putImageData(prevState, 0, 0);
      setHistory((prev) => prev.slice(0, -1)); // Remove the last state
    }
  };

  // Toggle eraser mode
  const toggleEraser = () => {
    setIsErasing(true); // Enable eraser mode
  };

  // Toggle pencil mode
  const togglePencil = () => {
    setIsErasing(false); // Disable eraser mode (enable pencil mode)
  };

  // Restore original image pixels when erasing
  const erase = (x, y) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const radius = strokeWidth / 2;

    if (originalImageData) {
      // Restore the original image data for the erased area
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

  // Drawing logic
  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (isErasing) {
      erase(x, y); // Use the erase function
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
    saveHistory(); // Save the canvas state after drawing
  };

  // Print canvas
  const printCanvas = () => {
    const canvas = canvasRef.current;

    html2canvas(canvas).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");

      // Open a new window with the canvas image and trigger print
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

  // Stroke width menu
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

  return (
    <div style={{ padding: "24px", display: "flex", height: "100vh" }}>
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
        }}
      >
        {/* Pencil Button with Tooltip */}
        <Tooltip title="Pencil" placement="right">
          <Button
            type={isErasing ? "default" : "primary"} // Highlight if pencil is selected
            size="large"
            onClick={togglePencil}
          >
            <i className="fas fa-pencil-alt"></i>
          </Button>
        </Tooltip>

        {/* Color Input with Tooltip */}
        <Tooltip title="Select Color" placement="right">
          <ColorPicker
            value={strokeColor}
            onChange={(e) => setStrokeColor(e.toHexString())}
            className="w-100"
            size="large"
          />
        </Tooltip>

        {/* Eraser Button with Tooltip */}
        <Tooltip title="Eraser" placement="right">
          <Button
            size="large"
            type={isErasing ? "primary" : "default"} // Highlight if eraser is selected
            onClick={toggleEraser}
          >
            <i className="fas fa-eraser"></i>
          </Button>
        </Tooltip>

        {/* Stroke Width Icon with Popover and Tooltip */}
        <Tooltip title="Stroke Width" placement="right">
          <Popover content={strokeWidthMenu} trigger="click" placement="right">
            <Button
              size="large"
              className="w-100"
              type="default"
              icon={<i className="fas fa-sliders-h"></i>} // FontAwesome stroke icon
            />
          </Popover>
        </Tooltip>

        {/* Undo Button with Tooltip */}
        <Tooltip title="Undo" placement="right">
          <Button
            size="large"
            className="w-100"
            type="default"
            icon={<UndoOutlined />}
            onClick={undo}
            disabled={history.length <= 1}
          />
        </Tooltip>

        {/* Clear Button with Tooltip */}
        <Tooltip title="Clear" placement="right">
          <Button
            type="default"
            size="large"
            className="w-100"
            icon={<DeleteOutlined />}
            onClick={clearDrawing}
          />
        </Tooltip>
      </div>

      {/* Right Section */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Upload or Print Section */}
        {!imageUrl ? (
          <Dragger
            accept="image/*"
            beforeUpload={handleImageUpload}
            showUploadList={false}
            style={{ marginBottom: "16px" }}
          >
            <p className="ant-upload-drag-icon">
              <UploadOutlined />
            </p>
            <p className="ant-upload-text">Click or drag an image to upload</p>
          </Dragger>
        ) : (
          <div style={{ textAlign: "right", marginBottom: "16px" }}>
            <Button
              type="primary"
              icon={<PrinterOutlined />}
              onClick={printCanvas}
            >
              Print Canvas
            </Button>
          </div>
        )}

        {/* Canvas */}
        {imageUrl && (
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseOut={stopDrawing}
            style={{
              border: "1px solid #d9d9d9",
              margin: "0 auto",
            }}
            className={isErasing ? "eraser-cursor" : "pencil-cursor"}
          />
        )}

        {/* Hidden Image for Canvas */}
        {imageUrl && (
          <img
            src={imageUrl}
            alt="Uploaded"
            style={{ display: "none" }}
            onLoad={() => {
              const canvas = canvasRef.current;
              const ctx = canvas.getContext("2d");
              const img = new Image();
              img.src = imageUrl;
              img.onload = () => {
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                // Save the original image data
                const imageData = ctx.getImageData(
                  0,
                  0,
                  canvas.width,
                  canvas.height
                );
                setOriginalImageData(imageData);
                saveHistory(); // Save the initial state
              };
            }}
          />
        )}
      </div>
    </div>
  );
};

export default ImageCanvas;
