# Chakra UI v3 설치 및 사용 가이드

본 문서는 Vite + React 19 환경에서 **Chakra UI v3**를 설치하고 세팅하여 사용하는 방법을 쉽고 자세하게 설명합니다.

---

## 1. 패키지 설치 (Installation)

Chakra UI v3 핵심 라이브러리와 스타일 엔진인 Emotion을 먼저 설치합니다. 프론트엔드 폴더(`frontend/`)에서 아래 명령어를 실행합니다.

```bash
npm install @chakra-ui/react @emotion/react
```

---

## 2. Chakra UI CLI 스니펫 추가

Chakra UI v3는 개발자 경험(DX) 향상을 위해 핵심 컴포넌트(Provider, Color Mode 등)를 로컬 스니펫 파일로 직접 생성하여 커스터마이징할 수 있게 지원합니다.

아래 명령어를 실행하여 필수 스니펫인 **Provider**를 추가합니다.

```bash
npx @chakra-ui/cli snippet add provider
```

이 과정에서 CLI는 자동으로 다음 작업을 처리합니다.
- `src/components/ui/provider.jsx` 생성
- `src/components/ui/color-mode.jsx` 생성
- 다크 모드를 위한 `next-themes` 및 아이콘 팩 `react-icons` 패키지 자동 설치

---

## 3. Application 래핑 (Provider 세팅)

생성된 `Provider` 컴포넌트로 React 앱의 진입점을 감싸야 Chakra UI의 테마와 시스템 변수들이 동작합니다.

`src/main.jsx` 파일을 열고 다음과 같이 수정합니다.

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
// 1. 생성된 Provider 임포트
import { Provider } from './components/ui/provider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* 2. App 컴포넌트를 Provider로 감싸기 */}
    <Provider>
      <App />
    </Provider>
  </StrictMode>,
)
```

---

## 4. 컴포넌트 사용 및 데모 코드 작성

Chakra UI 컴포넌트들과 다크 모드 토글 버튼을 임포트하여 화면을 구성합니다. 

`src/App.jsx` 작성 예시:

```jsx
import { Container, Heading, Text, VStack, Button, Box } from '@chakra-ui/react'
import { ColorModeButton } from './components/ui/color-mode' // CLI로 생성된 다크모드 버튼

function App() {
  return (
    <Container maxW="md" py={12} centerContent>
      {/* 우측 상단 다크모드 토글 버튼 */}
      <Box position="absolute" top={4} right={4}>
        <ColorModeButton />
      </Box>

      <VStack gap={6} align="stretch" w="full" px={4}>
        <VStack gap={2} align="center">
          <Heading size="3xl" fontWeight="extrabold" color="teal.600">
            Realtime Chat
          </Heading>
          <Text color="fg.muted" textAlign="center">
            Chakra UI v3가 성공적으로 세팅되었습니다!
          </Text>
        </VStack>

        {/* 안내 카드 박스 */}
        <Box 
          p={6} 
          borderRadius="lg" 
          borderWidth="1px" 
          borderColor="border" 
          bg="bg.panel"
          shadow="sm"
        >
          <VStack gap={4} align="stretch">
            <Text fontWeight="semibold">설정 체크리스트</Text>
            <Text fontSize="sm" color="fg.muted">✅ Core 라이브러리 설치 완료</Text>
            <Text fontSize="sm" color="fg.muted">✅ Emotion styling 세팅 완료</Text>
            <Text fontSize="sm" color="fg.muted">✅ Provider & Color mode 추가 완료</Text>
            <Text fontSize="sm" color="fg.muted">✅ React 19 호환 완료</Text>
          </VStack>
        </Box>

        {/* 테마 컬러 팔레트가 적용된 버튼 */}
        <Button colorPalette="teal" size="lg" w="full">
          채팅방 입장하기
        </Button>
      </VStack>
    </Container>
  )
}

export default App
```

---

## 5. 핵심 변경 사항 및 꿀팁 (v2 vs v3)

* **colorScheme 대신 colorPalette 사용**: 버튼이나 컴포넌트의 테마 색상을 변경할 때, v2의 `colorScheme="teal"` 대신 v3에서는 `colorPalette="teal"`을 주로 사용합니다.
* **Fast Refresh 린트 오류 대처**: CLI가 자동 생성한 `color-mode.jsx` 파일에서 `react-refresh/only-export-components` 경고가 발생할 수 있습니다. 이를 방지하려면 파일 최상단에 아래 주석을 추가합니다.
  ```jsx
  /* eslint-disable react-refresh/only-export-components */
  ```
* **시맨틱 토큰(Semantic Tokens)**: 색상이나 테두리를 지정할 때 하드코딩된 값 대신 `bg="bg.panel"`, `borderColor="border"`, `color="fg.muted"` 와 같은 토큰을 사용하면 다크 모드 전환 시 자동으로 알맞은 색상으로 대응됩니다.
