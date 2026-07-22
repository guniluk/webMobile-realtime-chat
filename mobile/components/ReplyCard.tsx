import React, { memo } from 'react';
import { StyleSheet, Text, View, Image } from 'react-native';
import { formatTimeAgo, getAvatarSource } from '../lib/utils';
import { useThemeColors } from '../constants/theme';
import { Reply } from '../store/postStore';

interface ReplyCardProps {
  item: Reply;
}

export const ReplyCard = memo(({ item }: ReplyCardProps) => {
  const colors = useThemeColors();

  return (
    <View style={[styles.replyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Image
        source={getAvatarSource(item.userProfilePic)}
        style={[styles.replyAvatar, { borderColor: colors.borderSub }]}
      />
      <View style={styles.replyContent}>
        <View style={styles.replyHeader}>
          <Text style={[styles.replyUsername, { color: colors.text }]}>
            {item.username || 'user'}
          </Text>
          <Text style={[styles.replyTime, { color: colors.textSubtle }]}>
            {formatTimeAgo(item.createdAt)}
          </Text>
        </View>
        <Text style={[styles.replyText, { color: colors.textSub }]}>{item.text}</Text>
      </View>
    </View>
  );
});

ReplyCard.displayName = 'ReplyCard';

const styles = StyleSheet.create({
  replyCard: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 16,
    gap: 12,
  },
  replyAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
  },
  replyContent: {
    flex: 1,
  },
  replyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  replyUsername: {
    fontSize: 14,
    fontWeight: '700',
  },
  replyTime: {
    fontSize: 11,
  },
  replyText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
