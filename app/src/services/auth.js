const TOKEN_KEY = 'hydrolink_token';
const USER_KEY = 'hydrolink_user';

class AuthService {
  constructor() {
    this.token = localStorage.getItem(TOKEN_KEY);
    this.user = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  }

  login(email, password) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (this.validateCredentials(email, password)) {
          const token = this.generateToken();
          const user = {
            id: 1,
            email: email,
            name: 'Zahara',
            initials: 'Z'
          };
          
          this.token = token;
          this.user = user;
          
          localStorage.setItem(TOKEN_KEY, token);
          localStorage.setItem(USER_KEY, JSON.stringify(user));
          
          resolve({ success: true, token, user });
        } else {
          reject({ success: false, error: 'Email ou mot de passe incorrect' });
        }
      }, 500);
    });
  }

  logout() {
    this.token = null;
    this.user = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return Promise.resolve({ success: true });
  }

  isAuthenticated() {
    return !!this.token;
  }

  getToken() {
    return this.token;
  }

  getUser() {
    return this.user;
  }

  validateCredentials(email, password) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
      return false;
    }
    
    if (password.length < 6) {
      return false;
    }
    
    return email === 'zahara@hydrolink.com' && password === 'test12';
  }

  generateToken() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    for (let i = 0; i < 32; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return token;
  }

  validateInput(data, rules) {
    const errors = {};
    
    for (const field in rules) {
      const value = data[field];
      const rule = rules[field];
      
      if (rule.required && (!value || value.toString().trim() === '')) {
        errors[field] = `${field} est requis`;
        continue;
      }
      
      if (value && rule.type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          errors[field] = 'Email invalide';
        }
      }
      
      if (value && rule.minLength && value.length < rule.minLength) {
        errors[field] = `${field} doit contenir au moins ${rule.minLength} caractères`;
      }
      
      if (value && rule.maxLength && value.length > rule.maxLength) {
        errors[field] = `${field} ne doit pas dépasser ${rule.maxLength} caractères`;
      }
      
      if (value && rule.min !== undefined && parseFloat(value) < rule.min) {
        errors[field] = `${field} doit être au moins ${rule.min}`;
      }
      
      if (value && rule.max !== undefined && parseFloat(value) > rule.max) {
        errors[field] = `${field} ne doit pas dépasser ${rule.max}`;
      }
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

export const authService = new AuthService();
