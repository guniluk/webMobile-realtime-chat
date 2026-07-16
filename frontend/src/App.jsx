import { Container, Box } from '@chakra-ui/react';
import { ColorModeButton } from './components/ui/color-mode';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';

function App() {
  return (
    <Container maxW="md" py={12} centerContent>
      {/* 우측 상단 다크모드 토글 버튼 */}
      <Box position="absolute" top={4} right={4}>
        <ColorModeButton />
      </Box>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </Container>
  );
}

export default App;
