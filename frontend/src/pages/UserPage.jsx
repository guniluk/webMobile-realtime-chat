import { useEffect, useState, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Box, Flex, Spinner, Text, VStack } from "@chakra-ui/react";
import UserHeader from "../components/UserHeader";
import PostItem from "../components/PostItem";
import usePostStore from "../store/postStore";
import useUserStore from "../store/userStore";
import { toaster } from "../components/ui/toaster";
import { mapPostForUI } from "../utils/postMapper";

const UserPage = () => {
  const { username } = useParams();
  const {
    posts,
    fetchUserPosts,
    fetchUserRepliedPosts,
    toggleLike,
    deletePost,
  } = usePostStore();
  const currentUser = useUserStore((state) => state.user);

  const [userProfile, setUserProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [activeTab, setActiveTab] = useState("threads");
  const [prevUsername, setPrevUsername] = useState(username);
  const [isFetching, setIsFetching] = useState(false);
  const containerRef = useRef(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [fetchingMore, setFetchingMore] = useState(false);
  const loadMoreRef = useRef(null);

  const prevTabRef = useRef(activeTab);
  const scrollPositions = useRef({ threads: 0, replies: 0 });
  const prevUsernameRef = useRef(username);

  // Render-time state synchronization when username changes (user profile navigation)
  if (username !== prevUsername) {
    setPrevUsername(username);
    setLoadingPosts(true);
    setActiveTab("threads");
    setIsFetching(false);
    setPage(1);
    setHasMore(true);
  }

  useEffect(() => {
    // Reset scroll positions if the user profile (username) has changed
    if (prevUsernameRef.current !== username) {
      scrollPositions.current = { threads: 0, replies: 0 };
      prevTabRef.current = "threads";
      prevUsernameRef.current = username;
    } else if (prevTabRef.current !== activeTab) {
      // Save scroll position of the previous tab before loading new posts
      scrollPositions.current[prevTabRef.current] = window.scrollY;
      prevTabRef.current = activeTab;
    }

    const getUser = async () => {
      setLoadingProfile(true);
      try {
        const res = await fetch(`/api/users/profile/${username}`);
        const data = await res.json();
        if (data.error) {
          toaster.create({
            title: "Error",
            description: data.error,
            type: "error",
          });
          setUserProfile(null);
          return;
        }
        setUserProfile(data);
      } catch (error) {
        console.error(error);
      } finally {
        setUserProfile((prev) => {
          setLoadingProfile(false);
          return prev;
        });
      }
    };

    const getPosts = async () => {
      // Synchronously lock the height to current DOM element's height prior to loading new data
      if (containerRef.current) {
        containerRef.current.style.minHeight = `${containerRef.current.clientHeight}px`;
      }
      setIsFetching(true);
      setPage(1);

      const dataLength =
        activeTab === "threads"
          ? (await fetchUserPosts(username, 1)).length
          : (await fetchUserRepliedPosts(username, 1)).length;

      setHasMore(dataLength === 20);
      setIsFetching(false);
      setLoadingPosts(false);

      // Clear style after rendering updates have settled on the browser paint timeline (150ms delay)
      setTimeout(() => {
        // Restore scroll position for the active tab
        const targetScroll = scrollPositions.current[activeTab] || 0;
        window.scrollTo(0, targetScroll);

        if (containerRef.current) {
          containerRef.current.style.minHeight = "500px"; // Keep base minH fallback
        }
      }, 150);
    };

    getUser();
    getPosts();
  }, [username, activeTab, fetchUserPosts, fetchUserRepliedPosts]);

  const loadMorePosts = useCallback(async () => {
    if (fetchingMore || !hasMore) return;
    setFetchingMore(true);
    const nextPage = page + 1;

    const dataLength =
      activeTab === "threads"
        ? (await fetchUserPosts(username, nextPage)).length
        : (await fetchUserRepliedPosts(username, nextPage)).length;

    setPage(nextPage);
    setHasMore(dataLength === 20);
    setFetchingMore(false);
  }, [
    username,
    activeTab,
    page,
    hasMore,
    fetchingMore,
    fetchUserPosts,
    fetchUserRepliedPosts,
  ]);

  useEffect(() => {
    if (loadingPosts) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !fetchingMore) {
          loadMorePosts();
        }
      },
      { threshold: 1.0 },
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
  }, [loadingPosts, hasMore, fetchingMore, page, loadMorePosts]);

  const handleToggleLike = async (postId) => {
    try {
      await toggleLike(postId, currentUser?._id);
    } catch (error) {
      toaster.create({
        title: "Error",
        description: error.message || "Failed to toggle like.",
        type: "error",
      });
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await deletePost(postId);
      toaster.create({
        title: "Success",
        description: "Post deleted successfully.",
        type: "success",
      });
    } catch (error) {
      toaster.create({
        title: "Error",
        description: error.message || "Failed to delete post.",
        type: "error",
      });
    }
  };

  if (loadingProfile) {
    return (
      <Flex justify="center" py={20}>
        <Spinner size="xl" />
      </Flex>
    );
  }

  if (!userProfile) {
    return (
      <Box py={20} textAlign="center">
        <Text fontSize="lg" color="fg.muted">
          User not found.
        </Text>
      </Box>
    );
  }

  return (
    <Box w="full" maxW="2xl" mx="auto" px={4} py={6}>
      <UserHeader
        user={userProfile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <VStack
        ref={containerRef}
        gap={4}
        w="full"
        mt={6}
        minH="500px"
        opacity={isFetching || loadingPosts ? 0.6 : 1}
        transition="opacity 0.2s ease-in-out"
      >
        {loadingPosts ? (
          <Flex justify="center" py={10} w="full">
            <Spinner size="lg" />
          </Flex>
        ) : posts.length === 0 ? (
          <Box
            py={10}
            textAlign="center"
            minH="400px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            w="full"
          >
            <Text color="fg.muted">
              {activeTab === "threads"
                ? "This user has no posts yet."
                : "This user has no replies yet."}
            </Text>
          </Box>
        ) : (
          <>
            {posts.map((post) => (
              <PostItem
                key={post._id}
                post={mapPostForUI(post, currentUser?._id, userProfile)}
                onLike={() => handleToggleLike(post._id)}
                onDelete={() => handleDeletePost(post._id)}
                onReply={() => {
                  if (activeTab === "threads") {
                    fetchUserPosts(username, 1);
                  } else {
                    fetchUserRepliedPosts(username, 1);
                  }
                }}
              />
            ))}

            {/* Observer element to trigger next page load */}
            {hasMore && (
              <Box
                ref={loadMoreRef}
                py={4}
                display="flex"
                justifyContent="center"
                w="full"
              >
                {fetchingMore && <Spinner size="sm" />}
              </Box>
            )}
          </>
        )}
      </VStack>
    </Box>
  );
};

export default UserPage;
