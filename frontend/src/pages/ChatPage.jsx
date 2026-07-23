import { useEffect, useState, useRef } from "react";
import {
  Box,
  Flex,
  Text,
  Input,
  Button,
  VStack,
  HStack,
  Image,
  Spinner,
  Icon,
} from "@chakra-ui/react";
import {
  FaPaperPlane,
  FaImage,
  FaTrash,
  FaSearch,
  FaTimes,
} from "react-icons/fa";
import { IoCheckmarkDoneSharp, IoChatbubblesOutline } from "react-icons/io5";
import useUserStore from "../store/userStore";
import useSocketStore from "../store/socketStore";
import useMessageStore from "../store/messageStore";
import { toaster } from "../components/ui/toaster";
import { readFileAsDataURL } from "../utils/fileUtils";

const formatMessageTime = (createdAt) => {
  const messageDate = new Date(createdAt);
  const now = new Date();
  const diffInMs = now.getTime() - messageDate.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays >= 1) {
    return `${diffInDays}d`;
  } else {
    return messageDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }
};

const ChatPage = () => {
  const { user } = useUserStore();
  const { onlineUsers } = useSocketStore();
  const {
    conversations,
    setConversations,
    selectedConversation,
    setSelectedConversation,
    messages,
    setMessages,
    fetchConversations,
  } = useMessageStore();

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sendLoading, setSendLoading] = useState(false);
  const [imageFile, setImageFile] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Debounced real-time user search (minimum 3 characters)
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (searchTerm.trim().length >= 3) {
        setSearchLoading(true);
        try {
          const res = await fetch(
            `/api/users/search?query=${searchTerm.trim()}`,
          );
          const data = await res.json();
          if (!data.error && Array.isArray(data)) {
            setSearchResults(data);
          } else {
            setSearchResults([]);
          }
        } catch (e) {
          console.error(e);
          setSearchResults([]);
        } finally {
          setSearchLoading(false);
        }
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const fileInputRef = useRef(null);
  const messageEndRef = useRef(null);

  // Scroll to bottom helper
  const scrollToBottom = (behavior = "auto") => {
    messageEndRef.current?.scrollIntoView({ behavior });
  };

  // Scroll to bottom when conversation changes or loading finishes (instant scroll)
  useEffect(() => {
    if (selectedConversation && !loadingMessages) {
      const timer = setTimeout(() => {
        scrollToBottom("auto");
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [selectedConversation, loadingMessages]);

  // Scroll to bottom when messages update (smooth scroll for new messages)
  useEffect(() => {
    if (messages.length > 0) {
      const timer = setTimeout(() => {
        scrollToBottom("smooth");
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [messages]);

  // Reset selected conversation on page mount and unmount
  useEffect(() => {
    setSelectedConversation(null);
    setMessages([]);
    return () => {
      setSelectedConversation(null);
      setMessages([]);
    };
  }, [setSelectedConversation, setMessages]);

  // Fetch Conversations list
  useEffect(() => {
    const getConvs = async () => {
      await fetchConversations();
      setLoadingConversations(false);
    };
    if (user) {
      getConvs();
    }
  }, [user, fetchConversations]);

  // Fetch Messages for Selected Conversation
  useEffect(() => {
    const fetchChatMessages = async () => {
      if (!selectedConversation) return;
      setLoadingMessages(true);
      try {
        const res = await fetch(`/api/messages/${selectedConversation.userId}`);
        const data = await res.json();
        if (data.error || !Array.isArray(data)) {
          throw new Error(
            data.error || data.message || "Failed to fetch messages",
          );
        }
        setMessages(data);

        // Mark messages as seen when entering chat (only if conversation exists in DB)
        if (
          selectedConversation.conversationId &&
          !selectedConversation.conversationId.startsWith("temp-")
        ) {
          await fetch(`/api/messages/seen/${selectedConversation.userId}`, {
            method: "PUT",
          });
        }

        // Update conversation last message status locally
        setConversations((prev) => {
          if (!Array.isArray(prev)) return [];
          return prev.map((c) => {
            if (c._id === selectedConversation.conversationId) {
              return {
                ...c,
                lastMessage: {
                  ...c.lastMessage,
                  seen: true,
                },
              };
            }
            return c;
          });
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchChatMessages();
  }, [selectedConversation, setMessages, setConversations]);

  // Dummy submit handler to prevent reload
  const handleSearchUser = (e) => {
    e.preventDefault();
  };

  // Select user and start/load conversation
  const handleSelectUser = (searchedUser) => {
    if (searchedUser._id === user._id) {
      toaster.create({
        title: "Error",
        description: "You cannot chat with yourself.",
        type: "error",
      });
      return;
    }

    // If conversation already exists in UI, select it
    const existingConv = conversations.find(
      (c) => c.participants[0]?._id === searchedUser._id,
    );

    if (existingConv) {
      setSelectedConversation({
        conversationId: existingConv._id,
        userId: searchedUser._id,
        username: searchedUser.username,
        profilePic: searchedUser.profilePic,
      });
      setSearchTerm("");
      setSearchResults([]);
      return;
    }

    // Add dummy conversation placeholder in UI
    const mockConv = {
      // eslint-disable-next-line react-hooks/purity
      _id: `temp-${Date.now()}`,
      participants: [searchedUser],
      lastMessage: {
        text: "",
        sender: "",
        seen: false,
      },
    };

    setConversations([mockConv, ...conversations]);
    setSelectedConversation({
      conversationId: mockConv._id,
      userId: searchedUser._id,
      username: searchedUser.username,
      profilePic: searchedUser.profilePic,
    });
    setSearchTerm("");
    setSearchResults([]);
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await readFileAsDataURL(file);
        setImageFile(base64);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Send Message API
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() && !imageFile) return;
    setSendLoading(true);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientId: selectedConversation.userId,
          message: messageText,
          img: imageFile,
        }),
      });

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setMessages([...messages, data]);
      setMessageText("");
      setImageFile("");

      // Update conversations list last message
      setConversations((prev) => {
        if (!Array.isArray(prev)) return [];
        return prev.map((c) => {
          if (
            c._id === selectedConversation.conversationId ||
            c._id.startsWith("temp-")
          ) {
            return {
              ...c,
              _id: data.conversationId, // Sync real conversation ID
              lastMessage: {
                text: data.text || "sent an image",
                sender: user._id,
                seen: true,
              },
            };
          }
          return c;
        });
      });

      // Update selectedConversation ID to the actual database ID
      if (selectedConversation.conversationId.startsWith("temp-")) {
        setSelectedConversation({
          ...selectedConversation,
          conversationId: data.conversationId,
        });
      }
    } catch (error) {
      console.error(error);
      toaster.create({
        title: "Error",
        description: "Failed to send message.",
        type: "error",
      });
    } finally {
      setSendLoading(false);
    }
  };

  const handleDeleteConversation = async (e, conversationId) => {
    e.stopPropagation(); // Prevent opening the chat room when clicking delete

    const confirmDelete = window.confirm(
      "정말 이 대화방을 삭제하시겠습니까? 관련된 모든 메시지가 삭제됩니다.",
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/messages/conversation/${conversationId}`, {
        method: "DELETE",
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
        title: "Success",
        description: "Conversation deleted successfully.",
        type: "success",
      });

      // Update local state (remove conversation from list)
      setConversations((prev) =>
        prev.filter((conv) => conv._id !== conversationId),
      );

      // Reset selected chat room if the deleted room was active
      if (
        selectedConversation &&
        selectedConversation.conversationId === conversationId
      ) {
        setSelectedConversation(null);
        setMessages([]);
      }
    } catch (err) {
      console.error(err);
      toaster.create({
        title: "Error",
        description: "Failed to delete conversation.",
        type: "error",
      });
    }
  };

  return (
    <Flex
      w="full"
      maxW="4xl"
      mx="auto"
      bg="bg.panel"
      borderRadius="xl"
      border="1px solid"
      borderColor="border"
      h="80vh"
      overflow="hidden"
      direction={{ base: "column", md: "row" }}
    >
      {/* Left Pane: Conversations List */}
      <Box
        w={{ base: "full", md: "350px" }}
        borderRight="1px solid"
        borderColor="border"
        display={{
          base: selectedConversation ? "none" : "block",
          md: "block",
        }}
        h="full"
      >
        <VStack gap={4} p={4} h="full" alignItems="stretch">
          <Text fontWeight="bold" fontSize="xl">
            Conversations
          </Text>

          {/* Search bar to start new conversations */}
          <form
            onSubmit={handleSearchUser}
            style={{ position: "relative", width: "100%" }}
          >
            <Box
              position="relative"
              w="full"
              display="flex"
              alignItems="center"
            >
              <Icon
                as={FaSearch}
                position="absolute"
                left="12px"
                color="gray.400"
                pointerEvents="none"
                zIndex={2}
              />
              <Input
                placeholder="Search username (min 3 chars)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                size="sm"
                borderRadius="full"
                bg="gray.100"
                color="black"
                pl="36px"
                pr={searchTerm ? "36px" : "12px"}
              />
              {searchTerm && (
                <Box
                  as="button"
                  type="button"
                  position="absolute"
                  right="12px"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  cursor="pointer"
                  color="gray.500"
                  _hover={{ color: "gray.700" }}
                  onClick={() => {
                    setSearchTerm("");
                    setSearchResults([]);
                  }}
                  zIndex={2}
                >
                  <Icon as={FaTimes} />
                </Box>
              )}
            </Box>

            {/* Debounced live search results dropdown */}
            {searchTerm.trim().length >= 3 && (
              <Box
                position="absolute"
                top="40px"
                left="0"
                right="0"
                bg="bg.panel"
                border="1px solid"
                borderColor="border"
                borderRadius="md"
                boxShadow="lg"
                zIndex="999"
                maxH="220px"
                overflowY="auto"
                p={2}
              >
                {searchLoading ? (
                  <Flex justify="center" py={4}>
                    <Spinner size="sm" />
                  </Flex>
                ) : searchResults.length === 0 ? (
                  <Text
                    fontSize="xs"
                    color="fg.muted"
                    textAlign="center"
                    py={3}
                  >
                    No users found.
                  </Text>
                ) : (
                  <VStack gap={1} alignItems="stretch">
                    {searchResults.map((searchedUser) => (
                      <Flex
                        key={searchedUser._id}
                        gap={3}
                        p={2.5}
                        borderRadius="md"
                        cursor="pointer"
                        alignItems="center"
                        _hover={{ bg: "bg.muted" }}
                        onClick={() => handleSelectUser(searchedUser)}
                      >
                        <Image
                          src={searchedUser.profilePic || "/avatar.png"}
                          alt="Avatar"
                          boxSize="32px"
                          borderRadius="full"
                          objectFit="cover"
                        />
                        <VStack alignItems="flex-start" gap={0} flex={1}>
                          <Text fontSize="xs" fontWeight="bold">
                            {searchedUser.username}
                          </Text>
                          <Text
                            fontSize="10px"
                            color="fg.muted"
                            truncate
                            maxW="180px"
                          >
                            {searchedUser.name}
                          </Text>
                        </VStack>
                      </Flex>
                    ))}
                  </VStack>
                )}
              </Box>
            )}
          </form>

          {/* List items */}
          <VStack gap={2} overflowY="auto" flex={1} alignItems="stretch">
            {loadingConversations ? (
              <Flex justify="center" py={10}>
                <Spinner />
              </Flex>
            ) : conversations.length === 0 ? (
              <VStack justify="center" align="center" py={10} gap={2}>
                <Icon as={IoChatbubblesOutline} fontSize="36px" color="gray.400" />
                <Text color="fg.muted" textAlign="center" fontSize="sm">
                  No active conversations. Search a user to start.
                </Text>
              </VStack>
            ) : (
              conversations.map((conv) => {
                const targetUser = conv.participants[0] || {
                  _id: "",
                  username: "Deleted User",
                  profilePic: "/avatar.png",
                };
                const isOnline = onlineUsers.includes(targetUser?._id);
                const isSelected =
                  selectedConversation?.userId === targetUser?._id;
                const isUnseen =
                  conv.lastMessage?.sender !== user?._id &&
                  !conv.lastMessage?.seen;

                return (
                  <Flex
                    key={conv._id}
                    gap={3}
                    p={3}
                    borderRadius="lg"
                    cursor="pointer"
                    alignItems="center"
                    bg={isSelected ? "bg.muted" : "transparent"}
                    _hover={{ bg: "bg.muted" }}
                    onClick={() =>
                      setSelectedConversation({
                        conversationId: conv._id,
                        userId: targetUser._id,
                        username: targetUser.username,
                        profilePic: targetUser.profilePic,
                      })
                    }
                  >
                    <Box position="relative">
                      <Image
                        src={targetUser?.profilePic || "/avatar.png"}
                        alt="Avatar"
                        boxSize="45px"
                        borderRadius="full"
                        objectFit="cover"
                      />
                      <Box
                        position="absolute"
                        bottom="0"
                        right="0"
                        w="12px"
                        h="12px"
                        borderRadius="full"
                        bg={isOnline ? "green.500" : "gray.400"}
                        border="2px solid"
                        borderColor="bg.panel"
                      />
                    </Box>
                    {isUnseen && (
                      <Box
                        w="8px"
                        h="8px"
                        borderRadius="full"
                        bg="red.500"
                        mx={2}
                        shadow="0 0 6px var(--chakra-colors-red-500)"
                      />
                    )}
                    <VStack flex={1} alignItems="flex-start" gap={0}>
                      <Text fontWeight="bold" fontSize="sm">
                        {targetUser?.username}
                      </Text>
                      <Text
                        fontSize="xs"
                        color={isUnseen ? "fg" : "fg.muted"}
                        fontWeight={isUnseen ? "bold" : "normal"}
                        maxW="150px"
                        truncate
                      >
                        {conv.lastMessage?.text || "Start chatting..."}
                      </Text>
                    </VStack>

                    {/* Delete conversation button */}
                    {!conv._id.startsWith("temp-") && (
                      <Box
                        onClick={(e) => handleDeleteConversation(e, conv._id)}
                        color="gray.400"
                        _hover={{ color: "red.500", transform: "scale(1.1)" }}
                        p={1.5}
                        borderRadius="md"
                        transition="all 0.15s"
                      >
                        <FaTrash size={13} />
                      </Box>
                    )}
                  </Flex>
                );
              })
            )}
          </VStack>
        </VStack>
      </Box>

      {/* Right Pane: Active Chat Room */}
      <Box
        flex={1}
        display={{
          base: selectedConversation ? "block" : "none",
          md: "block",
        }}
        h="full"
      >
        {selectedConversation ? (
          <Flex direction="column" h="full">
            {/* Chat header */}
            <Flex
              p={4}
              borderBottom="1px solid"
              borderColor="border"
              alignItems="center"
              justifyContent="space-between"
              bg="bg.muted"
            >
              <HStack gap={3}>
                {/* Back button on mobile */}
                <Button
                  display={{ base: "block", md: "none" }}
                  size="sm"
                  variant="outline"
                  borderRadius="full"
                  onClick={() => setSelectedConversation(null)}
                >
                  Back
                </Button>
                <Box position="relative">
                  <Image
                    src={selectedConversation.profilePic || "/avatar.png"}
                    alt="Avatar"
                    boxSize="40px"
                    borderRadius="full"
                    objectFit="cover"
                  />
                  <Box
                    position="absolute"
                    bottom="0"
                    right="0"
                    w="10px"
                    h="10px"
                    borderRadius="full"
                    bg={
                      onlineUsers.includes(selectedConversation.userId)
                        ? "green.500"
                        : "gray.400"
                    }
                    border="2px solid"
                    borderColor="bg.panel"
                  />
                </Box>
                <VStack alignItems="flex-start" gap={0}>
                  <Text fontWeight="bold" fontSize="sm">
                    {selectedConversation.username}
                  </Text>
                  <Text fontSize="xs" color="fg.muted">
                    {onlineUsers.includes(selectedConversation.userId)
                      ? "Online"
                      : "Offline"}
                  </Text>
                </VStack>
              </HStack>
            </Flex>

            {/* Messages box */}
            <Box flex={1} overflowY="auto" p={4} bg="bg.panel">
              {loadingMessages ? (
                <Flex justify="center" align="center" h="full">
                  <Spinner />
                </Flex>
              ) : (
                <VStack gap={4} alignItems="stretch">
                  {messages.map((msg) => {
                    const isMe = msg.sender === user._id;
                    return (
                      <Flex
                        key={msg._id}
                        justifyContent={isMe ? "flex-end" : "flex-start"}
                        w="full"
                      >
                        <Flex gap={2} maxW="70%" direction="column">
                          <Box
                            p={3}
                            borderRadius="lg"
                            bg={isMe ? "blue.500" : "gray.200"}
                            color={isMe ? "white" : "gray.900"}
                          >
                            {msg.text && <Text fontSize="sm">{msg.text}</Text>}
                            {msg.image && (
                              <Image
                                src={msg.image}
                                alt="Shared attachment"
                                maxH="200px"
                                borderRadius="md"
                                mt={1}
                              />
                            )}
                          </Box>
                          {/* Seen receipt and time */}
                          <HStack
                            gap={1}
                            alignSelf={isMe ? "flex-end" : "flex-start"}
                          >
                            <Text fontSize="10px" color="fg.muted">
                              {formatMessageTime(msg.createdAt)}
                            </Text>
                            {isMe && msg.seen && (
                              <Icon
                                as={IoCheckmarkDoneSharp}
                                color="blue.400"
                                boxSize="12px"
                              />
                            )}
                          </HStack>
                        </Flex>
                      </Flex>
                    );
                  })}
                  <div ref={messageEndRef} />
                </VStack>
              )}
            </Box>

            {/* Message input */}
            <Box p={4} borderTop="1px solid" borderColor="border" bg="bg.panel">
              <form onSubmit={handleSendMessage}>
                <VStack gap={2} alignItems="stretch">
                  {imageFile && (
                    <Box
                      position="relative"
                      w="100px"
                      h="100px"
                      borderRadius="md"
                      overflow="hidden"
                    >
                      <Image
                        src={imageFile}
                        alt="Preview"
                        objectFit="cover"
                        w="full"
                        h="full"
                      />
                      <Button
                        position="absolute"
                        top={0}
                        right={0}
                        size="xs"
                        colorPalette="red"
                        onClick={() => setImageFile("")}
                      >
                        X
                      </Button>
                    </Box>
                  )}

                  <HStack gap={3}>
                    <Box
                      cursor="pointer"
                      onClick={() => fileInputRef.current.click()}
                      color="blue.500"
                      _hover={{ color: "blue.600" }}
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

                    <Input
                      placeholder="Type a message..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      borderRadius="full"
                      size="sm"
                    />

                    <Button
                      type="submit"
                      colorPalette="blue"
                      borderRadius="full"
                      size="sm"
                      loading={sendLoading}
                      disabled={!messageText.trim() && !imageFile}
                    >
                      <FaPaperPlane />
                    </Button>
                  </HStack>
                </VStack>
              </form>
            </Box>
          </Flex>
        ) : (
          <Flex
            justify="center"
            align="center"
            h="full"
            direction="column"
            gap={4}
            p={6}
          >
            <style>{`
              @keyframes bubbleFloat1 {
                0% { transform: translateY(0px) rotate(-2deg); }
                50% { transform: translateY(-8px) rotate(0deg); }
                100% { transform: translateY(0px) rotate(-2deg); }
              }
              @keyframes bubbleFloat2 {
                0% { transform: translateY(0px) rotate(3deg); }
                50% { transform: translateY(-12px) rotate(1deg); }
                100% { transform: translateY(0px) rotate(3deg); }
              }
            `}</style>

            <Box position="relative" w="200px" h="130px" mb={4}>
              {/* First speech bubble (Left-top, blue) */}
              <Box
                position="absolute"
                top="10px"
                left="10px"
                bg="blue.500"
                color="white"
                px={4}
                py={2.5}
                borderRadius="2xl"
                borderBottomLeftRadius="xs"
                fontSize="sm"
                fontWeight="bold"
                shadow="md"
                animation="bubbleFloat1 3s ease-in-out infinite"
              >
                우리 대화해요! 💬
              </Box>

              {/* Second speech bubble (Right-bottom, light blue) */}
              <Box
                position="absolute"
                bottom="10px"
                right="10px"
                bg="blue.100"
                color="blue.800"
                px={4}
                py={2.5}
                borderRadius="2xl"
                borderBottomRightRadius="xs"
                fontSize="sm"
                fontWeight="bold"
                shadow="md"
                animation="bubbleFloat2 3.5s ease-in-out infinite"
                style={{ animationDelay: "0.5s" }}
              >
                좋아요, 누구랑 할까요? 😊
              </Box>
            </Box>

            <VStack gap={1} textAlign="center">
              <Text fontSize="lg" fontWeight="bold" color="fg">
                대화를 시작해보세요
              </Text>
              <Text color="fg.muted" fontSize="sm" maxW="300px">
                왼쪽 대화 목록에서 상대를 선택하거나 검색창을 통해 새로운 대화
                상대를 찾아보세요.
              </Text>
            </VStack>
          </Flex>
        )}
      </Box>
    </Flex>
  );
};

export default ChatPage;
