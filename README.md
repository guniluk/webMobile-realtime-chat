# 🌟 Cozy Room (코지 룸) - 실시간 채팅 & 소셜 네트워킹 플랫폼

> **MERN 스택 (MongoDB, Express, React, Node.js)**과 **Socket.io**, 그리고 **Expo (React Native)**를 활용한 **크로스 플랫폼 실시간 1:1 채팅 & 마이크로블로그(SNS)** 애플리케이션입니다.

웹 브라우저(Web)와 모바일 앱(iOS / Android)이 **하나의 백엔드 및 실시간 소켓 서버**로 완전하게 통합 연동됩니다. 누구나 쉽게 환경 구성을 마치고 구동해볼 수 있도록 단계별 안내 및 기술 명세가 기재되어 있습니다.

---

## 📸 주요 핵심 기능 (Key Features)

### 💬 1. 실시간 1:1 채팅 & 소켓 동기화 (Realtime Chat)
* **Socket.io 실시간 양방향 메시징**: 텍스트 메시지 및 이미지(Cloudinary 연동)를 지연 없이 전달합니다.
* **실시간 접속 상태 (Online Badge)**: 사용자 아바타 옆에 초록색(온라인) / 회색(오프라인) 상태 뱃지가 실시간으로 렌더링됩니다.
* **메시지 읽음 처리 (Seen/Unseen)**: 메시지를 열람하면 상대방 대화창의 체크 표시가 `✓✓` (파란색/읽음)로 실시간 업데이트됩니다.
* **실시간 토스트 알림 & 햅틱 피드백**: 다른 화면에 있어도 상대방이 보낸 메시지 수신 시 전역 토스트 알림과 함께 미세한 햅틱 진동(모바일)이 발생합니다.

### 🔍 2. 지능형 유저 디스커버리 (Live User Search)
* **3글자 이상 실시간 유저 검색**: 검색 창에 3글자 이상 입력 시 300ms 디바운스를 통해 백엔드에서 일치하는 유저들을 즉시 찾아 렌더링합니다.
* **다이렉트 대화 개설**: 검색된 사용자 카드에서 바로 1:1 대화방을 시작할 수 있습니다.

### 📝 3. 마이크로블로그 피드 & 프로필 (SNS Feed & Profile)
* **타임라인 피드 (Feed)**: 한 게시물당 최대 500자 텍스트와 사진을 첨부할 수 있으며, 전체/팔로잉 탭으로 피드를 전환할 수 있습니다.
* **좋아요 & 댓글 시스템**: 내가 좋아요/댓글을 남긴 포스트에 색상 하이라이팅이 적용되며, 댓글은 **최신순 정렬**로 상단에 가장 먼저 표시됩니다.
* **추천 유저 (Suggested Users)**: 내가 팔로우하지 않은 유저를 추천받아 즉시 팔로우/언팔로우할 수 있습니다.
* **팔로잉 실시간 글로벌 동기화**: 홈 피드나 유저 상세 프로필에서 팔로우 시 마이 프로필의 팔로잉 목록에 즉시 반증되어 동기화됩니다.

### 🎨 4. 다크 & 라이트 테마 시스템 (Dark/Light Theme)
* **우측 상단 동적 테마 버튼**: 작은 34px 원형 버튼을 통해 ☀️(라이트) / 🌙(다크) 모드를 자유롭게 전환할 수 있습니다.
* **웹/모바일 아바타 자산 일치**: 프론트엔드 웹과 모바일 앱 전체에서 동일한 심플 디폴트 프로필 아이콘 자산이 적용되어 통일된 UI/UX 경험을 제공합니다.

---

## 🛠 기술 스택 (Tech Stack)

| 구분 | 기술 / 라이브러리 | 설명 |
| :--- | :--- | :--- |
| **Backend** | **Node.js, Express.js** | RESTful API 서버 (ES Modules) |
| | **MongoDB & Mongoose** | 데이터베이스 및 schema ODM |
| | **Socket.io** | 실시간 양방향 소켓 통신 모듈 |
| | **JWT & bcryptjs** | 사용자 인증 토큰 발급 및 암호화 |
| | **Cloudinary** | 프로필 및 게시물 이미지 호스팅 |
| **Web Frontend** | **React 19 & Vite** | 웹 클라이언트 프레임워크 |
| | **Chakra UI v3** | 웹 다크/라이트 컴포넌트 디자인 시스템 |
| | **Zustand** | 전역 상태 관리 라이브러리 |
| **Mobile Frontend** | **React Native (Expo SDK 54)** | 크로스플랫폼 모바일 앱 환경 |
| | **Expo Router** | 파일 기반(File-based) 내비게이션 라우팅 |
| | **Zustand + AsyncStorage** | 세션 영구 보관 전역 데이터베이스 |
| | **Expo Haptics** | 터치 반응형 햅틱 피드백 |

---

## 📂 프로젝트 구조 (Directory Structure)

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
 ├─ frontend/            # 웹 프론트엔드 (React + Vite + Chakra UI)
 │   ├─ src/components/  # UI 공통 컴포넌트
 │   ├─ src/pages/       # 웹 전용 페이지 (Home, Auth, User, Post, Chat, Settings)
 │   ├─ src/store/       # Zustand 웹 전역 상태 관리
 │   └─ src/main.jsx     # 웹 메인 진입점
 │
 └─ mobile/              # 모바일 클라이언트 (Expo + React Native)
     ├─ app/             # Expo Router 기반 스택 & 탭 화면 경로
     ├─ components/      # 메모이제이션 리액트 컴포넌트 (PostCard, ReplyCard, ChatItem)
     ├─ store/           # Zustand 모바일 전역 상태 (userStore, themeStore, postStore)
     ├─ constants/       # 테마 컬러 토큰 및 useThemeColors 훅
     ├─ assets/          # 프론트엔드와 일치된 기본 아바타 아이콘
     └─ lib/             # API 클라이언트 및 유틸리티 헬퍼 (utils.ts)
```

---

## 🚀 초보자를 위한 단계별 실행 가이드

### 0단계. 사전 준비물 (Prerequisites)

1. **Node.js (LTS 버전)**: [공식 홈페이지](https://nodejs.org)에서 LTS 버전을 설치합니다 (`node -v`로 확인).
2. **MongoDB Database**:
   * **권장**: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) 무료 클라우드 회원가입 후 `mongodb+srv://...` 연결 주소 준비
   * **로컬**: 로컬 MongoDB Community Server 실행 (`mongodb://localhost:27017/chatapp`)
3. **Cloudinary 계정**: [Cloudinary](https://cloudinary.com) 무료 가입 후 Dashboard의 Cloud Name, API Key, API Secret 확인.

---

### 1단계. 백엔드(Backend) 실행

1. 터미널을 열고 `backend` 디렉터리로 이동합니다.
   ```bash
   cd backend
   ```
2. 패키지를 설치합니다.
   ```bash
   npm install
   ```
3. `backend` 폴더 안에 **`.env`** 파일을 만들고 아래 내용을 채웁니다:
   ```env
   PORT=5001
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_jwt_key
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
4. 백엔드 서버를 실행합니다.
   ```bash
   npm start
   # 개발용 자동 재시작: npm run dev
   ```
   * ✅ `Server started at http://localhost:5001` & `MongoDB Connected` 출력 시 성공입니다.

---

### 2단계. 프론트엔드 웹(Frontend Web) 실행

1. 새 터미널 창에서 `frontend` 디렉터리로 이동합니다.
   ```bash
   cd frontend
   ```
2. 패키지를 설치합니다.
   ```bash
   npm install
   ```
3. 개발 서버를 구동합니다.
   ```bash
   npm run dev
   ```
4. 브라우저로 **`http://localhost:3000`** 주소에 접속합니다.

---

### 3단계. 모바일 앱(Mobile Client) 실행

1. 새 터미널 창에서 `mobile` 디렉터리로 이동합니다.
   ```bash
   cd mobile
   ```
2. 모바일 패키지를 설치합니다.
   ```bash
   npm install
   ```
3. Expo 개발 서버를 시작합니다.
   ```bash
   npx expo start
   ```
4. **실행 방법 선택**:
   * **스마트폰 실기기 (권장)**: 앱스토어/플레이스토어에서 **Expo Go** 앱 설치 ➔ 컴퓨터와 동일한 Wi-Fi 연결 ➔ 터미널의 **QR 코드** 스캔
   * **iOS 시뮬레이터 (Mac)**: 터미널에서 `i` 입력
   * **Android 에뮬레이터**: 터미널에서 `a` 입력

---

## ⚡ 성능 및 아키텍처 최적화 (Optimization)

1. **리렌더링 최소화 (`React.memo` & `useCallback`)**
   - `PostCard`, `ReplyCard`, `ChatItem` 등 반복 노출되는 컴포넌트를 `React.memo`로 분리하여 불필요한 리렌더링과 마이크로 렉을 제거했습니다.

2. **`FlatList` 대용량 스크롤 성능 극대화**
   - `initialNumToRender={8}`, `maxToRenderPerBatch={8}`, `windowSize={10}` 설정을 통해 대용량 포스트 및 채팅 스크롤 시 60fps에 가까운 쾌적한 렌더링 성능을 보장합니다.

3. **글로벌 상태 불변성 동기화**
   - Zustand 스토어와 AsyncStorage를 연동하여 팔로잉 변경, 로그인 유저 정보, 다크/라이트 테마 선택이 세션 간 끊김 없이 유지됩니다.

---

## 📚 세부 기술 가이드 문서

프로젝트 핵심 기술에 관한 세부 참고 문서:
* 📄 [`chakra.md`](./chakra.md) - Chakra UI v3 세팅 및 스타일 가이드
* 📄 [`socket.md`](./socket.md) - Socket.io 실시간 1:1 채팅 아키텍처
* 📄 [`zustand.md`](./zustand.md) - Zustand 전역 상태 및 persistence 가이드
