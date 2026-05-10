/**
 * 音效管理模块
 * 管理游戏音效和背景音乐
 */

/**
 * 音频管理器类
 */
export class AudioManager {
  /**
   * 构造函数
   */
  constructor() {
    this.sounds = {};
    this.backgroundMusic = null;
    this.volume = 0.7;
    this.muted = false;
    this.enabled = true;

    // 初始化音效（使用Web Audio API生成简单音效）
    this.audioContext = null;
    this.initializeAudio();
  }

  /**
   * 初始化音频上下文
   */
  initializeAudio() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported');
      this.enabled = false;
    }
  }

  /**
   * 播放音效
   * @param {string} name - 音效名称
   */
  playSound(name) {
    if (!this.enabled || this.muted) return;

    switch (name) {
      case 'place':
        this.playPlaceSound();
        break;
      case 'win':
        this.playWinSound();
        break;
      case 'lose':
        this.playLoseSound();
        break;
      case 'click':
        this.playClickSound();
        break;
      default:
        console.warn(`Unknown sound: ${name}`);
    }
  }

  /**
   * 播放落子音效
   */
  playPlaceSound() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(this.volume * 0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.1);
  }

  /**
   * 播放胜利音效
   */
  playWinSound() {
    if (!this.audioContext) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C大调和弦
    
    notes.forEach((freq, index) => {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.frequency.value = freq;
      oscillator.type = 'sine';

      const startTime = this.audioContext.currentTime + index * 0.1;
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, startTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

      oscillator.start(startTime);
      oscillator.stop(startTime + 0.3);
    });
  }

  /**
   * 播放失败音效
   */
  playLoseSound() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
    oscillator.frequency.linearRampToValueAtTime(200, this.audioContext.currentTime + 0.3);
    oscillator.type = 'sawtooth';

    gainNode.gain.setValueAtTime(this.volume * 0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.3);
  }

  /**
   * 播放点击音效
   */
  playClickSound() {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = 1200;
    oscillator.type = 'square';

    gainNode.gain.setValueAtTime(this.volume * 0.1, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.05);
  }

  /**
   * 播放背景音乐
   * @param {string} src - 音频文件路径
   */
  playBackground(src) {
    if (!this.enabled || this.muted) return;

    if (this.backgroundMusic) {
      this.backgroundMusic.pause();
    }

    this.backgroundMusic = new Audio(src);
    this.backgroundMusic.loop = true;
    this.backgroundMusic.volume = this.volume * 0.3;
    this.backgroundMusic.play().catch(err => {
      console.warn('Failed to play background music:', err);
    });
  }

  /**
   * 停止背景音乐
   */
  stopBackground() {
    if (this.backgroundMusic) {
      this.backgroundMusic.pause();
      this.backgroundMusic = null;
    }
  }

  /**
   * 设置音量
   * @param {number} level - 音量级别（0-1）
   */
  setVolume(level) {
    this.volume = Math.max(0, Math.min(1, level));
    
    if (this.backgroundMusic) {
      this.backgroundMusic.volume = this.volume * 0.3;
    }
  }

  /**
   * 切换静音状态
   */
  toggleMute() {
    this.muted = !this.muted;
    
    if (this.backgroundMusic) {
      this.backgroundMusic.muted = this.muted;
    }
    
    return this.muted;
  }

  /**
   * 启用/禁用音效
   * @param {boolean} enabled - 是否启用
   */
  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled && this.backgroundMusic) {
      this.backgroundMusic.pause();
    }
  }

  /**
   * 获取当前音量
   * @returns {number} 音量级别
   */
  getVolume() {
    return this.volume;
  }

  /**
   * 是否静音
   * @returns {boolean} 是否静音
   */
  isMuted() {
    return this.muted;
  }

  /**
   * 销毁音频管理器
   */
  destroy() {
    this.stopBackground();
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}
