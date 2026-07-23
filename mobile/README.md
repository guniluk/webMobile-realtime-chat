# 📱 Cozy Room - Mobile App (Expo SDK 54)

> **React Native (Expo SDK 54)**, **Expo Router**, **Zustand**, **AsyncStorage**를 활용한 모바일 크로스플랫폼(iOS / Android) 앱 클라이언트입니다.

---

## 🛠 주요 사용 기술 스택 (Tech Stack)

- **Framework**: Expo (React Native SDK 54)
- **Navigation**: Expo Router (File-based Routing, Stack & Tabs)
- **State Management**: Zustand + `@react-native-async-storage/async-storage`
- **Realtime Communication**: `socket.io-client`
- **Hardware Integration**: `expo-haptics` (촉각 햅틱 피드백), `expo-image-picker` (카메라/갤러리 접근)
- **Styling**: React Native StyleSheet + Custom Dynamic Theme Tokens (`useThemeColors`)
- **Icons**: `@expo/vector-icons` (Ionicons)

---

## 📁 디렉터리 구조 (Directory Structure)

```text
mobile/
 ├─ app/                 # Expo Router 파일 기반 라우트 경로
 │   ├─ (auth)/          # 로그인/회원가입 인증 스택
 │   ├─ (tabs)/          # 하단 탭 내비게이션 (Feed, Search, Chat, Profile)
 │   │   └─ chat/index.tsx   # 대화방 목록 및 3글자 실시간 사용자 검색
 │   ├─ chat-room.tsx    # 1:1 실시간 대화방 화면 (소켓 수신, 햅틱, 비동기 안전 갱신)
 │   ├─ post-detail.tsx  # 포스트 상세 및 댓글 작성
 │   ├─ user-profile.tsx  # 타 유저 프로필 및 팔로우/언팔로우
 │   ├─ _layout.tsx      # 루트 스택 레이아웃 & 테마 토글 버튼
 │   └─ index.tsx        # 인증 세션 확인 후 자동 리다이렉트 (Root)
 ├─ components/          # 메모이제이션 리액트 네이티브 컴포넌트
 │   ├─ PostCard.tsx     # 피드 게시물 카드
 │   ├─ ReplyCard.tsx    # 댓글 카드
 │   ├─ ChatItem.tsx     # 대화목록 카드 (온라인 뱃지, 안읽음 표시)
 │   └─ ThemeToggleButton.tsx # 테마 변경 버튼
 ├─ store/               # Zustand 전역 스토어 (userStore, themeStore, messageStore 등)
 ├─ constants/           # Dark/Light 테마 토큰 및 backend IP 자동 설정 (api.ts)
 ├─ assets/              # 프론트엔드와 통일된 디폴트 아바타 및 기본 이미지 자산
 └─ lib/                 # fetch API Wrapper (`apiFetch`), Haptics, Utils (`utils.ts`)
```

---

## 🚀 시작 가이드 (Getting Started)

### 1. 패키지 설치
```bash
npm install
```

### 2. 백엔드 서버 연동 확인
`constants/api.ts` 파일에서 Expo 실행 환경의 IP 주소를 자동으로 감지하거나, 필요 시 `http://YOUR_LOCAL_IP:3000` 주소로 갱신됩니다.

### 3. Expo 개발 서버 시작
```bash
npx expo start
```

### 4. 실행 옵션
- **스마트폰 실기기 (Expo Go)**: 플레이스토어/앱스토어에서 Expo Go 앱을 다운로드한 후, 터미널에 표시된 QR 코드를 스캔합니다.
- **iOS 시뮬레이터 (Mac)**: 터미널에서 `i` 키 입력
- **Android 에뮬레이터**: 터미널에서 `a` 키 입력

---

## 🔧 최근 주요 버그 수정 및 안정화 내역

1. **대화방 메시지 비동기 로딩 레이스 컨디션 해결**:
   - `chat-room.tsx` 진입 시 `isCancelled` 클린업 패턴을 적용하여, 백엔드 API에서 성공적으로 반환된 메시지 데이터가 상태 업데이트(`setMessages`) 단계에서 누락되거나 무시되는 문제를 원천 차단했습니다.
2. **라우트 파라미터 타입 단일화**:
   - `useLocalSearchParams`에서 `userId` 및 `conversationId` 파라미터가 배열 형태로 수신되는 경우를 예방하는 `getSingleParam` 유틸리티를 적용했습니다.
3. **읽음 처리 Non-blocking 전환**:
   - 메시지 목록 로딩 후 `seen` 상태 업데이트 API 호출이 실패하더라도 UI 렌더링에 영향이 없도록 분리 처리했습니다.

