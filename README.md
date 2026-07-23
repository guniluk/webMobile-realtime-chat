# 🌟 Cozy Room (코지 룸) - 실시간 채팅 & 소셜 네트워킹 플랫폼

> **MERN 스택 (MongoDB, Express, React, Node.js)**과 **Socket.io**, 그리고 **Expo (React Native)**를 활용한 **크로스 플랫폼 실시간 1:1 채팅 & 마이크로블로그(SNS)** 애플리케이션입니다.

웹 브라우저(Web)와 모바일 앱(iOS / Android)이 **하나의 백엔드 및 실시간 소켓 서버**로 완전하게 통합 연동됩니다.

---

<a id="table-of-contents"></a>
## 📌 목차 (Table of Contents)

1. [📖 1. 프로젝트 소개 & 특징](#sec-1)
2. [📸 2. 주요 핵심 기능](#sec-2)
3. [🛠 3. 기술 스택](#sec-3)
4. [📂 4. 프로젝트 구조](#sec-4)
5. [🚀 5. 초보자를 위한 단계별 구동 가이드](#sec-5)
6. [💡 6. 핵심 라이브러리 사용법 & 실전 가이드](#sec-6)
   - [6.1 Socket.io (실시간 1:1 양방향 메시징)](#sec-6-1)
   - [6.2 Zustand (전역 상태 관리 & 영구 저장)](#sec-6-2)
   - [6.3 Chakra UI v3 (시맨틱 다크/라이트 테마)](#sec-6-3)
   - [6.4 Expo Router & React Native (모바일 내비게이션 & 햅틱)](#sec-6-4)
   - [6.5 Mongoose & JWT & Cloudinary (백엔드 DB & 이미지)](#sec-6-5)
7. [⚡ 7. 성능 & 비동기 최적화 기법](#sec-7)
8. [❓ 8. 자주 묻는 질문 (FAQ) & 트러블슈팅](#sec-8)

---

<a id="sec-1"></a>
## 📖 1. 프로젝트 소개 & 특징

**Cozy Room**은 현대적인 반응형 웹 브라우저 사용자 경험과 네이티브 모바일 앱 사용자 경험을 동시에 제공하는 소셜 라이브 플랫폼입니다.

* **동일 백엔드 통합**: Node.js REST API와 Socket.io 실시간 통신 서버 하나로 웹과 모바일 앱이 동시에 데이터를 주고받습니다.
* **직관적인 UX**: 깔끔한 다크/라이트 디자인 시스템과 실시간 읽음 표시(`Seen`), 온라인 상태 표시(`Online Badge`)를 지원합니다.
* **실시간 유저 검색**: 디바운스가 적용된 유저 실시간 검색 기능으로 원하는 사용자를 즉시 찾아 1:1 채팅을 시작할 수 있습니다.

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-2"></a>
## 📸 2. 주요 핵심 기능

### 💬 실시간 1:1 채팅 & 소켓 동기화 (Realtime Chat)
* **Socket.io 실시간 양방향 메시징**: 텍스트 메시지 및 이미지(Cloudinary 연동)를 지연 없이 실시간 전달합니다.
* **실시간 접속 상태 (Online Badge)**: 사용자 아바타 옆에 초록색(온라인) / 회색(오프라인) 상태 뱃지가 실시간으로 반영됩니다.
* **메시지 읽음 처리 (Seen/Unseen)**: 메시지를 열람하면 상대방 대화창의 체크 표시가 `✓✓` (파란색/읽음)로 실시간 업데이트됩니다.
* **실시간 토스트 알림 & 햅틱 피드백**: 다른 화면에 있어도 상대방이 보낸 메시지 수신 시 전역 토스트 알림과 미세 햅틱 진동(모바일)이 발생합니다.

### 🔍 지능형 유저 디스커버리 (Live User Search)
* **3글자 이상 실시간 유저 검색**: 검색창에 3글자 이상 입력 시 300ms 디바운스를 통해 백엔드에서 일치하는 유저들을 즉시 찾아 드롭다운으로 표시합니다.
* **검색 UI/UX 최적화**: 입력창 왼쪽에 **검색 아이콘(🔍)**, 오른쪽에 입력 텍스트 초기화 **X 버튼**이 배치되어 편리한 검색 환경을 제공합니다.
* **다이렉트 대화 개설**: 검색된 사용자 카드 클릭 한 번으로 즉시 1:1 대화방을 시작할 수 있습니다.

### 📝 마이크로블로그 피드 & 프로필 (SNS Feed & Profile)
* **타임라인 피드 (Feed)**: 한 게시물당 최대 500자 텍스트와 사진을 첨부할 수 있으며, 전체/팔로잉 탭으로 피드를 전환할 수 있습니다.
* **좋아요 & 댓글 시스템**: 좋아요/댓글을 남긴 포스트에 하이라이팅이 적용되며, 댓글은 **최신순 정렬**로 상단에 가장 먼저 표시됩니다.
* **추천 유저 (Suggested Users)**: 내가 팔로우하지 않은 유저를 추천받아 즉시 팔로우/언팔로우할 수 있습니다.
* **팔로잉 실시간 글로벌 동기화**: 홈 피드나 유저 상세 프로필에서 팔로우 시 마이 프로필의 팔로잉 목록에 즉시 반영됩니다.

### 🎨 다크 & 라이트 테마 시스템 (Dark/Light Theme)
* **동적 테마 전환**: ☀️(라이트) / 🌙(다크) 모드를 자유롭게 전환할 수 있습니다.
* **웹/모바일 아바타 자산 일치**: 프론트엔드 웹과 모바일 앱 전체에서 동일한 심플 디폴트 프로필 아이콘 자산이 적용되어 통일된 UI/UX 경험을 제공합니다.

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-3"></a>
## 🛠 3. 기술 스택

| 구분 | 기술 / 라이브러리 | 설명 |
| :--- | :--- | :--- |
| **Backend** | **Node.js, Express.js** | RESTful API 서버 (ES Modules) |
| | **MongoDB & Mongoose** | 데이터베이스 및 Schema ODM |
| | **Socket.io** | 실시간 양방향 소켓 통신 서버 |
| | **JWT & bcryptjs** | 사용자 인증 토큰 발급 및 암호화 |
| | **Cloudinary** | 프로필 및 게시물 이미지 호스팅 |
| **Web Frontend** | **React 19 & Vite** | 최신 리액트 웹 클라이언트 |
| | **Chakra UI v3** | 웹 다크/라이트 디자인 시스템 |
| | **Zustand** | 전역 상태 관리 라이브러리 |
| **Mobile Frontend** | **React Native (Expo SDK 54)** | 크로스플랫폼 모바일 앱 환경 |
| | **Expo Router** | 파일 기반(File-based) 스택 및 탭 라우팅 |
| | **Zustand + AsyncStorage** | 세션 영구 보관 전역 데이터베이스 |
| | **Expo Haptics** | 터치 반응형 햅틱 피드백 |

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-4"></a>
## 📂 4. 프로젝트 구조

```text
webMobile-realtime-chat/
 ├─ backend/             # 백엔드 서버 (Node.js + Express + Socket.io)
 │   ├─ controllers/     # API 비즈니스 로직 (User, Post, Message)
 │   ├─ models/          # MongoDB 데이터 모델 (User, Post, Conversation, Message)
 │   ├─ routes/          # Express API 엔드포인트 정의
 │   ├─ middleware/      # 인증 검증 미들웨어 (protectRoute.js)
 │   ├─ socket/          # Socket.io 실시간 서버 (socket.js)
 │   └─ server.js        # 백엔드 진입점
 │
 ├─ frontend/            # 웹 프론트엔드 (React 19 + Vite + Chakra UI v3)
 │   ├─ src/components/  # UI 공통 컴포넌트 (검색창 아이콘, 토스트 등)
 │   ├─ src/pages/       # 웹 전용 페이지 (Home, Auth, User, Post, Chat, Settings)
 │   ├─ src/store/       # Zustand 웹 전역 상태 관리 (user, socket, post, message)
 │   └─ src/main.jsx     # 웹 메인 진입점
 │
 └─ mobile/              # 모바일 클라이언트 (Expo SDK 54 + React Native)
     ├─ app/             # Expo Router 기반 스택 & 탭 화면 경로 (chat-room, post-detail 등)
     ├─ components/      # 메모이제이션 리액트 컴포넌트 (PostCard, ReplyCard, ChatItem)
     ├─ store/           # Zustand 모바일 전역 상태 (userStore, themeStore, messageStore 등)
     ├─ constants/       # 테마 컬러 토큰 및 API 주소 자동 감지
     ├─ assets/          # 기본 아바타 아이콘 자산
     └─ lib/             # API 클라이언트 및 유틸리티 헬퍼 (api.ts, utils.ts)
```

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-5"></a>
## 🚀 5. 초보자를 위한 단계별 구동 가이드

### 0단계. 사전 준비물 (Prerequisites)
1. **Node.js (LTS 버전)**: [공식 홈페이지](https://nodejs.org)에서 LTS 버전을 설치합니다 (`node -v`로 확인).
2. **MongoDB Database**: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) 무료 클라우드 주소 준비
3. **Cloudinary 계정**: [Cloudinary](https://cloudinary.com) 가입 후 Dashboard의 Cloud Name, API Key, Secret 준비

### 1단계. 백엔드(Backend) 실행
```bash
cd backend
npm install
```
`backend/.env` 파일 생성:
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your_secret_jwt_key
MONGO_URI=your_mongodb_connection_string
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```
서버 구동:
```bash
npm start
```

### 2단계. 프론트엔드 웹(Frontend Web) 실행
```bash
cd frontend
npm install
npm run dev
```
브라우저로 **`http://localhost:5173`** 접속.

### 3단계. 모바일 앱(Mobile Client) 실행
```bash
cd mobile
npm install
npx expo start
```
스마트폰 Expo Go 앱 스캔 또는 iOS/Android 에뮬레이터 키 입력 (`i` / `a`).

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-6"></a>
## 💡 6. 핵심 라이브러리 사용법 & 실전 가이드

이 프로젝트에서 핵심적으로 사용된 라이브러리들의 작동 방식과 실제 활용 코드를 쉽게 설명합니다.

---

<a id="sec-6-1"></a>
### 6.1 Socket.io (실시간 1:1 양방향 메시징)

**Socket.io**는 백엔드와 클라이언트 간 웹소켓(WebSocket) 기반 양방향 커넥션을 유지해, 서버가 클라이언트에게 실시간 데이터를 즉시 쏘아줄 수 있는 라이브러리입니다.

#### 1) 백엔드 접속 매핑 (`backend/socket/socket.js`)
```javascript
import { Server } from "socket.io";

const userSocketMap = {}; // { userId: socketId }

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId && userId !== "undefined") {
    userSocketMap[userId] = socket.id; // 온라인 매핑
  }

  // 온라인 유저 목록 브로드캐스트
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export const getRecipientSocketId = (recipientId) => userSocketMap[recipientId];
```

#### 2) 메시지 발송 시 소켓 전송 (`backend/controllers/messageController.js`)
```javascript
const recipientSocketId = getRecipientSocketId(recipientId);
if (recipientSocketId) {
  // 수신자에게만 1:1 실시간 이벤트 전달
  io.to(recipientSocketId).emit("newMessage", newMessage);
}
```

#### 3) 클라이언트 소켓 수신 (`mobile/app/chat-room.tsx`)
```javascript
useEffect(() => {
  if (!socket) return;

  const handleNewMessage = (message) => {
    setMessages((prev) => [...prev, message]);
  };

  socket.on("newMessage", handleNewMessage);
  return () => socket.off("newMessage", handleNewMessage);
}, [socket]);
```

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-6-2"></a>
### 6.2 Zustand (전역 상태 관리 & 영구 저장)

**Zustand**는 Context API나 Redux에 비해 복잡한 설정 없이 단 몇 줄로 전역 상태를 만들고, 필요한 조각(Selector)만 구독할 수 있는 모던 상태 관리 라이브러리입니다.

#### 1) 스토어 정의 예시 (`frontend/src/store/userStore.js`)
```javascript
import { create } from "zustand";

const useUserStore = create((set) => ({
  user: JSON.parse(localStorage.getItem("user-chat")) || null,
  setUser: (user) => {
    if (user) localStorage.setItem("user-chat", JSON.stringify(user));
    else localStorage.removeItem("user-chat");
    set({ user });
  },
  logout: () => {
    localStorage.removeItem("user-chat");
    set({ user: null });
  },
}));

export default useUserStore;
```

#### 2) 컴포넌트에서 사용법 (Selector 권장)
```jsx
// state.user만 구독하여 다른 상태 변화 시 불필요한 리렌더링 방지
const user = useUserStore((state) => state.user);
const setUser = useUserStore((state) => state.setUser);
```

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-6-3"></a>
### 6.3 Chakra UI v3 (시맨틱 다크/라이트 테마)

**Chakra UI v3**는 React 19와 조화를 이루는 최신 UI 컴포넌트 라이브러리입니다. 시맨틱 토큰을 활용하면 별도의 조건문 없이 다크/라이트 모드가 자동 대응됩니다.

#### 1) 글로벌 Provider 세팅 (`frontend/src/components/ui/provider.jsx`)
```jsx
import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import { ColorModeProvider } from "./color-mode";
import { Toaster } from "./toaster";

export function Provider(props) {
  return (
    <ChakraProvider value={defaultSystem}>
      <ColorModeProvider {...props} />
      <Toaster />
    </ChakraProvider>
  );
}
```

#### 2) 시맨틱 토큰으로 다크모드 무결성 유지 예시
```jsx
<Box bg="bg.panel" borderColor="border" color="fg.muted" p={4} borderRadius="md">
  다크 모드와 라이트 모드에서 배경색과 글자색이 자동으로 바뀝니다.
</Box>
```

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-6-4"></a>
### 6.4 Expo Router & React Native (모바일 내비게이션 & 햅틱)

**Expo Router**는 Next.js처럼 폴더와 파일 구조 기반으로 앱 화면 경로를 생성해주는 최신 파일 라우팅 라이브러리입니다.

#### 1) 화면 이동 및 파라미터 전달 (`mobile/app/(tabs)/chat/index.tsx`)
```typescript
import { useRouter } from "expo-router";

const router = useRouter();

router.push({
  pathname: "/chat-room",
  params: {
    userId: targetUser._id,
    username: targetUser.username,
  },
});
```

#### 2) 파라미터 수신 및 햅틱 피드백 (`mobile/app/chat-room.tsx`)
```typescript
import { useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";

const params = useLocalSearchParams<{ userId: string }>();

const handlePress = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
};
```

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-6-5"></a>
### 6.5 Mongoose & JWT & Cloudinary (백엔드 DB & 이미지)

* **Mongoose**: MongoDB 데이터 구조를 Schema 형태로 정의하고 데이터 조회를 용이하게 도와줍니다.
* **JWT (JSON Web Token)**: 암호화된 사용자 로그인 토큰을 쿠키(Cookie) 또는 Authorization Header로 전달해 인증을 처리합니다.
* **Cloudinary**: 사용자가 업로드한 아바타 및 게시물/채팅 이미지를 클라우드 서버에 자동 압축 저장하고 CDN URL을 제공합니다.

#### 인증 미들웨어 처리 예시 (`backend/middleware/protectRoute.js`)
```javascript
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

const protectRoute = async (req, res, next) => {
  let token = req.cookies.jwt || req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.userId).select("-password");
  next();
};
```

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-7"></a>
## ⚡ 7. 성능 & 비동기 최적화 기법

1. **`React.memo` 메모이제이션**:
   - `PostCard`, `ChatItem`, `MessageBubble` 컴포넌트에 `React.memo`를 적용하여 부모 리렌더링 시 불필요한 재계산을 방지했습니다.
2. **`FlatList` 렌더링 윈도우 조절**:
   - 모바일 스크롤 성능 향상을 위해 `initialNumToRender={15}`, `windowSize={10}`로 대용량 리스트 렌더링 메모리를 최적화했습니다.
3. **비동기 취소(`isCancelled`) 패턴**:
   - 대화방 이동 시 언마운트된 컴포넌트의 상태 업데이트 시도로 인한 메모리 누수 및 백엔드 데이터 무시 버그를 원천 차단했습니다.

[🔝 목차로 돌아가기](#table-of-contents)

---

<a id="sec-8"></a>
## ❓ 8. 자주 묻는 질문 (FAQ) & 트러블슈팅

### Q1. 모바일 앱에서 백엔드 서버 연결 실패 에러가 발생해요.
- 스마트폰 실기기(Expo Go)를 사용하는 경우, 컴퓨터와 스마트폰이 **동일한 Wi-Fi 네트워크**에 연결되어 있는지 확인하세요.
- `mobile/constants/api.ts`에서 컴퓨터의 로컬 IP(예: `192.168.x.x:3000`) 주소가 적절히 설정되었는지 확인합니다.

### Q2. MongoDB 연결 오류가 뜹니다.
- `backend/.env` 파일의 `MONGO_URI` 주소와 비밀번호가 올바른지 확인하시고, MongoDB Atlas 사용 시 IP Whitelist(Network Access)에 `0.0.0.0/0`이 허용되어 있는지 체크하세요.

[🔝 목차로 돌아가기](#table-of-contents)

