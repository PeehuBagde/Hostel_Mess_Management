export const TOKEN_KEY = "messmate_token";

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}