import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "689011b0d8acdb658cb90fb2", 
  requiresAuth: true // Ensure authentication is required for all operations
});
