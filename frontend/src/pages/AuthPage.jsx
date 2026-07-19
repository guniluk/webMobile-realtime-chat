import { useState } from 'react';
import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Text,
  VStack,
  HStack,
  Card,
} from '@chakra-ui/react';
import { toaster } from '../components/ui/toaster';
import useUserStore from '../store/userStore';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const setUser = useUserStore((state) => state.setUser);

  // Form states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const endpoint = isLogin ? '/api/users/login' : '/api/users/signup';
    const bodyData = isLogin
      ? { username, password }
      : { name, email, username, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });

      const data = await res.json();
      if (data.error) {
        toaster.create({
          title: 'Error',
          description: data.error,
          type: 'error',
        });
        setLoading(false);
        return;
      }

      toaster.create({
        title: isLogin ? 'Welcome Back!' : 'Account Created',
        description: isLogin
          ? 'Logged in successfully.'
          : 'Welcome to Chat Room!',
        type: 'success',
      });

      setUser(data);
    } catch (err) {
      toaster.create({
        title: 'Error',
        description: 'Something went wrong. Please try again.',
        type: 'error',
      });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex minH="60vh" align="center" justify="center" px={4}>
      <Card.Root maxW="md" w="full" p={6} shadow="xl" borderRadius="xl">
        <Card.Body>
          <VStack gap={6}>
            <VStack gap={1} textAlign="center" w="full">
              <Heading size="lg" fontWeight="bold">
                {isLogin ? 'Login to Chat Room' : 'Create an Account'}
              </Heading>
              <Text fontSize="sm" color="fg.muted">
                {isLogin
                  ? 'Enter your credentials to access your account'
                  : 'Get started by filling out the details below'}
              </Text>
            </VStack>

            <form onSubmit={handleSubmit} style={{ width: '100%' }}>
              <VStack gap={4} w="full">
                {!isLogin && (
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
                      required
                    />
                  </Box>
                )}

                {!isLogin && (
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
                      required
                    />
                  </Box>
                )}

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
                    required
                  />
                </Box>

                <Box w="full">
                  <Text
                    fontSize="xs"
                    fontWeight="semibold"
                    mb={1}
                    color="fg.muted"
                  >
                    Password
                  </Text>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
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
                  {isLogin ? 'Sign In' : 'Sign Up'}
                </Button>
              </VStack>
            </form>

            <HStack justify="center" w="full" fontSize="sm">
              <Text color="fg.muted">
                {isLogin
                  ? "Don't have an account?"
                  : 'Already have an account?'}
              </Text>
              <Button
                variant="plain"
                size="sm"
                colorPalette="blue"
                fontWeight="semibold"
                onClick={() => setIsLogin(!isLogin)}
                p={0}
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </Button>
            </HStack>
          </VStack>
        </Card.Body>
      </Card.Root>
    </Flex>
  );
};

export default AuthPage;
