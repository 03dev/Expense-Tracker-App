// Bridge between the axios interceptor (outside React) and AuthContext (inside React).
// AuthProvider registers its logout function here on mount; the interceptor calls
// notifySessionExpired() when the refresh token is invalid so AuthContext state is
// properly cleared and the root layout's routing effect handles navigation.

type Handler = () => void;

let _handler: Handler | null = null;

export function setSessionExpiredHandler(fn: Handler) {
  _handler = fn;
}

export function notifySessionExpired() {
  _handler?.();
}
