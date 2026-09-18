import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { Button, Spin, message, Tooltip, Slider } from 'antd';
import {
  DownloadOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  ReloadOutlined,
  MobileOutlined,
  TabletOutlined,
  PrinterOutlined,
  ShareAltOutlined,
} from '@ant-design/icons';
import { usePrescriptionCanvas } from '../../../../../shared/hooks/usePrescriptionCanvas';
import './index.css';

const PrescriptionCanvasView = ({
  doctor,
  patient,
  appointment_number,
  date,
  vitalSigns,
  symptoms,
  findings,
  observations,
  diagnosis,
  summary,
  prescription,
  medicalHistory,
  advice,
  instruction,
  revisit,
  tests,
  investigations,
  followupNote,
  clinicDetails,
  medicinalNote,
  language = 'en',
  translatedRx,
  onClose,
  onPrint,
}) => {
  const containerRef = useRef(null);
  const touchContainerRef = useRef(null);
  const [isMobileView, setIsMobileView] = useState(() => 
    typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [pinchDistance, setPinchDistance] = useState(null);
  
  const {
    canvasRef,
    renderPrescription,
    downloadImage,
    getImageData,
    scale,
    setScale,
    isRendering,
    renderError,
    layout,
  } = usePrescriptionCanvas();

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Touch handlers for pinch zoom
  const getDistance = useCallback((touch1, touch2) => {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }, []);

  const handleTouchStart = useCallback((e) => {
    if (e.touches.length === 2) {
      const distance = getDistance(e.touches[0], e.touches[1]);
      setPinchDistance(distance);
    }
  }, [getDistance]);

  const handleTouchMove = useCallback((e) => {
    if (e.touches.length === 2 && pinchDistance !== null) {
      e.preventDefault();
      const newDistance = getDistance(e.touches[0], e.touches[1]);
      const scaleFactor = newDistance / pinchDistance;
      // Use functional update to avoid stale closure
      setScale(prevScale => {
        const newScale = Math.max(0.5, Math.min(3, prevScale * scaleFactor));
        return newScale;
      });
      setPinchDistance(newDistance);
    }
  }, [pinchDistance, getDistance, setScale]);

  const handleTouchEnd = useCallback(() => {
    setPinchDistance(null);
  }, []);

  // Attach touch events with passive: false for proper pinch zoom
  useEffect(() => {
    const container = touchContainerRef.current;
    if (!container) return;

    // Store stable references to handlers
    const touchStartHandler = (e) => handleTouchStart(e);
    const touchMoveHandler = (e) => handleTouchMove(e);
    const touchEndHandler = (e) => handleTouchEnd(e);
    const touchCancelHandler = (e) => handleTouchEnd(e);

    container.addEventListener('touchstart', touchStartHandler, { passive: true });
    container.addEventListener('touchmove', touchMoveHandler, { passive: false });
    container.addEventListener('touchend', touchEndHandler, { passive: true });
    container.addEventListener('touchcancel', touchCancelHandler, { passive: true });

    return () => {
      container.removeEventListener('touchstart', touchStartHandler);
      container.removeEventListener('touchmove', touchMoveHandler);
      container.removeEventListener('touchend', touchEndHandler);
      container.removeEventListener('touchcancel', touchCancelHandler);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  // Deeply compare props to prevent new object references from triggering infinite loops
  const serializedData = useMemo(() => {
    try {
      return JSON.stringify({
        doctor,
        patient,
        appointment_number,
        date,
        vitalSigns,
        symptoms,
        findings,
        observations,
        diagnosis,
        summary,
        prescription,
        medicalHistory,
        advice,
        instruction,
        revisit,
        tests,
        investigations,
        followupNote,
        clinicDetails,
        medicinalNote,
        language,
        translatedRx,
      });
    } catch (e) {
      console.warn("Failed to stringify prescription data", e);
      return ""; // Fallback to stable string
    }
  }, [
    doctor, patient, appointment_number, date, vitalSigns, symptoms, findings, 
    observations, diagnosis, summary, prescription, medicalHistory, advice, instruction, revisit, 
    tests, investigations, followupNote, clinicDetails, medicinalNote, language, translatedRx
  ]);

  const prescriptionData = useMemo(() => {
    try {
      return JSON.parse(serializedData);
    } catch (e) {
      return {};
    }
  }, [serializedData]);

  // Render prescription when data changes
  useEffect(() => {
    renderPrescription(prescriptionData);
  }, [prescriptionData, renderPrescription]);



  const handleZoomIn = () => {
    setScale(prev => Math.min(3, prev + 0.25));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(0.5, prev - 0.25));
  };

  const handleResetZoom = () => {
    setScale(1);
  };

  const handleDownload = () => {
    const filename = `prescription_${patient?.first_name || 'patient'}_${date?.replace(/\//g, '-')}.png`;
    downloadImage(filename);
    message.success('Prescription downloaded successfully');
  };

  const handleShare = async () => {
    const imageData = getImageData();
    if (!imageData) {
      message.error('No image to share');
      return;
    }

    // Check if sharing is supported
    if (!navigator.share) {
      message.info('Sharing not supported on this device');
      return;
    }

    try {
      // Convert base64 to blob
      const response = await fetch(imageData);
      const blob = await response.blob();
      const file = new File([blob], 'prescription.png', { type: 'image/png' });

      // Check if file sharing is supported
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Medical Prescription',
          text: `Prescription for ${patient?.first_name || 'Patient'} - ${date}`,
          files: [file],
        });
      } else {
        // Fallback to text-only sharing
        await navigator.share({
          title: 'Medical Prescription',
          text: `Prescription for ${patient?.first_name || 'Patient'} - ${date}`,
        });
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        message.error('Failed to share');
      }
    }
  };

  const handlePrint = () => {
    const imageData = getImageData();
    if (!imageData) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      message.error('Please allow popups to print the prescription');
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Print Prescription</title>
          <style>
            body { margin: 0; display: flex; justify-content: center; align-items: center; }
            img { max-width: 100%; height: auto; }
          </style>
        </head>
        <body>
          <img src="${imageData}" onload="window.print(); window.addEventListener('afterprint', function() { window.close(); });" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="prescription-canvas-view" ref={containerRef}>
      {/* Toolbar */}
      <div className={`canvas-toolbar ${isMobileView ? 'mobile' : ''}`}>
        <div className="toolbar-left">
          <Tooltip title="Zoom Out">
            <Button
              icon={<ZoomOutOutlined />}
              onClick={handleZoomOut}
              disabled={scale <= 0.5}
            />
          </Tooltip>
          <span className="zoom-level">{Math.round(scale * 100)}%</span>
          <Tooltip title="Zoom In">
            <Button
              icon={<ZoomInOutlined />}
              onClick={handleZoomIn}
              disabled={scale >= 3}
            />
          </Tooltip>
          <Tooltip title="Reset Zoom">
            <Button icon={<ReloadOutlined />} onClick={handleResetZoom} />
          </Tooltip>
        </div>

        <div className="toolbar-center">
          {isMobileView ? <MobileOutlined /> : <TabletOutlined />}
          <span>{isMobileView ? 'Mobile View' : 'Tablet View'}</span>
        </div>

        <div className="toolbar-right">
          <Tooltip title="Download">
            <Button icon={<DownloadOutlined />} onClick={handleDownload} />
          </Tooltip>
          {isMobileView && (
            <Tooltip title="Share">
              <Button icon={<ShareAltOutlined />} onClick={handleShare} />
            </Tooltip>
          )}
          <Tooltip title="Print">
            <Button icon={<PrinterOutlined />} onClick={handlePrint} />
          </Tooltip>
        </div>
      </div>

      {/* Canvas Container */}
      <div
        ref={touchContainerRef}
        className="canvas-container"
        style={{
          touchAction: pinchDistance !== null ? 'none' : 'pan-y',
        }}
      >
        {isRendering && (
          <div className="rendering-overlay">
            <Spin size="large" tip="Rendering prescription..." />
          </div>
        )}
        
        {renderError && (
          <div className="error-overlay">
            <p>Failed to render prescription</p>
            <Button onClick={() => window.location.reload()}>Retry</Button>
          </div>
        )}

        <div
          className="canvas-wrapper"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
            transition: pinchDistance !== null ? 'none' : 'transform 0.2s ease',
          }}
        >
          <canvas
            ref={canvasRef}
            className="prescription-canvas"
            style={{
              width: layout.width,
              height: layout.height,
            }}
          />
        </div>
      </div>

      {/* Mobile zoom slider */}
      {isMobileView && (
        <div className="mobile-zoom-slider">
          <ZoomOutOutlined />
          <Slider
            min={50}
            max={300}
            value={scale * 100}
            onChange={(value) => setScale(value / 100)}
            tooltip={{ formatter: (v) => `${v}%` }}
          />
          <ZoomInOutlined />
        </div>
      )}

      {/* Instructions for mobile */}
      {isMobileView && (
        <div className="mobile-instructions">
          <p>👆 Pinch to zoom • 👆 Tap buttons to download/share</p>
        </div>
      )}
    </div>
  );
};

export default PrescriptionCanvasView;
