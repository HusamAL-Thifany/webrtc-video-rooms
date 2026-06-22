// rooms.js - إدارة الغرف والمستخدمين
// -----------------------------------
// هذا الملف يحتوي على دوال لإدارة الغرف والمستخدمين في التطبيق.
// rooms = { roomId: [ { id, username, approved, isHost } ] }

let rooms = {};

// إضافة مستخدم إلى غرفة
function addUser(roomId, user) {
  if (!rooms[roomId]) rooms[roomId] = [];
  const isHost = rooms[roomId].length === 0;
  user.isHost = isHost;
  rooms[roomId].push(user);
  return isHost;
}

// إزالة مستخدم من غرفة، ومعالجة تغيير المضيف إذا لزم الأمر
function removeUser(roomId, userId) {
  if (!rooms[roomId]) return null;
  const idx = rooms[roomId].findIndex(u => u.id === userId);
  if (idx === -1) return null;
  const wasHost = rooms[roomId][idx].isHost;
  rooms[roomId].splice(idx, 1);
  // إذا خرج المضيف، عيّن أول متصل كمضيف جديد
  if (wasHost && rooms[roomId].length > 0) {
    rooms[roomId][0].isHost = true;
    return rooms[roomId][0]; // return new host
  }
  if (rooms[roomId].length === 0) {
    delete rooms[roomId];
  }
  return null;
}

// الحصول على قائمة المستخدمين المقبولين في الغرفة
function getApprovedUsers(roomId) {
  return rooms[roomId]?.filter(u => u.approved) || [];
}

// الحصول على المضيف الحالي
function getHost(roomId) {
  return rooms[roomId]?.find(u => u.isHost);
}

// الحصول على مستخدم معين
function getUser(roomId, userId) {
  return rooms[roomId]?.find(u => u.id === userId);
}

// إرسال قائمة المتصلين المحدثة لجميع المقبولين
function updateRoomList(io, roomId) {
  const list = getApprovedUsers(roomId).map(u => ({ id: u.id, username: u.username, isHost: u.isHost }));
  io.to(roomId).emit('room-users', list);
}

// التحقق من وجود مستخدم مقبول في الغرفة
function isApprovedUser(roomId, userId) {
  return getApprovedUsers(roomId).some(u => u.id === userId);
}

module.exports = {
  addUser,
  removeUser,
  getApprovedUsers,
  getHost,
  getUser,
  updateRoomList,
  isApprovedUser,
  rooms // export rooms for direct access if needed
};
