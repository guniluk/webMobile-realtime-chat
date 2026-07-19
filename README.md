# 🌟 Cozy Room (코지 룸) - 실시간 채팅 & 소셜 네트워킹 플랫폼

본 프로젝트는 **MERN 스택(MongoDB, Express, React, Node.js)**과 **Socket.io**, 그리고 **Expo (React Native)**를 활용한 크로스 플랫폼 실시간 1:1 채팅 및 마이크로블로그 소셜 미디어(SNS) 애플리케이션입니다.

일론 머스크의 **'X(옛 트위터)'**나 메타의 **'스레드(Threads)'**처럼 짧은 글과 사진으로 소통하고, 실시간으로 1:1 채팅을 주고받을 수 있습니다.

이 가이드는 초보자도 쉽게 프로젝트를 로컬 환경에 설치하고 실행할 수 있도록 단계별로 자세히 설명합니다.

---

## 📌 주요 기능 (Features)

*   **인증 및 보안 (JWT)**: 암호화된 비밀번호 저장(`bcryptjs`) 및 안전한 사용자 로그인/회원가입 세션 유지.
*   **실시간 채팅**: `Socket.io`를 활용한 1:1 실시간 텍스트 및 이미지 전송.
*   **글로벌 실시간 알림**: 대화창 외의 다른 페이지에 머무는 도중에도 상대방의 메시지 수신 시 **3초간 알림 토스트**와 알림음이 전역으로 출력 및 동기화됩니다.
*   **안 읽은 메세지 비행기 표식**: 안 읽은 메시지가 있는 대화방 상대 아바타 바로 옆에 직관적인 **종이비행기(Paper Plane) 아이콘**을 표시합니다.
*   **실시간 접속 현황 뱃지 상시화**: 대화방 목록, 활성 대화창 우측 상단 헤더, 그리고 개별 유저 프로필 헤더의 아바타 옆에 실시간 접속 여부에 따라 **초록색(Online) / 회색(Offline) 뱃지**를 상시 렌더링합니다.
*   **메시지 읽음 표시 (Seen/Unseen)**: 상대방이 메시지를 읽었을 때 실시간으로 읽음 표시 체크(`✓✓`)가 전환됩니다.
*   **소셜 타임라인 (Feed)**: 한 게시물당 최대 500자 제한, 사진 첨부, 좋아요 및 실시간 댓글 작성 기능이 탑재되어 있습니다. (홈 피드는 모든 사용자의 포스트를 전체 리스트업합니다.)
*   **계정 동결 (Freeze) & 인증 마크 연동**: 계정을 비활성/활성화하는 기능 탑재. 계정이 동결(Frozen)된 유저의 인증 마크(`verified.png`) 이미지는 자동으로 **흑백(grayscale 100%)** 처리되어 비활성 계정임을 한눈에 표시합니다.
*   **프로필 Replies 탭 데이터 완벽 연동**: 유저 프로필에서 'Replies' 탭 선택 시 해당 사용자가 타 포스트에 단 답글(댓글) 목록이 지연 없이 완벽하게 백엔드에서 실시간으로 정렬되어 노출됩니다.
*   **크로스 플랫폼**: 웹 브라우저(Web)와 모바일 앱(iOS/Android) 동시 연동.
*   **알림 및 네이티브 진동**: 웹에서의 수신 알림음 플레이 및 모바일에서의 햅틱(`Haptics`) 진동 알림을 지원합니다.

---

## 📂 디렉토리 구조 (Directory Structure)

```text
webMobile-realtime-chat/
 ├─ backend/          # Node.js + Express.js 백엔드 서버 패키지
 │   ├─ controllers/  # API 비즈니스 로직 (User, Post, Message)
 │   ├─ models/       # Mongoose 데이터베이스 스키마 (User, Post, Chat 등)
 │   ├─ routes/       # API 엔드포인트 경로 정의
 │   ├─ middleware/   # 로그인 검증용 protectRoute 미들웨어
 │   ├─ socket/       # 실시간 소켓 통신 매니저 (socket.js)
 │   └─ server.js     # 백엔드 서버 실행 진입점
 ├─ frontend/         # React + Vite + Chakra UI v3 웹 클라이언트 패키지
 │   ├─ src/store/    # Zustand 전역 상태 보관소 (messageStore, postStore 등)
 │   ├─ src/pages/    # 화면 페이지 (Home, Profile, Auth, Chat, Update)
 │   └─ src/main.jsx  # 웹 앱 실행 진입점
 └─ mobile/           # Expo + TypeScript 모바일 클라이언트 패키지
     ├─ app/          # Expo Router 기반 파일 기반 화면 경로
     ├─ store/        # Zustand 전역 상태 및 AsyncStorage 보관소
     └─ lib/api.ts    # JWT 토큰을 자동으로 실어 보내는 통신 모듈
```

---

## 🚀 최근 고도화 및 업데이트 내역 (Recent Updates)

*   **댓글(Reply) 기능 대폭 강화**
    *   **점 3개 메뉴 및 링크 연동**: 댓글 우측의 점 3개 아이콘을 누르면 해당 유저의 프로필로 바로 이동(`Go to Profile`)하거나 프로필 URL 링크를 클립보드에 복사(`Copy Profile Link`)할 수 있는 링크 유틸리티가 제공됩니다.
    *   **댓글 삭제 기능**: 댓글을 쓴 당사자이거나 게시글의 소유자(포스트 주인)인 경우 점 3개 메뉴에 **Delete Reply** 항목이 나타나 실시간으로 즉각 댓글을 삭제할 수 있습니다.
    *   **최신순 자동 정렬**: 댓글 목록이 기본 생성 순서(과거순)에서 **가장 최신 댓글이 맨 위에 오도록** 내림차순 정렬 기능을 추가하여 최신 반응 확인을 더 쉽게 다듬었습니다.
    *   **엔터 키 입력 즉시 등록**: 댓글 입력 필드에서 마우스 클릭 없이 키보드 **엔터(Enter) 키**를 누르는 것만으로 즉시 댓글 등록이 완료되도록 UX를 개선하였으며, 한글 입력 시 자음/모음이 분리되거나 중복 전송되는 IME 입력 오류 방지 처리를 추가하였습니다.
*   **중요 동작 안전 확인창(Confirm Guard) 탑재**
    *   사용자의 사소한 실수를 방지하고자 **포스트 삭제**, **댓글 삭제**, **계정 비활성화(Freeze Account)**, **유저 언팔로우(Unfollow)** 시 즉시 동작이 실행되는 대신 `"Are you sure...?"` 재확인 알림 창을 먼저 팝업하여 안전한 사용을 보장합니다.
*   **언팔로우 & Freeze Account 버튼 호버 피드백 추가**
    *   계정 설정 페이지의 팔로잉 리스트 옆 언팔로우 버튼, 프로필 상세 화면의 언팔로우 버튼, 그리고 계정 동결(Freeze Account) 버튼에 마우스 커서를 올렸을 때(Hover) 배경 및 테두리가 붉은색(`red.600`)으로 가득 채워지는 시각적 강조 효과를 더해 경고 피드백을 직관적으로 개선했습니다.
*   **내가 남긴 반응(좋아요, 댓글) 하이라이팅 연동**
    *   좋아요(Heart) 및 댓글(Comment) 아이콘이 전체 누적 횟수와 상관없이 **"내가 좋아요를 누른 포스트"** 및 **"내가 댓글을 쓴 포스트"**일 때만 색상이 채워지고 하이라이트(좋아요는 빨간색 하트, 댓글은 파란색 말풍선)되도록 Zustand 및 React/Expo 뷰 단의 활성화 상태 연동을 완료하였습니다.
*   **Chakra UI v3 구성 요소 마이그레이션 및 빌드 최적화**
    *   Chakra UI v3 환경에서 더 이상 제공하지 않는 구형 `Divider` 컴포넌트를 `Separator` 컴포넌트로 완벽하게 마이그레이션하여 모듈 로딩 크래시를 조치하고, 쓰이지 않는 가상 좋아요 로직 및 불필요한 State를 깔끔히 제거하여 전반적인 렌더링 성능과 빌드 안정성을 높였습니다.

---

## 💻 기술 스택 (Tech Stack)

### Backend
*   **Runtime**: Node.js (ES Modules)
*   **Framework**: Express.js
*   **Database**: MongoDB (Mongoose ODM)
*   **Realtime**: Socket.io (웹소켓 통신)
*   **Authentication**: JSON Web Tokens (JWT) & bcryptjs (비밀번호 해싱)
*   **Media Hosting**: Cloudinary (프로필 및 이미지 업로드 서버)

### Web Frontend
*   **Framework**: React 19 (Vite 번들러)
*   **UI Framework**: Chakra UI v3 & React Icons
*   **State Management**: Zustand
*   **Theme**: Dark/Light mode 통합 지원

### Mobile Frontend
*   **Framework**: React Native (Expo SDK 54)
*   **Routing**: Expo Router (파일 기반 내비게이션 Stack/Tabs)
*   **State Management**: Zustand + `@react-native-async-storage/async-storage` (세션 영구 저장)
*   **Utilities**: `expo-image-picker` (갤러리 접근), `expo-haptics` (진동 피드백)

---

## 🚀 단계별 설치 및 실행 가이드

### 0단계. 사전 준비 (Prerequisites)
프로젝트 실행을 위해 컴퓨터에 다음 소프트웨어가 설치되어 있어야 합니다.
1.  **Node.js**: [공식 홈페이지](https://nodejs.org)에서 LTS 버전을 설치합니다.
2.  **MongoDB**: 로컬 컴퓨터에 설치하거나, [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) 무료 클라우드 데이터베이스를 생성하여 연결 URI 주소를 획득합니다.
3.  **Cloudinary**: 이미지 저장을 위해 [Cloudinary](https://cloudinary.com) 무료 계정에 가입하여 `Cloud Name`, `API Key`, `API Secret` 값을 메모해 둡니다.

---

### 1단계. 백엔드(Backend) 환경 설정 및 실행
1.  터미널(또는 CMD)을 열고 **`backend/`** 폴더로 이동합니다.
    ```bash
    cd backend
    ```
2.  필요한 라이브러리(Dependencies)들을 설치합니다.
    ```bash
    npm install
    ```
3.  `backend/` 폴더 내에 `.env` 파일을 만들고 아래 양식대로 내 정보를 기입합니다.
    ```env
    PORT=5001
    MONGO_URI=mongodb://localhost:27017/chatapp   # 또는 MongoDB Atlas 주소
    JWT_SECRET=your_secret_jwt_key_here          # 임의의 복잡한 문자열 입력
    CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
    CLOUDINARY_API_KEY=your_cloudinary_api_key
    CLOUDINARY_API_SECRET=your_cloudinary_api_secret
    ```
4.  백엔드 서버를 구동합니다.
    ```bash
    npm start
    ```
    *정상 실행 시: `Server started at http://localhost:5001` 및 `MongoDB Connected` 로그가 출력됩니다.*

---

### 2단계. 프론트엔드 웹(Frontend Web) 실행
1.  새 터미널 창을 열고 **`frontend/`** 폴더로 이동합니다.
    ```bash
    cd frontend
    ```
2.  라이브러리를 설치합니다.
    ```bash
    npm install
    ```
3.  로컬 개발 웹 서버를 구동합니다.
    ```bash
    npm run dev
    ```
4.  브라우저를 열고 `http://localhost:3000` 주소에 접속하면 웹 화면을 보실 수 있습니다.
    *(로그인 화면에서 계정이 없다면 'Sign Up'을 눌러 쉽게 첫 가입을 진행하세요!)*

---

### 3단계. 모바일 앱(Mobile Client) 실행
모바일 클라이언트에는 컴퓨터와 모바일 기기 간의 **개발 서버 연결 IP 주소를 자동으로 탐색하는 커스텀 시스템**이 포함되어 있어 연결 설정이 매우 간편합니다.
1.  새 터미널 창을 열고 **`mobile/`** 폴더로 이동합니다.
    ```bash
    cd mobile
    ```
2.  모바일 앱 패키지를 설치합니다.
    ```bash
    npm install
    ```
3.  Expo 개발 서버를 실행합니다.
    ```bash
    npx expo start
    ```
4.  **실행 방법 선택**:
    *   **Android 에뮬레이터 / iOS 시뮬레이터**: 터미널창에서 `a` 키(안드로이드) 또는 `i` 키(iOS)를 입력하면 컴퓨터 가상 디바이스에 자동으로 연결 및 구동됩니다.
    *   **내 스마트폰 실기기**: App Store 또는 Google Play Store에서 **"Expo Go"** 앱을 무료로 다운로드한 뒤, 터미널에 나타난 QR 코드를 카메라로 스캔하여 무선으로 앱을 직접 내 폰에 띄워 볼 수 있습니다. *(단, 컴퓨터와 휴대폰이 반드시 동일한 Wi-Fi 네트워크에 접속해 있어야 합니다.)*

---

## 💡 유용한 팁 & 문제 해결 (Troubleshooting)

### Q. 모바일 기기에서 백엔드 서버와 통신이 되지 않습니다!
*   스마트폰 실기기를 사용하는 경우, 컴퓨터 방화벽이 포트 `5001`을 막고 있지 않은지 확인하세요.
*   컴퓨터와 스마트폰이 **동일한 공유기(Wi-Fi)**에 연결되어 있는지 확인해 주세요.
*   백엔드 `.env` 파일의 `MONGO_URI` 주소가 로컬 IP 주소(`127.0.0.1`)로 세팅된 경우 간혹 모바일 에뮬레이터에서 연동이 안 될 수 있으므로 로컬 컴퓨터의 공유기 내부 IP 주소(예: `192.168.0.x`)로 지정하면 확실하게 해결됩니다.

### Q. 프로필이나 글 작성 시 이미지가 첨부되지 않거나 오류가 납니다.
*   Cloudinary API Key 설정이 `.env` 파일에 정확하게 입력되었는지 다시 확인하세요.
*   기본 설정 크기(50MB) 이상의 지나치게 큰 원본 파일은 업로드 제한에 걸릴 수 있으므로 모바일 앱은 원본 사진을 70% 압축하여 전송하도록 구성해 두었습니다.

### Q. 회원가입한 적이 없는데 테스트 데이터가 필요한가요?
*   본 프로젝트는 실제 작동하는 데이터베이스 연동형 구조이므로 최초 한 번 회원가입을 하여 계정을 생성한 후, 다른 브라우저(시크릿 모드 등) 혹은 모바일 폰으로 부계정을 하나 더 파서 상호 팔로우 및 실시간 채팅을 시험해보면 모든 기능이 완벽하게 작동하는 것을 체험하실 수 있습니다.
