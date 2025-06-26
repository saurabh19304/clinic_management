import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Spin, Typography, message } from "antd";
import Cookies from "js-cookie";
import { WSManager } from "../../services/wsManager";
import { getDeviceInfo } from "../../utils/deviceInfo";
import { WEB_SOCKET_URL } from "../../utils/apiConfig";

const { Title, Paragraph } = Typography;

const WS_BASE = `${WEB_SOCKET_URL}/login-code/`;

const ScanRedirect = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const wsRef = useRef(null);
  const timeoutRef = useRef(null);
  const [status, setStatus] = useState("connecting"); // connecting, verifying, success, error
  const [errorMessage, setErrorMessage] = useState("");
  const hasTriedRef = useRef(false); // Prevent multiple attempts

  const deviceInfo = getDeviceInfo();

  useEffect(() => {
    // Prevent multiple execution
    if (hasTriedRef.current) return;
    
    const code = searchParams.get("code");
    
    if (!code) {
      setStatus("error");
      setErrorMessage("No code provided in URL");
      hasTriedRef.current = true;
      return;
    }

    if (code.length !== 6) {
      setStatus("error");
      setErrorMessage("Invalid code format. Code should be 6 digits.");
      hasTriedRef.current = true;
      return;
    }

    const token = Cookies.get("token");
    if (!token) {
      setStatus("error");
      setErrorMessage("Authentication required. Please login first.");
      hasTriedRef.current = true;
      return;
    }

    // Mark as attempted to prevent re-execution
    hasTriedRef.current = true;

    // Initialize WebSocket connection
    const ws = new WSManager(WS_BASE, token);
    wsRef.current = ws;

    setStatus("connecting");

    ws.connect(
      (data) => {
        console.log("WebSocket message received:", data);
        
        if (data.message?.includes("verified")) {
          // Clear timeout on success
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }
          
          setStatus("success");
          message.success("Code verified successfully! Redirecting...");
          
          // Redirect to manage-devices after 2 seconds
          setTimeout(() => {
            navigate("/manage-devices");
          }, 2000);
        } else if (data.error?.includes("Invalid")) {
          // Clear timeout on error
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }
          
          console.error("Verification failed:", data.error);
          setStatus("error");
          setErrorMessage("Verification failed: " + data.error);
          message.error("Verification failed: " + data.error);
          
          // Close websocket connection on error to prevent reconnection
          if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
          }
        }
      },
      () => {
        console.log("WebSocket connected");
        setStatus("verifying");
        
        // Set timeout for verification (30 seconds)
        timeoutRef.current = setTimeout(() => {
          if (wsRef.current) {
            setStatus("error");
            setErrorMessage("Verification timeout. Please try again.");
            message.error("Verification timeout. Please try again.");
            wsRef.current.close();
            wsRef.current = null;
          }
        }, 30000);
        
        // Send verification message automatically
        ws.sendMessage({
          type: "VERIFY_CODE",
          device_info: deviceInfo,
          code: code,
        });
      },
      () => {
        console.log("WebSocket closed");
      },
      (err) => {
        console.error("WebSocket error:", err);
        setStatus("error");
        setErrorMessage("Connection error: " + err.message);
        message.error("Connection error");
        
        // Close websocket connection on error to prevent reconnection
        if (wsRef.current) {
          wsRef.current.close();
          wsRef.current = null;
        }
      }
    );

    // Cleanup on unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []); // Remove dependencies to prevent re-execution

  const renderContent = () => {
    switch (status) {
      case "connecting":
        return (
          <>
            <Spin size="large" />
            <Title level={3} style={{ marginTop: 20 }}>
              Connecting...
            </Title>
            <Paragraph type="secondary">
              Establishing connection to verify your code
            </Paragraph>
          </>
        );
      
      case "verifying":
        return (
          <>
            <Spin size="large" />
            <Title level={3} style={{ marginTop: 20 }}>
              Verifying Code...
            </Title>
            <Paragraph type="secondary">
              Please wait while we verify your device code
            </Paragraph>
          </>
        );
      
      case "success":
        return (
          <>
            <div style={{ fontSize: "48px", color: "#52c41a", marginBottom: 20 }}>
              ✅
            </div>
            <Title level={3} style={{ color: "#52c41a" }}>
              Verification Successful!
            </Title>
            <Paragraph type="secondary">
              Your device has been successfully linked. Redirecting to manage devices...
            </Paragraph>
          </>
        );
      
      case "error":
        return (
          <>
            <div style={{ fontSize: "48px", color: "#ff4d4f", marginBottom: 20 }}>
              ❌
            </div>
            <Title level={3} style={{ color: "#ff4d4f" }}>
              Verification Failed
            </Title>
            <Paragraph type="secondary">
              {errorMessage}
            </Paragraph>
            <Paragraph type="secondary" style={{ marginTop: 20 }}>
              <a href="/manage-devices">Go to Manage Devices</a> to try again.
            </Paragraph>
          </>
        );
      
      default:
        return null;
    }
  };

  return (
    <div 
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        padding: "20px",
        textAlign: "center",
        backgroundColor: "#f5f5f5"
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "40px",
          borderRadius: "10px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
          maxWidth: "400px",
          width: "100%"
        }}
      >
        {renderContent()}
      </div>
    </div>
  );
};

export default ScanRedirect;