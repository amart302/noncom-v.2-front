import Cookies from 'js-cookie';

const TOKEN_KEY = 'token';

export const getAccessToken = () => {
  return Cookies.get(TOKEN_KEY) || null;
};

export const saveTokenStorage = (token: string, expires: Date) => {
  if (!token || !(expires.getTime() > Date.now())) {
    throw new Error('Invalid authentication session');
  }

  Cookies.set(TOKEN_KEY, token, {
    expires,
    sameSite: 'lax',
    secure: window.location.protocol === 'https:',
  });
};

export const removeTokenFromStorage = () => {
  Cookies.remove(TOKEN_KEY);
};
