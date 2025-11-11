export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return document.cookie.includes('access_token=');
}


