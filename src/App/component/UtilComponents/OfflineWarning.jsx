import React, { useEffect, useState } from 'react';
import { notification } from 'antd';
import { WifiOutlined } from '@ant-design/icons';

const OfflineWarning = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowWarning(false);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const handleClick = () => {
      if (!isOnline) {
        setShowWarning(true);
        notification.warning({
          message: 'No Internet Connection',
          description: 'Please check your internet connection and try again.',
          placement: 'bottomRight',
          duration: 3,
          icon: <WifiOutlined style={{ color: '#faad14' }} />,
          style: {
            backgroundColor: '#fff7e6',
            borderLeft: '4px solid #faad14',
          },
        });
      }
    };

    // Add event listener for clicks
    document.addEventListener('click', handleClick);

    return () => {
      document.removeEventListener('click', handleClick);
    };
  }, [isOnline]);

  return null; // This component doesn't render anything in React
};

export default OfflineWarning;
