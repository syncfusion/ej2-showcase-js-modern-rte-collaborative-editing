import { generateUser } from '../utils/mockData.js';

const USER_STORAGE_KEY = 'modern-rte-current-user';

export function getCurrentUser() {
    const stored = sessionStorage.getItem(USER_STORAGE_KEY);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (_e) {
            // fall through to generate new user
        }
    }
    const newUser = generateUser();
    setCurrentUser(newUser);
    return newUser;
}

export function setCurrentUser(user) {
    sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}
