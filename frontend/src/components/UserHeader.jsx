import { useState } from "react";
import {
  Box,
  Flex,
  Text,
  VStack,
  HStack,
  Image,
  Link,
  Menu,
  Portal,
  Button,
} from "@chakra-ui/react";
import { FaGithub } from "react-icons/fa";
import { BsThreeDots } from "react-icons/bs";
import { useColorMode } from "./ui/color-mode";
import { toaster } from "./ui/toaster";
import useUserStore from "../store/userStore";
import useSocketStore from "../store/socketStore";

const UserHeader = ({ user: profileUser, activeTab, setActiveTab }) => {
  const { colorMode } = useColorMode();
  const currentUser = useUserStore((state) => state.user);
  const { onlineUsers } = useSocketStore();
  const [prevProfileUser, setPrevProfileUser] = useState(profileUser);
  const isOnline = onlineUsers.includes(profileUser?._id);
  const [followers, setFollowers] = useState(profileUser?.followers || []);
  const [following, setFollowing] = useState(
    profileUser?.followers?.includes(currentUser?._id) || false,
  );
  const [updating, setUpdating] = useState(false);

  if (profileUser !== prevProfileUser) {
    setPrevProfileUser(profileUser);
    setFollowers(profileUser?.followers || []);
    setFollowing(profileUser?.followers?.includes(currentUser?._id) || false);
  }

  const handleFollowUnfollow = async () => {
    if (!currentUser) {
      toaster.create({
        title: "Error",
        description: "Please login to follow users.",
        type: "error",
      });
      return;
    }

    if (following) {
      const confirmUnfollow = window.confirm(
        `Are you sure you want to unfollow @${profileUser.username}?`,
      );
      if (!confirmUnfollow) return;
    }

    setUpdating(true);
    try {
      const res = await fetch(`/api/users/follow/${profileUser._id}`, {
        method: "PUT",
      });
      const data = await res.json();
      if (data.error) {
        toaster.create({
          title: "Error",
          description: data.error,
          type: "error",
        });
        return;
      }

      toaster.create({
        title: following ? "Unfollowed" : "Followed",
        description: following
          ? `You have unfollowed @${profileUser.username}`
          : `You are now following @${profileUser.username}`,
        type: "success",
      });

      if (following) {
        setFollowers((prev) => prev.filter((id) => id !== currentUser._id));
      } else {
        setFollowers((prev) => [...prev, currentUser._id]);
      }

      setFollowing(!following);
    } catch (error) {
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  if (!profileUser) return null;

  return (
    <VStack gap={4} alignItems="flex-start" w="full">
      <Flex justifyContent="space-between" alignItems="center" w="full">
        {/* Left */}
        <VStack alignItems="flex-start" gap={1}>
          <Text
            fontSize={{ base: "3xl", md: "4xl" }}
            fontWeight="bold"
            letterSpacing="tight"
          >
            {profileUser.name}
          </Text>
          <Flex gap={1} alignItems="center">
            <Text fontSize="sm" color="fg.muted">
              @{profileUser.username}
            </Text>
            <Text
              bg={colorMode === "dark" ? "gray.700" : "gray.200"}
              color={colorMode === "dark" ? "gray.400" : "gray.800"}
              px={1.5}
              py={0.5}
              borderRadius={4}
              fontSize="xs"
            >
              Threads and Replies..
            </Text>
          </Flex>
          <Text fontSize="md" fontWeight="medium" color="fg.muted" mt={1}>
            {profileUser.bio || "No bio yet."}
          </Text>
        </VStack>

        {/* Right: Avatar */}
        <Box w="25%" display="flex" justifyContent="flex-end">
          <Box position="relative" display="inline-block">
            <Image
              src={profileUser.profilePic || "/avatar.png"}
              alt="User Avatar"
              borderRadius="full"
              boxSize={{ base: "80px", md: "110px" }}
              objectFit="cover"
              shadow="md"
              border="2px solid"
              borderColor="border"
            />
            <Box
              position="absolute"
              bottom="2px"
              right="2px"
              w={{ base: "16px", md: "22px" }}
              h={{ base: "16px", md: "22px" }}
              borderRadius="full"
              bg={isOnline ? "green.500" : "gray.400"}
              border="3px solid"
              borderColor="bg.panel"
            />
          </Box>
        </Box>
      </Flex>

      {/* Follow / Unfollow Button */}
      {currentUser?._id !== profileUser._id && (
        <Button
          size="sm"
          w="full"
          colorPalette={following ? "gray" : "blue"}
          onClick={handleFollowUnfollow}
          loading={updating}
          _hover={
            following
              ? { bg: "red.600", color: "white", borderColor: "red.600" }
              : {}
          }
        >
          {following ? "Unfollow" : "Follow"}
        </Button>
      )}

      {/* Bottom row */}
      <Flex
        justifyContent="space-between"
        alignItems="center"
        w="full"
        py={3}
        borderBottom="1px solid"
        borderColor="border"
        mt={2}
      >
        <Flex alignItems="center" gap={2}>
          <Text
            fontSize="sm"
            color={{ base: "gray.400", _dark: "gray.500" }}
            fontWeight="semibold"
          >
            {followers.length} followers
          </Text>
          <Box
            w={1}
            h={1}
            borderRadius="full"
            bg={colorMode === "dark" ? "gray.400" : "gray.500"}
          />
          <Link
            href="https://google.com"
            target="_blank"
            fontSize="sm"
            color={colorMode === "dark" ? "gray.400" : "gray.500"}
            _hover={{ color: "pink.500", transform: "scale(1.1)" }}
            transition="all 0.2s"
          >
            Google
          </Link>
        </Flex>
        <HStack gap={5}>
          <Link
            href="https://github.com"
            target="_blank"
            color="fg.muted"
            _hover={{ color: "gray.800", transform: "scale(1.1)" }}
            transition="all 0.2s"
          >
            <FaGithub size={18} />
          </Link>
          <Menu.Root positioning={{ placement: "bottom-end" }}>
            <Menu.Trigger asChild>
              <Box
                cursor="pointer"
                color="fg.muted"
                _hover={{ color: "gray.800", transform: "scale(1.1)" }}
                transition="all 0.2s"
                display="inline-flex"
                alignItems="center"
              >
                <BsThreeDots size={20} />
              </Box>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner>
                <Menu.Content bg="bg.panel" borderColor="border">
                  <Menu.Item
                    value="copy-link"
                    onSelect={() => {
                      navigator.clipboard
                        .writeText(window.location.href)
                        .then(() => {
                          toaster.create({
                            title: "Link Copied",
                            description:
                              "Profile link has been copied to your clipboard.",
                            type: "success",
                          });
                        });
                    }}
                  >
                    Copy Link
                  </Menu.Item>
                  <Menu.Item
                    value="send-mail"
                    onSelect={() => {
                      window.location.href = `mailto:${profileUser.email}`;
                      toaster.create({
                        title: "Email Client Opened",
                        description: "Opening your default email application.",
                        type: "warning",
                      });
                    }}
                  >
                    Send Mail
                  </Menu.Item>
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>
        </HStack>
      </Flex>

      {/* Tabs */}
      <Flex
        w="full"
        borderBottom="1px solid"
        borderColor="border"
        mt={4}
        mb={4}
        gap={4}
      >
        <Box
          flex={1}
          borderBottom="2px solid"
          borderColor={
            activeTab === "threads"
              ? colorMode === "dark"
                ? "white"
                : "black"
              : "transparent"
          }
          textAlign="center"
          pb={3}
          cursor="pointer"
          onClick={() => setActiveTab("threads")}
          marginBottom="-1px"
          transition="all 0.2s"
        >
          <Text
            fontWeight="bold"
            color={activeTab === "threads" ? "fg" : "fg.muted"}
          >
            Threads
          </Text>
        </Box>

        <Box
          flex={1}
          borderBottom="2px solid"
          borderColor={
            activeTab === "replies"
              ? colorMode === "dark"
                ? "white"
                : "black"
              : "transparent"
          }
          textAlign="center"
          pb={3}
          cursor="pointer"
          onClick={() => setActiveTab("replies")}
          marginBottom="-1px"
          transition="all 0.2s"
        >
          <Text
            fontWeight="bold"
            color={activeTab === "replies" ? "fg" : "fg.muted"}
          >
            Replies
          </Text>
        </Box>
      </Flex>
    </VStack>
  );
};

export default UserHeader;
