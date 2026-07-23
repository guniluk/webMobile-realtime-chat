# 🐻 Zustand 전역 상태 관리 사용 가이드 (Cozy Room)

본 프로젝트는 React(웹) 및 React Native(모바일)의 복잡한 컴포넌트 구조에서 데이터를 효율적으로 다루기 위해 **Zustand**를 전역 상태 관리 라이브러리로 채택했습니다.

Zustand는 Redux나 Recoil 대비 설정 코드(Boilerplate)가 극단적으로 적고, 높은 렌더링 성능과 직관적인 API를 제공하는 모던 상태 관리 솔루션입니다.

---

## 📌 1. 왜 Zustand를 사용하는가?

1.  **단순한 설정**: 복잡한 Provider 래퍼나 Context API 없이 단 몇 줄의 코드로 전역 스토어를 생성할 수 있습니다.
2.  **Boilerplate-free**: Action(상태 변경 함수)을 스토어 내부에 직접 정의하여 직관적으로 상태를 갱신합니다.
3.  **최적의 리렌더링**: 상태의 필요한 조각(Selector)만 구독하여 불필요한 연동 컴포넌트 리렌더링을 쉽게 방지할 수 있습니다.

---

## 📂 2. Cozy Room 프로젝트 전역 스토어 설계 구조

웹과 모바일 각각 역할별로 분리된 4개의 전역 스토어가 작동하고 있습니다:

| 스토어명 | 파일 경로 (Web / Mobile) | 주요 역할 |
| :--- | :--- | :--- |
| **`userStore`** | `frontend/src/store/userStore.js`<br/>`mobile/store/userStore.ts` | 로그인한 사용자 프로필 데이터 보관 및 세션 영구 보관 (localStorage / AsyncStorage 연동) |
| **`socketStore`** | `frontend/src/store/socketStore.js`<br/>`mobile/store/socketStore.ts` | `Socket.io` 객체 싱글톤 보관 및 온라인 사용자 목록(`onlineUsers`) 동기화 |
| **`postStore`** | `frontend/src/store/postStore.js`<br/>`mobile/store/postStore.ts` | 홈 타임라인 피드 및 작성 글 데이터 상태 캐싱 |
| **`messageStore`** | `frontend/src/store/messageStore.js`<br/>`mobile/store/messageStore.ts` | 활성화된 1:1 대화방 목록 관리 및 현재 선택된 대화상대(`selectedConversation`) 포커스 |

---

## 🚀 3. 단계별 사용 및 설정 절차

### 1단계. 스토어 생성하기 (`create`)
상태(State)와 이를 변경하는 함수(Actions)를 정의하여 스토어를 선언합니다.

#### 🌐 웹 스토어 예시 (JavaScript - `frontend/src/store/userStore.js`)
```javascript
import { create } from 'zustand';

const useUserStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user-chat')) || null, // 1. 초기값 설정
  
  // 2. Action 함수 정의
  setUser: (user) => {
    if (user) {
      localStorage.setItem('user-chat', JSON.stringify(user));
    } else {
      localStorage.removeItem('user-chat');
    }
    set({ user }); // 3. 상태 변경 (set 사용)
  },
  
  logout: () => {
    localStorage.removeItem('user-chat');
    set({ user: null });
  },
}));

export default useUserStore;
```

#### 📱 모바일 스토어 예시 (TypeScript - `mobile/store/userStore.ts`)
*모바일에서는 `LocalStorage` 대신 비동기 스토리지인 `AsyncStorage`를 사용해 기기에 상태를 안전하게 보관합니다.*
```typescript
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  _id: string;
  username: string;
  profilePic: string;
}

interface UserState {
  user: User | null;
  setUser: (user: User | null) => Promise<void>;
}

const useUserStore = create<UserState>((set) => ({
  user: null,
  setUser: async (user) => {
    if (user) {
      await AsyncStorage.setItem('user-chat-data', JSON.stringify(user));
      set({ user });
    } else {
      await AsyncStorage.removeItem('user-chat-data');
      set({ user: null });
    }
  },
}));

export default useUserStore;
```

---

### 2단계. 컴포넌트에서 사용하기 (구독 및 갱신)
리액트 컴포넌트 내부에서 생성한 스토어를 호출하여 값(State)을 읽고, 필요 시 액션(Action) 함수를 트리거합니다.

#### 📝 컴포넌트 렌더링 및 갱신 연동 예시
```jsx
import React from 'react';
import useUserStore from '../store/userStore';

export default function ProfileHeader() {
  // ① 필요한 상태(user)와 액션(logout)을 셀렉터를 통해 가져옵니다.
  const user = useUserStore((state) => state.user);
  const logout = useUserStore((state) => state.logout);

  if (!user) return <p>로그인이 필요합니다.</p>;

  return (
    <div>
      <img src={user.profilePic} alt="avatar" />
      <h3>안녕하세요, {user.username}님!</h3>
      
      {/* ② 버튼 클릭 시 액션 함수를 실행하여 전역 상태를 업데이트합니다. */}
      <button onClick={logout}>로그아웃</button>
    </div>
  );
}
```

---

## 💡 4. 실전 개발 팁 & 권장 가이드 (Best Practices)

### 1. 셀렉터(Selector) 형태로 호출하여 렌더링 최적화하기
스토어 전체를 한 번에 불러오지 말고, 컴포넌트가 사용하는 특정 필드만 구조 분해 없이 개별적으로 호출해야 불필요한 리렌더링을 완전히 방지할 수 있습니다.
*   ❌ **비권장**:
    ```javascript
    const store = useUserStore(); // 스토어 내 다른 데이터가 바뀌어도 강제 리렌더링 발생
    const user = store.user;
    ```
*   ✅ **권장**:
    ```javascript
    const user = useUserStore((state) => state.user); // state.user가 바뀔 때만 리렌더링
    ```

### 2. 비동기 데이터 통신(API Fetching) 스토어 내부로 추상화하기
컴포넌트 내에 `useEffect`와 Fetch 로직을 복잡하게 적는 대신, 데이터 비동기 처리를 스토어 Action 내부에 정의하면 코드 재사용성과 가독성이 대폭 상승합니다. (예: `postStore.ts` 내의 `fetchFeedPosts` 선언)
```javascript
// 스토어 내부
fetchFeedPosts: async () => {
  const data = await apiFetch('/api/posts/feed');
  set({ posts: data });
}

// 컴포넌트 내부
const fetchFeedPosts = usePostStore((state) => state.fetchFeedPosts);
useEffect(() => { fetchFeedPosts(); }, []);
```
