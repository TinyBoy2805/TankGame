import axios from "axios";

export const api = axios.create({
  baseURL: 'http://localhost:8080' // <-- baseURL
  // baseURL: 'https://tactile-futilely-laverne.ngrok-free.dev', // <-- baseURL (đã xóa dấu cách thừa)
  // headers: {
  //   'ngrok-skip-browser-warning': 'true' // bypass ngrok warning page
  // }
});