import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import axios from 'axios';
import { BASE_URL } from './apiConfig';

dayjs.extend(utc);
dayjs.extend(timezone);

class TimeProvider {
  constructor() {
    this.lastSyncTime = null;
    this.serverOffset = 0;
    this.syncInterval = 30 * 60 * 1000; // 30 minutes (system clock drift is negligible; reduces AWS traffic)
    this.isOnline = navigator.onLine;
    this.timezone = 'Asia/Kolkata';
    this.syncWithServer();
    this.setupPeriodicSync();
    this.setupNetworkListeners();
  }

  setupNetworkListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.syncWithServer();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  setupPeriodicSync() {
    setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) {
        return;
      }
      if (this.isOnline) {
        this.syncWithServer();
      }
    }, this.syncInterval);

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.isOnline) {
          if (!this.lastSyncTime || dayjs().diff(this.lastSyncTime, 'minute') >= 30) {
            this.syncWithServer();
          }
        }
      });
    }
  }

  async syncWithServer() {
    try {
      const timeServers = [
        `${BASE_URL}apiV1/current-time/`,
        'https://timeapi.io/api/time/current/zone?timeZone=Asia%2FKolkata',
        'http://worldclockapi.com/api/json/utc/now'
      ];

      let serverTime = null;
      
      for (const server of timeServers) {
        try {
          const response = await axios.get(server, { timeout: 5000 });
          
          if (server.includes('timeapi.io') || server.includes('welldonehealth.in')) {
            serverTime = dayjs(response.data.dateTime);
          } else if (server.includes('worldclockapi.com')) {
            serverTime = dayjs(response.data.currentDateTime).tz(this.timezone);
          }
          
          if (serverTime) {
            break;
          }
        } catch (error) {
          console.warn(`Failed to sync with ${server}:`, error);
          continue;
        }
      }

      if (serverTime) {
        const localTime = dayjs();
        this.serverOffset = serverTime.diff(localTime);
        this.lastSyncTime = localTime;
        console.log('Time synced with server. Offset:', this.serverOffset, 'ms');
      } else {
        console.warn('Failed to sync with any time server, using local time');
        this.lastSyncTime = dayjs();
      }
    } catch (error) {
      console.error('Time sync failed:', error);
      this.lastSyncTime = dayjs();
    }
  }

  /**
   * Get current time synchronized with server in Indian timezone
   * @returns {dayjs.Dayjs} Current time instance
   */
  now() {
    const baseTime = dayjs().add(this.serverOffset, 'millisecond');
    return baseTime.tz(this.timezone);
  }

  /**
   * Get current date (start of day) in Indian timezone
   * @returns {dayjs.Dayjs} Current date instance
   */
  today() {
    return this.now().startOf('day');
  }

  /**
   * Get yesterday's date in Indian timezone
   * @returns {dayjs.Dayjs} Yesterday's date instance
   */
  yesterday() {
    return this.now().subtract(1, 'day').startOf('day');
  }

  /**
   * Get current timestamp in milliseconds
   * @returns {number} Current timestamp
   */
  timestamp() {
    return this.now().valueOf();
  }

  /**
   * Create a dayjs instance from input with server offset applied
   * @param {any} input - Date input (string, Date, dayjs, etc.)
   * @returns {dayjs.Dayjs} Dayjs instance
   */
  dayjs(input) {
    if (input) {
      return dayjs(input).tz(this.timezone);
    }
    return this.now();
  }

  /**
   * Format current time
   * @param {string} format - Format string
   * @returns {string} Formatted time string
   */
  format(format = 'YYYY-MM-DD HH:mm:ss') {
    return this.now().format(format);
  }

  /**
   * Get start of current day
   * @returns {dayjs.Dayjs} Start of day instance
   */
  startOfDay() {
    return this.now().startOf('day');
  }

  /**
   * Get end of current day
   * @returns {dayjs.Dayjs} End of day instance
   */
  endOfDay() {
    return this.now().endOf('day');
  }

  /**
   * Get start of current week
   * @returns {dayjs.Dayjs} Start of week instance
   */
  startOfWeek() {
    return this.now().startOf('week');
  }

  /**
   * Get start of current month
   * @returns {dayjs.Dayjs} Start of month instance
   */
  startOfMonth() {
    return this.now().startOf('month');
  }

  /**
   * Subtract time from current time
   * @param {number} value - Amount to subtract
   * @param {string} unit - Unit (day, hour, minute, etc.)
   * @returns {dayjs.Dayjs} Resulting time instance
   */
  subtract(value, unit) {
    return this.now().subtract(value, unit);
  }

  /**
   * Add time to current time
   * @param {number} value - Amount to add
   * @param {string} unit - Unit (day, hour, minute, etc.)
   * @returns {dayjs.Dayjs} Resulting time instance
   */
  add(value, unit) {
    return this.now().add(value, unit);
  }

  /**
   * Check if current time is same as given time for specified unit
   * @param {any} input - Time to compare
   * @param {string} unit - Unit for comparison
   * @returns {boolean} Comparison result
   */
  isSame(input, unit) {
    return this.now().isSame(dayjs(input).tz(this.timezone), unit);
  }

  /**
   * Check if current time is before given time
   * @param {any} input - Time to compare
   * @returns {boolean} Comparison result
   */
  isBefore(input) {
    return this.now().isBefore(dayjs(input).tz(this.timezone));
  }

  /**
   * Check if current time is after given time
   * @param {any} input - Time to compare
   * @returns {boolean} Comparison result
   */
  isAfter(input) {
    return this.now().isAfter(dayjs(input).tz(this.timezone));
  }

  /**
   * Get difference between current time and given time
   * @param {any} input - Time to compare
   * @param {string} unit - Unit for difference
   * @returns {number} Difference
   */
  diff(input, unit) {
    return this.now().diff(dayjs(input).tz(this.timezone), unit);
  }

  /**
   * Get sync status information
   * @returns {object} Sync status
   */
  getSyncStatus() {
    return {
      isOnline: this.isOnline,
      lastSyncTime: this.lastSyncTime,
      serverOffset: this.serverOffset,
      timezone: this.timezone
    };
  }

  /**
   * Force sync with server
   * @returns {Promise<void>}
   */
  async forceSync() {
    await this.syncWithServer();
  }

  /**
   * Check if time sync is ready for critical operations
   * @returns {boolean} True if time has been synced at least once
   */
  isSynced() {
    return this.lastSyncTime !== null;
  }

  /**
   * Wait for time sync to complete (useful for critical operations)
   * @param {number} timeout - Maximum time to wait in milliseconds (default: 10000)
   * @returns {Promise<boolean>} True if sync completed, false if timeout
   */
  async waitForSync(timeout = 10000) {
    if (this.isSynced()) {
      return true;
    }

    return new Promise((resolve) => {
      const startTime = getTimestamp();
      const checkSync = () => {
        if (this.isSynced()) {
          resolve(true);
        } else if (getTimestamp() - startTime > timeout) {
          resolve(false);
        } else {
          setTimeout(checkSync, 100);
        }
      };
      checkSync();
    });
  }
}

const timeProvider = new TimeProvider();

export default timeProvider;

export const now = () => timeProvider.now();
export const today = () => timeProvider.today();
export const yesterday = () => timeProvider.yesterday();
export const timestamp = () => timeProvider.timestamp();
export const createDayjs = (input) => timeProvider.dayjs(input);
export const format = (formatStr) => timeProvider.format(formatStr);
export const startOfDay = () => timeProvider.startOfDay();
export const endOfDay = () => timeProvider.endOfDay();
export const startOfWeek = () => timeProvider.startOfWeek();
export const startOfMonth = () => timeProvider.startOfMonth();
export const subtract = (value, unit) => timeProvider.subtract(value, unit);
export const add = (value, unit) => timeProvider.add(value, unit);
export const isSame = (input, unit) => timeProvider.isSame(input, unit);
export const isBefore = (input) => timeProvider.isBefore(input);
export const isAfter = (input) => timeProvider.isAfter(input);
export const diff = (input, unit) => timeProvider.diff(input, unit);
export const getSyncStatus = () => timeProvider.getSyncStatus();
export const forceSync = () => timeProvider.forceSync();
export const isSynced = () => timeProvider.isSynced();
export const waitForSync = (timeout) => timeProvider.waitForSync(timeout);

export const getCurrentTime = () => timeProvider.now();
export const getCurrentDate = () => timeProvider.today();
export const getTimestamp = () => timeProvider.timestamp();
export const formatTime = (formatStr) => timeProvider.format(formatStr);
