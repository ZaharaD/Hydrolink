import { esp32Service } from './esp32.js';

class APIService {
  constructor() {
    this.mockMode = false;
    this.mockData = this.getInitialMockData();
  }

  getInitialMockData() {
    return {
      niveauEau: 68.7,
      capaciteCuve: 1000,
      pompeActive: true,
      vanneActive: true,
      humiditeSol: 71,
      temperature: 32,
      culture: 'Maïs',
      superficie: 2.5,
      localisation: 'Bamako, Mali',
      prochainArrosage: {
        date: new Date().toISOString(),
        heure: '17:00',
        duree: '1h'
      },
      programme: {
        actif: true,
        heure: 17,
        minute: 0,
        duree: 60
      },
      seuils: {
        pompe: 50,
        alerteCuveBas: 20,
        alerteCuveHaut: 90,
        humiditeMin: 40,
        humiditeMax: 80
      },
      historiqueEau: [
        { date: 'Lun', valeur: 210 },
        { date: 'Mar', valeur: 225 },
        { date: 'Mer', valeur: 198 },
        { date: 'Jeu', valeur: 245 },
        { date: 'Ven', valeur: 212 },
        { date: 'Sam', valeur: 189 },
        { date: 'Dim', valeur: 245 }
      ],
      historiqueHumidite: [
        { date: 'Lun', valeur: 68 },
        { date: 'Mar', valeur: 72 },
        { date: 'Mer', valeur: 65 },
        { date: 'Jeu', valeur: 71 },
        { date: 'Ven', valeur: 74 },
        { date: 'Sam', valeur: 69 },
        { date: 'Dim', valeur: 71 }
      ],
      tempsArrosageTotal: '5h 45min',
      economieEau: 18,
      cyclesIrrigation: 12
    };
  }

  setMockMode(enabled) {
    this.mockMode = enabled;
  }

  async getSystemStatus() {
    if (this.mockMode) {
      await this.delay(500);
      return {
        ...this.mockData,
        connected: false,
        source: 'mock'
      };
    }

    const esp32Data = await esp32Service.getStatus();
    
    return {
      ...this.mockData,
      niveauEau: esp32Data.niveauEau,
      pompeActive: esp32Data.pompeActive,
      vanneActive: esp32Data.vanneActive,
      programmeActif: esp32Data.programmeActif,
      connected: esp32Data.connected,
      error: esp32Data.error,
      source: 'esp32'
    };
  }

  async triggerPompe() {
    if (this.mockMode) {
      await this.delay(300);
      this.mockData.pompeActive = true;
      return { success: true };
    }
    return await esp32Service.triggerPompe();
  }

  async setVanne(active) {
    if (this.mockMode) {
      await this.delay(300);
      this.mockData.vanneActive = active;
      return { success: true };
    }
    return await esp32Service.setVanne(active);
  }

  async setProgramme(heure, minute, duree) {
    if (this.mockMode) {
      await this.delay(300);
      this.mockData.programme = { actif: true, heure, minute, duree };
      return { success: true };
    }
    return await esp32Service.setProgramme(heure, minute, duree);
  }

  async disableProgramme() {
    if (this.mockMode) {
      await this.delay(300);
      this.mockData.programme.actif = false;
      return { success: true };
    }
    return await esp32Service.disableProgramme();
  }

  async updateSeuils(seuils) {
    if (this.mockMode) {
      await this.delay(300);
      this.mockData.seuils = { ...this.mockData.seuils, ...seuils };
      return { success: true };
    }
    return { success: false, error: 'Non implémenté sur ESP32' };
  }

  async getHistorique(type, periode) {
    if (this.mockMode) {
      await this.delay(300);
      if (type === 'eau') {
        return this.mockData.historiqueEau;
      }
      if (type === 'humidite') {
        return this.mockData.historiqueHumidite;
      }
      return [];
    }
    return [];
  }

  async getStatistiques() {
    if (this.mockMode) {
      await this.delay(300);
      return {
        tempsArrosageTotal: this.mockData.tempsArrosageTotal,
        economieEau: this.mockData.economieEau,
        cyclesIrrigation: this.mockData.cyclesIrrigation
      };
    }
    return {
      tempsArrosageTotal: null,
      economieEau: null,
      cyclesIrrigation: null
    };
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getConnectionInfo() {
    return esp32Service.getConnectionStatus();
  }
}

export const apiService = new APIService();
