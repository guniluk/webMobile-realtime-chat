# 🌐 Cozy Room - Web Frontend

> **React 19**, **Vite**, **Chakra UI v3**, **Zustand** 기반으로 구축된 1:1 실시간 채팅 & 마이크로블로그 웹 클라이언트 애플리케이션입니다.

---

## 🛠 주요 사용 기술 스택 (Tech Stack)

- **Framework**: React 19 (Functional Components, Hooks)
- **Build Tool**: Vite 8 (Ultra-fast HMR)
- **UI Library**: Chakra UI v3 (@chakra-ui/react, @emotion/react, next-themes)
- **State Management**: Zustand
- **Routing**: React Router v7 (`react-router-dom`)
- **Realtime**: `socket.io-client`
- **Icons**: `react-icons`

---

## 📁 디렉터리 구조 (Directory Structure)

```text
frontend/
 ├─ public/              # 정적 자산 (empty-chat, avatar 등)
 ├─ src/
 │   ├─ components/      # UI 공통 및 재사용 컴포넌트
 │   │   ├─ ui/          # Chakra UI v3 CLI 생성 스니펫 (provider, toaster 등)
 │   │   ├─ Header.jsx   # 상단 네비게이션 & 테마 토글 버튼
 │   │   ├─ Post.jsx     # 게시물 카드 컴포넌트
 │   │   └─ ...
 │   ├─ pages/           # 페이지 화면 컴포넌트
 │   │   ├─ ChatPage.jsx     # 실시간 1:1 채팅 & 검색 (좌측 아이콘, X 초기화 버튼)
 │   │   ├─ HomePage.jsx     # 타임라인 피드 & 추천 유저
 │   │   ├─ AuthPage.jsx     # 로그인 / 회원가입
 │   │   ├─ UserPage.jsx     # 사용자 프로필 & 탭 (Replies/Likes)
 │   │   └─ PostPage.jsx     # 게시물 상세 & 댓글
 │   ├─ store/           # Zustand 전역 스토어 (user, socket, post, message)
 │   ├─ utils/           # 파일 판독 및 포맷 헬퍼
 │   ├─ App.jsx          # 메인 앱 라우팅 및 테마 래핑
 │   └─ main.jsx         # 진입점
 ├─ index.html           # HTML 템플릿
 ├─ vite.config.js       # Vite 개발 및 빌드 설정
 └─ package.json         # 종속성 패키지 명세
```

---

## 🚀 시작 가이드 (Getting Started)

### 1. 패키지 설치
```bash
npm install
```

### 2. 개발 서버 시작 (Dev Server)
```bash
npm run dev
```
- 접속 주소: `http://localhost:5173`

### 3. 코드 린트 (ESLint)
```bash
npm run lint
```

### 4. 프로덕션 빌드 (Production Build)
```bash
npm run build
```
- 빌드 결과물은 `dist/` 폴더에 생성되며 백엔드 Node.js 서버에서 정적 파일로 서빙 가능합니다.

---

## ✨ 핵심 개발 특징

1. **Chakra UI v3 최신 가이드 적용**:
   - `colorPalette` 기반 컴포넌트 스타일링 및 시맨틱 토큰(`bg.panel`, `border`, `fg.muted`)을 적용하여 다크/라이트 모드가 완벽히 자동 반응합니다.
2. **유저 디스커버리 300ms 디바운스**:
   - `ChatPage.jsx`의 검색 필드에 3글자 이상 입력 시 디바운스 처리 후 서버에서 일치하는 목록을 실시간으로 가져옵니다.
3. **검색 UI/UX 향상**:
   - 입력 창 왼쪽에 `FaSearch` 아이콘, 오른쪽에 `FaTimes` 텍스트 초기화 버튼을 마운트하여 편의성을 높였습니다.

