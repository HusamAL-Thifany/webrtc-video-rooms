/**
 * main.js - نقطة البداية للعميل في تطبيق مكالمات الفيديو
 * ------------------------------------------------------
 * هذا الملف يقوم بتهيئة الاتصال بـ Socket.IO، تحميل الوحدات (modules) المختلفة،
 * إعداد معالجات الأحداث الرئيسية، وتشغيل التطبيق.
 */

// الاتصال بـ Socket.IO
const socket = io();

// تحميل الوحدات (modules) عند تحميل الصفحة
window.addEventListener('DOMContentLoaded', () => {
  // تهيئة واجهة المستخدم
  window.UIModule.setupEventListeners();
  // تهيئة الدردشة
  window.ChatModule.setupChatEventListeners();
  // الانضمام التلقائي من الرابط
  window.UIModule.autoJoinFromURL();
});

// معالجات أحداث Socket.IO الرئيسية

// استقبال الموافقة على الانضمام
socket.on('join-approved', ({ roomId: r, isHost: hostFlag }) => {
  window.UIModule.myId = socket.id;
  window.UIModule.isHost = !!hostFlag;
  window.UIModule.log(window.UIModule.isHost ? 'أنت المضيف ويمكنك التحكم بالمتصلين.' : 'تمت الموافقة على انضمامك.');
  document.getElementById('chat-section').style.display = 'block';
  if (window.UIModule.isHost) {
    document.getElementById('sidebar').style.display = 'block';
  }
});

// استقبال الرفض على الانضمام
socket.on('join-rejected', ({ reason }) => {
  alert(reason || 'تم رفض طلب الانضمام');
  location.reload();
});

// استقبال الطرد من الغرفة
socket.on('kicked', ({ reason }) => {
  alert(reason || 'تم طردك من الغرفة');
  location.reload();
});

// تغيير المضيف
socket.on('host-changed', () => {
  window.UIModule.isHost = true;
  window.UIModule.log('أصبحت المضيف الجديد للغرفة.');
});

// عرض قائمة المستخدمين
socket.on('room-users', (users) => {
  window.UIModule.updateRoomUsers(users);
});

// استقبال قائمة الأقران الحاليين
socket.on('peers-list', (peersList) => {
  if (!window.UIModule.myId) window.UIModule.myId = socket.id;
  peersList.forEach(({ id, username: uname }) => {
    window.WebRTCModule.createPeerConnection(id, uname);
  });
});

// انضمام قرين جديد
socket.on('new-peer', ({ id, username: uname }) => {
  if (!window.UIModule.myId) window.UIModule.myId = socket.id;
  window.WebRTCModule.createPeerConnection(id, uname);
});

// معالجات WebRTC signaling
socket.on('offer', (data) => window.WebRTCModule.handleOffer(data));
socket.on('answer', (data) => window.WebRTCModule.handleAnswer(data));
socket.on('ice-candidate', (data) => window.WebRTCModule.handleIceCandidate(data));
socket.on('peer-left', (data) => window.WebRTCModule.handlePeerLeft(data));

// معالج طلبات الانضمام
socket.on('join-request', (data) => window.UIModule.handleJoinRequest(data));

// معالج رسائل الدردشة
socket.on('chat-message', (data) => window.ChatModule.handleChatMessage(data));
