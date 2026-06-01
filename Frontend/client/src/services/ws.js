import { io } from "socket.io-client";

const socket = io("https://eduslot-final.onrender.com", {
  autoConnect: false,
});

export default socket;
