// frontend/config.js
// ─────────────────────────────────────────────────────────────
// เปลี่ยนแค่ที่นี่ที่เดียว
//   Dev มือถือ (network เดียวกัน): http://192.168.x.x:3000
//   Dev Android emulator:          http://10.0.2.2:3000
//   Dev web browser:               http://localhost:3000
//   Production:                    https://your-api.railway.app
// ─────────────────────────────────────────────────────────────
const DEV = false;

export const API_BASE_URL = DEV
  ? 'http://10.0.2.2:3000'
  : 'https://app-9b04322f-9ea9-433b-83ee-ce750b4cdabb.cleverapps.io';

export const API_TIMEOUT = 10000;