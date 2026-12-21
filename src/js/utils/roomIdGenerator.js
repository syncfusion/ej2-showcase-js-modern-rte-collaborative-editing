const ROOM_ID_LENGTH = 5;
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

export function generateRoomId() {
    let result = '';
    for (let i = 0; i < ROOM_ID_LENGTH; i++) {
        result += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
    }
    return result;
}

export function getRoomIdFromHash() {
    const hash = window.location.hash;
    if (hash && hash.length > 1) {
        return hash.slice(1);
    }
    return '';
}

export function setRoomIdInHash(roomId) {
    window.location.hash = roomId;
}

export function getOrCreateRoomId() {
    const existing = getRoomIdFromHash();
    if (existing) return existing;
    const newId = generateRoomId();
    setRoomIdInHash(newId);
    return newId;
}
