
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
  Avatar,
  Card,
  Badge,
  Modal,
} from "antd";
import {
  PrinterOutlined,
  DeleteOutlined,
  UndoOutlined,
  UploadOutlined,
  UnorderedListOutlined,
  CameraOutlined,
  SwapOutlined,
  CloseCircleOutlined,
  CheckOutlined,
  RetweetOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { useData } from "../../../context/data-context";
import axios from "axios";
import PostPrescriptionGenerationModal from "../PrescriptionModel/PostPrescriptionGenerationModal";
import "./index.css";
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
    patientName,
    patientList,
  } = location.state || {};

  // Responsive State
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const localPencilStrokeWidth = localStorage.getItem("pencilStrokeWidth");
  const localEraserStrokeWidth = localStorage.getItem("eraserStrokeWidth");

  const canvasRef = useRef(null);
  const canvasContainerRef = useRef(null);

  // Camera refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [imageUrl, setImageUrl] = useState(analogImage || null);
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [baseStrokeWidth, setBaseStrokeWidth] = useState(
    localPencilStrokeWidth ? Number(localPencilStrokeWidth) : 1
  );
  const [strokeWidth, setStrokeWidth] = useState(
    localPencilStrokeWidth ? Number(localPencilStrokeWidth) : 1
  );
  const [pencilStrokeWidth, setPencilStrokeWidth] = useState(
    localPencilStrokeWidth ? Number(localPencilStrokeWidth) : 1
  );
  const [eraserStrokeWidth, setEraserStrokeWidth] = useState(
    localEraserStrokeWidth ? Number(localEraserStrokeWidth) : 15
  );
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

  // Camera State
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [facingMode, setFacingMode] = useState('environment');

  // Pinch zoom state
  const [isPinching, setIsPinching] = useState(false);
  const [initialPinchDistance, setInitialPinchDistance] = useState(null);
  const [initialZoomScale, setInitialZoomScale] = useState(1);
  const [pinchCenter, setPinchCenter] = useState({ x: 0, y: 0 });
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });
  const lastTouchRef = useRef({ count: 0, points: [] });

  const [isDigitizing, setIsDigitizing] = useState(false);

  const digitizeCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      message.error("Canvas not found.");
      return;
    }

    setIsDigitizing(true);
    const base64Image = canvas.toDataURL("image/png");

    axios
      .post("/apiV1/canvas-to-text/", { image_base64: base64Image })
      .then((res) => {
        message.success(res.data?.message || "Text extracted successfully");
        const extractedText = res.data?.extracted_text;
        
        navigate("/prescription", {
          state: {
             ...location.state,
             extracted_text: extractedText
          }
        });
      })
      .catch((err) => {
        message.error(err?.response?.data?.message || "Failed to convert text");
      })
      .finally(() => {
        setIsDigitizing(false);
      });
  };

  const dataValue = useData();
  const { selectedDoctor } = dataValue?.dataState;

  // Handle Window Resize for Responsiveness
  useEffect(() => {
    const handleResize = () => {
      const mobileView = window.innerWidth < 768;
      setIsMobile(mobileView);
      setDpr(window.devicePixelRatio || 1);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // --- Camera Functions ---
  const startCamera = async () => {
    try {
      const constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      message.error("Unable to access camera. Please check permissions.");
      setIsCameraModalOpen(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const openCameraModal = () => {
    setCapturedImage(null);
    setIsCameraModalOpen(true);
    setTimeout(startCamera, 100);
  };

  const closeCameraModal = () => {
    stopCamera();
    setCapturedImage(null);
    setIsCameraModalOpen(false);
  };

  const switchCamera = () => {
    const newMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(newMode);
    stopCamera();
    setTimeout(startCamera, 100);
  };

  const takePicture = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      message.error("Camera not ready. Please try again.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");

    if (facingMode === 'user') {
       ctx.translate(canvas.width, 0);
       ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/png");
    setCapturedImage(dataUrl);
  };

  const handleConfirmPicture = () => {
    if (!capturedImage) return;

    const img = new Image();
    img.onload = () => {
      setImageUrl(capturedImage);
      setImageDimensions({ width: img.width, height: img.height });
      setZoomScale(1);
      setCanvasOffset({ x: 0, y: 0 });

      message.success("Image captured successfully!");
      closeCameraModal();
    };
    img.src = capturedImage;
  };

  const handleRetakePicture = () => {
    setCapturedImage(null);
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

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
    return false;
  };

  // Compute a scaling factor (fitScale) dynamically based on layout
  useEffect(() => {
    const calculateFitScale = () => {
      if (imageDimensions.width && imageDimensions.height) {
        // Desktop: Sidebar width ~96px. Mobile: Bottom bar height ~70px.
        const leftToolbarWidth = isMobile ? 0 : 96; 
        const bottomToolbarHeight = isMobile ? 70 : 0;
        
        // Header height approx
        const headerHeight = 80; 

        const availableWidth = window.innerWidth - leftToolbarWidth - 20;
        const availableHeight = window.innerHeight - headerHeight - bottomToolbarHeight - 20;

        const scale = Math.min(
          availableWidth / imageDimensions.width,
          availableHeight / imageDimensions.height,
          1
        );
        setFitScale(scale);
        setDpr(window.devicePixelRatio || 1);
      }
    };

    // Recalculate on resize, image load, or mobile/desktop switch
    calculateFitScale();
    window.addEventListener("resize", calculateFitScale);
    return () => window.removeEventListener("resize", calculateFitScale);
  }, [imageDimensions, isMobile]);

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

      canvas.width = scaledWidth * dpr;
      canvas.height = scaledHeight * dpr;

      canvas.style.width = `${scaledWidth}px`;
      canvas.style.height = `${scaledHeight}px`;

      const ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);

      ctx.willReadFrequently = true;
      const img = new Image();

      if (imageUrl.startsWith('data:')) {
        img.src = imageUrl;
      } else {
        img.crossOrigin = "use-credentials";
        img.src = imageUrl + `?date=${getTimestamp()}`;
      }

      img.onload = () => {
        try {
          ctx.clearRect(0, 0, scaledWidth, scaledHeight);
          ctx.drawImage(img, 0, 0, scaledWidth, scaledHeight);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          setOriginalImageData(imageData);
          saveHistory();
        } catch (error) {
          console.error("Error: The image cannot be edited due to CORS restrictions.");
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
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

      if (imageUrl) {
        const img = new Image();
        if (imageUrl.startsWith('data:')) {
          img.src = imageUrl;
        } else {
          img.crossOrigin = "use-credentials";
          img.src = imageUrl + `?date=${getTimestamp()}`;
        }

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

  const adjustStrokeWidthForZoom = (baseWidth) => {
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
    setBaseEraserStrokeWidth(eraserStrokeWidth);
    setStrokeWidth(adjustStrokeWidthForZoom(eraserStrokeWidth));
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

  const getTouchDistance = (touch1, touch2) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const getTouchCenter = (touch1, touch2) => {
    return {
      x: (touch1.clientX + touch2.clientX) / 2,
      y: (touch1.clientY + touch2.clientY) / 2,
    };
  };

  const handleTouchStart = (e) => {
    e.preventDefault();

    if (e.touches.length === 2) {
      setIsPinching(true);
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = getTouchDistance(touch1, touch2);
      const center = getTouchCenter(touch1, touch2);

      setInitialPinchDistance(distance);
      setInitialZoomScale(zoomScale);
      setPinchCenter(center);

      lastTouchRef.current = {
        count: 2,
        points: [
          { x: touch1.clientX, y: touch1.clientY },
          { x: touch2.clientX, y: touch2.clientY }
        ]
      };

      if (isDrawing) {
        setIsDrawing(false);
        saveHistory();
      }
    } else if (e.touches.length === 1) {
      lastTouchRef.current = {
        count: 1,
        points: [{ x: e.touches[0].clientX, y: e.touches[0].clientY }]
      };

      if (selectedTool !== "pointer") {
        startDrawing(e);
      }
    }
  };

  const handleTouchMove = (e) => {
    e.preventDefault();

    if (e.touches.length === 2 && lastTouchRef.current.count === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const currentDistance = getTouchDistance(touch1, touch2);
      const center = getTouchCenter(touch1, touch2);

      if (initialPinchDistance && initialPinchDistance > 0) {
        const scaleFactor = currentDistance / initialPinchDistance;
        const newZoomScale = Math.max(0.3, Math.min(3, initialZoomScale * scaleFactor));

        const canvasContainer = canvasContainerRef.current;
        const containerRect = canvasContainer.getBoundingClientRect();

        const offsetX = canvasOffset.x + (pinchCenter.x - center.x) / zoomScale;
        const offsetY = canvasOffset.y + (pinchCenter.y - center.y) / zoomScale;

        setZoomScale(newZoomScale);
        setPinchCenter(center);
        setCanvasOffset({ x: offsetX, y: offsetY });

        if (baseStrokeWidth) {
          setStrokeWidth(adjustStrokeWidthForZoom(baseStrokeWidth));
        }
      }

      if (isDrawing) {
        setIsDrawing(false);
        saveHistory();
      }
    } else if (e.touches.length === 1 && !isPinching) {
      if (isDrawing && selectedTool !== "pointer") {
        draw(e);
      }
    }
  };

  const handleTouchEnd = (e) => {
    e.preventDefault();

    if (isPinching && e.touches.length < 2) {
      setIsPinching(false);
      setInitialPinchDistance(null);
      setInitialZoomScale(zoomScale);
    }

    lastTouchRef.current = {
      count: e.touches.length,
      points: Array.from(e.touches).map(touch => ({
        x: touch.clientX,
        y: touch.clientY
      }))
    };

    if (isDrawing) {
      stopDrawing(e);
    }
  };

  const getCanvasCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY, pressure = 0.5;

    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
      if (e.touches[0].force !== undefined) {
        pressure = Math.max(0.1, e.touches[0].force);
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
      if (e.pressure !== undefined) {
        pressure = Math.max(0.1, e.pressure);
      }
    }

    const scaleDisplayX = (clientX - rect.left) / zoomScale;
    const scaleDisplayY = (clientY - rect.top) / zoomScale;

    const x = (scaleDisplayX - canvasOffset.x) * (canvas.width / (rect.width / zoomScale)) / dpr;
    const y = (scaleDisplayY - canvasOffset.y) * (canvas.height / (rect.height / zoomScale)) / dpr;

    return { x, y, pressure };
  };

  const startDrawing = (e) => {
    if (selectedTool === "pointer" || isPinching) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const { x, y, pressure } = getCanvasCoordinates(e);

    const ctx = canvas.getContext("2d");
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = strokeColor;

    const zoomAdjustedWidth = strokeWidth;
    const pressureAdjustedWidth = zoomAdjustedWidth * (0.5 + pressure * 1.5);
    ctx.lineWidth = pressureAdjustedWidth;

    updateCursorPosition(e);
  };

  const draw = (e) => {
    if (!isDrawing || isPinching) return;

    if (selectedTool === "pointer") return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const { x, y, pressure } = getCanvasCoordinates(e);

    const alignedX = x;
    const alignedY = y;

    const ctx = canvas.getContext("2d");

    const zoomAdjustedWidth = strokeWidth;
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
    if (!canvas) {
      message.error("Canvas not found.");
      return Promise.reject("Canvas not found");
    }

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
            const adjustedWidth = adjustStrokeWidthForZoom(value);
            setStrokeWidth(adjustedWidth);
            localStorage.setItem("eraserStrokeWidth", value);
          } else {
            setPencilStrokeWidth(value);
            setBaseStrokeWidth(value);
            const adjustedWidth = adjustStrokeWidthForZoom(value);
            setStrokeWidth(adjustedWidth);
            localStorage.setItem("pencilStrokeWidth", value);
          }
        }}
      />
    </div>
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      document.body.style.overflow = selectedTool === "pointer" ? 'auto' : 'hidden';
      document.documentElement.style.overflow = selectedTool === "pointer" ? 'auto' : 'hidden';

      const preventDefault = (e) => {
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

  // --- Styles for Responsive Layout ---
  
  // Desktop Sidebar Styles
  const sidebarStyle = {
    width: "80px",
    backgroundColor: "#f9f9f9",
    padding: "16px",
    borderRadius: "8px",
    marginRight: "16px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
    border: "1px solid #e0dede",
    zIndex: 10,
    flexShrink: 0,
    height: isMobile ? "auto" : "calc(100vh - 120px)", // Adjust height based on view
    overflowY: "auto",
  };

  // Mobile Bottom Bar Styles
  const mobileBottomBarStyle = {
    position: "fixed",
    bottom: 0,
    left: 0,
    width: "100%",
    height: "70px",
    backgroundColor: "#f9f9f9",
    borderTop: "1px solid #e0dede",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start", // Align items to start to allow scrolling
    padding: "0 10px",
    gap: "15px",
    zIndex: 1000,
    overflowX: "auto", // Allow horizontal scroll
    overflowY: "hidden",
    // Hide scrollbar
    scrollbarWidth: "none", 
    msOverflowStyle: "none",
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        height: "calc(100vh - 50px)", // Full viewport height adjustment
        padding: isMobile ? "0" : "10px",
        overflow: "hidden",
        position: "relative",
      }}
      className="canvas-tools-container"
    >
      {/* --- DESKTOP SIDEBAR --- */}
      {!isMobile && (
        <div style={sidebarStyle} className="left-toolbar">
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
             <Button
              shape="circle"
              style={{ backgroundColor: "#0571d3", width: "32px", height: "32px", border: "none" }}
              onClick={() => { setStrokeColor("#0571d3"); setSelectedTool("pencil"); }}
            />
            <Button
              shape="circle"
              style={{ backgroundColor: "#e7191f", width: "32px", height: "32px", border: "none" }}
              onClick={() => { setStrokeColor("#e7191f"); setSelectedTool("pencil"); }}
            />
            <ColorPicker
              value={strokeColor}
              onChange={(color) => { setStrokeColor(color.toHexString()); setSelectedTool("pencil"); }}
              style={{ width: '32px', height: '32px' }}
            />
          </div>

          <Popover content={strokeWidthMenu} trigger="click" placement="right">
            <Button size="large" type="default" icon={<i className="fas fa-sliders-h"></i>} disabled={!imageUrl} />
          </Popover>

          <Button size="large" icon={<UndoOutlined />} onClick={undo} disabled={!imageUrl || history.length < 1} />

          <Button type="default" size="large" icon={<DeleteOutlined />} onClick={clearDrawing} disabled={!imageUrl} />

          <Button type="default" size="large" icon={<CameraOutlined />} onClick={openCameraModal} />

          <Button type="default" size="large" icon={<PrinterOutlined />} onClick={printCanvas} disabled={!imageUrl} />

          <Tooltip title="Convert Handwriting to Text">
            <Button
              type="primary"
              size="large"
              icon={<FileTextOutlined />}
              onClick={digitizeCanvas}
              loading={isDigitizing}
              disabled={!imageUrl || isDigitizing}
              style={{ backgroundColor: "#28a745", borderColor: "#28a745" }}
            />
          </Tooltip>
          
          <Button 
            type="primary" 
            icon={<UnorderedListOutlined />} 
            onClick={() => setIsDrawerVisible(true)} 
            style={{ marginTop: 'auto' }}
          />
        </div>
      )}

      {/* --- MAIN CONTENT AREA (Canvas) --- */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>
        
        {/* Header */}
        <div style={{ 
            display: "flex", 
            justifyContent: isMobile ? "center" : "space-between", 
            alignItems: "center", 
            padding: isMobile ? "10px" : "10px 20px",
            borderBottom: "1px solid #eee",
            backgroundColor: "#fff",
            zIndex: 5
          }}
        >
          <p className="th-fw-500 th-20 m-0" style={{ fontSize: isMobile ? "16px" : "20px", textAlign: "center" }}>
            {isMobile ? `${patientName.split(' ')[0]}` : `Prescription for : ${patientName}`}
          </p>
          
          <div style={{ 
              display: "flex", 
              justifyContent: "center", 
              alignItems: "center", 
              gap: 10, 
              background: "white",
              position: isMobile ? "absolute" : "static",
              right: isMobile ? "10px" : "auto"
            }}
          >
            {!isMobile && (
               <Tooltip title="Zoom Out">
                <Button onClick={() => {
                  const newZoomScale = Math.max(zoomScale - 0.1, 0.3);
                  setZoomScale(newZoomScale);
                  if (baseStrokeWidth) setStrokeWidth(baseStrokeWidth / newZoomScale);
                }} disabled={zoomScale <= 0.3}>➖</Button>
              </Tooltip>
            )}
            <span style={{ fontSize: "12px", minWidth: "30px", textAlign: "center" }}>{Math.round(zoomScale * 100)}%</span>
            {!isMobile && (
              <Tooltip title="Zoom In">
                <Button onClick={() => {
                  const newZoomScale = Math.min(zoomScale + 0.1, 3);
                  setZoomScale(newZoomScale);
                  if (baseStrokeWidth) setStrokeWidth(baseStrokeWidth / newZoomScale);
                }} disabled={zoomScale >= 3}>➕</Button>
              </Tooltip>
            )}
          </div>
        </div>

        {/* Canvas Container */}
        <div
          ref={canvasContainerRef}
          className="canvas-container"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            width: "100%",
            overflow: selectedTool === "pointer" ? "auto" : "hidden",
            position: "relative",
            backgroundColor: "#f0f2f5",
            marginBottom: isMobile ? "70px" : "0", // Space for bottom bar on mobile
            padding: isMobile ? "10px" : "20px",
            alignItems: "center", // Center canvas horizontally
            justifyContent: "center" // Center canvas vertically
          }}
          onMouseMove={(e) => { updateCursorPosition(e); setShowCursor(true); }}
          onMouseEnter={() => setShowCursor(true)}
          onMouseLeave={() => setShowCursor(false)}
        >
          {imageUrl ? (
            <>
              <div
                style={{
                  transform: `scale(${zoomScale})`,
                  transformOrigin: "center center",
                  width: scaledCanvasWidth,
                  height: scaledCanvasHeight,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  backgroundColor: "#fff"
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
                    display: "block",
                    cursor: selectedTool === "pointer" ? "grab" : "none",
                    touchAction: selectedTool === "pointer" ? "auto" : "none",
                  }}
                />
              </div>
              <CustomCursor />
            </>
          ) : (
            <div style={{ width: "100%", maxWidth: "500px", padding: "20px" }}>
              <Dragger accept="image/*" beforeUpload={handleImageUpload} showUploadList={false}>
                <p className="ant-upload-drag-icon"><UploadOutlined style={{ fontSize: 48, color: "#1890ff" }} /></p>
                <p className="ant-upload-text" style={{ fontSize: isMobile ? "16px" : "18px" }}>Click or drag image to upload</p>
                <p className="ant-upload-hint">Or use the camera button below</p>
              </Dragger>
            </div>
          )}
        </div>
      </div>

      {/* --- MOBILE BOTTOM TOOLBAR --- */}
      {isMobile && (
        <div style={mobileBottomBarStyle}>
          {/* Tool Buttons */}
          <Button
            type={selectedTool === "pointer" ? "primary" : "default"}
            size="large"
            onClick={togglePointer}
            disabled={!imageUrl}
            style={{ flexShrink: 0 }}
          >
            <i className="fas fa-mouse-pointer"></i>
          </Button>

          <Button
            type={selectedTool === "pencil" ? "primary" : "default"}
            size="large"
            onClick={togglePencil}
            disabled={!imageUrl}
            style={{ flexShrink: 0 }}
          >
            <i className="fas fa-pencil-alt"></i>
          </Button>

          <Button
            type={selectedTool === "eraser" ? "primary" : "default"}
            size="large"
            onClick={toggleEraser}
            disabled={!imageUrl}
            style={{ flexShrink: 0 }}
          >
            <i className="fas fa-eraser"></i>
          </Button>

          {/* Colors (Compact) */}
          <div style={{ display: 'flex', gap: '5px', flexShrink: 0 }}>
             <Button
              size="small"
              style={{ backgroundColor: "#0571d3", width: "24px", height: "24px", border: "none", padding: 0 }}
              onClick={() => { setStrokeColor("#0571d3"); setSelectedTool("pencil"); }}
            />
            <Button
              size="small"
              style={{ backgroundColor: "#e7191f", width: "24px", height: "24px", border: "none", padding: 0 }}
              onClick={() => { setStrokeColor("#e7191f"); setSelectedTool("pencil"); }}
            />
            <ColorPicker
              value={strokeColor}
              onChange={(color) => { setStrokeColor(color.toHexString()); setSelectedTool("pencil"); }}
              style={{ width: '24px', height: '24px', border: 'none', padding: 0 }}
            />
          </div>

          {/* Actions */}
          <Popover content={strokeWidthMenu} trigger="click" placement="top">
            <Button size="large" icon={<i className="fas fa-sliders-h"></i>} disabled={!imageUrl} style={{ flexShrink: 0 }} />
          </Popover>

          <Button size="large" icon={<UndoOutlined />} onClick={undo} disabled={!imageUrl || history.length < 1} style={{ flexShrink: 0 }} />
          <Button size="large" icon={<DeleteOutlined />} onClick={clearDrawing} disabled={!imageUrl} style={{ flexShrink: 0 }} />
          
          {/* Camera & Print */}
          <Button size="large" icon={<CameraOutlined />} onClick={openCameraModal} style={{ flexShrink: 0 }} />
          <Button size="large" icon={<PrinterOutlined />} onClick={printCanvas} disabled={!imageUrl} style={{ flexShrink: 0 }} />
          
          {/* Digitize Handwriting to Text */}
          <Button
            type="primary"
            size="large"
            icon={<FileTextOutlined />}
            onClick={digitizeCanvas}
            loading={isDigitizing}
            disabled={!imageUrl || isDigitizing}
            style={{ flexShrink: 0, backgroundColor: "#28a745", borderColor: "#28a745" }}
          />
          
          {/* Patient List Toggle (Unified in toolbar) */}
          <Button 
            type="primary" 
            icon={<UnorderedListOutlined />} 
            onClick={() => setIsDrawerVisible(true)}
            style={{ marginLeft: "auto", flexShrink: 0 }}
          />
        </div>
      )}

      {/* Camera Modal */}
      <Modal
        title="Capture Prescription"
        open={isCameraModalOpen}
        onCancel={closeCameraModal}
        footer={null}
        width="90%"
        style={{ top: 20 }}
        bodyStyle={{ padding: 0, background: '#000', position: 'relative' }}
        centered
      >
        <div style={{ position: 'relative', width: '100%', height: '60vh', background: '#000' }}>
          {capturedImage ? (
            <img 
              src={capturedImage} 
              alt="Capture Preview" 
              style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
            />
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            ></video>
          )}

          <div 
            style={{
              position: 'absolute',
              bottom: 20,
              left: 0,
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 20,
              zIndex: 10,
            }}
          >
            {!capturedImage ? (
              <>
                <Button 
                  icon={<SwapOutlined />} 
                  shape="circle" 
                  size="large"
                  onClick={switchCamera}
                  style={{ backgroundColor: 'rgba(255,255,255,0.3)', border: 'none', color: 'white' }}
                />
                <Button 
                  type="primary"
                  shape="circle"
                  size="large"
                  onClick={takePicture}
                  style={{
                    width: 70,
                    height: 70,
                    backgroundColor: 'white',
                    color: '#000',
                    border: '4px solid rgba(255,255,255,0.5)'
                  }}
                >
                  <CameraOutlined style={{ fontSize: '24px' }} />
                </Button>
                <Button 
                  icon={<CloseCircleOutlined />} 
                  shape="circle" 
                  size="large"
                  onClick={closeCameraModal}
                  style={{ backgroundColor: 'rgba(255,255,255,0.3)', border: 'none', color: 'white' }}
                />
              </>
            ) : (
              <>
                <Button 
                  type="default"
                  shape="circle"
                  size="large"
                  onClick={handleRetakePicture}
                  style={{
                    width: 60,
                    height: 60,
                    backgroundColor: 'white',
                    color: '#000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <RetweetOutlined style={{ fontSize: '20px' }} />
                </Button>
                <Button 
                  type="primary"
                  shape="circle"
                  size="large"
                  onClick={handleConfirmPicture}
                  style={{
                    width: 70,
                    height: 70,
                    backgroundColor: '#52c41a',
                    color: 'white',
                    border: '4px solid rgba(255,255,255,0.5)'
                  }}
                >
                  <CheckOutlined style={{ fontSize: '24px' }} />
                </Button>
              </>
            )}
          </div>
        </div>
      </Modal>

      <PostPrescriptionGenerationModal
        open={prescriptionGeneratedModal}
        handleNavigatePostCompletion={handleNavigatePostCompletion}
      />

      <Drawer
        title={
          <div className="d-flex align-items-center" style={{ gap: 10 }}>
            <div>Patient List</div>
            <Badge count={patientList ? patientList.length : 0} />
          </div>
        }
        placement={isMobile ? "bottom" : "right"}
        onClose={() => setIsDrawerVisible(false)}
        open={isDrawerVisible}
        height={isMobile ? "60vh" : undefined}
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
                  <Card hoverable styles={{ body:{ padding: "15px 10px" }}}>
                    <Meta
                      style={{ alignItems: "center" }}
                      avatar={
                        <Avatar size={40} style={{ backgroundColor: "#87d068" }}>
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
