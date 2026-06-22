/**
 * server.js - الخادم الرئيسي لتطبيق مكالمات الفيديو باستخدام WebRTC
 * -----------------------------------------------------------------
 * هذا الملف يقوم بإعداد خادم Express، خادم HTTP/HTTPS، Socket.IO،
 * وتقديم ملفات العميل الثابتة. يستورد ويستخدم وحدات rooms.js و socketHandlers.js
 * لإدارة الغرف والمعالجات.
 */

// استيراد الوحدات اللازمة
const express = require('express');
const http = require('http');
const https = require('https');
const fs = require('fs');
const { Server } = require('socket.io');
const path = require('path');
const { setupSocketHandlers } = require('./socketHandlers'); // استيراد معالجات Socket.IO

// إنشاء تطبيق Express
const app = express();

// إنشاء خادم HTTP أو HTTPS بناءً على المتغير البيئي
let server;
if (process.env.HTTPS === 'true') {
  const options = {
    key: fs.readFileSync('key.pem'),
    cert: fs.readFileSync('cert.pem')
  };
  server = https.createServer(options, app);
  console.log('Running HTTPS server');
} else {
  server = http.createServer(app);
  console.log('Running HTTP server');
}

// إنشاء خادم Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*", // للاختبار، في الإنتاج حدد المصادر المسموحة
    methods: ["GET", "POST"]
  }
});

// تقديم ملفات العميل الثابتة من مجلد client
const clientPath = path.resolve(__dirname, '..', 'client');
app.use(express.static(clientPath));

// إعداد معالجات Socket.IO باستخدام الوحدة المخصصة
setupSocketHandlers(io);


/**
 * تشغيل الخادم على المنفذ المحدد
 */
const PORT = process.env.PORT || 5000;
const protocol = process.env.HTTPS === 'true' ? 'https' : 'http';
server.listen(PORT, () => {
  console.log(`Signaling server running on ${protocol}://localhost:${PORT}`);
  console.log(`Client files served from: ${clientPath}`);
});

// التعامل مع إغلاق الخادم بشكل نظيف (اختياري)
process.on('SIGINT', () => {
  console.log('Shutting down server...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});
