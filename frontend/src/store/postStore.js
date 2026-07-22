import { create } from "zustand";

const usePostStore = create((set) => ({
  posts: [],
  setPosts: (posts) => set({ posts }),
  fetchFeedPosts: async (feedType = "all", page = 1, limit = 20) => {
    try {
      const res = await fetch(
        `/api/posts/feed?feedType=${feedType}&page=${page}&limit=${limit}`,
      );
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      if (page === 1) {
        set({ posts: data });
      } else {
        set((state) => ({ posts: [...state.posts, ...data] }));
      }
      return data;
    } catch (error) {
      console.error("Error fetching feed posts:", error);
      return [];
    }
  },
  fetchUserPosts: async (username, page = 1, limit = 20) => {
    try {
      const res = await fetch(
        `/api/posts/user/${username}?page=${page}&limit=${limit}`,
      );
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      if (page === 1) {
        set({ posts: data });
      } else {
        set((state) => ({ posts: [...state.posts, ...data] }));
      }
      return data;
    } catch (error) {
      console.error("Error fetching user posts:", error);
      return [];
    }
  },
  fetchUserRepliedPosts: async (username, page = 1, limit = 20) => {
    try {
      const res = await fetch(
        `/api/posts/user/replies/${username}?page=${page}&limit=${limit}`,
      );
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      if (page === 1) {
        set({ posts: data });
      } else {
        set((state) => ({ posts: [...state.posts, ...data] }));
      }
      return data;
    } catch (error) {
      console.error("Error fetching user replied posts:", error);
      return [];
    }
  },
  toggleLike: async (postId, userId) => {
    try {
      const res = await fetch(`/api/posts/like/${postId}`, {
        method: "PUT",
      });
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      set((state) => ({
        posts: state.posts.map((p) => {
          if (p._id === postId) {
            const isLiked = p.likes.includes(userId);
            return {
              ...p,
              likes: isLiked
                ? p.likes.filter((id) => id !== userId)
                : [...p.likes, userId],
            };
          }
          return p;
        }),
      }));
      return data;
    } catch (error) {
      console.error("Error toggling like:", error);
      throw error;
    }
  },
  deletePost: async (postId) => {
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      set((state) => ({
        posts: state.posts.filter((p) => p._id !== postId),
      }));
      return data;
    } catch (error) {
      console.error("Error deleting post:", error);
      throw error;
    }
  },
}));

export default usePostStore;
