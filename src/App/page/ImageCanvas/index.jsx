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
  UploadOutlined,
} from "@ant-design/icons";
import { useData } from "../../../context/data-context";
import axios from "axios";
import PostPrescriptionGenerationModal from "../PrescriptionModel/PostPrescriptionGenerationModal";
import "./index.css";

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

  const localPencilStrokeWidth = localStorage.getItem("pencilStrokeWidth");
  const localEraserStrokeWidth = localStorage.getItem("eraserStrokeWidth");

  // References and state for drawing
  const canvasRef = useRef(null);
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
  const [selectedTool, setSelectedTool] = useState("pointer");
  const [isErasing, setIsErasing] = useState(false);
  const [history, setHistory] = useState([]);
  const [originalImageData, setOriginalImageData] = useState(null);
  const [imageDimensions, setImageDimensions] = useState({
    width: analogDetails.width || 0,
    height: analogDetails.height || 0,
  });
  const [fitScale, setFitScale] = useState(1);
  const [prescriptionGeneratedModal, setPrescriptionGeneratedModal] =
    useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [showCursor, setShowCursor] = useState(false);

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

  // Compute a scaling factor (fitScale) so that the image fits within the viewport without scrolling.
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
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // Initial calculation
    return () => window.removeEventListener("resize", handleResize);
  }, [imageDimensions]);

  // Draw the image on the canvas using the computed fitScale.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (
      canvas &&
      imageDimensions.width > 0 &&
      imageDimensions.height > 0 &&
      imageUrl
    ) {
      canvas.width = imageDimensions.width * fitScale;
      canvas.height = imageDimensions.height * fitScale;
      const ctx = canvas.getContext("2d");
      ctx.willReadFrequently = true;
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
        }
      };
    }
  }, [fitScale, imageDimensions, imageUrl]);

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
  };

  const clearDrawing = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.willReadFrequently = true;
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
    }
  };

  const saveHistory = () => {
    try {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        setHistory((prev) => {
          const newHistory = [...prev, imageData];
          return newHistory;
        });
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

  const togglePointer = () => {
    setSelectedTool("pointer");
    setIsErasing(false);
  };

  const togglePencil = () => {
    setSelectedTool("pencil");
    setIsErasing(false);
    setStrokeWidth(pencilStrokeWidth);
  };

  const toggleEraser = () => {
    setSelectedTool("eraser");
    setIsErasing(true);
    setStrokeWidth(eraserStrokeWidth);
  };

  const erase = (x, y) => {
    const canvas = canvasRef.current;
    if (canvas && originalImageData) {
      const ctx = canvas.getContext("2d");
      const radius = eraserStrokeWidth / 2;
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
    if (selectedTool === "pointer") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let x, y;
    if (e.touches) {
      x = (e.touches[0].clientX - rect.left) * scaleX;
      y = (e.touches[0].clientY - rect.top) * scaleY;
    } else {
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
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let x, y;
    if (e.touches) {
      x = (e.touches[0].clientX - rect.left) * scaleX;
      y = (e.touches[0].clientY - rect.top) * scaleY;
    } else {
      x = (e.clientX - rect.left) * scaleX;
      y = (e.clientY - rect.top) * scaleY;
    }
    const ctx = canvas.getContext("2d");
    if (selectedTool === "eraser") {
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

  // Prevent pull-to-refresh behavior
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const preventDefault = (e) => {
        if (isDrawing) {
          e.preventDefault();
        }
      };
      canvas.addEventListener("touchstart", preventDefault, { passive: false });
      canvas.addEventListener("touchmove", preventDefault, { passive: false });
      return () => {
        canvas.removeEventListener("touchstart", preventDefault);
        canvas.removeEventListener("touchmove", preventDefault);
      };
    }
  }, [isDrawing]);

  useEffect(() => {
    const preventPullToRefresh = (e) => {
      if (e.touches.length === 1 && selectedTool !== "pointer") {
        // Only block vertical scrolling (Y-axis movement)
        if (
          Math.abs(e.touches[0].clientY - (e.touches[0].startY || 0)) >
          Math.abs(e.touches[0].clientX - (e.touches[0].startX || 0))
        ) {
          e.preventDefault();
        }
      }
    };

    const storeTouchStart = (e) => {
      if (e.touches.length === 1) {
        e.touches[0].startX = e.touches[0].clientX;
        e.touches[0].startY = e.touches[0].clientY;
      }
    };

    const canvas = document.getElementById("myCanvas"); // Replace with your canvas ID

    if (canvas) {
      canvas.addEventListener("touchstart", storeTouchStart, {
        passive: false,
      });
      canvas.addEventListener("touchmove", preventPullToRefresh, {
        passive: false,
      });
    }

    return () => {
      if (canvas) {
        canvas.removeEventListener("touchstart", storeTouchStart);
        canvas.removeEventListener("touchmove", preventPullToRefresh);
      }
    };
  }, [selectedTool]);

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
      className="canvas-tools-container"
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
        {/* Pointer Tool */}
        <Button
          type={selectedTool === "pointer" ? "primary" : "default"}
          size="large"
          onClick={togglePointer}
          disabled={!imageUrl}
        >
          <i className="fas fa-mouse-pointer"></i>
        </Button>

        {/* Pencil Tool */}
        <Button
          type={selectedTool === "pencil" ? "primary" : "default"}
          size="large"
          onClick={togglePencil}
          disabled={!imageUrl}
        >
          <i className="fas fa-pencil-alt"></i>
        </Button>

        {/* Eraser Tool */}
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

        {/* Stroke Width */}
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
          type="default"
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
          overflow: "hidden",
          marginLeft: "112px",
        }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setCursorPos({ x: e.clientX, y: e.clientY });
        }}
        onMouseEnter={() => setShowCursor(true)}
        onMouseLeave={() => setShowCursor(false)}
      >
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
              {/* Optionally, add other controls here */}
            </div>
            <canvas
              id="myCanvas"
              ref={canvasRef}
              width={imageDimensions.width * fitScale}
              height={imageDimensions.height * fitScale}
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
              }}
              className={
                selectedTool === "eraser"
                  ? "eraser-cursor"
                  : selectedTool === "pencil"
                  ? "pencil-cursor"
                  : ""
              }
            />
            {selectedTool !== "pointer" && (
              <div
                style={{
                  position: "absolute",
                  left: cursorPos.x - strokeWidth / 2,
                  top: cursorPos.y - strokeWidth / 2,
                  width: strokeWidth,
                  height: strokeWidth,
                  borderRadius: "50%",
                  border: `1px solid ${strokeColor}`,
                  pointerEvents: "none",
                  background: "#000",
                  opacity: "0.1",
                }}
                className="shadow-lg"
              />
            )}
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
