import { Flex, Text, Box, Image, Menu, Portal, HStack } from '@chakra-ui/react';
import { FaTrash } from 'react-icons/fa';
import { BsThreeDots } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import { toaster } from './ui/toaster';
import useUserStore from '../store/userStore';
import TimeAgo from './TimeAgo';

const Comment = ({ reply, onDelete }) => {
  const navigate = useNavigate();
  const currentUser = useUserStore((state) => state.user);

  const isReplyOwner = currentUser?._id === reply.userId;

  return (
    <Flex
      gap={4}
      py={4}
      w="full"
      borderBottom="1px solid"
      borderColor="border.subtle"
    >
      <Image
        src={reply.userProfilePic || '/avatar.png'}
        alt={`${reply.username} avatar`}
        boxSize="36px"
        borderRadius="full"
        objectFit="cover"
        flexShrink={0}
      />
      <Flex flexDirection="column" gap={1} flex={1}>
        {/* Username & Time */}
        <Flex justifyContent="space-between" alignItems="center" w="full">
          <Text fontSize="sm" fontWeight="bold" color="fg">
            {reply.username}
          </Text>
          <Flex gap={2} alignItems="center">
            <Text fontSize="xs" color="fg.muted">
              <TimeAgo date={reply.createdAt} />
            </Text>
            
            <Menu.Root positioning={{ placement: 'bottom-end' }}>
              <Menu.Trigger asChild>
                <Box cursor="pointer" color="fg.muted" _hover={{ color: 'fg' }}>
                  <BsThreeDots size={14} />
                </Box>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content bg="bg.panel" borderColor="border">
                    <Menu.Item
                      value="copy"
                      onSelect={() => {
                        const profileUrl = window.location.origin + `/${reply.username}`;
                        navigator.clipboard
                          .writeText(profileUrl)
                          .then(() => {
                            toaster.create({
                              title: 'Link Copied',
                              description: 'User profile link copied to clipboard.',
                              type: 'success',
                            });
                          });
                      }}
                    >
                      Copy Profile Link
                    </Menu.Item>
                    <Menu.Item
                      value="profile"
                      onSelect={() => navigate(`/${reply.username}`)}
                    >
                      Go to Profile
                    </Menu.Item>
                    {isReplyOwner && (
                      <Menu.Item
                        value="delete"
                        color="red.500"
                        onSelect={() => onDelete(reply.id)}
                      >
                        <HStack gap={2}>
                          <FaTrash size={12} />
                          <Text>Delete Reply</Text>
                        </HStack>
                      </Menu.Item>
                    )}
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </Flex>
        </Flex>

        {/* Text */}
        <Text fontSize="sm" color="fg" textAlign="left" mt={1}>
          {reply.text}
        </Text>
      </Flex>
    </Flex>
  );
};

export default Comment;
