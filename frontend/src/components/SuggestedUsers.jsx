import { Box, Flex, Text, VStack, HStack, Image, Button, Spinner } from '@chakra-ui/react';
import { Link } from 'react-router-dom';

const SuggestedUsers = ({ users = [], loading = false, handleFollowUnfollow, variant = 'vertical' }) => {
  if (loading) {
    return (
      <Flex justify="center" py={4}>
        <Spinner size="sm" />
      </Flex>
    );
  }

  if (users.length === 0) {
    return null;
  }

  if (variant === 'horizontal') {
    return (
      <Box
        p={4}
        borderRadius="lg"
        border="1px solid"
        borderColor="border"
        bg="bg.panel"
        w="full"
        mb={4}
      >
        <Text fontWeight="bold" mb={3} fontSize="xs">
          Suggested for you
        </Text>
        <Flex
          gap={4}
          overflowX="auto"
          py={1}
          css={{
            '&::-webkit-scrollbar': { display: 'none' },
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
          }}
        >
          {users.map((u) => (
            <Box
              key={u._id}
              p={3}
              borderRadius="md"
              border="1px solid"
              borderColor="border"
              minW="120px"
              textAlign="center"
              bg="bg.muted"
            >
              <Link to={`/${u.username}`}>
                <VStack gap={1} align="center" mb={2}>
                  <Image
                    src={u.profilePic || '/avatar.png'}
                    alt="Avatar"
                    boxSize="40px"
                    borderRadius="full"
                    objectFit="cover"
                  />
                  <Text fontSize="10px" fontWeight="bold" truncate maxW="100px">
                    {u.username}
                  </Text>
                </VStack>
              </Link>
              <Button
                size="2xs"
                w="full"
                borderRadius="full"
                variant={u.following ? 'outline' : 'solid'}
                colorPalette={u.following ? 'gray' : 'blue'}
                onClick={() => handleFollowUnfollow(u._id)}
              >
                {u.following ? 'Unfollow' : 'Follow'}
              </Button>
            </Box>
          ))}
        </Flex>
      </Box>
    );
  }

  return (
    <Box
      py={6}
      px={4}
      borderRadius="lg"
      border="1px solid"
      borderColor="border"
      bg="bg.panel"
      w="full"
    >
      <Text fontWeight="bold" mb={6} fontSize="sm">
        Suggested Users
      </Text>
      <VStack gap={5} alignItems="stretch">
        {users.map((u) => (
          <Flex key={u._id} justify="space-between" align="center" gap={2}>
            {/* User Info */}
            <Link to={`/${u.username}`}>
              <HStack gap={3} _hover={{ textDecoration: 'underline' }}>
                <Image
                  src={u.profilePic || '/avatar.png'}
                  alt="Avatar"
                  boxSize="36px"
                  borderRadius="full"
                  objectFit="cover"
                />
                <VStack align="flex-start" gap={0}>
                  <Text fontSize="xs" fontWeight="bold">
                    {u.username}
                  </Text>
                  <Text fontSize="10px" color="fg.muted" truncate maxW="100px">
                    {u.name}
                  </Text>
                </VStack>
              </HStack>
            </Link>

            {/* Follow Button */}
            <Button
              size="xs"
              borderRadius="full"
              variant={u.following ? 'outline' : 'solid'}
              colorPalette={u.following ? 'gray' : 'blue'}
              onClick={() => handleFollowUnfollow(u._id)}
            >
              {u.following ? 'Unfollow' : 'Follow'}
            </Button>
          </Flex>
        ))}
      </VStack>
    </Box>
  );
};

export default SuggestedUsers;
