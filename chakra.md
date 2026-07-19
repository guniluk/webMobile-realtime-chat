# ⚡ Chakra UI v3 설치 및 세팅 가이드 (Vite + React 19)

본 문서는 Vite + React 19 환경에서 **Chakra UI v3**를 설치하고 프로젝트에 완벽하게 세팅하는 전체 단계와 활용 팁을 정리한 가이드라인입니다.

## 📌 전체 세팅 프로세스 요약

```mermaid
graph TD
    A["1. Core 라이브러리 설치"] --> B["2. CLI 스니펫 추가 (Provider & Toaster)"]
    B --> C["3. 전역 Toaster 설정 (provider.jsx)"]
    C --> D["4. Application 래핑 (main.jsx)"]
    D --> E["5. Fast Refresh 린트 오류 해결"]
```

---

## 1단계. Core 라이브러리 설치 (Installation)
Chakra UI v3 핵심 라이브러리와 스타일 엔진인 Emotion을 설치합니다. 프론트엔드 폴더(`frontend/`) 경로에서 아래 명령어를 실행합니다.

```bash
npm install @chakra-ui/react @emotion/react
```

---

## 2단계. Chakra UI CLI 필수 스니펫 추가
Chakra UI v3는 개발자 커스터마이징 유연성을 극대화하기 위해 핵심 기능(테마, 다크 모드, 토스트 등)을 로컬 컴포넌트 스니펫 파일 형태로 직접 주입하여 관리합니다.

### ① 테마 및 다크 모드 프로바이더 스니펫 추가
```bash
npx @chakra-ui/cli snippet add provider
```
* **생성되는 파일**: 
  * `src/components/ui/provider.jsx`
  * `src/components/ui/color-mode.jsx`
* **자동 수행 작업**: 다크 모드 지원을 위해 `next-themes` 및 아이콘 팩인 `react-icons` 패키지가 자동으로 설치됩니다.

### ② 토스트(Toast) 매니저 스니펫 추가
```bash
npx @chakra-ui/cli snippet add toaster
```
* **생성되는 파일**: 
  * `src/components/ui/toaster.jsx`

---

## 3단계. 토스트 컴포넌트 전역 등록 (Global Setup)
생성된 토스트가 화면 어느 곳에서든 정상적으로 마운트 및 노출될 수 있도록 글로벌 Provider 내부 구조에 `<Toaster />` 컴포넌트를 이식합니다.

`src/components/ui/provider.jsx` 파일을 열고 다음과 같이 수정합니다.

```jsx
'use client';

import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { ColorModeProvider } from './color-mode';
import { Toaster } from './toaster'; // 1. toaster 컴포넌트 임포트

export function Provider(props) {
  return (
    <ChakraProvider value={defaultSystem}>
      <ColorModeProvider {...props} />
      <Toaster /> {/* 2. Toaster 컨테이너 추가 */}
    </ChakraProvider>
  );
}
```

---

## 4단계. Application 래핑 (Provider 세팅)
Chakra UI 테마와 스타일 시스템이 동작하도록 React 앱의 최상위 진입점을 `Provider` 컴포넌트로 감쌉니다.

`src/main.jsx` 파일을 열고 다음과 같이 수정합니다.

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from './components/ui/provider.jsx' // 1. 생성된 Provider 임포트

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

## 5단계. Fast Refresh 린트(ESLint) 오류 대처
Chakra CLI를 통해 생성된 `color-mode.jsx`와 `toaster.jsx` 파일은 컴포넌트 이외에 상수 및 일반 유틸리티 함수(예: `useColorMode`, `toaster` 객체)를 함께 `export` 하므로, React Fast Refresh 린트 룰 경고가 발생할 수 있습니다. 

이를 방지하기 위해 생성된 두 파일의 **최상단(1라인)**에 아래의 주석을 반드시 추가해 줍니다.

```jsx
/* eslint-disable react-refresh/only-export-components */
```

---

## 💡 Chakra UI v3 핵심 변경점 & 꿀팁

### ① `colorScheme` 대신 `colorPalette` 사용
* v2에서 사용하던 `colorScheme="teal"` 속성 대신, v3에서는 **`colorPalette="teal"`** 속성을 활용하여 통일된 컬러 시스템을 맵핑합니다.

### ② 시맨틱 토큰(Semantic Tokens) 활용한 다크 모드 대응
* 색상이나 경계선을 하드코딩하지 않고, `bg="bg.panel"`, `borderColor="border"`, `color="fg.muted"` 와 같은 시맨틱 토큰을 사용하면 다크 모드로 전환 시 프레임워크가 배경색 및 전경색을 적절하게 자동 대응합니다.

### ③ 토스트(Toast) 알림 호출 및 위치 커스텀
* **호출 방법**:
  ```javascript
  import { toaster } from './ui/toaster';
  
  toaster.create({
    title: '성공',
    description: '작업이 완료되었습니다.',
    type: 'success', // 'success' | 'info' | 'warning' | 'error' | 'loading'
  });
  ```
* **위치 커스텀**: `src/components/ui/toaster.jsx`에서 `createToaster` 옵션 중 `placement` 값을 수정하여 토스트의 출력 좌표를 바꿉니다.
  ```javascript
  export const toaster = createToaster({
    placement: 'bottom', // 'bottom' (화면 중앙 아래) | 'bottom-end' (우측 아래) 등
    pauseOnPageIdle: true,
  });
  ```
