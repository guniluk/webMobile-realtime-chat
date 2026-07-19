import { create } from 'zustand';
import { apiFetch } from '../lib/api';

interface Reply {
  _id?: string;
  userId: string;
  text: string;
  userProfilePic?: string;
  username?: string;
  createdAt: string;
}

interface Post {
  _id: string;
  postedBy: {
    _id: string;
    username: string;
    profilePic: string;
  } | string;
  content: string;
  postImage?: string;
  likes: string[];
  replies: Reply[];
  createdAt: string;
}

interface PostState {
  posts: Post[];
  setPosts: (posts: Post[]) => void;
  fetchFeedPosts: (feedType?: string, page?: number, limit?: number) => Promise<Post[]>;
  fetchUserPosts: (username: string) => Promise<Post[]>;
}

const usePostStore = create<PostState>((set) => ({
  posts: [],
  setPosts: (posts) => set({ posts }),
  fetchFeedPosts: async (feedType = 'all', page = 1, limit = 20) => {
    try {
      const data = await apiFetch(`/api/posts/feed?feedType=${feedType}&page=${page}&limit=${limit}`);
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
      console.error('Error fetching feed posts:', error);
      return [];
    }
  },
  fetchUserPosts: async (username) => {
    try {
      const data = await apiFetch(`/api/posts/user/${username}`);
      if (data.error) {
        throw new Error(data.error);
      }
      return data;
    } catch (error) {
      console.error('Error fetching user posts:', error);
      return [];
    }
  },
}));

export default usePostStore;
export type { Post, Reply };
