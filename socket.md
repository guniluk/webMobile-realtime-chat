# ⚡ Socket.io 실시간 양방향 통신 구현 가이드 (Cozy Room)

본 프로젝트는 **Socket.io**를 활용하여 웹(React)과 모바일(Expo) 클라이언트 간의 **1:1 실시간 채팅, 메시지 읽음 표시(Seen) 동기화, 사용자 온라인 상태 표시**를 실시간으로 처리합니다.

이 문서는 초보자도 구조를 쉽게 이해할 수 있도록 서버와 클라이언트 간의 통신 절차와 핵심 이벤트 흐름을 정리한 가이드라인입니다.

---

## 📌 1. 실시간 통신 아키텍처 개요

HTTP 통신(Request-Response)은 클라이언트가 요청을 보낼 때만 서버가 응답하지만, **Socket.io(웹소켓 기반)**는 서버와 클라이언트가 연결 통로를 항상 열어두고 **서버가 먼저 클라이언트에게 데이터를 전송(Push)**할 수 있는 양방향 구조를 가집니다.

```mermaid
sequenceDiagram
    autonumber
    actor Client A (발신자)
    participant Server (백엔드)
    actor Client B (수신자)

    Note over Client A, Server: 1. 소켓 연결 수립 (Handshake)
    Client A->>Server: connect (query: { userId: 'User_A_ID' })
    Server-->>Client A: getOnlineUsers (온라인 유저 목록 브로드캐스트)
    Client B->>Server: connect (query: { userId: 'User_B_ID' })
    Server-->>Client B: getOnlineUsers (온라인 유저 목록 브로드캐스트)

    Note over Client A, Client B: 2. 실시간 메시지 전송 시나리오
    Client A->>Server: API POST /api/messages (수신자 ID, 텍스트)
    Server->>Server: 수신자(Client B)가 온라인인지 매핑 맵에서 검색
    Server-->>Client B: socket.emit('newMessage', messageData) (실시간 수신)

    Note over Client B, Client A: 3. 실시간 읽음 표시 (Seen) 시나리오
    Client B->>Server: API PUT /api/messages/seen/User_A_ID
    Server-->>Client A: socket.emit('messagesSeen', { conversationId })
    Note over Client A: Client A 화면의 체크 마크가 파란색(✓✓)으로 즉시 전환
```

---

## 💻 2. 백엔드(Server-side) 구현 절차

서버는 `backend/socket/socket.js` 모듈을 통해 기본 포트 `3000`에서 HTTP 및 Socket.io 통합 서버를 열고, 접속하는 모든 사용자들의 **'사용자 ID (userId)'**와 **'소켓 연결 식별자 (socket.id)'**를 일대일 매핑 맵에 등록 및 보관합니다.

### 핵심 1. 사용자 연결 및 온라인 감지
```javascript
// backend/socket/socket.js
const userSocketMap = {}; // { 'userId_1': 'socketId_1', 'userId_2': 'socketId_2' }

io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId;

  // 1. 접속 시: 소켓 아이디를 맵에 바인딩
  if (userId && userId !== 'undefined') {
    userSocketMap[userId] = socket.id;
  }

  // 2. 전체 접속자들에게 온라인 유저 목록 브로드캐스트
  io.emit('getOnlineUsers', Object.keys(userSocketMap));

  // 3. 접속 해제 시: 맵에서 정보 제거 후 목록 재전송
  socket.on('disconnect', () => {
    if (userId && userId !== 'undefined') {
      delete userSocketMap[userId];
    }
    io.emit('getOnlineUsers', Object.keys(userSocketMap));
  });
});
```

### 핵심 2. 수신자 소켓 ID 검색 헬퍼
다른 API 컨트롤러(예: 메시지 전송 로직)에서 특정 수신자에게 실시간 메시지를 쏘아줄 수 있도록 헬퍼 함수를 제공합니다.
```javascript
export const getRecipientSocketId = (recipientId) => {
  return userSocketMap[recipientId]; // 수신자의 socket.id 반환 (미접속 시 undefined)
};
```

---

## 📱 3. 클라이언트(Client-side) 구현 절차 (Web / Mobile 공통)

클라이언트는 사용자가 **로그인하는 순간** 소켓 연결을 맺고, **로그아웃**하거나 앱이 종료될 때 소켓을 닫습니다.

### 핵심 1. 소켓 전역 상태 관리 (Zustand 스토어)
```javascript
// user 상태가 유효할 때 connectSocket(user._id)을 트리거합니다.
const useSocketStore = create((set, get) => ({
  socket: null,
  onlineUsers: [],
  connectSocket: (userId) => {
    const socket = io(SOCKET_URL, { query: { userId } });
    
    // 온라인 유저 목록 수신 리스너 등록
    socket.on('getOnlineUsers', (users) => {
      set({ onlineUsers: users });
    });
    set({ socket });
  },
  disconnectSocket: () => {
    get().socket?.close();
    set({ socket: null });
  }
}));
```

### 핵심 2. 온라인 유저 초록 점 표시 (UI 반영)
상대방 유저 프로필이나 채팅방 목록에서 해당 상대방이 온라인 상태인지 즉각 판별하여 녹색 점 뱃지를 띄웁니다.
```javascript
// onlineUsers 배열에 상대방 ID가 들어있는지만 체크합니다.
const isOnline = onlineUsers.includes(targetUserId);
```

---

## ✉️ 4. 실시간 통신 시나리오별 내부 작동 프로세스

### 시나리오 A. 1:1 실시간 메시지 발송 (`newMessage`)
1.  **발신자**: 텍스트를 입력하고 전송 버튼을 누르면 HTTP POST `/api/messages` 요청을 보냅니다.
2.  **서버(Controller)**: DB에 메시지를 세이브하고, 대화방(Conversation)의 `lastMessage`를 갱신합니다.
3.  **서버(Socket)**: `getRecipientSocketId(recipientId)`를 통해 수신자가 접속해 있는지 체크합니다.
    ```javascript
    const recipientSocketId = getRecipientSocketId(recipientId);
    if (recipientSocketId) {
      // 수신자가 온라인인 경우, 수신자의 소켓 ID로 실시간 이벤트를 emit
      io.to(recipientSocketId).emit('newMessage', newMessage);
    }
    ```
4.  **수신자**: 소켓 리스너 `.on('newMessage', ...)`가 실시간으로 수신받아, 대화창의 메시지 배열(`messages`)에 즉시 새 메시지를 push하고 화면을 아래로 자동 스크롤하며 푸시 진동 및 알림음을 발생시킵니다.

### 시나리오 B. 실시간 메시지 읽음 처리 (`messagesSeen`)
1.  **수신자**: 수신자가 A와의 채팅방에 진입하면 HTTP PUT `/api/messages/seen/User_A_ID` 요청을 보냅니다.
2.  **서버(Controller)**: DB 내에서 A가 보낸 안 읽은 메시지들의 `seen` 필드를 전부 `true`로 바꿉니다.
3.  **서버(Socket)**: 발신자(A)가 온라인 상태라면 읽음 소식을 실시간으로 쏩니다.
    ```javascript
    const recipientSocketId = getRecipientSocketId(otherUserId);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('messagesSeen', { conversationId });
    }
    ```
4.  **발신자(A)**: 소켓 리스너 `.on('messagesSeen', ...)`가 작동하여 내가 방금 보냈던 메시지들의 체크 마크를 즉시 읽음 색상(파란색)으로 전환시킵니다.
