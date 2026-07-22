# 🌟 Cozy Room (코지 룸) - 실시간 채팅 & 소셜 네트워킹 플랫폼

> **MERN 스택(MongoDB, Express, React, Node.js)**과 **Socket.io**, 그리고 **Expo (React Native)**를 활용한 **크로스 플랫폼 실시간 1:1 채팅 & 마이크로블로그(SNS)** 애플리케이션입니다.

웹 브라우저(Web)와 모바일 앱(iOS / Android)이 **하나의 백엔드 및 실시간 소켓 서버**로 완전하게 통합 연동됩니다.

이 문서에는 초보자도 환경 구성을 마치고 프로젝트를 쉽게 실행해 볼 수 있도록 상세한 단계별 가이드가 담겨 있습니다.

---

## 📸 프로젝트 핵심 특징 및 기능 (Features)

### 🔐 1. 인증 및 세션 보안 (Auth & Security)
* **JWT (JSON Web Token)** 기반 인증: 로그인 시 토큰을 발행하여 웹(쿠키/HTTP-only) 및 모바일(AsyncStorage) 세션을 안전하게 유지합니다.
* **비밀번호 암호화**: `bcryptjs`를 적용해 단방향 암호화하여 저장합니다.

### 💬 2. 실시간 1:1 채팅 & 소켓 동기화 (Realtime Chat)
* **Socket.io 실시간 메시징**: 텍스트 메시지 및 이미지(Cloudinary 연동)를 실시간 전달합니다.
* **전역 수신 알림 (Global Notifications)**: 상대방 메시지 수신 시 다른 페이지에 머물고 있어도 3초간 전역 토스트 알림 및 알림음(웹) / 햅틱 진동(모바일)이 발생합니다.
* **안 읽은 메시지 아이콘 (Paper Plane)**: 대화목록에서 안 읽은 메시지가 남아있는 대화 상대 아바타 옆에 종이비행기 아이콘을 표시합니다.
* **실시간 접속 상태 (Online Badge)**: 접속 유저의 아바타 옆에 초록색(온라인) / 회색(오프라인) 뱃지를 렌더링합니다.
* **메시지 읽음 처리 (Seen/Unseen Check)**: 메시지를 열람하면 상대방 대화창의 체크 표시가 `✓✓` (파란색/읽음)로 실시간 변경됩니다.

### 📝 3. 마이크로블로그 피드 & 프로필 (SNS Feed & Profile)
* **타임라인 피드 (Feed)**: 한 게시물당 최대 500자 텍스트와 사진을 첨부할 수 있습니다.
* **좋아요 & 댓글 시스템**: 내가 좋아요/댓글을 남긴 포스트에 색상 하이라이팅이 적용되며, 댓글은 **최신순 정렬** 및 키보드 엔터(Enter) 키로 즉시 등록됩니다.
* **댓글 유틸리티 메뉴**: 댓글 우측 점 3개 메뉴를 통해 작성자 프로필 이동, 프로필 링크 복사, 댓글 삭제(본인 또는 포스트 주인)가 가능합니다.
* **계정 동결 (Freeze Account)**: 비활성화(Frozen) 처리된 계정의 인증 마크(`verified.png`)는 실시간으로 흑백(grayscale) 처리되어 명확히 구별됩니다.
* **프로필 Replies 탭**: 유저 프로필 페이지의 'Replies' 탭에서 해당 사용자가 단 답글 목록을 한눈에 확인할 수 있습니다.
* **안전 확인창 (Confirm Guard)**: 삭제/동결/언팔로우 등 중요 동작 수행 시 경고 confirmation 팝업이 작동합니다.

---

## 🛠 기술 스택 (Tech Stack)

| 구분 | 기술 / 라이브러리 | 설명 |
| :--- | :--- | :--- |
| **Backend** | **Node.js, Express.js** | 백엔드 API 서버 (ES Modules) |
| | **MongoDB & Mongoose** | 데이터베이스 및 데이터 모델링 ODM |
| | **Socket.io** | 실시간 양방향 소켓 통신 패키지 |
| | **JWT & bcryptjs** | 사용자 토큰 인증 및 비밀번호 해싱 |
| | **Cloudinary** | 프로필 및 포스트 첨부 이미지 서버 호스팅 |
| **Web Frontend** | **React 19 & Vite** | 초고속 개발 및 빌드 환경의 웹 클라이언트 |
| | **Chakra UI v3** | 모던 다크/라이트 테마 지원 UI 디자인 시스템 |
| | **Zustand** | 직관적이고 가벼운 전역 상태 관리 라이브러리 |
| **Mobile Frontend** | **React Native (Expo SDK 54)** | iOS 및 Android 지원 모바일 크로스플랫폼 |
| | **Expo Router** | 파일 기반(File-based) 모바일 내비게이션 라우터 |
| | **Zustand + AsyncStorage** | 토큰 및 유저 세션 영구 데이터베이스 저장소 |

---

## 📂 프로젝트 구조 (Directory Structure)

```text
webMobile-realtime-chat/
 ├─ backend/             # 백엔드 서버 (Node.js + Express + Socket.io)
 │   ├─ controllers/     # API 비즈니스 로직 (User, Post, Message)
 │   ├─ models/          # MongoDB Mongoose 데이터 모델 (User, Post, Conversation, Message)
 │   ├─ routes/          # Express API 라우터 경로
 │   ├─ middleware/      # 인증 검증 미들웨어 (protectRoute.js)
 │   ├─ socket/          # Socket.io 서버 로직 (socket.js)
 │   └─ server.js        # 백엔드 진입점
 │
 ├─ frontend/            # 웹 프론트엔드 (React + Vite + Chakra UI)
 │   ├─ src/components/  # UI 공통 컴포넌트 및 Chakra UI 스니펫
 │   ├─ src/pages/       # 페이지 (Home, Auth, User, Post, Chat, Settings)
 │   ├─ src/store/       # Zustand 전역 상태 보관소 (user, post, message)
 │   └─ src/main.jsx     # 웹 메인 진입점
 │
 └─ mobile/              # 모바일 클라이언트 (Expo + React Native)
     ├─ app/             # Expo Router 기반 화면 스택/탭 경로
     ├─ store/           # Zustand 모바일 전역 상태 및 AsyncStorage
     └─ lib/api.ts       # JWT 자동 탑재 백엔드 API 클라이언트
```

---

## 🚀 초보자를 위한 단계별 실행 가이드

### 0단계. 사전 준비물 (Prerequisites)

컴퓨터에 아래 프로그램들이 준비되어 있어야 합니다.

1. **Node.js (LTS 버전)**
   * [Node.js 공식 홈페이지](https://nodejs.org)에서 `LTS` 버전을 다운로드 받아 설치합니다.
   * 터미널에서 `node -v` 명령어로 설치를 확인합니다.

2. **MongoDB 준비 (택 1)**
   * **방법 A (권장 - 클라우드)**: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) 무료 회원가입 후 Cluster를 생성하여 `mongodb+srv://...` 연결 문자열을 얻습니다.
   * **방법 B (로컬)**: 로컬 컴퓨터에 MongoDB Community Server를 설치하여 실행시킵니다 (`mongodb://localhost:27017/chatapp`).

3. **Cloudinary 무료 계정**
   * 프로필 사진 및 게시물 이미지 업로드를 위해 [Cloudinary](https://cloudinary.com) 무료 가입 후 Dashboard에서 아래 3가지 키를 확인해 둡니다:
     * `Cloud Name`
     * `API Key`
     * `API Secret`

---

### 1단계. 백엔드(Backend) 실행

1. 터미널(또는 명령 프롬프트)을 열고 `backend` 디렉터리로 이동합니다.
   ```bash
   cd backend
   ```

2. 필요 패키지를 설치합니다.
   ```bash
   npm install
   ```

3. `backend` 폴더 안에 **`.env`** 파일을 생성하고 아래 내용을 입력합니다 (실제 내 정보로 수정):
   ```env
   PORT=5001
   MONGO_URI=mongodb://localhost:27017/chatapp
   JWT_SECRET=my_super_secret_jwt_key_12345
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

4. 백엔드 서버를 구동합니다.
   ```bash
   npm start
   # 개발용 자동 재시작 구동 시: npm run dev
   ```
   * ✅ `Server started at http://localhost:5001` 및 `MongoDB Connected` 문구가 나오면 성공입니다.

---

### 2단계. 프론트엔드 웹(Frontend Web) 실행

1. 새 터미널 창을 열고 `frontend` 디렉터리로 이동합니다.
   ```bash
   cd frontend
   ```

2. 패키지를 설치합니다.
   ```bash
   npm install
   ```

3. 웹 개발 서버를 구동합니다.
   ```bash
   npm run dev
   ```

4. 인터넷 브라우저(Chrome 추천)를 켜고 아래 주소로 접속합니다:
   * 🔗 **`http://localhost:3000`** (또는 터미널에 표시된 Local URL)
   * 계정이 없으면 **Sign up** 버튼을 눌러 첫 계정을 만드세요!

---

### 3단계. 모바일 앱(Mobile Client) 실행

1. 새 터미널 창을 열고 `mobile` 디렉터리로 이동합니다.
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

4. **앱 실행 방법 (원하는 방식 선택)**:
   * **스마트폰 실기기 (가장 추천)**:
     1. 스마트폰 앱스토어/플레이스토어에서 **`Expo Go`** 앱을 설치합니다.
     2. 컴퓨터와 스마트폰을 **동일한 Wi-Fi(공유기)**에 연결합니다.
     3. 터미널에 출력된 **QR 코드**를 스마트폰 카메라 또는 Expo Go 앱으로 스캔합니다.
   * **안드로이드 에뮬레이터**: 터미널에서 `a` 키 입력
   * **iOS 시뮬레이터 (Mac 전용)**: 터미널에서 `i` 키 입력

---

## 🧪 100% 기능 즐기기 & 테스트 팁

1. **상호 실시간 채팅 시험해보기**
   * 웹 브라우저에서 **계정 A**로 회원가입 및 로그인합니다.
   * 웹 브라우저 시크릿 창(또는 모바일 앱)에서 **계정 B**로 회원가입 후 로그인합니다.
   * 서로 상대방 프로필을 찾아 **Follow** 한 뒤 메시지(Chat) 아이콘을 눌러 1:1 대화를 나눠보세요.
   * 실시간으로 상대방의 **온라인 초록 뱃지**, **실시간 알림 토스트**, **안 읽은 종이비행기 표식**, **읽음 처리(`✓✓`)**를 모두 경험하실 수 있습니다.

2. **포스트 작성 및 반응 테스트**
   * 홈 피드에서 글을 작성하고 이미지를 첨부해보세요.
   * 댓글 입력창에서 엔터(Enter)키를 눌러 즉시 댓글을 추가해보고, 최신순으로 상단에 노출되는지 확인하세요.

---

## ❓ 자주 묻는 질문 & 트러블슈팅 (Troubleshooting)

### Q1. 모바일 앱에서 백엔드 연결이 안 되거나 로그인/채팅이 안 됩니다!
* **동일한 Wi-Fi 연결 확인**: 컴퓨터와 핸드폰이 같은 Wi-Fi에 연결되어 있어야 스마트폰이 컴퓨터의 백엔드 포트(`5001`)에 접근할 수 있습니다.
* **컴퓨터 방화벽**: Windows 방화벽 또는 macOS 방화벽에서 Node.js / 포트 `5001`을 허용해 주어야 합니다.

### Q2. 이미지가 첨부되지 않거나 업로드 에러가 납니다.
* 백엔드의 `.env` 파일에 기재된 `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` 값이 오타 없이 정확한지 확인해주세요.

### Q3. 백엔드 실행 시 MongoDB 연결 에러가 발생해요.
* MongoDB Atlas 사용 시 내 IP 주소가 Atlas Network Access (IP Whitelist)에 허용 등록(`0.0.0.0/0` 또는 현재 IP 추가)되어 있는지 확인하세요.

---

## 📚 추가 세부 기술 문서 참고

프로젝트에 도입된 주요 기술별 상세 가이드 문서가 프로젝트 루트에 함께 제공됩니다:
* 📄 [`chakra.md`](./chakra.md) - Chakra UI v3 설치 및 세팅 가이드
* 📄 [`socket.md`](./socket.md) - Socket.io 실시간 1:1 채팅 및 알림 가이드
* 📄 [`zustand.md`](./zustand.md) - Zustand 전역 상태 및 AsyncStorage 세션 관리 가이드
