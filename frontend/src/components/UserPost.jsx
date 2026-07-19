import { useState } from 'react';
import { VStack } from '@chakra-ui/react';
import PostItem from './PostItem';
import { initialPostsData } from '../test/mockData';

const UserPost = () => {
  const [posts, setPosts] = useState(initialPostsData);

  const handleToggleLike = (postId) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          const nextLiked = !post.isLiked;
          return {
            ...post,
            isLiked: nextLiked,
            likes: nextLiked ? post.likes + 1 : post.likes - 1,
          };
        }
        return post;
      }),
    );
  };

  const handleToggleReply = (postId) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          const nextReplied = !post.isReplied;
          return {
            ...post,
            isReplied: nextReplied,
            replies: nextReplied ? post.replies + 1 : post.replies - 1,
          };
        }
        return post;
      }),
    );
  };

  return (
    <VStack gap={2} w="full" mt={2}>
      {posts.map((post) => (
        <PostItem
          key={post.id}
          post={post}
          onLike={() => handleToggleLike(post.id)}
          onReply={() => handleToggleReply(post.id)}
        />
      ))}
    </VStack>
  );
};

export default UserPost;
