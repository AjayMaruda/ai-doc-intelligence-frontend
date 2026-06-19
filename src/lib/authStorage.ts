const AUTH_STORAGE_KEY = "auth";

export const saveAuth = (data: { user: unknown; accessToken: string }) => {
  sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
};

export const getAuth = () => {
  const auth = sessionStorage.getItem(AUTH_STORAGE_KEY);

  if (!auth) return null;

  try {
    return JSON.parse(auth);
  } catch (error) {
    console.error("Failed to parse auth data", error);
    return null;
  }
};
