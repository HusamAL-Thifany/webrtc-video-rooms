// webrtc.js - إدارة اتصالات WebRTC والإشارات
// -------------------------------------------
// هذا الملف يحتوي على دوال لإنشاء اتصالات WebRTC مع الأقران،
// ومعالجات الإشارات (offer, answer, ice-candidate, peer-left).

let peers = {}; // كائن الأقران: { peerId: { pc, username } }

// إعداد ICE servers (مع STUN عام لدعم الاتصال خارج الشبكة المحلية)
const iceServers = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

/**
 * إنشاء اتصال WebRTC مع قرين جديد
 * @param {string} peerId - معرف القرين
 * @param {string} uname - اسم القرين
 */
function createPeerConnection(peerId, uname) {
  if (peers[peerId]) return; // إذا كان موجوداً، لا تنشئ
  const pc = new RTCPeerConnection(iceServers);
  peers[peerId] = { pc, username: uname };

  // إضافة التراكات المحلية للاتصال
  if (window.MediaModule.localStream) {
    window.MediaModule.localStream.getTracks().forEach(track => pc.addTrack(track, window.MediaModule.localStream));
  }

  // عند تلقي ستريم من القرين، أضف مربع الفيديو
  pc.ontrack = (event) => {
    window.MediaModule.addVideoBox(peerId, event.streams[0], uname);
  };

  // عند توليد ICE candidate، أرسله للقرين
  pc.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit('ice-candidate', { to: peerId, from: socket.id, candidate: event.candidate, roomId: window.UIModule.roomId });
    }
  };

  // عند الحاجة للتفاوض (negotiation)، أرسل offer إذا كان socket.id أكبر
  pc.onnegotiationneeded = async () => {
    if (socket.id > peerId) {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit('offer', { to: peerId, from: socket.id, sdp: offer, roomId: window.UIModule.roomId });
      console.log(`أرسلت offer إلى ${uname}`);
    }
  };
}

/**
 * معالجة استلام offer من قرين
 * @param {Object} data - بيانات الـ offer
 */
async function handleOffer(data) {
  const { from, sdp } = data;
  if (!peers[from]) return;
  await peers[from].pc.setRemoteDescription(new RTCSessionDescription(sdp));
  const answer = await peers[from].pc.createAnswer();
  await peers[from].pc.setLocalDescription(answer);
  socket.emit('answer', { to: from, from: socket.id, sdp: answer, roomId: window.UIModule.roomId });
  console.log(`استلمت offer من ${peers[from].username}`);
}

/**
 * معالجة استلام answer من قرين
 * @param {Object} data - بيانات الـ answer
 */
async function handleAnswer(data) {
  const { from, sdp } = data;
  if (!peers[from]) return;
  await peers[from].pc.setRemoteDescription(new RTCSessionDescription(sdp));
  console.log(`استلمت answer من ${peers[from].username}`);
}

/**
 * معالجة استلام ICE candidate من قرين
 * @param {Object} data - بيانات الـ candidate
 */
function handleIceCandidate(data) {
  const { from, candidate } = data;
  if (peers[from] && candidate) {
    peers[from].pc.addIceCandidate(new RTCIceCandidate(candidate));
    console.log(`استلمت ICE candidate من ${peers[from].username}`);
  }
}

/**
 * معالجة مغادرة قرين
 * @param {Object} data - بيانات مغادرة القرين
 */
function handlePeerLeft(data) {
  const { id } = data;
  if (peers[id]) {
    peers[id].pc.close();
    window.MediaModule.removeVideoBox(id);
    delete peers[id];
    console.log(`غادر ${id}`);
  }
}

// تصدير الدوال والمتغيرات
window.WebRTCModule = {
  createPeerConnection,
  handleOffer,
  handleAnswer,
  handleIceCandidate,
  handlePeerLeft,
  get peers() { return peers; }
};
