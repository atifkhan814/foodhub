
import { io } from "socket.io-client";
import { API_BASE_URL } from "../utils/api";

// ==========================================
// CUSTOMER SOCKET
// ==========================================

export const customerSocket = io(API_BASE_URL, {
    withCredentials: true,
    autoConnect: false,
    auth: {
        role: "customer"
    }
});

// ==========================================
// ADMIN SOCKET
// ==========================================

export const adminSocket = io(API_BASE_URL, {
    withCredentials: true,
    autoConnect: false,
    auth: {
        role: "admin"
    }
});
