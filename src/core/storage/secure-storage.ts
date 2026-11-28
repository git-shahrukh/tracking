import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "accessToken";
const USER_KEY = "currentUser";

// Internal cross-platform storage wrapper
const storage = {
  async setItem(key: string, value: string) {
    if (Platform.OS === "web") {
      localStorage.setItem(key, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  },

  async getItem(key: string) {
    if (Platform.OS === "web") {
      return localStorage.getItem(key);
    }
    return SecureStore.getItemAsync(key);
  },

  async deleteItem(key: string) {
    if (Platform.OS === "web") {
      localStorage.removeItem(key);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  },
};

export const secureStorage = {
  async saveToken(token: string) {
    await storage.setItem(TOKEN_KEY, token);
  },

  async getToken() {
    return storage.getItem(TOKEN_KEY);
  },

  async saveUser(user: unknown) {
    await storage.setItem(USER_KEY, JSON.stringify(user));
  },

  async getUser() {
    const value = await storage.getItem(USER_KEY);
    return value ? JSON.parse(value) : null;
  },

  async clear() {
    await storage.deleteItem(TOKEN_KEY);
    await storage.deleteItem(USER_KEY);
  },
};
