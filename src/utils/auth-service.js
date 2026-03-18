import { encryptData, decryptData } from './encryption';

const USER_STORAGE_KEY = 'VISUALIZE_USER_AUTH';
const APP_SECRET = import.meta.env.VITE_APP_SECRET || 'fallback-secret-123';

/**
 * Service to handle local-first user authentication and profile persistence.
 */
export const authService = {
  /**
   * Signs up a new user or updates the existing profile.
   */
  signup: (userData) => {
    const encrypted = encryptData(JSON.stringify(userData), APP_SECRET);
    localStorage.setItem(USER_STORAGE_KEY, encrypted);
    return userData;
  },

  /**
   * Retrieves the current user from local storage.
   */
  getCurrentUser: () => {
    const encrypted = localStorage.getItem(USER_STORAGE_KEY);
    if (!encrypted) return null;
    try {
      const decrypted = decryptData(encrypted, APP_SECRET);
      return JSON.parse(decrypted);
    } catch (e) {
      console.error("Auth decryption failed", e);
      return null;
    }
  },

  /**
   * Logs out the user.
   */
  logout: () => {
    localStorage.removeItem(USER_STORAGE_KEY);
  },

  /**
   * Processes OAuth callback from URL parameters.
   */
  handleProviderCallback: async () => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    
    if (code) {
      try {
        const response = await fetch("https://visualizeouth.thatzane.workers.dev/callback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });

        const githubUser = await response.json();
        
        if (githubUser.error) throw new Error(githubUser.error);

        const userData = {
          name: githubUser.name || githubUser.login,
          username: githubUser.login,
          avatar: githubUser.avatar_url,
          provider: 'github',
          loginTime: Date.now()
        };
        
        const encrypted = encryptData(JSON.stringify(userData), APP_SECRET);
        localStorage.setItem(USER_STORAGE_KEY, encrypted);
        
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
        return userData;
      } catch (error) {
        console.error("GitHub auth exchange failed:", error);
        return null;
      }
    }
    return null;
  },

  /**
   * OAuth Login or Simulated Login depending on provider
   */
  loginWithProvider: async (provider) => {
    if (provider === 'github') {
      const clientId = 'Ov23liJnDumFb4cGam2p';
      const redirectUri = window.location.origin;
      const authUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=read:user user:email`;
      window.location.href = authUrl;
      return new Promise(() => {}); // Never resolves, page redirects
    }

    // Simulate API latency for disabled/mocked providers
    await new Promise(r => setTimeout(r, 1200));
    
    const mockProfiles = {
      microsoft: { name: 'MSFT Architect', avatar: '' } // Google is completely removed
    };

    const userData = {
      ...mockProfiles[provider],
      provider,
      loginTime: Date.now()
    };

    const encrypted = encryptData(JSON.stringify(userData), APP_SECRET);
    localStorage.setItem(USER_STORAGE_KEY, encrypted);
    return userData;
  },

  /**
   * Checks if valid user session exists.
   */
  isAuthenticated: () => {
    return !!localStorage.getItem(USER_STORAGE_KEY);
  }
};
