import { Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Container, Flex, Box, Button } from "@chakra-ui/react";
import { AiFillHome } from "react-icons/ai";
import { RxAvatar } from "react-icons/rx";
import { BsFillChatQuoteFill } from "react-icons/bs";
import { MdOutlineSettings } from "react-icons/md";
import { FiLogOut } from "react-icons/fi";

import UserPage from "./pages/UserPage";
import PostPage from "./pages/PostPage";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import UpdateProfilePage from "./pages/UpdateProfilePage";
import ChatPage from "./pages/ChatPage";

import useUserStore from "./store/userStore";
import useSocketStore from "./store/socketStore";
import useMessageStore from "./store/messageStore";
import { toaster } from "./components/ui/toaster";

const notificationAudio = new Audio("/notif`ication.mp3");
notificationAudio.volume = 0.5;

function App() {
  const { user, logout } = useUserStore();
  const { socket, connectSocket, disconnectSocket } = useSocketStore();
  const { pathname } = useLocation();
  const {
    conversations,
    setConversations,
    setMessages,
    selectedConversation,
    setSelectedConversation,
    fetchConversations,
  } = useMessageStore();

  useEffect(() => {
    if (user) {
      connectSocket(user._id);
    } else {
      disconnectSocket();
    }
    return () => {
      disconnectSocket();
    };
  }, [user, connectSocket, disconnectSocket]);

  // Play sound on incoming message
  const playNotificationSound = () => {
    try {
      notificationAudio.currentTime = 0;
      notificationAudio.play().catch((err) => {
        console.log("Audio playback prevented or failed:", err.message);
      });
    } catch (e) {
      console.log("Error playing notification sound:", e);
    }
  };

  // Global socket listener for new messages
  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = (message) => {
      // 1. If currently inside the active chat room of the sender, append message in state
      if (
        selectedConversation &&
        selectedConversation.userId === message.sender
      ) {
        setMessages((prev) => {
          if (!Array.isArray(prev)) return [message];
          return [...prev, message];
        });

        // Mark as seen immediately in DB
        if (
          selectedConversation.conversationId &&
          !selectedConversation.conversationId.startsWith("temp-")
        ) {
          fetch(`/api/messages/seen/${selectedConversation.userId}`, {
            method: "PUT",
          });
        }
      }

      if (message.sender !== user._id) {
        playNotificationSound();
      }

      // 2. Toast alerts
      // Trigger 3-second toaster alert if user is NOT on the chat page OR not on the active chat room with the sender
      const isChatPage = pathname === "/chat";
      const isSameChat =
        selectedConversation && selectedConversation.userId === message.sender;

      if (message.sender !== user._id && (!isChatPage || !isSameChat)) {
        const senderConv = conversations.find(
          (c) => c.participants[0]?._id === message.sender,
        );
        const senderName = senderConv?.participants[0]?.username || "Someone";

        toaster.create({
          title: `New message from ${senderName}`,
          description: message.text || "Sent an image",
          type: "info",
          duration: 3000,
        });
      }

      // 3. Update conversation last message status locally
      setConversations((prev) => {
        if (!Array.isArray(prev)) return [];
        const hasConv = prev.some((c) => c._id === message.conversationId);
        if (hasConv) {
          return prev.map((conv) => {
            if (conv._id === message.conversationId) {
              return {
                ...conv,
                lastMessage: {
                  text: message.text || "sent an image",
                  sender: message.sender,
                  seen: selectedConversation?.userId === message.sender,
                },
              };
            }
            return conv;
          });
        } else {
          // If conversation is completely new, fetch list from DB to append it with the airplane icon
          fetchConversations();
          return prev;
        }
      });
    };

    const handleMessagesSeen = ({ conversationId }) => {
      if (
        selectedConversation &&
        selectedConversation.conversationId === conversationId
      ) {
        setMessages((prev) => {
          if (!Array.isArray(prev)) return [];
          return prev.map((msg) => (!msg.seen ? { ...msg, seen: true } : msg));
        });
      }

      setConversations((prev) => {
        if (!Array.isArray(prev)) return [];
        return prev.map((conv) => {
          if (conv._id === conversationId) {
            return {
              ...conv,
              lastMessage: {
                ...conv.lastMessage,
                seen: true,
              },
            };
          }
          return conv;
        });
      });
    };

    const handleConversationDeleted = ({ conversationId }) => {
      setConversations((prev) => {
        if (!Array.isArray(prev)) return [];
        return prev.filter((conv) => conv._id !== conversationId);
      });

      if (
        selectedConversation &&
        selectedConversation.conversationId === conversationId
      ) {
        setSelectedConversation(null);
        setMessages([]);
      }
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("messagesSeen", handleMessagesSeen);
    socket.on("conversationDeleted", handleConversationDeleted);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("messagesSeen", handleMessagesSeen);
      socket.off("conversationDeleted", handleConversationDeleted);
    };
  }, [
    socket,
    user,
    selectedConversation,
    conversations,
    setMessages,
    setConversations,
    setSelectedConversation,
    fetchConversations,
    pathname,
  ]);

  const handleLogout = async () => {
    const confirmLogout = window.confirm("정말 로그아웃 하시겠습니까?");
    if (!confirmLogout) return;

    try {
      const res = await fetch("/api/users/logout", {
        method: "POST",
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
        title: "Logged Out",
        description: "Successfully logged out.",
        type: "info",
      });
      logout();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Box
      minH="100vh"
      pb={{ base: "80px", md: 10 }}
      display="flex"
      flexDirection="column"
      alignItems="center"
    >
      <Container maxW="4xl" w="full">
        <Header />

        {/* Navigation Bar for Logged In Users */}
        {user && (
          <Flex
            justify="center"
            gap={{ base: 3, md: 6 }}
            bg="bg.panel"
            p={3}
            border="2px solid"
            borderColor="border.emphasized"
            backdropFilter="blur(12px)"
            // Responsive layout options
            position={{ base: "fixed", md: "static" }}
            bottom={{ base: 0, md: "auto" }}
            left={{ base: 0, md: "auto" }}
            right={{ base: 0, md: "auto" }}
            w={{ base: "100%", md: "md" }}
            maxW={{ base: "100%", md: "md" }}
            borderRadius={{ base: "none", md: "full" }}
            borderWidth={{ base: "2px 0 0 0", md: "2px" }}
            mx="auto"
            mb={{ base: 0, md: 8 }}
            mt={{ base: 0, md: 4 }}
            zIndex="1000"
            boxShadow={{
              base: "0 -4px 16px rgba(0,0,0,0.15)",
              md: "0 4px 12px rgba(0,0,0,0.1)",
            }}
          >
            <Link to="/">
              <Button
                variant="ghost"
                size={{ base: "md", md: "lg" }}
                borderRadius="full"
                color={pathname === "/" ? "blue.500" : "fg.muted"}
                bg={pathname === "/" ? "blue.500/15" : "transparent"}
                _hover={{ bg: pathname === "/" ? "blue.500/25" : "bg.muted" }}
              >
                <Box
                  w={{ base: "24px", md: "28px" }}
                  h={{ base: "24px", md: "28px" }}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <AiFillHome size="100%" />
                </Box>
              </Button>
            </Link>
            <Link to={`/${user.username}`}>
              <Button
                variant="ghost"
                size={{ base: "md", md: "lg" }}
                borderRadius="full"
                color={
                  pathname === `/${user.username}` ? "blue.500" : "fg.muted"
                }
                bg={
                  pathname === `/${user.username}`
                    ? "blue.500/15"
                    : "transparent"
                }
                _hover={{
                  bg:
                    pathname === `/${user.username}`
                      ? "blue.500/25"
                      : "bg.muted",
                }}
              >
                <Box
                  w={{ base: "24px", md: "28px" }}
                  h={{ base: "24px", md: "28px" }}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <RxAvatar size="100%" />
                </Box>
              </Button>
            </Link>
            <Link to="/chat">
              <Button
                variant="ghost"
                size={{ base: "md", md: "lg" }}
                borderRadius="full"
                color={pathname.startsWith("/chat") ? "blue.500" : "fg.muted"}
                bg={
                  pathname.startsWith("/chat") ? "blue.500/15" : "transparent"
                }
                _hover={{
                  bg: pathname.startsWith("/chat") ? "blue.500/25" : "bg.muted",
                }}
              >
                <Box
                  w={{ base: "24px", md: "28px" }}
                  h={{ base: "24px", md: "28px" }}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <BsFillChatQuoteFill size="100%" />
                </Box>
              </Button>
            </Link>
            <Link to="/update">
              <Button
                variant="ghost"
                size={{ base: "md", md: "lg" }}
                borderRadius="full"
                color={pathname === "/update" ? "blue.500" : "fg.muted"}
                bg={pathname === "/update" ? "blue.500/15" : "transparent"}
                _hover={{
                  bg: pathname === "/update" ? "blue.500/25" : "bg.muted",
                }}
              >
                <Box
                  w={{ base: "24px", md: "28px" }}
                  h={{ base: "24px", md: "28px" }}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <MdOutlineSettings size="100%" />
                </Box>
              </Button>
            </Link>
            <Button
              variant="ghost"
              size={{ base: "md", md: "lg" }}
              borderRadius="full"
              onClick={handleLogout}
              colorPalette="red"
            >
              <Box
                w={{ base: "24px", md: "28px" }}
                h={{ base: "24px", md: "28px" }}
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <FiLogOut size="100%" />
              </Box>
            </Button>
          </Flex>
        )}

        <Routes>
          <Route
            path="/"
            element={user ? <HomePage /> : <Navigate to="/auth" />}
          />
          <Route
            path="/auth"
            element={!user ? <AuthPage /> : <Navigate to="/" />}
          />
          <Route
            path="/update"
            element={user ? <UpdateProfilePage /> : <Navigate to="/auth" />}
          />
          <Route
            path="/chat"
            element={user ? <ChatPage /> : <Navigate to="/auth" />}
          />
          <Route
            path="/:username"
            element={user ? <UserPage /> : <Navigate to="/auth" />}
          />
          <Route
            path="/:username/post/:pid"
            element={user ? <PostPage /> : <Navigate to="/auth" />}
          />
        </Routes>
      </Container>
    </Box>
  );
}

export default App;
