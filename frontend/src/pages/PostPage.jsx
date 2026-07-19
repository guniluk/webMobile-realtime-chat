import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Flex,
  Text,
  Image,
  VStack,
  HStack,
  Input,
  Button,
  Menu,
  Portal,
  Spinner,
  Separator,
} from '@chakra-ui/react';
import {
  FaRegHeart,
  FaHeart,
  FaRegComment,
  FaComment,
  FaRetweet,
  FaRegPaperPlane,
  FaTrash,
} from 'react-icons/fa';
import { BsThreeDots } from 'react-icons/bs';
import Comment from '../components/Comment';
import TimeAgo from '../components/TimeAgo';
import { toaster } from '../components/ui/toaster';
import useUserStore from '../store/userStore';
import usePostStore from '../store/postStore';

const PostPage = () => {
  const { pid } = useParams();
  const navigate = useNavigate();
  const currentUser = useUserStore((state) => state.user);
  const { toggleLike, deletePost } = usePostStore();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  useEffect(() => {
    const fetchSinglePost = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/posts/${pid}`);
        const data = await res.json();
        if (data.error) {
          toaster.create({
            title: 'Error',
            description: data.error,
            type: 'error',
          });
          setPost(null);
          return;
        }

        // Set owner details from populated postedBy object
        data.ownerUsername = data.postedBy?.username;
        data.ownerAvatar = data.postedBy?.profilePic;
        data.ownerIsFrozen = data.postedBy?.isFrozen || false;

        setPost(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSinglePost();
  }, [pid]);

  const handleLikeClick = async () => {
    if (!currentUser) return;
    const isLiked = post.likes.includes(currentUser._id);

    try {
      await toggleLike(post._id, currentUser._id);

      toaster.create({
        title: isLiked ? 'Unliked' : 'Liked',
        description: isLiked ? 'Removed like.' : 'Liked this post!',
        type: isLiked ? 'info' : 'success',
      });

      setPost((prev) => ({
        ...prev,
        likes: isLiked
          ? prev.likes.filter((id) => id !== currentUser._id)
          : [...prev.likes, currentUser._id],
      }));
    } catch (err) {
      console.error(err);
      toaster.create({
        title: 'Error',
        description: err.message || 'Failed to toggle like.',
        type: 'error',
      });
    }
  };

  const handleAddReply = async () => {
    if (!replyText.trim() || replyLoading) return;
    setReplyLoading(true);

    try {
      const res = await fetch(`/api/posts/reply/${post._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: replyText }),
      });
      const data = await res.json();

      if (data.error) {
        toaster.create({
          title: 'Error',
          description: data.error,
          type: 'error',
        });
        return;
      }

      toaster.create({
        title: 'Reply Added',
        description: 'Your reply has been posted successfully.',
        type: 'success',
      });

      setPost({
        ...post,
        replies: [...post.replies, data],
      });
      setReplyText('');
    } catch (err) {
      console.error(err);
    } finally {
      setReplyLoading(false);
    }
  };

  const handleDeletePost = async () => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this post?',
    );
    if (!confirmDelete) return;

    try {
      await deletePost(post._id);
      toaster.create({
        title: 'Success',
        description: 'Post deleted successfully.',
        type: 'success',
      });
      navigate(`/${currentUser.username}`);
    } catch (error) {
      console.error(error);
      toaster.create({
        title: 'Error',
        description: error.message || 'Failed to delete post.',
        type: 'error',
      });
    }
  };

  const handleDeleteReply = async (replyId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this reply?',
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/posts/reply/${post._id}/${replyId}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (data.error) {
        toaster.create({
          title: 'Error',
          description: data.error,
          type: 'error',
        });
        return;
      }

      toaster.create({
        title: 'Success',
        description: 'Reply deleted successfully.',
        type: 'success',
      });

      setPost((prev) => ({
        ...prev,
        replies: prev.replies.filter((r) => r._id !== replyId),
      }));
    } catch (err) {
      console.error(err);
      toaster.create({
        title: 'Error',
        description: 'Failed to delete reply.',
        type: 'error',
      });
    }
  };

  if (loading) {
    return (
      <Flex justify="center" py={20}>
        <Spinner size="xl" />
      </Flex>
    );
  }

  if (!post) {
    return (
      <Box py={10} textAlign="center">
        <Text color="fg.muted">Post not found</Text>
      </Box>
    );
  }

  const isPostOwner =
    currentUser?._id === (post.postedBy?._id || post.postedBy);

  const hasMyReply =
    post.replies &&
    post.replies.some(
      (r) =>
        (r.userId?._id || r.userId) === currentUser?._id ||
        r.username === currentUser?.username,
    );

  return (
    <Box w="full" maxW="2xl" mx="auto" px={4} py={6}>
      {/* 1. Header: User Info */}
      <Flex justifyContent="space-between" alignItems="center" w="full">
        <HStack gap={3}>
          <Image
            src={post.ownerAvatar || '/avatar.png'}
            alt="avatar"
            boxSize="45px"
            borderRadius="full"
            objectFit="cover"
          />
          <VStack alignItems="flex-start" gap={0}>
            <HStack gap={1}>
              <Text
                fontSize="sm"
                fontWeight="bold"
                color="fg"
                cursor="pointer"
                onClick={() => navigate(`/${post.ownerUsername}`)}
              >
                {post.ownerUsername || 'user'}
              </Text>
              <Image
                src="/verified.png"
                alt="verified"
                boxSize="14px"
                objectFit="contain"
                filter={post.ownerIsFrozen ? 'grayscale(100%)' : 'none'}
              />
            </HStack>
            <Text fontSize="xs" color="fg.muted">
              <TimeAgo date={post.createdAt} />
            </Text>
          </VStack>
        </HStack>

        <Menu.Root positioning={{ placement: 'bottom-end' }}>
          <Menu.Trigger asChild>
            <Box
              cursor="pointer"
              color="fg.muted"
              _hover={{ color: 'fg' }}
              p={1}
            >
              <BsThreeDots size={20} />
            </Box>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content bg="bg.panel" borderColor="border">
                <Menu.Item
                  value="copy"
                  onSelect={() => {
                    navigator.clipboard
                      .writeText(window.location.href)
                      .then(() => {
                        toaster.create({
                          title: 'Link Copied',
                          description: 'Post link copied to clipboard.',
                          type: 'success',
                        });
                      });
                  }}
                >
                  Copy Link
                </Menu.Item>
                {isPostOwner && (
                  <Menu.Item
                    value="delete"
                    color="red.500"
                    onSelect={handleDeletePost}
                  >
                    <HStack gap={2}>
                      <FaTrash size={12} />
                      <Text>Delete Post</Text>
                    </HStack>
                  </Menu.Item>
                )}
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </Flex>

      {/* 2. Content */}
      <Text
        fontSize="md"
        color="fg"
        mt={4}
        textAlign="left"
        w="full"
        lineHeight="tall"
        whiteSpace="pre-wrap"
      >
        {post.content}
      </Text>

      {post.postImage && (
        <Box w="full" mt={4}>
          <Image
            src={post.postImage}
            alt="Post content"
            borderRadius="lg"
            maxH="500px"
            w="full"
            objectFit="cover"
            shadow="sm"
            border="1px solid"
            borderColor="border.subtle"
          />
        </Box>
      )}

      {/* 3. Action Buttons */}
      <HStack gap={4} mt={6} py={2} w="full">
        <Box
          cursor="pointer"
          color={hasMyReply ? 'blue.500' : 'currentColor'}
          _hover={{ color: 'blue.500' }}
          transition="all 0.2s"
        >
          {hasMyReply ? <FaComment size={20} /> : <FaRegComment size={20} />}
        </Box>
        <Box
          cursor="pointer"
          onClick={handleLikeClick}
          transition="all 0.2s"
          _active={{ transform: 'scale(0.9)' }}
          color={
            post.likes.includes(currentUser?._id) ? '#e53e3e' : 'currentColor'
          }
          _hover={{ color: '#e53e3e' }}
        >
          {post.likes.includes(currentUser?._id) ? (
            <FaHeart size={20} />
          ) : (
            <FaRegHeart size={20} />
          )}
        </Box>
        <Box
          cursor="pointer"
          _hover={{ color: 'green.500' }}
          transition="all 0.2s"
        >
          <FaRetweet size={20} />
        </Box>
        <Box
          cursor="pointer"
          _hover={{ color: 'teal.500' }}
          transition="all 0.2s"
        >
          <FaRegPaperPlane size={20} />
        </Box>
      </HStack>

      {/* 4. Stats */}
      <HStack
        gap={1.5}
        py={2}
        w="full"
        borderBottom="1px solid"
        borderColor="border.subtle"
      >
        <Text fontSize="xs" color="fg.muted">
          {post.replies.length} replies
        </Text>
        <Box w="2px" h="2px" bg="fg.muted" borderRadius="full" />
        <Text fontSize="xs" color="fg.muted">
          {post.likes.length} likes
        </Text>
      </HStack>

      <Separator my={1} borderColor="gray.300" />
      {/* 5. Reply Input Form */}
      <Flex
        gap={3}
        py={4}
        alignItems="center"
        borderBottom="1px solid"
        borderColor="border.subtle"
      >
        <Image
          src={currentUser?.profilePic || '/avatar.png'}
          alt="My avatar"
          boxSize="36px"
          borderRadius="full"
          objectFit="cover"
        />
        <Input
          placeholder={`Reply to ${post.ownerUsername || 'user'}...`}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              handleAddReply();
            }
          }}
          size="sm"
          borderRadius="full"
          bg="bg.muted"
          border="none"
          _focus={{
            bg: 'bg.panel',
            border: '1px solid',
            borderColor: 'border',
          }}
        />
        <Button
          colorPalette="blue"
          variant="solid"
          size="sm"
          borderRadius="full"
          onClick={handleAddReply}
          loading={replyLoading}
          disabled={!replyText.trim()}
        >
          Post
        </Button>
      </Flex>
      <Separator my={1} borderColor="gray.300" />

      {/* 6. Comments / Replies List */}
      <VStack gap={0} w="full" mt={2}>
        {post.replies && post.replies.length > 0 ? (
          [...post.replies]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .map((reply, index) => {
              const mappedReply = {
                id: reply._id,
                userId: reply.userId,
                username: reply.username,
                text: reply.text,
                userProfilePic: reply.userProfilePic,
                createdAt: reply.createdAt,
              };
              return (
                <Comment
                  key={reply._id || reply.createdAt || index}
                  reply={mappedReply}
                  onDelete={handleDeleteReply}
                />
              );
            })
        ) : (
          <Box py={8} textAlign="center" w="full">
            <Text fontSize="sm" color="fg.muted">
              No replies yet. Be the first to reply!
            </Text>
          </Box>
        )}
      </VStack>
    </Box>
  );
};

export default PostPage;
