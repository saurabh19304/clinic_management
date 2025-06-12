export const getDeviceInfo = () => {
  return `ReactApp-${navigator.userAgent}-${Math.random().toString(36).substring(2, 8)}`;
};
