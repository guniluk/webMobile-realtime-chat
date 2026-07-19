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
  fetchFeedPosts: () => Promise<Post[]>;
  fetchUserPosts: (username: string) => Promise<Post[]>;
}

const usePostStore = create<PostState>((set) => ({
  posts: [],
  setPosts: (posts) => set({ posts }),
  fetchFeedPosts: async () => {
    try {
      const data = await apiFetch('/api/posts/feed');
      if (data.error) {
        throw new Error(data.error);
      }
      set({ posts: data });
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
