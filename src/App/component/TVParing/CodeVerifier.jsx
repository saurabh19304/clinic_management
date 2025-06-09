import { useEffect, useRef, useState } from "react";
import { Button, Card, Input, Typography, message } from "antd";
import Cookies from "js-cookie";  // 🔥 Add this
import { WSManager } from "../../services/wsManager";
import { getDeviceInfo } from "../../utils/deviceInfo";
import { WEB_SOCKET_URL } from "../../utils/apiConfig";

const { Title, Paragraph } = Typography;

const WS_BASE = `${WEB_SOCKET_URL}/login-code/`;

const CodeVerifier = () => {
  const wsRef = useRef(null);
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const deviceInfo = getDeviceInfo();

  useEffect(() => {
    const token = Cookies.get("token"); // 🍪 Get token from cookies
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
          ws.close();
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
        console.error(err);
      }
    );

    return () => {
      wsRef.current?.close();
    };
  }, []);

  const handleVerify = () => {
    if (!code || code.length !== 6) {
      message.warning("Enter a valid 6-digit code");
      return;
    }

    setIsVerifying(true);
    wsRef.current?.sendMessage({
      type: "VERIFY_CODE",
      device_info: deviceInfo,
      code,
    });
  };

  return (
    <Card className="max-w-md mx-auto mt-10 shadow-lg rounded-2xl">
      <Title level={4}>Enter Code to Pair with TV</Title>

      {!verified ? (
        <>
          <Input
            placeholder="Enter 6-digit code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="mb-3"
          />
          <Button
            type="primary"
            onClick={handleVerify}
            loading={isVerifying}
            disabled={!code || code.length !== 6}
          >
            Verify Code
          </Button>
          <p>Current Device: {deviceInfo}</p>
        </>
      ) : (
        <Paragraph className="text-green-600 mt-4">
          ✅ Code verified and TV paired successfully!
        </Paragraph>
      )}
    </Card>
  );
};

export default CodeVerifier;
