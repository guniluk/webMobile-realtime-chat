import Constants from 'expo-constants';

const getBackendUrl = () => {
  // Try to automatically detect the local dev host IP address
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return `http://${ip}:3000`;
  }
  // Fallback to localhost (iOS simulator default)
  return 'http://localhost:3000';
};

export const API_URL = getBackendUrl();
export const SOCKET_URL = getBackendUrl();
