import {
  Box,
  Flex,
  Text,
  VStack,
  HStack,
  Image,
  Menu,
  Portal,
} from "@chakra-ui/react";
import {
  FaRegHeart,
  FaHeart,
  FaRegComment,
  FaComment,
  FaRetweet,
  FaRegPaperPlane,
  FaTrash,
} from "react-icons/fa";
import { BsThreeDots } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import { toaster } from "./ui/toaster";
import useUserStore from "../store/userStore";
import useSocketStore from "../store/socketStore";
import TimeAgo from "./TimeAgo";

const PostItem = ({ post, onLike, onDelete }) => {
  const navigate = useNavigate();
  const currentUser = useUserStore((state) => state.user);
  const { onlineUsers } = useSocketStore();

  const postedByUserId =
    typeof post.postedBy === "object" ? post.postedBy?._id : post.postedBy;
  const isOnline = onlineUsers.includes(postedByUserId);

  const handleLikeClick = (e) => {
    e.stopPropagation();
    onLike();
    toaster.create({
      title: post.isLiked ? "Unliked" : "Liked",
      description: post.isLiked
        ? "Removed like from this post."
        : "Liked this post!",
      type: post.isLiked ? "info" : "success",
    });
  };

  const handleReplyClick = (e) => {
    e.stopPropagation();
    navigate(`/${post.username}/post/${post.id}`);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete();
    }
  };

  const avatars = (post.repliersAvatars || []).slice(
    0,
    Math.min((post.repliersAvatars || []).length, 3),
  );

  // Check if current logged user is owner of the post
  const isPostOwner =
    currentUser?._id &&
    (postedByUserId === currentUser._id ||
      post.username === currentUser.username);

  return (
    <Box w="full">
      <Flex
        gap={3}
        w="full"
        py={5}
        px={4}
        borderRadius="xl"
        border="1px solid"
        borderColor="border"
        bg="bg.panel"
        cursor="pointer"
        onClick={() => navigate(`/${post.username}/post/${post.id}`)}
        _hover={{ transform: "translateY(-2px)", shadow: "md" }}
        transition="all 0.2s"
        alignItems="stretch"
      >
        {/* Left Column: avatar, lines, and miniavatar */}
        <Flex
          flexDirection="column"
          alignItems="center"
          justifyContent="space-between"
          h="auto"
          w="40px"
          flexShrink={0}
        >
          <Box position="relative">
            <Image
              as="img"
              src={post.avatar}
              alt={`${post.username} avatar`}
              borderRadius="full"
              boxSize="40px"
              objectFit="cover"
            />
            <Box
              position="absolute"
              bottom="0"
              right="0"
              w="10px"
              h="10px"
              borderRadius="full"
              bg={isOnline ? "green.500" : "gray.400"}
              border="2px solid"
              borderColor="bg.panel"
            />
          </Box>
          {/* vertical line */}
          <Box
            w="2px"
            flex={1}
            bg="border"
            my={2}
            borderRadius="full"
            minH="20px"
          />

          {/* replies avatars */}
          {avatars.length > 0 ? (
            <Box
              position="relative"
              w="40px"
              h="40px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              flexShrink={0}
            >
              {avatars.length === 1 && (
                <Image
                  as="img"
                  src={avatars[0]}
                  alt="replier 1"
                  boxSize="26px"
                  borderRadius="full"
                  objectFit="cover"
                />
              )}
              {avatars.length === 2 && (
                <>
                  <Image
                    as="img"
                    src={avatars[0]}
                    alt="replier 1"
                    position="absolute"
                    top="2px"
                    left="2px"
                    boxSize="24px"
                    borderRadius="full"
                    objectFit="cover"
                  />
                  <Image
                    as="img"
                    src={avatars[1]}
                    alt="replier 2"
                    position="absolute"
                    bottom="2px"
                    right="2px"
                    boxSize="24px"
                    borderRadius="full"
                    objectFit="cover"
                    zIndex={1}
                  />
                </>
              )}
              {avatars.length >= 3 && (
                <>
                  <Image
                    as="img"
                    src={avatars[0]}
                    alt="replier 1"
                    position="absolute"
                    top="1px"
                    left="1px"
                    boxSize="22px"
                    borderRadius="full"
                    objectFit="cover"
                  />
                  <Image
                    as="img"
                    src={avatars[1]}
                    alt="replier 2"
                    position="absolute"
                    top="1px"
                    right="1px"
                    boxSize="22px"
                    borderRadius="full"
                    objectFit="cover"
                  />
                  <Image
                    as="img"
                    src={avatars[2]}
                    alt="replier 3"
                    position="absolute"
                    bottom="1px"
                    left="50%"
                    transform="translateX(-50%)"
                    boxSize="22px"
                    borderRadius="full"
                    objectFit="cover"
                    zIndex={2}
                  />
                </>
              )}
            </Box>
          ) : (
            <Box h="40px" w="40px" />
          )}
        </Flex>

        {/* Right Column: details */}
        <VStack flex={1} alignItems="flex-start" gap={2}>
          {/* Header */}
          <Flex justifyContent="space-between" alignItems="center" w="full">
            <HStack gap={1} alignItems="center">
              <Text fontSize="sm" fontWeight="bold" color="fg">
                {post.username}
              </Text>
              <Image
                as="img"
                src="/verified.png"
                alt="verified"
                boxSize="14px"
                objectFit="contain"
                filter={post.isFrozen ? "grayscale(100%)" : "none"}
              />
            </HStack>
            <HStack gap={3} alignItems="center">
              <Text fontSize="xs" color="fg.muted">
                <TimeAgo date={post.createdAt} />
              </Text>
              <Menu.Root positioning={{ placement: "bottom-end" }}>
                <Menu.Trigger asChild>
                  <Box
                    cursor="pointer"
                    color="fg.muted"
                    _hover={{ color: "fg" }}
                    transition="all 0.2s"
                    display="inline-flex"
                    alignItems="center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <BsThreeDots size={16} />
                  </Box>
                </Menu.Trigger>
                <Portal>
                  <Menu.Positioner>
                    <Menu.Content
                      bg="bg.panel"
                      borderColor="border"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Menu.Item
                        value="copy"
                        onSelect={() => {
                          navigator.clipboard
                            .writeText(
                              `${window.location.origin}/${post.username}/post/${post.id}`,
                            )
                            .then(() => {
                              toaster.create({
                                title: "Link Copied",
                                description: "Post link copied to clipboard.",
                                type: "success",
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
                          onSelect={handleDeleteClick}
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
            </HStack>
          </Flex>

          {/* Content */}
          <Text
            fontSize="sm"
            color="fg"
            textAlign="left"
            w="full"
            whiteSpace="pre-wrap"
          >
            {post.content}
          </Text>

          {/* Image */}
          {post.postImage && (
            <Box w="full" mt={1}>
              <Image
                as="img"
                src={post.postImage}
                alt="Post content"
                borderRadius="lg"
                maxH="450px"
                w="full"
                objectFit="cover"
                shadow="sm"
                border="1px solid"
                borderColor="border.subtle"
              />
            </Box>
          )}

          {/* Action buttons */}
          <HStack gap={4} mt={2} w="full">
            <Box
              cursor="pointer"
              onClick={handleReplyClick}
              color={post.isReplied ? "blue.500" : "currentColor"}
              _hover={{ color: "blue.500" }}
              transition="all 0.2s"
              _active={{ transform: "scale(0.9)" }}
            >
              {post.isReplied ? (
                <FaComment size={18} />
              ) : (
                <FaRegComment size={18} />
              )}
            </Box>
            <Box
              cursor="pointer"
              onClick={handleLikeClick}
              transition="all 0.2s"
              _active={{ transform: "scale(0.9)" }}
              color={post.isLiked ? "#e53e3e" : "currentColor"}
              _hover={{ color: "#e53e3e" }}
            >
              {post.isLiked ? <FaHeart size={18} /> : <FaRegHeart size={18} />}
            </Box>
            <Box
              cursor="pointer"
              onClick={(e) => e.stopPropagation()}
              _hover={{ color: "green.500" }}
              transition="all 0.2s"
            >
              <FaRetweet size={18} />
            </Box>
            <Box
              cursor="pointer"
              onClick={(e) => e.stopPropagation()}
              _hover={{ color: "teal.500" }}
              transition="all 0.2s"
            >
              <FaRegPaperPlane size={18} />
            </Box>
          </HStack>

          {/* Stats footer */}
          <HStack gap={1.5} mt={1} w="full" h="40px" alignItems="center">
            <Text fontSize="xs" color="fg.muted">
              {post.replies} replies
            </Text>
            <Box w="2px" h="2px" bg="fg.muted" borderRadius="full" />
            <Text fontSize="xs" color="fg.muted">
              {post.likes} likes
            </Text>
          </HStack>
        </VStack>
      </Flex>
    </Box>
  );
};

export default PostItem;
