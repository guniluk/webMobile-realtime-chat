import React, { memo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';
import { getAvatarSource, triggerHaptic } from '../lib/utils';
import { useThemeColors } from '../constants/theme';
import { Conversation } from '../store/messageStore';

interface ChatItemProps {
  item: Conversation;
  currentUserId?: string;
  isOnline: boolean;
  onSelect: (conv: Conversation) => void;
}

export const ChatItem = memo(({ item, currentUserId, isOnline, onSelect }: ChatItemProps) => {
  const colors = useThemeColors();
  const targetUser = item.participants[0];
  if (!targetUser) return null;

  const isUnseen =
    item.lastMessage?.sender !== currentUserId &&
    !item.lastMessage?.seen &&
    item.lastMessage?.text !== '';

  return (
    <TouchableOpacity
      style={[
        styles.chatCard,
        { backgroundColor: colors.card, borderColor: colors.border },
        isUnseen && { borderColor: colors.primary, backgroundColor: colors.cardSub },
      ]}
      activeOpacity={0.8}
      onPress={() => {
        triggerHaptic('light');
        onSelect(item);
      }}
    >
      <View style={styles.avatarContainer}>
        <Image
          source={getAvatarSource(targetUser.profilePic)}
          style={[styles.avatar, { borderColor: colors.borderSub }]}
        />
        {isOnline ? (
          <View
            style={[styles.onlineBadge, { backgroundColor: colors.success, borderColor: colors.card }]}
          />
        ) : null}
      </View>

      <View style={styles.chatDetails}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: colors.text }]}>{targetUser.username}</Text>
          {isOnline ? (
            <Text style={[styles.onlineText, { color: colors.success }]}>Online</Text>
          ) : null}
        </View>
        <Text
          style={[
            styles.lastMsg,
            { color: colors.textMuted },
            isUnseen && { color: colors.text, fontWeight: '700' },
          ]}
          numberOfLines={1}
        >
          {item.lastMessage?.text || 'Tap to start conversation...'}
        </Text>
      </View>

      {isUnseen ? <View style={[styles.unseenDot, { backgroundColor: colors.primary }]} /> : null}
    </TouchableOpacity>
  );
});

ChatItem.displayName = 'ChatItem';

const styles = StyleSheet.create({
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    marginVertical: 4,
    borderWidth: 1,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2.5,
  },
  chatDetails: {
    flex: 1,
    marginLeft: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  onlineText: {
    fontSize: 11,
    fontWeight: '600',
  },
  lastMsg: {
    fontSize: 13,
    marginTop: 4,
  },
  unseenDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: 10,
  },
});
