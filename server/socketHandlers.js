// socketHandlers.js - معالجات أحداث Socket.IO
// -------------------------------------------
// هذا الملف يحتوي على معالجات أحداث Socket.IO للتعامل مع الاتصالات والرسائل.

const { addUser, removeUser, getApprovedUsers, getHost, getUser, updateRoomList, isApprovedUser } = require('./rooms');

function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // عند طلب الانضمام لغرفة
    socket.on('join-room', ({ roomId, username }) => {
      socket.join(roomId);
      const user = { id: socket.id, username, approved: false };
      const isHost = addUser(roomId, user);
      if (isHost) {
        // أول متصل هو المضيف
        user.approved = true;
        socket.emit('join-approved', { roomId, isHost: true });
        updateRoomList(io, roomId);
      } else {
        // إرسال طلب انضمام للمضيف فقط
        const host = getHost(roomId);
        if (host) {
          io.to(host.id).emit('join-request', { id: socket.id, username });
        } else {
          socket.emit('join-rejected', { reason: 'لا يوجد مضيف في الغرفة.' });
        }
      }
    });

    // المضيف يوافق على طلب انضمام
    socket.on('approve-join', ({ roomId, userId }) => {
      const user = getUser(roomId, userId);
      if (user) {
        user.approved = true;
        // أرسل للمنضم قائمة المقبولين الحاليين
        const peers = getApprovedUsers(roomId).filter(u => u.id !== userId).map(u => ({ id: u.id, username: u.username }));
        io.to(userId).emit('join-approved', { roomId, isHost: false });
        io.to(userId).emit('peers-list', peers);
        // أبلغ جميع المقبولين بوجود متصل جديد
        getApprovedUsers(roomId).forEach(u => {
          if (u.id !== userId) {
            io.to(u.id).emit('new-peer', { id: userId, username: user.username });
          }
        });
        updateRoomList(io, roomId);
      }
    });

    // المضيف يرفض طلب انضمام
    socket.on('reject-join', ({ roomId, userId }) => {
      const idx = getApprovedUsers(roomId).findIndex(u => u.id === userId);
      if (idx !== -1) {
        io.to(userId).emit('join-rejected', { reason: 'تم رفض طلبك من قبل المضيف.' });
        removeUser(roomId, userId);
      }
    });

    // المضيف يطرد متصل
    socket.on('kick-user', ({ roomId, userId }) => {
      const idx = getApprovedUsers(roomId).findIndex(u => u.id === userId);
      if (idx !== -1) {
        io.to(userId).emit('kicked', { reason: 'تم طردك من الغرفة من قبل المضيف.' });
        removeUser(roomId, userId);
        updateRoomList(io, roomId);
      }
    });

    // تبادل رسائل WebRTC signaling (فقط بين المقبولين)
    socket.on('offer', (data) => {
      const { roomId, to } = data;
      if (isApprovedUser(roomId, socket.id) && isApprovedUser(roomId, to)) {
        io.to(to).emit('offer', data);
      }
    });
    socket.on('answer', (data) => {
      const { roomId, to } = data;
      if (isApprovedUser(roomId, socket.id) && isApprovedUser(roomId, to)) {
        io.to(to).emit('answer', data);
      }
    });
    socket.on('ice-candidate', (data) => {
      const { roomId, to } = data;
      if (isApprovedUser(roomId, socket.id) && isApprovedUser(roomId, to)) {
        io.to(to).emit('ice-candidate', data);
      }
    });

    // عند مغادرة المستخدم أو انقطاع الاتصال
    socket.on('disconnecting', () => {
      for (const roomId of socket.rooms) {
        if (roomId !== socket.id) { // socket.rooms includes socket.id
          const newHost = removeUser(roomId, socket.id);
          socket.to(roomId).emit('peer-left', { id: socket.id });
          if (newHost) {
            io.to(newHost.id).emit('host-changed');
          }
          updateRoomList(io, roomId);
        }
      }
    });

    // استقبال رسائل الدردشة
    socket.on('chat-message', (data) => {
      io.to(data.roomId).emit('chat-message', { message: data.message, username: data.username });
    });
  });
}

module.exports = { setupSocketHandlers };
