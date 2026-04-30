/**
 * Local Storage Service for EduGate System
 * Centralized management of all local storage operations
 */

import { edugateSystem } from '../data';

class LocalStorageService {
  constructor() {
    this.storageKey = 'edugateSystem';
    this.backupKey = 'edugateSystem_backup';
    this.versionKey = 'edugateSystem_version';
    this.currentVersion = '1.0.0';
  }

  /**
   * Initialize the storage with default data if not exists
   */
  initialize() {
    try {
      if (!this.exists()) {
        this.setData(edugateSystem);
        this.setVersion(this.currentVersion);
        console.log('LocalStorage initialized with default data');
      } else {
        this.validateAndMigrate();
      }
    } catch (error) {
      console.error('Failed to initialize localStorage:', error);
      this.handleStorageError(error);
    }
  }

  /**
   * Check if data exists in localStorage
   */
  exists() {
    return localStorage.getItem(this.storageKey) !== null;
  }

  /**
   * Get all data from localStorage
   */
  getData() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get data from localStorage:', error);
      return this.restoreFromBackup();
    }
  }

  /**
   * Set all data to localStorage
   */
  setData(data) {
    try {
      this.createBackup();
      localStorage.setItem(this.storageKey, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Failed to set data to localStorage:', error);
      this.handleStorageError(error);
      return false;
    }
  }

  /**
   * Update specific section of data
   */
  updateSection(sectionName, sectionData) {
    try {
      const currentData = this.getData();
      if (currentData) {
        currentData[sectionName] = sectionData;
        return this.setData(currentData);
      }
      return false;
    } catch (error) {
      console.error(`Failed to update section ${sectionName}:`, error);
      return false;
    }
  }

  /**
   * Add item to a specific array section
   */
  addToSection(sectionName, item) {
    try {
      const currentData = this.getData();
      if (currentData && Array.isArray(currentData[sectionName])) {
        currentData[sectionName].push(item);
        return this.setData(currentData);
      }
      return false;
    } catch (error) {
      console.error(`Failed to add to section ${sectionName}:`, error);
      return false;
    }
  }

  /**
   * Remove item from a specific array section by index
   */
  removeFromSection(sectionName, index) {
    try {
      const currentData = this.getData();
      if (currentData && Array.isArray(currentData[sectionName])) {
        if (index >= 0 && index < currentData[sectionName].length) {
          currentData[sectionName].splice(index, 1);
          return this.setData(currentData);
        }
      }
      return false;
    } catch (error) {
      console.error(`Failed to remove from section ${sectionName}:`, error);
      return false;
    }
  }

  /**
   * Remove item from a specific array section by condition
   */
  removeFromSectionBy(sectionName, condition) {
    try {
      const currentData = this.getData();
      if (currentData && Array.isArray(currentData[sectionName])) {
        const index = currentData[sectionName].findIndex(condition);
        if (index !== -1) {
          currentData[sectionName].splice(index, 1);
          return this.setData(currentData);
        }
      }
      return false;
    } catch (error) {
      console.error(`Failed to remove from section ${sectionName}:`, error);
      return false;
    }
  }

  /**
   * Update item in a specific array section
   */
  updateInSection(sectionName, condition, updatedItem) {
    try {
      const currentData = this.getData();
      if (currentData && Array.isArray(currentData[sectionName])) {
        const index = currentData[sectionName].findIndex(condition);
        if (index !== -1) {
          currentData[sectionName][index] = { ...currentData[sectionName][index], ...updatedItem };
          return this.setData(currentData);
        }
      }
      return false;
    } catch (error) {
      console.error(`Failed to update in section ${sectionName}:`, error);
      return false;
    }
  }

  /**
   * Create backup of current data
   */
  createBackup() {
    try {
      const currentData = this.getData();
      if (currentData) {
        localStorage.setItem(this.backupKey, JSON.stringify({
          data: currentData,
          timestamp: new Date().toISOString(),
          version: this.getVersion()
        }));
      }
    } catch (error) {
      console.error('Failed to create backup:', error);
    }
  }

  /**
   * Restore data from backup
   */
  restoreFromBackup() {
    try {
      const backup = localStorage.getItem(this.backupKey);
      if (backup) {
        const backupData = JSON.parse(backup);
        console.log('Restoring from backup created at:', backupData.timestamp);
        this.setData(backupData.data);
        return backupData.data;
      }
      return null;
    } catch (error) {
      console.error('Failed to restore from backup:', error);
      return null;
    }
  }

  /**
   * Clear all data
   */
  clear() {
    try {
      this.createBackup();
      localStorage.removeItem(this.storageKey);
      localStorage.removeItem(this.versionKey);
      return true;
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
      return false;
    }
  }

  /**
   * Reset to default data
   */
  reset() {
    try {
      this.createBackup();
      this.setData(edugateSystem);
      this.setVersion(this.currentVersion);
      return true;
    } catch (error) {
      console.error('Failed to reset localStorage:', error);
      return false;
    }
  }

  /**
   * Export data as JSON string
   */
  exportData() {
    try {
      const data = this.getData();
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('Failed to export data:', error);
      return null;
    }
  }

  /**
   * Import data from JSON string
   */
  importData(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (this.validateData(data)) {
        return this.setData(data);
      }
      return false;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  /**
   * Validate data structure
   */
  validateData(data) {
    const requiredSections = [
      'admin_prof_accounts',
      'student_accounts',
      'prof',
      'courses',
      'student',
      'groups',
      'roles'
    ];

    return requiredSections.every(section =>
      data.hasOwnProperty(section) && Array.isArray(data[section])
    );
  }

  /**
   * Get storage version
   */
  getVersion() {
    return localStorage.getItem(this.versionKey) || '1.0.0';
  }

  /**
   * Set storage version
   */
  setVersion(version) {
    localStorage.setItem(this.versionKey, version);
  }

  /**
   * Validate and migrate data if needed
   */
  validateAndMigrate() {
    const currentData = this.getData();
    const currentVersion = this.getVersion();

    if (!this.validateData(currentData)) {
      console.warn('Invalid data structure detected, resetting to default');
      this.reset();
      return;
    }

    // Add migration logic here for future versions
    if (currentVersion !== this.currentVersion) {
      console.log(`Migrating from version ${currentVersion} to ${this.currentVersion}`);
      this.setVersion(this.currentVersion);
    }
  }

  /**
   * Handle storage errors
   */
  handleStorageError(error) {
    if (error.name === 'QuotaExceededError') {
      console.error('Storage quota exceeded. Consider clearing old data.');
      // Could implement automatic cleanup here
    } else {
      console.error('Storage error:', error);
    }
  }

  /**
   * Get storage usage information
   */
  getStorageInfo() {
    try {
      const data = this.exportData();
      const sizeInBytes = new Blob([data]).size;
      const sizeInKB = (sizeInBytes / 1024).toFixed(2);

      return {
        sizeInBytes,
        sizeInKB,
        version: this.getVersion(),
        lastModified: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return null;
    }
  }
}

// Create and export singleton instance
const localStorageService = new LocalStorageService();
export default localStorageService;