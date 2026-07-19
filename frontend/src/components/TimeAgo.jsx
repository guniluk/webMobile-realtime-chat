import { Text } from '@chakra-ui/react';

const formatTimeAgo = (dateInput) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) {
    return 'Just now';
  }

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h`;
  }

  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days}d`;
  }

  // Fallback to local date string when more than 7 days ago
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const TimeAgo = ({ date, ...props }) => {
  return (
    <Text as="span" {...props}>
      {formatTimeAgo(date)}
    </Text>
  );
};

export default TimeAgo;
