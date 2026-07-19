import { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Text,
  VStack,
  Image,
  Textarea,
  Card,
  Spinner,
  HStack,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../store/userStore';
import { toaster } from '../components/ui/toaster';
import { readFileAsDataURL } from '../utils/fileUtils';

const UpdateProfilePage = () => {
  const { user, setUser, logout } = useUserStore();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [password, setPassword] = useState('');
  const [profilePic, setProfilePic] = useState(user?.profilePic || '');
  const [loading, setLoading] = useState(false);
  const [freezeLoading, setFreezeLoading] = useState(false);

  const [followingList, setFollowingList] = useState([]);
  const [loadingFollowing, setLoadingFollowing] = useState(true);
  const [unfollowLoadingId, setUnfollowLoadingId] = useState(null);

  useEffect(() => {
    const fetchFollowing = async () => {
      try {
        const res = await fetch('/api/users/following');
        const data = await res.json();
        if (data.error) {
          toaster.create({
            title: 'Error',
            description: data.error,
            type: 'error',
          });
          return;
        }
        setFollowingList(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingFollowing(false);
      }
    };
    fetchFollowing();
  }, []);

  const handleUnfollow = async (userId, username) => {
    const confirmUnfollow = window.confirm(`Are you sure you want to unfollow @${username || 'user'}?`);
    if (!confirmUnfollow) return;

    setUnfollowLoadingId(userId);
    try {
      const res = await fetch(`/api/users/follow/${userId}`, {
        method: 'PUT',
      });
      const data = await res.json();

      if (data.error) {
        toaster.create({
          title: 'Error',
          description: data.error,
          type: 'error',
        });
        return;
      }

      toaster.create({
        title: 'Success',
        description: 'Unfollowed successfully.',
        type: 'success',
      });

      setFollowingList((prev) => prev.filter((u) => u._id !== userId));
    } catch (err) {
      console.error(err);
      toaster.create({
        title: 'Error',
        description: 'Failed to unfollow user.',
        type: 'error',
      });
    } finally {
      setUnfollowLoadingId(null);
    }
  };

  // File upload and base64 conversion
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await readFileAsDataURL(file);
        setProfilePic(base64);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/users/update/${user._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          username,
          bio,
          password: password || undefined,
          profilePic,
        }),
      });

      const data = await res.json();
      if (data.error) {
        toaster.create({
          title: 'Error',
          description: data.error,
          type: 'error',
        });
        return;
      }

      toaster.create({
        title: 'Success',
        description: 'Profile updated successfully.',
        type: 'success',
      });
      setUser(data);
      navigate(`/${data.username}`);
    } catch (err) {
      toaster.create({
        title: 'Error',
        description: 'Something went wrong.',
        type: 'error',
      });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFreezeAccount = async () => {
    const confirmFreeze = window.confirm('Are you sure you want to freeze your account? You will be logged out automatically.');
    if (!confirmFreeze) return;

    setFreezeLoading(true);
    try {
      const res = await fetch('/api/users/freeze', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();

      if (data.error) {
        toaster.create({
          title: 'Error',
          description: data.error,
          type: 'error',
        });
        return;
      }

      toaster.create({
        title: 'Account Frozen',
        description: 'Your account has been frozen. You will be logged out.',
        type: 'warning',
      });

      logout();
      navigate('/');
    } catch (err) {
      toaster.create({
        title: 'Error',
        description: 'Failed to freeze account.',
        type: 'error',
      });
      console.error(err);
    } finally {
      setFreezeLoading(false);
    }
  };

  return (
    <Flex
      minH="80vh"
      align="flex-start"
      justify="center"
      px={4}
      py={8}
      gap={8}
      direction={{ base: 'column', md: 'row' }}
      w="full"
      maxW="4xl"
      mx="auto"
    >
      {/* Update Profile Card */}
      <Card.Root maxW="lg" w="full" p={6} shadow="xl" borderRadius="xl">
        <Card.Body>
          <VStack gap={6}>
            <Heading size="lg" fontWeight="bold" textAlign="center" w="full">
              Update Profile
            </Heading>

            <form onSubmit={handleUpdate} style={{ width: '100%' }}>
              <VStack gap={4} w="full">
                {/* Avatar upload */}
                <Flex
                  direction="column"
                  align="center"
                  justify="center"
                  w="full"
                  mb={2}
                >
                  <Image
                    src={profilePic || '/avatar.png'}
                    alt="profile picture"
                    boxSize="100px"
                    borderRadius="full"
                    objectFit="cover"
                    mb={3}
                    border="2px solid"
                    borderColor="border"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => fileInputRef.current.click()}
                  >
                    Change Picture
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    hidden
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </Flex>

                <Box w="full">
                  <Text
                    fontSize="xs"
                    fontWeight="semibold"
                    mb={1}
                    color="fg.muted"
                  >
                    Full Name
                  </Text>
                  <Input
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </Box>

                <Box w="full">
                  <Text
                    fontSize="xs"
                    fontWeight="semibold"
                    mb={1}
                    color="fg.muted"
                  >
                    Username
                  </Text>
                  <Input
                    placeholder="john.doe"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </Box>

                <Box w="full">
                  <Text
                    fontSize="xs"
                    fontWeight="semibold"
                    mb={1}
                    color="fg.muted"
                  >
                    Email Address
                  </Text>
                  <Input
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Box>

                <Box w="full">
                  <Text
                    fontSize="xs"
                    fontWeight="semibold"
                    mb={1}
                    color="fg.muted"
                  >
                    Bio
                  </Text>
                  <Textarea
                    placeholder="Write something about yourself..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                  />
                </Box>

                <Box w="full">
                  <Text
                    fontSize="xs"
                    fontWeight="semibold"
                    mb={1}
                    color="fg.muted"
                  >
                    New Password
                  </Text>
                  <Input
                    type="password"
                    placeholder="Leave empty to keep existing password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </Box>

                <Button
                  colorPalette="blue"
                  variant="solid"
                  w="full"
                  mt={2}
                  type="submit"
                  loading={loading}
                >
                  Save Changes
                </Button>
              </VStack>
            </form>

            <Box borderTop="1px solid" borderColor="border" w="full" pt={4}>
              <Text fontSize="sm" color="fg.muted" mb={2} textAlign="center">
                Temporary deactivate your account?
              </Text>
              <Button
                colorPalette="red"
                variant="outline"
                w="full"
                loading={freezeLoading}
                onClick={handleFreezeAccount}
                _hover={{ bg: 'red.600', color: 'white', borderColor: 'red.600' }}
              >
                Freeze Account
              </Button>
            </Box>
          </VStack>
        </Card.Body>
      </Card.Root>

      {/* Following List Card */}
      <Card.Root
        maxW={{ base: 'full', md: 'xs', lg: 'sm' }}
        w="full"
        p={6}
        shadow="xl"
        borderRadius="xl"
      >
        <Card.Body>
          <VStack gap={4} alignItems="stretch" w="full">
            <Heading size="md" fontWeight="bold">
              Following ({followingList.length})
            </Heading>

            {loadingFollowing ? (
              <Flex justify="center" py={10} w="full">
                <Spinner size="md" />
              </Flex>
            ) : followingList.length === 0 ? (
              <Box py={8} textAlign="center" w="full">
                <Text color="fg.muted" fontSize="sm">
                  You are not following anyone yet.
                </Text>
              </Box>
            ) : (
              <VStack
                gap={3}
                maxH="400px"
                overflowY="auto"
                pr={1}
                alignItems="stretch"
                w="full"
              >
                {followingList.map((fUser) => (
                  <Flex
                    key={fUser._id}
                    justify="space-between"
                    align="center"
                    gap={3}
                    w="full"
                  >
                    <HStack gap={3}>
                      <Image
                        src={fUser.profilePic || '/avatar.png'}
                        alt={fUser.username}
                        boxSize="36px"
                        borderRadius="full"
                        objectFit="cover"
                      />
                      <VStack align="flex-start" gap={0}>
                        <Text
                          fontSize="sm"
                          fontWeight="bold"
                          truncate
                          maxW="100px"
                        >
                          {fUser.username}
                        </Text>
                        <Text
                          fontSize="xs"
                          color="fg.muted"
                          truncate
                          maxW="100px"
                        >
                          {fUser.name}
                        </Text>
                      </VStack>
                    </HStack>
                    <Button
                      size="xs"
                      colorPalette="red"
                      variant="outline"
                      loading={unfollowLoadingId === fUser._id}
                      onClick={() => handleUnfollow(fUser._id, fUser.username)}
                      _hover={{ bg: 'red.600', color: 'white', borderColor: 'red.600' }}
                    >
                      Unfollow
                    </Button>
                  </Flex>
                ))}
              </VStack>
            )}
          </VStack>
        </Card.Body>
      </Card.Root>
    </Flex>
  );
};

export default UpdateProfilePage;
