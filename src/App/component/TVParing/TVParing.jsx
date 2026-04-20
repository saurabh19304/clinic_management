import { useEffect, useRef, useState } from 'react';
import { Card, Typography, message } from 'antd';
import { WSManager } from '../../services/wsManager';
import { getDeviceInfo } from '../../utils/deviceInfo';
import { WEB_SOCKET_URL } from '../../utils/apiConfig';

const { Title, Paragraph } = Typography;

const WS_URL = `${WEB_SOCKET_URL}/login-code/`;

const TVPairing = () => {
  const wsRef = useRef(null);
  const [code, setCode] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);

  const deviceInfo = getDeviceInfo();

  useEffect(() => {
    const ws = new WSManager(WS_URL);
    wsRef.current = ws;

    ws.connect(
      (data) => {
        if (data.code) {
          setCode(data.code);
          setExpiresAt(new Date(data.expires_at * 1000).toLocaleTimeString());
          message.success('Code generated');
        }

        if (data.token) {
          message.success('Code verified successfully');

          // Store token if needed
          localStorage.setItem('token', data.token);

          // Close WebSocket
          ws.close();
        }
      },
      () => {
        // On open → Generate code
        ws.sendMessage({
          type: 'GENERATE_CODE',
          device_name: 'Macbook',
          device_os: 'Mac 15.5 Sonoma',
          device_location: 'India',
        });
      },
      () => {
        console.log('WebSocket gracefully closed');
      },
      (err) => {
        message.error({
          content: 'WebSocket error occurred',
          key: 'err-msg',
        });
      },
    );

    return () => {
      wsRef.current?.close();
    };
  }, []);

  return (
    <Card className='max-w-md mx-auto mt-10 shadow-lg rounded-2xl'>
      <Title level={3}>TV Pairing Code</Title>
      {code ? (
        <>
          <Paragraph className='text-3xl text-blue-600'>{code}</Paragraph>
          <Paragraph type='secondary'>Expires at: {expiresAt}</Paragraph>
          <Paragraph>{deviceInfo}</Paragraph>
        </>
      ) : (
        <Paragraph>Generating code...</Paragraph>
      )}
    </Card>
  );
};

export default TVPairing;
