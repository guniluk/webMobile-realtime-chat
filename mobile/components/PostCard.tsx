import React, { memo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { formatTimeAgo, triggerHaptic, getAvatarSource } from '../lib/utils';
import { useThemeColors } from '../constants/theme';
import useUserStore from '../store/userStore';
import { Post } from '../store/postStore';

interface PostCardProps {
  item: Post;
  onToggleLike: (postId: string) => void;
  onDeletePost?: (postId: string) => void;
}

export const PostCard = memo(({ item, onToggleLike, onDeletePost }: PostCardProps) => {
  const router = useRouter();
  const { user } = useUserStore();
  const colors = useThemeColors();

  const postedByUser = typeof item.postedBy === 'object' ? item.postedBy : null;
  const ownerName = postedByUser?.username || 'user';
  const ownerAvatar = postedByUser?.profilePic || '';
  const ownerId = postedByUser?._id || '';

  const isLiked = item.likes.includes(user?._id || '');
  const isOwner = user?._id === ownerId;
  const isReplied =
    item.replies &&
    item.replies.some((r) => r.userId === user?._id || r.username === user?.username);

  const handleShare = async () => {
    triggerHaptic('light');
    try {
      await Share.share({
        message: `Check out @${ownerName}'s post: "${item.content.slice(0, 100)}..."`,
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.postCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      activeOpacity={0.92}
      onPress={() => router.push({ pathname: '/post-detail', params: { pid: item._id } })}
    >
      <View style={styles.postHeader}>
        <TouchableOpacity
          onPress={() =>
            router.push({ pathname: '/user-profile', params: { username: ownerName } })
          }
          activeOpacity={0.7}
        >
          <Image
            source={getAvatarSource(ownerAvatar)}
            style={[styles.avatar, { borderColor: colors.borderSub }]}
          />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <TouchableOpacity
            onPress={() =>
              router.push({ pathname: '/user-profile', params: { username: ownerName } })
            }
            activeOpacity={0.7}
            style={styles.usernameRow}
          >
            <Text style={[styles.username, { color: colors.text }]}>{ownerName}</Text>
            <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.timeText, { color: colors.textSubtle }]}>
            {formatTimeAgo(item.createdAt)}
          </Text>
        </View>
        {isOwner && onDeletePost ? (
          <TouchableOpacity
            onPress={() => onDeletePost(item._id)}
            style={[styles.deleteBtn, { backgroundColor: colors.dangerMuted }]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
          </TouchableOpacity>
        ) : null}
      </View>

      {item.content ? (
        <Text style={[styles.content, { color: colors.textSub }]}>{item.content}</Text>
      ) : null}

      {item.postImage ? (
        <View style={[styles.postImageContainer, { borderColor: colors.border }]}>
          <Image source={{ uri: item.postImage }} style={styles.postImage} resizeMode="cover" />
        </View>
      ) : null}

      <View style={[styles.actionRow, { borderColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => router.push({ pathname: '/post-detail', params: { pid: item._id } })}
          style={styles.actionBtn}
          activeOpacity={0.7}
        >
          <View style={[styles.actionIconBg, isReplied && { backgroundColor: colors.primaryMuted }]}>
            <Ionicons
              name={isReplied ? 'chatbubble' : 'chatbubble-outline'}
              size={18}
              color={isReplied ? colors.primary : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.actionText,
              { color: colors.textMuted },
              isReplied && { color: colors.primary },
            ]}
          >
            {item.replies ? item.replies.length : 0}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onToggleLike(item._id)}
          style={styles.actionBtn}
          activeOpacity={0.7}
        >
          <View style={[styles.actionIconBg, isLiked && { backgroundColor: colors.dangerMuted }]}>
            <Ionicons
              name={isLiked ? 'heart' : 'heart-outline'}
              size={19}
              color={isLiked ? colors.danger : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.actionText,
              { color: colors.textMuted },
              isLiked && { color: colors.danger },
            ]}
          >
            {item.likes ? item.likes.length : 0}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleShare}
          style={[styles.actionBtn, { marginLeft: 'auto' }]}
          activeOpacity={0.7}
        >
          <View style={styles.actionIconBg}>
            <Ionicons name="share-social-outline" size={18} color={colors.textMuted} />
          </View>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
});

PostCard.displayName = 'PostCard';

const styles = StyleSheet.create({
  postCard: {
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
  },
  headerInfo: {
    flex: 1,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  username: {
    fontSize: 15,
    fontWeight: '700',
  },
  timeText: {
    fontSize: 12,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 6,
    borderRadius: 12,
  },
  content: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 12,
  },
  postImageContainer: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
  },
  postImage: {
    width: '100%',
    height: 220,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionIconBg: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(148, 163, 184, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
