// media.js - إدارة الوسائط المحلية (الكاميرا، الميكروفون، مشاركة الشاشة)
// -------------------------------------------------------------------
// هذا الملف يحتوي على دوال لإدارة الوسائط المحلية، إضافة/إزالة مربعات الفيديو،
// وتبديل حالة الميكروفون والكاميرا ومشاركة الشاشة.

let localStream = null; // الستريم المحلي
let micEnabled = true; // حالة الميكروفون
let camEnabled = true; // حالة الكاميرا

// عناصر DOM
const videosGrid = document.getElementById('videos-grid');

/**
 * بدء الوصول للوسائط المحلية (الكاميرا والميكروفون)
 * @returns {Promise<void>}
 */
async function startLocalMedia() {
  try {
    localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    addVideoBox('local', localStream, 'أنت'); // إضافة مربع الفيديو المحلي
  } catch (e) {
    alert('تعذر الوصول للكاميرا أو المايكروفون');
    console.error('فشل getUserMedia:', e.message);
  }
}

/**
 * إضافة مربع فيديو للمستخدم
 * @param {string} id - معرف المستخدم
 * @param {MediaStream} stream - ستريم الفيديو
 * @param {string} label - اسم المستخدم
 */
function addVideoBox(id, stream, label) {
  let box = document.getElementById('video-' + id);
  if (!box) {
    box = document.createElement('div');
    box.className = 'video-box';
    box.id = 'video-' + id;
    const video = document.createElement('video');
    video.autoplay = true;
    video.playsInline = true;
    video.srcObject = stream;
    box.appendChild(video);
    const name = document.createElement('div');
    name.className = 'username';
    name.textContent = label;
    box.appendChild(name);
    videosGrid.appendChild(box);
  } else {
    // تحديث الستريم إذا كان المربع موجوداً
    const video = box.querySelector('video');
    video.srcObject = stream;
  }
}

/**
 * إزالة مربع فيديو للمستخدم
 * @param {string} id - معرف المستخدم
 */
function removeVideoBox(id) {
  const box = document.getElementById('video-' + id);
  if (box) box.remove();
}

/**
 * تبديل حالة الميكروفون
 */
function toggleMic() {
  micEnabled = !micEnabled;
  if (localStream) {
    localStream.getAudioTracks().forEach(track => track.enabled = micEnabled);
  }
  console.log(micEnabled ? 'تم تفعيل الميكروفون' : 'تم إيقاف الميكروفون');
}

/**
 * تبديل حالة الكاميرا
 */
function toggleCam() {
  camEnabled = !camEnabled;
  if (localStream) {
    localStream.getVideoTracks().forEach(track => track.enabled = camEnabled);
  }
  console.log(camEnabled ? 'تم تفعيل الكاميرا' : 'تم إيقاف الكاميرا');
}

/**
 * مشاركة الشاشة
 * @param {Object} peers - كائن الأقران لتحديث الستريم
 * @param {string} username - اسم المستخدم
 */
async function shareScreen(peers, username) {
  try {
    const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    const videoTrack = screenStream.getVideoTracks()[0];
    // العثور على sender للفيديو واستبدال التراك
    const sender = Object.values(peers).find(p => p.pc)?.pc.getSenders().find(s => s.track && s.track.kind === 'video');
    if (sender) sender.replaceTrack(videoTrack);
    addVideoBox('local', screenStream, username + ' (شاشة)');
    videoTrack.onended = () => {
      // عند إنهاء مشاركة الشاشة، العودة للكاميرا
      if (localStream) {
        localStream.getVideoTracks().forEach(t => t.enabled = true);
        addVideoBox('local', localStream, username);
        if (sender) sender.replaceTrack(localStream.getVideoTracks()[0]);
      }
    };
    console.log('بدأت مشاركة الشاشة');
  } catch (e) {
    console.error('فشل مشاركة الشاشة:', e.message);
  }
}

// تصدير الدوال والمتغيرات للاستخدام في ملفات أخرى
window.MediaModule = {
  startLocalMedia,
  addVideoBox,
  removeVideoBox,
  toggleMic,
  toggleCam,
  shareScreen,
  get localStream() { return localStream; },
  get micEnabled() { return micEnabled; },
  get camEnabled() { return camEnabled; }
};
