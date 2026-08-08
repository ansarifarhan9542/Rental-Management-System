export async function signup(data) {
  const res = await api.post('/auth/signup', data);
  return res.data;
}