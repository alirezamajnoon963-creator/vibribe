import { io } from "socket.io-client";

// آدرس بک‌اند
const URL = `http://${window.location.hostname}:5000`;

export const socket = io(URL, {
  autoConnect: false, // خودمون دستی وصلش می‌کنیم
});
