import * as Haptics from 'expo-haptics';

export const DEFAULT_AVATAR_ASSET = require('../assets/avatar.png');

export const getAvatarSource = (profilePic?: string) => {
  if (profilePic && profilePic.trim() !== '') {
    return { uri: profilePic };
  }
  return DEFAULT_AVATAR_ASSET;
};

export const DEFAULT_AVATAR = '/avatar.png';

export const formatTimeAgo = (dateString?: string): string => {
  if (!dateString) return 'just before';
  const now = new Date();
  const past = new Date(dateString);
  const diffInSec = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (isNaN(diffInSec) || diffInSec < 60) return 'just before';
  const diffInMin = Math.floor(diffInSec / 60);
  if (diffInMin < 60) return `${diffInMin}mins`;
  const diffInHours = Math.floor(diffInMin / 60);
  if (diffInHours < 24) return `${diffInHours}h`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) return `${diffInDays}d`;
  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) return `${diffInMonths}m`;
  return `${Math.floor(diffInMonths / 12)}y`;
};

export const formatMessageTime = (createdAt?: string): string => {
  if (!createdAt) return '';
  const messageDate = new Date(createdAt);
  const now = new Date();
  const diffInMs = now.getTime() - messageDate.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays >= 1) {
    return `${diffInDays}d`;
  } else {
    return messageDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }
};

export type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

export const triggerHaptic = (type: HapticType = 'light'): void => {
  try {
    switch (type) {
      case 'medium':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'heavy':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case 'success':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'warning':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;
      case 'error':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
      case 'light':
      default:
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
    }
  } catch {
    // Haptics not available in some environments
  }
};
