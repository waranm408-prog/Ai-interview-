/**
 * Token Helper Utilities
 * Helps manage and validate JWT tokens
 */

/**
 * Decode JWT token without verification
 * @param {string} token - JWT token
 * @returns {object|null} Decoded token payload or null if invalid
 */
export const decodeToken = (token) => {
  try {
    if (!token) return null;
    
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = parts[1];
    const decoded = JSON.parse(atob(payload));
    return decoded;
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
};

/**
 * Check if token is expired
 * @param {string} token - JWT token
 * @returns {boolean} True if expired, false otherwise
 */
export const isTokenExpired = (token) => {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;
  
  const currentTime = Date.now() / 1000;
  return decoded.exp < currentTime;
};

/**
 * Get token expiration time
 * @param {string} token - JWT token
 * @returns {Date|null} Expiration date or null
 */
export const getTokenExpiration = (token) => {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return null;
  
  return new Date(decoded.exp * 1000);
};

/**
 * Get time until token expires
 * @param {string} token - JWT token
 * @returns {number} Milliseconds until expiration, or 0 if expired
 */
export const getTimeUntilExpiration = (token) => {
  const expiration = getTokenExpiration(token);
  if (!expiration) return 0;
  
  const timeLeft = expiration.getTime() - Date.now();
  return Math.max(0, timeLeft);
};

/**
 * Validate token and return status
 * @param {string} token - JWT token
 * @returns {object} Validation result
 */
export const validateToken = (token) => {
  if (!token) {
    return {
      valid: false,
      reason: 'No token provided',
      expired: false
    };
  }
  
  const decoded = decodeToken(token);
  if (!decoded) {
    return {
      valid: false,
      reason: 'Invalid token format',
      expired: false
    };
  }
  
  if (isTokenExpired(token)) {
    return {
      valid: false,
      reason: 'Token expired',
      expired: true,
      expiredAt: getTokenExpiration(token)
    };
  }
  
  return {
    valid: true,
    decoded,
    expiresAt: getTokenExpiration(token),
    timeLeft: getTimeUntilExpiration(token)
  };
};

/**
 * Clear authentication data
 */
export const clearAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

/**
 * Get stored token
 * @returns {string|null} Token or null
 */
export const getStoredToken = () => {
  return localStorage.getItem('token');
};

/**
 * Get stored user
 * @returns {object|null} User object or null
 */
export const getStoredUser = () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr);
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

/**
 * Check if user is authenticated with valid token
 * @returns {boolean} True if authenticated with valid token
 */
export const isAuthenticated = () => {
  const token = getStoredToken();
  if (!token) return false;
  
  const validation = validateToken(token);
  return validation.valid;
};

/**
 * Format time remaining
 * @param {number} milliseconds - Time in milliseconds
 * @returns {string} Formatted time string
 */
export const formatTimeRemaining = (milliseconds) => {
  if (milliseconds <= 0) return 'Expired';
  
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
};
