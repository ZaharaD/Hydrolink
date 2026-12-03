const ESP32_CONFIG = {
  baseUrl: import.meta.env.VITE_ESP32_URL || 'http://192.168.1.100',
  timeout: 5000,
  pollInterval: 3000
};

class ESP32Service {
  constructor() {
    this.isConnected = false;
    this.lastError = null;
  }

  sanitizeInput(value) {
    if (typeof value === 'string') {
      return value.replace(/[<>]/g, '');
    }
    if (typeof value === 'number') {
      return Math.max(0, Math.min(9999, value));
    }
    return value;
  }

  async fetch(endpoint, options = {}) {
    const url = `${ESP32_CONFIG.baseUrl}${endpoint}`;
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), ESP32_CONFIG.timeout);
      
      const headers = {
        'Content-Type': 'application/x-www-form-urlencoded',
        ...options.headers
      };
      
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
        mode: 'cors'
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      this.isConnected = true;
      this.lastError = null;
      return response;
    } catch (error) {
      this.isConnected = false;
      this.lastError = error.message;
      console.error(`ESP32 Error (${endpoint}):`, error.message);
      throw error;
    }
  }

  async getStatus() {
    try {
      const response = await this.fetch('/');
      const html = await response.text();
      
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      const niveauMatch = html.match(/(\d+)%/);
      const niveau = niveauMatch ? parseInt(niveauMatch[1]) : null;
      
      const pompeMatch = html.match(/Pompe.*?(EN MARCHE|ARRETEE)/);
      const pompeActive = pompeMatch ? pompeMatch[1] === 'EN MARCHE' : null;
      
      const vanneMatch = html.match(/Vanne.*?(OUVERTE|FERMEE)/);
      const vanneActive = vanneMatch ? vanneMatch[1] === 'OUVERTE' : null;
      
      const progMatch = html.match(/Programme : (Actif|Inactif)/);
      const programmeActif = progMatch ? progMatch[1] === 'Actif' : null;
      
      return {
        niveauEau: niveau,
        pompeActive,
        vanneActive,
        programmeActif,
        connected: true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        niveauEau: null,
        pompeActive: null,
        vanneActive: null,
        programmeActif: null,
        connected: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async triggerPompe() {
    try {
      await this.fetch('/pompe');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async setVanne(active) {
    try {
      const sanitizedActive = this.sanitizeInput(active ? 'on' : 'off');
      await this.fetch(`/vanne?a=${sanitizedActive}`);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async setProgramme(heure, minute, duree) {
    try {
      const sanitizedHeure = this.sanitizeInput(heure);
      const sanitizedMinute = this.sanitizeInput(minute);
      const sanitizedDuree = this.sanitizeInput(duree);
      await this.fetch(`/prog?h=${sanitizedHeure}&m=${sanitizedMinute}&d=${sanitizedDuree}`);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async disableProgramme() {
    try {
      await this.fetch('/prog?disable=1');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  getConnectionStatus() {
    return {
      connected: this.isConnected,
      error: this.lastError,
      baseUrl: ESP32_CONFIG.baseUrl
    };
  }
}

export const esp32Service = new ESP32Service();
