import { useEffect, useRef, useState } from "react";
import { Button, Modal, Typography, message } from "antd";
import Cookies from "js-cookie";
import { WSManager } from "../../services/wsManager";
import { getDeviceInfo } from "../../utils/deviceInfo";
import { WEB_SOCKET_URL } from "../../utils/apiConfig";
import OTPInput from "../UtilComponents/OTPInput";

const { Title, Paragraph } = Typography;

const WS_BASE = `${WEB_SOCKET_URL}/login-code/`;

const CodeVerifierModal = ({ 
  open, 
  onClose, 
  onSuccess,
  onError,
  title = "Enter Code to Pair with TV",
  width = 480,
  closable = true,
  maskClosable = false,
  destroyOnClose = true
}) => {
  const wsRef = useRef(null);
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const deviceInfo = getDeviceInfo();

  // Function to reconnect WebSocket when needed
  const connectWebSocket = () => {
    const token = Cookies.get("token");
    if (!token) {
      message.error("Token not found in cookies");
      onError?.("Token not found in cookies");
      return;
    }

    const ws = new WSManager(WS_BASE, token);
    wsRef.current = ws;

    ws.connect(
      (data) => {
        if (data.message?.includes("verified")) {
          message.success("Code verified successfully");
          setVerified(true);
          setIsVerifying(false);
          ws.close();
          
          // Call success callback
          onSuccess?.(code, data);
          
          // Auto-close modal after success (optional)
          setTimeout(() => {
            handleClose();
          }, 1500);
        }
        else if(data.error?.includes("Invalid")) {
          message.error("Verification failed: " + data.error);
          setIsVerifying(false);
          onError?.(data.error);
          // Don't close WebSocket here, keep it open for retry
        }
      },
      () => {
        console.log("WebSocket connected");
      },
      () => {
        console.log("WebSocket closed");
      },
      (err) => {
        message.error("WebSocket error");
        setIsVerifying(false);
        onError?.(err);
        console.error(err);
      }
    );
  };

  // Connect WebSocket when modal opens
  useEffect(() => {
    if (open) {
      connectWebSocket();
    }

    return () => {
      wsRef.current?.close();
    };
  }, [open]);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (open) {
      setCode("");
      setVerified(false);
      setIsVerifying(false);
    }
  }, [open]);

  const handleVerify = () => {
    if (!code || code.length !== 6) {
      message.warning("Enter a valid 6-digit code");
      return;
    }

    // If WebSocket is closed, reconnect
    if (!wsRef.current?.ws || wsRef.current.ws.readyState !== WebSocket.OPEN) {
      connectWebSocket();
      // Wait a bit for connection to establish
      setTimeout(() => {
        wsRef.current?.sendMessage({
          type: "VERIFY_CODE",
          device_info: deviceInfo,
          code,
        });
      }, 500);
    } else {
      wsRef.current.sendMessage({
        type: "VERIFY_CODE",
        device_info: deviceInfo,
        code,
      });
    }

    setIsVerifying(true);
  };

  const handleOTPComplete = (otpValue) => {
    // Auto-verify when OTP is complete
    if (otpValue.length === 6) {
      setCode(otpValue);
      // Small delay to ensure state is updated
      setTimeout(() => {
        handleVerify();
      }, 100);
    }
  };

  const handleClose = () => {
    // Close WebSocket connection
    wsRef.current?.close();
    
    // Reset state
    setCode("");
    setVerified(false);
    setIsVerifying(false);
    
    // Call parent close handler
    onClose?.();
  };

  const handleCancel = () => {
    if (!isVerifying) {
      handleClose();
    }
  };

  return (
    <Modal
      title={title}
      open={open}
      onCancel={handleCancel}
      width={width}
      closable={closable && !isVerifying}
      maskClosable={maskClosable && !isVerifying}
      destroyOnClose={destroyOnClose}
      footer={null}
      centered
      className="code-verifier-modal"
    >
      {!verified ? (
        <div className="text-center">
          <div className="mb-6">
            <OTPInput
              length={6}
              value={code}
              onChange={setCode}
              onComplete={handleOTPComplete}
              size="large"
              autoFocus={true}
              className="justify-center"
              disabled={isVerifying}
            />
          </div>
          
          <Button
            type="primary"
            onClick={handleVerify}
            loading={isVerifying}
            disabled={code.length !== 6}
            block
            size="large"
            className="mb-4"
          >
            {isVerifying ? "Verifying..." : "Verify Code"}
          </Button>
          
          <p className="text-gray-600 text-sm">
            Current Device: {deviceInfo}
          </p>
        </div>
      ) : (
        <div className="text-center py-4">
          <Paragraph className="text-green-600 text-lg mb-4">
            ✅ Code verified and TV paired successfully!
          </Paragraph>
          <Button 
            type="primary" 
            onClick={handleClose}
            size="large"
          >
            Done
          </Button>
        </div>
      )}
    </Modal>
  );
};

export default CodeVerifierModal;