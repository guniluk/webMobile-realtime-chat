import { useEffect, useState, useRef, useCallback } from 'react';
import {
  Box,
  Flex,
  Text,
  VStack,
  HStack,
  Image,
  Textarea,
  Button,
  Spinner,
} from '@chakra-ui/react';
import { FaImage } from 'react-icons/fa';
import usePostStore from '../store/postStore';
import useUserStore from '../store/userStore';
import PostItem from '../components/PostItem';
import { toaster } from '../components/ui/toaster';
import { mapPostForUI } from '../utils/postMapper';
import { readFileAsDataURL } from '../utils/fileUtils';

const HomePage = () => {
  const { posts, setPosts, fetchFeedPosts, toggleLike } = usePostStore();
  const { user } = useUserStore();
  const [loading, setLoading] = useState(true);

  // Post creation states
  const [postText, setPostText] = useState('');
  const [postImage, setPostImage] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const fileInputRef = useRef(null);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [fetchingMore, setFetchingMore] = useState(false);
  const loadMoreRef = useRef(null);

  useEffect(() => {
    const getFeed = async () => {
      setLoading(true);
      setPage(1);
      const data = await fetchFeedPosts(1);
      setHasMore(data.length === 20);
      setLoading(false);
    };
    getFeed();
  }, [fetchFeedPosts]);

  const loadMorePosts = useCallback(async () => {
    if (fetchingMore || !hasMore) return;
    setFetchingMore(true);
    const nextPage = page + 1;
    const data = await fetchFeedPosts(nextPage);
    setPage(nextPage);
    setHasMore(data.length === 20);
    setFetchingMore(false);
  }, [page, hasMore, fetchingMore, fetchFeedPosts]);

  useEffect(() => {
    if (loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !fetchingMore) {
          loadMorePosts();
        }
      },
      { threshold: 1.0 }
    );

    const currentRef = loadMoreRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [loading, hasMore, fetchingMore, page, loadMorePosts]);

  // Image Upload base64 conversion
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await readFileAsDataURL(file);
        setPostImage(base64);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleCreatePost = async () => {
    if (!postText.trim() && !postImage) return;

    if (postText.length > 500) {
      toaster.create({
        title: 'Error',
        description: 'Post text cannot exceed 500 characters',
        type: 'error',
      });
      return;
    }

    setCreateLoading(true);

    try {
      const res = await fetch('/api/posts/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postedBy: user._id,
          content: postText,
          postImage,
        }),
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
        description: 'Post created successfully!',
        type: 'success',
      });

      // Update local feed posts
      setPosts([data, ...posts]);
      setPostText('');
      setPostImage('');
    } catch (error) {
      toaster.create({
        title: 'Error',
        description: 'Failed to create post.',
        type: 'error',
      });
      console.error(error);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleToggleLike = async (postId) => {
    try {
      await toggleLike(postId, user._id);
    } catch (error) {
      toaster.create({
        title: 'Error',
        description: error.message || 'Failed to toggle like.',
        type: 'error',
      });
    }
  };

  return (
    <Flex
      gap={10}
      w="full"
      maxW="4xl"
      mx="auto"
      px={4}
      py={6}
      direction={{ base: 'column', md: 'row' }}
    >
      {/* Left Block: Create Post & Feed Posts */}
      <VStack gap={4} flex={2} w="full" alignItems="stretch">
        {/* Create Post Form */}
        <Box
          p={4}
          borderRadius="lg"
          border="1px solid"
          borderColor="border"
          bg="bg.panel"
        >
          <Flex
            gap={3}
            alignItems="flex-start"
            padding={2}
            border="1px solid"
            borderRadius={10}
            borderColor="#314ec1ff"
          >
            <Image
              src={user?.profilePic || '/avatar.png'}
              alt="My Avatar"
              boxSize="40px"
              borderRadius="full"
              objectFit="cover"
            />
            <VStack flex={1} gap={2} alignItems="flex-end">
              <Textarea
                placeholder="What's happening? (Max 500 characters)"
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                maxLength={500}
                variant="unstyled"
                rows={3}
                resize="none"
              />

              {postImage && (
                <Box
                  position="relative"
                  w="full"
                  maxH="250px"
                  overflow="hidden"
                  borderRadius="md"
                >
                  <Image
                    src={postImage}
                    alt="Post preview"
                    objectFit="cover"
                    w="full"
                    h="full"
                  />
                  <Button
                    position="absolute"
                    top={2}
                    right={2}
                    size="xs"
                    colorPalette="red"
                    onClick={() => setPostImage('')}
                  >
                    Remove
                  </Button>
                </Box>
              )}

              <HStack
                justifyContent="space-between"
                w="full"
                borderTop="1px solid"
                borderColor="border"
                pt={3}
              >
                <HStack gap={3}>
                  <Box
                    cursor="pointer"
                    onClick={() => fileInputRef.current.click()}
                    color="blue.500"
                    _hover={{ color: 'blue.600' }}
                  >
                    <FaImage size={20} />
                  </Box>
                  <input
                    type="file"
                    ref={fileInputRef}
                    hidden
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                  <Text
                    fontSize="xs"
                    color={postText.length >= 480 ? 'red.500' : 'fg.muted'}
                  >
                    {postText.length} / 500
                  </Text>
                </HStack>
                <Button
                  colorPalette="blue"
                  size="sm"
                  borderRadius="full"
                  onClick={handleCreatePost}
                  loading={createLoading}
                  disabled={!postText.trim() && !postImage}
                >
                  Post
                </Button>
              </HStack>
            </VStack>
          </Flex>
        </Box>

        {/* Feed Posts */}
        {loading ? (
          <Flex justify="center" py={10}>
            <Spinner size="lg" />
          </Flex>
        ) : posts.length === 0 ? (
          <Box py={10} textAlign="center">
            <Text color="fg.muted" fontSize="md">
              No posts in your feed yet. Start following people!
            </Text>
          </Box>
        ) : (
          <VStack gap={4} w="full">
            {posts.map((post) => (
              <PostItem
                key={post._id}
                post={mapPostForUI(post, user?._id)}
                onLike={() => handleToggleLike(post._id)}
                onReply={() => fetchFeedPosts(1)} // Re-fetch feed to sync
              />
            ))}

            {/* Observer element to trigger next page load */}
            {hasMore && (
              <Box ref={loadMoreRef} py={4} display="flex" justifyContent="center" w="full">
                {fetchingMore && <Spinner size="sm" />}
              </Box>
            )}
          </VStack>
        )}
      </VStack>
    </Flex>
  );
};

export default HomePage;
