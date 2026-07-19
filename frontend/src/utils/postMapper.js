export const mapPostForUI = (post, currentUserId, profileUser = null) => {
  const isLiked = post.likes?.includes(currentUserId) || false;
  const postedByObj = typeof post.postedBy === 'object' ? post.postedBy : null;
  const username = postedByObj?.username || post.username || profileUser?.username || 'user';
  const avatar = postedByObj?.profilePic || post.avatar || profileUser?.profilePic || '/avatar.png';
  const isFrozen = postedByObj?.isFrozen || profileUser?.isFrozen || false;

  return {
    id: post._id || post.id,
    postedBy: post.postedBy,
    username,
    avatar,
    content: post.content,
    postImage: post.postImage,
    time: new Date(post.createdAt || Date.now()).toLocaleDateString(),
    createdAt: post.createdAt,
    likes: post.likes?.length || 0,
    replies: post.replies?.length || 0,
    isLiked,
    isReplied: post.replies?.some((r) => r.userId === currentUserId) || false,
    repliersAvatars: post.replies?.map((r) => r.userProfilePic || '/avatar.png') || [],
    isFrozen,
  };
};
