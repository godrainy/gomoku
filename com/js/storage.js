/**
 * 数据存储模块
 * 管理游戏存档、统计和设置
 */

/**
 * 存储管理器类
 */
export class StorageManager {
  /**
   * 构造函数
   */
  constructor() {
    this.prefix = 'gomoku_';
    this.storageKeys = {
      game: 'game_save',
      stats: 'game_stats',
      settings: 'game_settings',
    };
  }

  /**
   * 获取完整的存储键名
   * @param {string} key - 键名
   * @returns {string} 完整的键名
   */
  getFullKey(key) {
    return this.prefix + key;
  }

  /**
   * 保存游戏状态
   * @param {Object} gameState - 游戏状态对象
   * @returns {boolean} 是否保存成功
   */
  saveGame(gameState) {
    try {
      const data = {
        timestamp: Date.now(),
        gameState: gameState,
      };
      localStorage.setItem(
        this.getFullKey(this.storageKeys.game),
        JSON.stringify(data)
      );
      return true;
    } catch (e) {
      console.error('Failed to save game:', e);
      return false;
    }
  }

  /**
   * 加载游戏状态
   * @returns {Object|null} 游戏状态或null
   */
  loadGame() {
    try {
      const data = localStorage.getItem(this.getFullKey(this.storageKeys.game));
      if (!data) return null;

      const parsed = JSON.parse(data);
      return parsed.gameState;
    } catch (e) {
      console.error('Failed to load game:', e);
      return null;
    }
  }

  /**
   * 清除游戏存档
   */
  clearSave() {
    localStorage.removeItem(this.getFullKey(this.storageKeys.game));
  }

  /**
   * 检查是否有存档
   * @returns {boolean} 是否有存档
   */
  hasSave() {
    return localStorage.getItem(this.getFullKey(this.storageKeys.game)) !== null;
  }

  /**
   * 保存游戏统计
   * @param {Object} stats - 统计数据
   * @returns {boolean} 是否保存成功
   */
  saveStats(stats) {
    try {
      localStorage.setItem(
        this.getFullKey(this.storageKeys.stats),
        JSON.stringify(stats)
      );
      return true;
    } catch (e) {
      console.error('Failed to save stats:', e);
      return false;
    }
  }

  /**
   * 加载游戏统计
   * @returns {Object} 统计数据
   */
  loadStats() {
    try {
      const data = localStorage.getItem(this.getFullKey(this.storageKeys.stats));
      if (!data) {
        return this.getDefaultStats();
      }
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to load stats:', e);
      return this.getDefaultStats();
    }
  }

  /**
   * 更新统计数据
   * @param {string} result - 游戏结果（win/lose/draw）
   */
  updateStats(result) {
    const stats = this.loadStats();
    stats.totalGames++;

    switch (result) {
      case 'win':
        stats.wins++;
        stats.currentStreak++;
        if (stats.currentStreak > stats.bestStreak) {
          stats.bestStreak = stats.currentStreak;
        }
        break;
      case 'lose':
        stats.losses++;
        stats.currentStreak = 0;
        break;
      case 'draw':
        stats.draws++;
        stats.currentStreak = 0;
        break;
    }

    this.saveStats(stats);
    return stats;
  }

  /**
   * 获取默认统计数据
   * @returns {Object} 默认统计
   */
  getDefaultStats() {
    return {
      totalGames: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      currentStreak: 0,
      bestStreak: 0,
    };
  }

  /**
   * 保存游戏设置
   * @param {Object} settings - 设置对象
   * @returns {boolean} 是否保存成功
   */
  saveSettings(settings) {
    try {
      localStorage.setItem(
        this.getFullKey(this.storageKeys.settings),
        JSON.stringify(settings)
      );
      return true;
    } catch (e) {
      console.error('Failed to save settings:', e);
      return false;
    }
  }

  /**
   * 加载游戏设置
   * @returns {Object} 设置对象
   */
  loadSettings() {
    try {
      const data = localStorage.getItem(this.getFullKey(this.storageKeys.settings));
      if (!data) {
        return this.getDefaultSettings();
      }
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to load settings:', e);
      return this.getDefaultSettings();
    }
  }

  /**
   * 获取默认设置
   * @returns {Object} 默认设置
   */
  getDefaultSettings() {
    return {
      volume: 0.7,
      muted: false,
      difficulty: 'easy',
      gameMode: 'pvp', // pvp: 双人对战, pve: 人机对战
      theme: 'classic',
      soundEnabled: true,
    };
  }

  /**
   * 更新设置的某个字段
   * @param {string} key - 设置键名
   * @param {*} value - 设置值
   */
  updateSetting(key, value) {
    const settings = this.loadSettings();
    settings[key] = value;
    this.saveSettings(settings);
  }

  /**
   * 清除所有数据
   */
  clearAll() {
    Object.values(this.storageKeys).forEach(key => {
      localStorage.removeItem(this.getFullKey(key));
    });
  }

  /**
   * 获取存档信息
   * @returns {Object|null} 存档信息
   */
  getSaveInfo() {
    try {
      const data = localStorage.getItem(this.getFullKey(this.storageKeys.game));
      if (!data) return null;

      const parsed = JSON.parse(data);
      return {
        timestamp: parsed.timestamp,
        date: new Date(parsed.timestamp).toLocaleString(),
      };
    } catch (e) {
      return null;
    }
  }
}
