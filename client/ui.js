// ui.js - إدارة واجهة المستخدم والتفاعلات
// ---------------------------------------
// هذا الملف يحتوي على دوال لإدارة عناصر DOM، معالجات الأحداث،
// عرض طلبات الانضمام، قائمة المستخدمين، مشاركة الرابط، والسجل.

let roomId = null;
let username = null;
let isHost = false;
let myId = null;

// عناصر DOM
const joinSection = document.getElementById('join-section');
const videoSection = document.getElementById('video-section');
const joinBtn = document.getElementById('join-btn');
const roomInput = document.getElementById('room-id');
const usernameInput = document.getElementById('username');
const logDiv = document.getElementById('log');
const shareLinkContainer = document.getElementById('share-link-container');
const shareLinkInput = document.getElementById('share-link');
const copyLinkButton = document.getElementById('copy-link');
const shareLinkAnchor = document.getElementById('share-link-anchor');
const roomUsersList = document.getElementById('room-users');
const joinRequestsContainer = document.getElementById('join-requests-container');
const joinRequestsList = document.getElementById('join-requests');
const chatSection = document.getElementById('chat-section');
const toggleMicBtn = document.getElementById('toggle-mic');
const toggleCamBtn = document.getElementById('toggle-cam');
const shareScreenBtn = document.getElementById('share-screen');
const leaveRoomBtn = document.getElementById('leave-room');
const toggleSidebarBtn = document.getElementById('toggle-sidebar');

/**
 * تسجيل رسالة في السجل
 * @param {string} msg - الرسالة
 */
function log(msg) {
  logDiv.textContent += `\n${msg}`;
  logDiv.scrollTop = logDiv.scrollHeight;
}

/**
 * عرض رابط مشاركة الغرفة
 * @param {string} roomId - معرف الغرفة
 */
function showShareLink(roomId) {
  const url = new URL(window.location.href);
  url.searchParams.set('room', roomId);
  shareLinkInput.value = url.toString();
  shareLinkAnchor.href = url.toString();
  shareLinkContainer.style.display = 'block';
}

/**
 * إعداد معالجات الأحداث للأزرار
 */
function setupEventListeners() {
  // زر الانضمام
  joinBtn.onclick = async () => {
    roomId = roomInput.value.trim();
    username = usernameInput.value.trim() || `مستخدم-${Math.floor(Math.random() * 1000)}`;
    if (!roomId) return alert('يرجى إدخال معرّف الغرفة');
    joinSection.style.display = 'none';
    videoSection.style.display = 'block';
    showShareLink(roomId);
    await window.MediaModule.startLocalMedia();
    socket.emit('join-room', { roomId, username });
    log(`بانتظار موافقة المضيف للانضمام إلى الغرفة: ${roomId}`);
  };

  // نسخ الرابط
  if (copyLinkButton) {
    copyLinkButton.addEventListener('click', () => {
      shareLinkInput.select();
      document.execCommand('copy');
      copyLinkButton.textContent = 'تم النسخ!';
      setTimeout(() => { copyLinkButton.textContent = 'نسخ الرابط'; }, 1500);
    });
  }

  // تبديل الميكروفون
  if (toggleMicBtn) {
    toggleMicBtn.onclick = () => window.MediaModule.toggleMic();
  }

  // تبديل الكاميرا
  if (toggleCamBtn) {
    toggleCamBtn.onclick = () => window.MediaModule.toggleCam();
  }

  // مشاركة الشاشة
  if (shareScreenBtn) {
    shareScreenBtn.onclick = () => window.MediaModule.shareScreen(window.WebRTCModule.peers, username);
  }

  // مغادرة الغرفة
  if (leaveRoomBtn) {
    leaveRoomBtn.onclick = () => {
      if (confirm('هل تريد مغادرة الغرفة؟')) {
        socket.disconnect();
        location.reload();
      }
    };
  }

  // تبديل الشريط الجانبي
  if (toggleSidebarBtn) {
    toggleSidebarBtn.onclick = () => {
      const sidebar = document.getElementById('sidebar');
      sidebar.classList.toggle('collapsed');
      toggleSidebarBtn.setAttribute('aria-expanded', !sidebar.classList.contains('collapsed'));
    };
  }
}

/**
 * إشعار صوتي بسيط عند وجود طلب انضمام جديد
 */
function playJoinRequestSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = 880;
    o.connect(ctx.destination);
    o.start();
    setTimeout(() => { o.stop(); ctx.close(); }, 200);
  } catch {}
}

/**
 * معالجة طلبات الانضمام (للمضيف فقط)
 * @param {Object} data - بيانات الطلب
 */
function handleJoinRequest(data) {
  const { id, username: uname } = data;
  if (!isHost) return;
  joinRequestsContainer.style.display = 'block';
  const li = document.createElement('li');
  li.textContent = `${uname} (ID: ${id})`;
  const acceptBtn = document.createElement('button');
  acceptBtn.textContent = 'قبول';
  acceptBtn.onclick = () => {
    socket.emit('approve-join', { roomId, userId: id });
    li.remove();
  };
  const rejectBtn = document.createElement('button');
  rejectBtn.textContent = 'رفض';
  rejectBtn.onclick = () => {
    socket.emit('reject-join', { roomId, userId: id });
    li.remove();
  };
  li.appendChild(acceptBtn);
  li.appendChild(rejectBtn);
  joinRequestsList.appendChild(li);
  playJoinRequestSound();
}

/**
 * عرض قائمة المستخدمين مع زر طرد (للمضيف فقط)
 * @param {Array} users - قائمة المستخدمين
 */
function updateRoomUsers(users) {
  roomUsersList.innerHTML = '';
  users.forEach(u => {
    const li = document.createElement('li');
    li.textContent = `${u.username}${u.isHost ? ' (المضيف)' : ''}${u.id === myId ? ' (أنت)' : ''}`;
    if (isHost && !u.isHost && u.id !== myId) {
      const kickBtn = document.createElement('button');
      kickBtn.textContent = 'طرد';
      kickBtn.onclick = () => {
        if (confirm(`هل تريد طرد ${u.username}؟`)) {
          socket.emit('kick-user', { roomId, userId: u.id });
        }
      };
      li.appendChild(kickBtn);
    }
    roomUsersList.appendChild(li);
  });
}

/**
 * الانضمام التلقائي إذا كان هناك room في الرابط
 */
function autoJoinFromURL() {
  const params = new URLSearchParams(window.location.search);
  const room = params.get('room');
  if (room) {
    roomInput.value = room;
    joinBtn.click();
  }
}

// تصدير الدوال والمتغيرات
window.UIModule = {
  setupEventListeners,
  handleJoinRequest,
  updateRoomUsers,
  autoJoinFromURL,
  log,
  set roomId(value) { roomId = value; },
  set username(value) { username = value; },
  set isHost(value) { isHost = value; },
  set myId(value) { myId = value; },
  get roomId() { return roomId; },
  get username() { return username; },
  get isHost() { return isHost; },
  get myId() { return myId; }
};
