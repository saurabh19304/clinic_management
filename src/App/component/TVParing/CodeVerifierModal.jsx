import { useEffect, useRef, useState } from 'react';
import { Button, Modal, Typography, message } from 'antd';
import Cookies from 'js-cookie';
import { WSManager } from '../../services/wsManager';
import { getDeviceInfo } from '../../utils/deviceInfo';
import { WEB_SOCKET_URL } from '../../utils/apiConfig';
import OTPInput from '../UtilComponents/OTPInput';

const { Paragraph } = Typography;

const WS_BASE = `${WEB_SOCKET_URL}/login-code/`;

const CodeVerifierModal = ({
  open,
  onClose,
  onSuccess,
  onError,
  title = 'Enter Code to Pair with TV',
  width = 480,
  closable = true,
  maskClosable = false,
  destroyOnHidden = true,
}) => {
  const wsRef = useRef(null);
  const [code, setCode] = useState('');
  const [verified, setVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const deviceInfo = getDeviceInfo();

  // Connect WebSocket when modal opens
  useEffect(() => {
    if (open) {
      const token = Cookies.get('token');
      if (!token) {
        console.error('Token not found in cookies');
        onError?.('Token not found in cookies');
        return;
      }

      const ws = new WSManager(WS_BASE, token);
      wsRef.current = ws;

      ws.connect(
        (data) => {
          if (data.error) {
            if (data.error.includes('Invalid')) {
              console.error('Verification failed:', data.error);
              message.error({
                content: 'Verification failed: ' + data.error,
                key: 'err-data',
              });
              setIsVerifying(false);
              onError?.(data.error);
            } else if (data.error.includes('expired')) {
              console.error('Code expired:', data.error);
              message.error({
                content: 'Code expired, please try again',
                key: 'expired-data',
              });
              setIsVerifying(false);
              onError?.(data.error);
            } else {
              console.error('Verification error:', data.error);
              message.error({
                content: 'Verification error: ' + data.error,
                key: 'err-data',
              });
              setIsVerifying(false);
              onError?.(data.error);
            }
          } else if (data.message?.includes('verified')) {
            message.success({
              content: 'Code verified successfully',
              key: 'success-msg',
            });
            setVerified(true);
            setIsVerifying(false);
            onSuccess?.(code, data);

            // Auto-close modal after success
            setTimeout(() => {
              handleClose();
            }, 1500);
          }
        },
        () => {
          console.log('WebSocket connected');
        },
        () => {
          console.log('WebSocket closed');
        },
        (err) => {
          console.error('WebSocket error:', err);
          message.error({
            content: 'Connection error',
            key: 'conn-err',
          });
          setIsVerifying(false);
          onError?.(err);
        },
      );
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [open]);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setCode('');
      setVerified(false);
      setIsVerifying(false);
    }
  }, [open]);

  const handleOTPComplete = (otpValue) => {
    if (otpValue.length === 6) {
      setCode(otpValue);
      setIsVerifying(true);

      // Send verification message
      wsRef.current?.sendMessage({
        type: 'VERIFY_CODE',
        device_info: deviceInfo,
        code: otpValue,
      });
    }
  };

  const handleVerify = () => {
    if (!code || code.length !== 6) {
      message.warning('Enter a valid 6-digit code');
      return;
    }

    setIsVerifying(true);

    wsRef.current?.sendMessage({
      type: 'VERIFY_CODE',
      device_info: deviceInfo,
      code,
    });
  };

  const handleClose = () => {
    // Close WebSocket connection
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    // Reset state
    setCode('');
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
      destroyOnHidden={destroyOnHidden}
      footer={null}
      centered
      className='code-verifier-modal'
    >
      {!verified ? (
        <div className='text-center'>
          <div className='mb-6'>
            <OTPInput
              length={6}
              value={code}
              onChange={setCode}
              onComplete={handleOTPComplete}
              size='large'
              autoFocus={true}
              className='justify-center'
              disabled={isVerifying}
            />
          </div>

          <Button
            type='primary'
            onClick={handleVerify}
            loading={isVerifying}
            disabled={code.length !== 6}
            block
            size='large'
            className='mb-4'
          >
            {isVerifying ? 'Verifying...' : 'Verify Code'}
          </Button>

          <p className='text-gray-600 text-sm'>Current Device: {deviceInfo}</p>
        </div>
      ) : (
        <div className='text-center py-4'>
          <Paragraph className='text-green-600 text-lg mb-4'>
            ✅ Code verified and TV paired successfully!
          </Paragraph>
          <Button type='primary' onClick={handleClose} size='large'>
            Done
          </Button>
        </div>
      )}
    </Modal>
  );
};

export default CodeVerifierModal;
