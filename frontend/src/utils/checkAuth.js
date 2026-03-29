/**
 * Authentication Checker Utility
 * Run this in browser console to debug auth issues
 */

import { validateToken, decodeToken, getTokenExpiration, formatTimeRemaining, getTimeUntilExpiration } from './tokenHelper';

/**
 * Check authentication status and print detailed info
 * Usage: Open browser console and run: checkAuth()
 */
export const checkAuth = () => {
  console.log('=' .repeat(60));
  console.log('🔐 AUTHENTICATION STATUS CHECK');
  console.log('=' .repeat(60));
  
  // Check token
  const token = localStorage.getItem('token');
  console.log('\n1️⃣ Token Status:');
  
  if (!token) {
    console.log('   ❌ No token found in localStorage');
    console.log('   Action: Please login');
    return;
  }
  
  console.log('   ✅ Token exists');
  console.log(`   Length: ${token.length} characters`);
  
  // Validate token
  const validation = validateToken(token);
  console.log('\n2️⃣ Token Validation:');
  
  if (validation.valid) {
    console.log('   ✅ Token is VALID');
    console.log(`   Expires: ${validation.expiresAt}`);
    console.log(`   Time left: ${formatTimeRemaining(validation.timeLeft)}`);
  } else {
    console.log(`   ❌ Token is INVALID`);
    console.log(`   Reason: ${validation.reason}`);
    
    if (validation.expired) {
      console.log(`   Expired at: ${validation.expiredAt}`);
    }
  }
  
  // Decode token
  const decoded = decodeToken(token);
  console.log('\n3️⃣ Token Contents:');
  
  if (decoded) {
    console.log('   User ID:', decoded.sub || decoded.user_id || 'N/A');
    console.log('   Issued at:', decoded.iat ? new Date(decoded.iat * 1000) : 'N/A');
    console.log('   Expires at:', decoded.exp ? new Date(decoded.exp * 1000) : 'N/A');
    console.log('   Full payload:', decoded);
  } else {
    console.log('   ❌ Cannot decode token');
  }
  
  // Check user data
  const userStr = localStorage.getItem('user');
  console.log('\n4️⃣ User Data:');
  
  if (!userStr) {
    console.log('   ❌ No user data in localStorage');
  } else {
    try {
      const user = JSON.parse(userStr);
      console.log('   ✅ User data exists');
      console.log('   Name:', user.name || 'N/A');
      console.log('   Email:', user.email || 'N/A');
      console.log('   Role:', user.role || 'N/A');
      console.log('   User ID:', user.user_id || user.id || 'N/A');
      console.log('   Full data:', user);
    } catch (e) {
      console.log('   ❌ Invalid user data format');
    }
  }
  
  // Recommendations
  console.log('\n5️⃣ Recommendations:');
  
  if (!token) {
    console.log('   → Login to get a token');
  } else if (!validation.valid) {
    if (validation.expired) {
      console.log('   → Token expired - Logout and login again');
      console.log('   → Run: localStorage.clear() then login');
    } else {
      console.log('   → Invalid token - Clear storage and login');
      console.log('   → Run: localStorage.clear() then login');
    }
  } else {
    const timeLeft = getTimeUntilExpiration(token);
    const hoursLeft = timeLeft / (1000 * 60 * 60);
    
    if (hoursLeft < 1) {
      console.log('   ⚠️ Token expires soon - Consider re-login');
    } else {
      console.log('   ✅ Everything looks good!');
    }
  }
  
  console.log('\n' + '=' .repeat(60));
  console.log('🏁 CHECK COMPLETE');
  console.log('=' .repeat(60));
};

// Make it available globally in browser console
if (typeof window !== 'undefined') {
  window.checkAuth = checkAuth;
}

export default checkAuth;
