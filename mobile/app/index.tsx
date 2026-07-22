import { Redirect } from 'expo-router';
import useUserStore from '../store/userStore';

export default function Index() {
  const { user } = useUserStore();

  if (user) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}
