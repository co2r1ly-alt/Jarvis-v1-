// ==================== JARVIS v1 (Render Ready Single File) ====================
// Language: Node.js (18+)
// Author: Rishi + GPT-5
// Notes: Safe sandboxed Jarvis simulation — full-feature UI + voice + master unlock
// ==============================================================================

import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const server = createServer(app);
const io = new Server(server);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = process.env.PORT || 3000;

// --------------------- GLOBALS ---------------------
let masterUnlocked = false;
let masterTimer = null;
let featureVault = [];
let microAIs = Array.from({ length: 58 }, (_, i) => ({
  id: i + 1,
  name: `MicroAI_${i + 1}`,
  status: "active",
}));

// Auto feature generator every 24h (simulated every 10s for demo)
setInterval(() => {
  const newFeature = {
    id: featureVault.length + 1,
    name: `AutoFeature_${Date.now()}`,
    creator: "Jarvis",
  };
  featureVault.push(newFeature);
  io.emit("featureUpdate", newFeature);
}, 10000);

// --------------------- FRONTEND ROUTE ---------------------
app.get("/", (req, res) => {
  res.send(`
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <title>JARVIS v1</title>
    <meta charset="UTF-8" />
    <style>
      body {
        background: radial-gradient(circle at center, #000010, #000);
        color: cyan;
        font-family: monospace;
        text-align: center;
        overflow: hidden;
      }
      h1 { text-shadow: 0 0 15px cyan; font-size: 2em; margin-top: 30px; }
      #console {
        width: 80%;
        margin: auto;
        background: rgba(0,255,255,0.05);
        border: 1px solid cyan;
        border-radius: 12px;
        padding: 15px;
        height: 400px;
        overflow-y: auto;
        box-shadow: 0 0 20px cyan inset;
      }
      input {
        width: 80%;
        padding: 10px;
        margin-top: 20px;
        background: black;
        color: cyan;
        border: 1px solid cyan;
        border-radius: 10px;
      }
      button {
        background: cyan;
        color: black;
        border: none;
        padding: 10px 20px;
        margin: 10px;
        border-radius: 8px;
        cursor: pointer;
      }
      .granted { color: lime; font-weight: bold; }
      .denied { color: red; font-weight: bold; }
    </style>
  </head>
  <body>
    <h1>J.A.R.V.I.S. v1 — Supercomputer Interface</h1>
    <div id="console"></div>
    <input id="cmd" placeholder="Say or type your command..." autofocus/>
    <button onclick="sendCommand()">Send</button>
    <button onclick="startVoice()">🎙️ Voice</button>

    <script src="/socket.io/socket.io.js"></script>
    <script>
      const socket = io();
      const consoleBox = document.getElementById('console');
      const input = document.getElementById('cmd');

      function print(msg, cls='') {
        consoleBox.innerHTML += '<div class="'+cls+'">'+msg+'</div>';
        consoleBox.scrollTop = consoleBox.scrollHeight;
      }

      socket.on('reply', data => {
        print('JARVIS: ' + data, 'granted');
        speak(data);
      });

      socket.on('featureUpdate', f => {
        print('✨ New Feature Added: ' + f.name);
      });

      function sendCommand() {
        const val = input.value.trim();
        if(!val) return;
        print('You: ' + val);
        socket.emit('command', val);
        input.value = '';
      }

      function speak(text) {
        const msg = new SpeechSynthesisUtterance(text);
        msg.pitch = 1.2; msg.rate = 1.0; msg.volume = 1.0;
        speechSynthesis.speak(msg);
      }

      function startVoice() {
        const rec = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        rec.lang = 'en-IN';
        rec.start();
        rec.onresult = e => {
          const t = e.results[0][0].transcript;
          print('🎤 You said: ' + t);
          socket.emit('command', t);
        };
      }
    </script>
  </body>
  </html>
  `);
});

// --------------------- BACKEND JARVIS LOGIC ---------------------
io.on("connection", (socket) => {
  socket.on("command", (cmd) => {
    cmd = cmd.toLowerCase();

    if (cmd.includes("unlock master")) {
      masterUnlocked = true;
      clearTimeout(masterTimer);
      masterTimer = setTimeout(() => (masterUnlocked = false), 300000);
      io.emit("reply", "Access Granted. Welcome, Master.");
    } 
    else if (cmd.includes("lock master")) {
      masterUnlocked = false;
      io.emit("reply", "Master access locked.");
    } 
    else if (cmd.includes("who are you")) {
      io.emit("reply", "I am JARVIS, your intelligent assistant with 58 micro AIs active.");
    }
    else if (cmd.includes("list features")) {
      io.emit("reply", "Currently managing " + featureVault.length + " features.");
    } 
    else if (cmd.includes("open youtube")) {
      io.emit("reply", "Opening YouTube... (simulated)");
    } 
    else if (cmd.includes("temperature")) {
      io.emit("reply", "System temperature stable at 29°C.");
    } 
    else {
      io.emit("reply", "Command received. Processing through micro-AIs...");
    }
  });
});

// --------------------- START SERVER ---------------------
server.listen(PORT, () => {
  console.log("🚀 Jarvis v1 running on port " + PORT);
});
