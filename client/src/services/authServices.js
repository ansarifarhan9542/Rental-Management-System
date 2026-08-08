import api from "./api";

export async function signup(data) {
  const res = await api.post('/auth/signup', data);
  return res.data;
}

export async function login(data) {
  const res = await api.post('/auth/login', data);
  return res.data;
}

export async function vendorSignup(data) {
  const res = await api.post('/vendor/auth/signup', data);
  return res.data;
}

export async function vendorLogin(data) {
  const res = await api.post('/vendor/auth/login', data);
  return res.data;
}