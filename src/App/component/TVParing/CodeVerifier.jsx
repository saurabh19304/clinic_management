import { useEffect, useRef, useState } from "react";
import { Button, Card, Typography, message } from "antd";
import Cookies from "js-cookie";
import { WSManager } from "../../services/wsManager";
import { getDeviceInfo } from "../../utils/deviceInfo";
import { WEB_SOCKET_URL } from "../../utils/apiConfig";
import OTPInput from "../UtilComponents/OTPInput";

const { Title, Paragraph } = Typography;

const WS_BASE = `${WEB_SOCKET_URL}/login-code/`;

const CodeVerifier = () => {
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
        }
        else if(data.error?.includes("Invalid")) {
          message.error("Verification failed: " + data.error);
          setIsVerifying(false);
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
        console.error(err);
      }
    );
  };

  useEffect(() => {
    connectWebSocket();

    return () => {
      wsRef.current?.close();
    };
  }, []);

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

  return (
    <Card className="max-w-md mx-auto mt-10 shadow-lg rounded-2xl">
      <Title level={4} className="text-center">Enter Code to Pair with TV</Title>

      {!verified ? (
        <>
          <div className="mb-6">
            <OTPInput
              length={6}
              value={code}
              onChange={setCode}
              onComplete={handleOTPComplete}
              size="large"
              autoFocus={true}
              className="justify-center"
            />
          </div>
          
          <Button
            type="primary"
            onClick={handleVerify}
            loading={isVerifying}
            disabled={code.length !== 6}
            block
            size="large"
          >
            Verify Code
          </Button>
          
          <p className="text-center mt-4 text-gray-600 text-sm">
            Current Device: {deviceInfo}
          </p>
        </>
      ) : (
        <Paragraph className="text-green-600 mt-4 text-center">
          ✅ Code verified and TV paired successfully!
        </Paragraph>
      )}
    </Card>
  );
};

export default CodeVerifier;