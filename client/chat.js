// chat.js - إدارة الدردشة
// ----------------------
// هذا الملف يحتوي على دوال لإرسال واستقبال رسائل الدردشة،
// وعرضها في واجهة المستخدم.

const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const sendChatBtn = document.getElementById('send-chat');

/**
 * إعداد معالجات الأحداث للدردشة
 */
function setupChatEventListeners() {
  // إرسال الرسالة عند النقر على الزر
  if (sendChatBtn) {
    sendChatBtn.onclick = () => sendMessage();
  }

  // إرسال الرسالة عند الضغط على Enter
  if (chatInput) {
    chatInput.onkeypress = (e) => {
      if (e.key === 'Enter') {
        sendMessage();
      }
    };
  }
}

/**
 * إرسال رسالة دردشة
 */
function sendMessage() {
  const message = chatInput.value.trim();
  if (message) {
    socket.emit('chat-message', { roomId: window.UIModule.roomId, message, username: window.UIModule.username });
    chatInput.value = '';
  }
}

/**
 * استقبال رسالة دردشة وعرضها
 * @param {Object} data - بيانات الرسالة
 */
function handleChatMessage(data) {
  const { message, username: uname } = data;
  const msgDiv = document.createElement('div');
  msgDiv.textContent = `${uname}: ${message}`;
  chatMessages.appendChild(msgDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// تصدير الدوال
window.ChatModule = {
  setupChatEventListeners,
  handleChatMessage
};
