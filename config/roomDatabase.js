const fs = require('fs');
const path = require('path');
const dbFilePath = path.join(__dirname, 'rooms.json');

let roomDB = {
  rooms: [],       // بيانات الرومات: [{ roomId, ownerId, creationTime, expirationTime, renameCount, currentName }]
  userRooms: {}    // علاقة بين معرف المستخدم ومعرف الروم (مثال: { "userId": "channelId" })
};

function loadRooms() {
  if (fs.existsSync(dbFilePath)) {
    try {
      const data = fs.readFileSync(dbFilePath, 'utf8');
      roomDB = JSON.parse(data);
    } catch (error) {
      console.error('Error parsing room database:', error);
    }
  }
}

function saveRooms() {
  fs.writeFileSync(dbFilePath, JSON.stringify(roomDB, null, 2));
}

module.exports = { roomDB, loadRooms, saveRooms };
