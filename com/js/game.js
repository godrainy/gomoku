/**
 * 游戏主控制器
 * 协调整个游戏流程和各模块交互
 */

import { Board } from './board.js';
import { Renderer } from './renderer.js';
import { InputHandler } from './input.js';
import { AI } from './ai.js';
import { AudioManager } from './audio.js';
import { StorageManager } from './storage.js';
import { formatTime } from './utils.js';

/**
 * 游戏类
 */
export class Game {
  /**
   * 构造函数
   * @param {Object} options - 游戏配置选项
   */
  constructor(options = {}) {
    // 游戏配置
    this.config = {
      boardSize: 15,
      gameMode: options.gameMode || 'pvp', // pvp 或 pve
      difficulty: options.difficulty || 'easy',
      ...options,
    };

    // 游戏状态
    this.state = {
      currentPlayer: 1, // 1: 黑棋, 2: 白棋
      gameOver: false,
      winner: null,
      winLine: [],
      moveCount: 0,
      startTime: null,
      elapsedTime: 0,
      timerInterval: null,
      isAIThinking: false,
    };

    // 初始化各模块
    this.board = new Board(this.config.boardSize);
    this.renderer = null;
    this.inputHandler = null;
    this.ai = new AI(this.config.difficulty);
    this.audio = new AudioManager();
    this.storage = new StorageManager();

    // UI元素引用
    this.uiElements = {};

    // 绑定方法
    this.handleMove = this.handleMove.bind(this);
    this.handlePreview = this.handlePreview.bind(this);
  }

  /**
   * 初始化游戏
   * @param {string} canvasId - Canvas元素ID
   * @param {Object} uiElements - UI元素对象
   */
  init(canvasId, uiElements) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      console.error('Canvas element not found');
      return;
    }

    // 初始化渲染器
    this.renderer = new Renderer(canvas);

    // 初始化输入处理器
    this.inputHandler = new InputHandler(canvas, this.handleMove);
    this.inputHandler.setScreenToBoardCallback((x, y) => 
      this.renderer.screenToBoard(x, y)
    );
    this.inputHandler.setPreviewCallback(this.handlePreview);

    // 保存UI元素引用
    this.uiElements = uiElements;

    // 加载设置
    this.loadSettings();

    // 渲染初始棋盘
    this.render();

    // 绑定UI事件
    this.bindUIEvents();

    // 更新UI显示
    this.updateUI();

    console.log('Game initialized successfully');
  }

  /**
   * 开始新游戏
   */
  start() {
    this.reset();
    this.state.startTime = Date.now();
    this.startTimer();
    this.audio.playSound('click');
    
    if (this.uiElements.statusMessage) {
      this.uiElements.statusMessage.textContent = '游戏开始！黑棋先行';
    }
  }

  /**
   * 重置游戏
   */
  reset() {
    this.board.clear();
    this.state.currentPlayer = 1;
    this.state.gameOver = false;
    this.state.winner = null;
    this.state.winLine = [];
    this.state.moveCount = 0;
    this.state.elapsedTime = 0;
    this.state.isAIThinking = false;

    this.stopTimer();
    this.render();
    this.updateUI();
  }

  /**
   * 处理落子
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   */
  handleMove(x, y) {
    console.log('Game.handleMove called with:', x, y);
    
    // 检查游戏是否结束
    if (this.state.gameOver) {
      console.log('Game is over, ignoring move');
      return;
    }

    // 检查是否是AI回合
    if (this.state.isAIThinking) {
      console.log('AI is thinking, ignoring move');
      return;
    }

    // 检查落子是否有效
    if (!this.board.isValidMove(x, y)) {
      console.log('Invalid move at:', x, y);
      return;
    }

    console.log('Valid move, executing...');
    // 执行落子
    this.makeMove(x, y);

    // 如果是人机模式且游戏未结束，触发AI落子
    if (this.config.gameMode === 'pve' && !this.state.gameOver) {
      this.triggerAIMove();
    }
  }

  /**
   * 执行落子
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   */
  makeMove(x, y) {
    const player = this.state.currentPlayer;
    
    // 在棋盘上放置棋子
    this.board.setCell(x, y, player);
    this.state.moveCount++;

    // 播放音效
    this.audio.playSound('place');

    // 检查是否获胜
    const winResult = this.board.checkWin(x, y, player);
    if (winResult.win) {
      this.endGame(player, winResult.line);
      return;
    }

    // 检查是否平局
    if (this.board.isFull()) {
      this.endGame(null, []);
      return;
    }

    // 切换玩家
    this.switchPlayer();

    // 重新渲染
    this.render();
    this.updateUI();
  }

  /**
   * 触发AI落子
   */
  triggerAIMove() {
    this.state.isAIThinking = true;
    this.updateUI();

    // 延迟一下，模拟思考时间
    setTimeout(() => {
      const aiMove = this.ai.makeMove(this.board);
      
      if (aiMove) {
        this.makeMove(aiMove.x, aiMove.y);
      }

      this.state.isAIThinking = false;
      this.updateUI();
    }, 500);
  }

  /**
   * 切换当前玩家
   */
  switchPlayer() {
    this.state.currentPlayer = this.state.currentPlayer === 1 ? 2 : 1;
  }

  /**
   * 结束游戏
   * @param {number|null} winner - 获胜玩家（null表示平局）
   * @param {Array} winLine - 胜利连线
   */
  endGame(winner, winLine) {
    this.state.gameOver = true;
    this.state.winner = winner;
    this.state.winLine = winLine;

    this.stopTimer();

    // 播放音效
    if (winner) {
      this.audio.playSound('win');
      
      // 更新统计
      const result = winner === 1 ? 'win' : 'lose';
      this.storage.updateStats(result);
    } else {
      this.storage.updateStats('draw');
    }

    // 渲染最终状态
    this.render();
    this.updateUI();

    // 显示结果消息
    this.showGameResult();
  }

  /**
   * 显示游戏结果
   */
  showGameResult() {
    let message = '';
    
    if (this.state.winner) {
      const winnerText = this.state.winner === 1 ? '黑棋' : '白棋';
      message = `${winnerText}获胜！`;
    } else {
      message = '平局！';
    }

    if (this.uiElements.statusMessage) {
      this.uiElements.statusMessage.textContent = message;
    }

    // 使用自定义对话框而非alert
    this.showResultDialog(message);
  }

  /**
   * 显示结果对话框
   * @param {string} message - 结果消息
   */
  showResultDialog(message) {
    // 检查是否已存在对话框
    const existingDialog = document.querySelector('.result-dialog');
    if (existingDialog) {
      document.body.removeChild(existingDialog);
    }

    // 创建模态对话框
    const dialog = document.createElement('div');
    dialog.className = 'result-dialog';
    dialog.innerHTML = `
      <div class="dialog-content">
        <h2>${message}</h2>
        <div class="dialog-buttons">
          <button id="restartBtn" class="btn btn-primary">🎲 再来一局</button>
          <button id="closeBtn" class="btn btn-secondary">❌ 关闭</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(dialog);
    
    // 绑定按钮事件
    const restartBtn = document.getElementById('restartBtn');
    const closeBtn = document.getElementById('closeBtn');
    
    restartBtn.onclick = () => {
      if (document.body.contains(dialog)) {
        document.body.removeChild(dialog);
      }
      this.start();
    };
    
    closeBtn.onclick = () => {
      if (document.body.contains(dialog)) {
        document.body.removeChild(dialog);
      }
    };

    // 点击背景关闭
    dialog.onclick = (e) => {
      if (e.target === dialog) {
        document.body.removeChild(dialog);
      }
    };
  }

  /**
   * 撤销上一步
   */
  undo() {
    if (this.state.gameOver || this.state.moveCount === 0) return;

    // 在人机模式下，需要撤销两步（玩家和AI）
    const steps = this.config.gameMode === 'pve' ? 2 : 1;

    let actualSteps = 0;
    for (let i = 0; i < steps; i++) {
      const lastMove = this.board.undo();
      if (lastMove) {
        this.state.moveCount--;
        this.switchPlayer();
        actualSteps++;
      } else {
        break; // 没有更多可撤销的步骤
      }
    }

    // 确保moveCount不为负
    if (this.state.moveCount < 0) {
      this.state.moveCount = 0;
    }

    this.render();
    this.updateUI();
    this.audio.playSound('click');
  }

  /**
   * 保存游戏
   */
  saveGame() {
    const gameState = {
      board: this.board.serialize(),
      currentPlayer: this.state.currentPlayer,
      moveCount: this.state.moveCount,
      elapsedTime: this.state.elapsedTime,
      gameMode: this.config.gameMode,
      difficulty: this.config.difficulty,
    };

    if (this.storage.saveGame(gameState)) {
      alert('游戏已保存！');
      this.audio.playSound('click');
    } else {
      alert('保存失败！');
    }
  }

  /**
   * 加载游戏
   */
  loadGame() {
    const gameState = this.storage.loadGame();
    
    if (!gameState) {
      alert('没有找到存档！');
      return;
    }

    // 恢复游戏状态
    this.board.deserialize(gameState.board);
    this.state.currentPlayer = gameState.currentPlayer;
    this.state.moveCount = gameState.moveCount;
    this.state.elapsedTime = gameState.elapsedTime;
    this.state.gameOver = false;
    this.state.winner = null;
    this.state.winLine = [];
    this.state.startTime = Date.now() - this.state.elapsedTime * 1000;

    // 更新配置
    this.config.gameMode = gameState.gameMode;
    this.config.difficulty = gameState.difficulty;
    this.ai.setDifficulty(this.config.difficulty);

    this.startTimer();
    this.render();
    this.updateUI();
    
    alert('游戏已加载！');
    this.audio.playSound('click');
  }

  /**
   * 启动计时器
   */
  startTimer() {
    this.stopTimer();
    this.state.timerInterval = setInterval(() => {
      this.state.elapsedTime = Math.floor(
        (Date.now() - this.state.startTime) / 1000
      );
      this.updateTimerDisplay();
    }, 1000);
  }

  /**
   * 停止计时器
   */
  stopTimer() {
    if (this.state.timerInterval) {
      clearInterval(this.state.timerInterval);
      this.state.timerInterval = null;
    }
  }

  /**
   * 更新计时器显示
   */
  updateTimerDisplay() {
    if (this.uiElements.timer) {
      this.uiElements.timer.textContent = formatTime(this.state.elapsedTime);
    }
  }

  /**
   * 渲染游戏
   */
  render() {
    this.renderer.render(this.board, {
      winLine: this.state.winLine,
    });
  }

  /**
   * 处理预览（鼠标悬停）
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   */
  handlePreview(x, y) {
    if (this.state.gameOver || (x === null && y === null)) {
      this.render();
      return;
    }

    if (this.board.isValidMove(x, y)) {
      this.render();
      this.renderer.drawPreview(x, y, this.state.currentPlayer);
    }
  }

  /**
   * 更新UI显示
   */
  updateUI() {
    // 更新当前玩家显示
    if (this.uiElements.currentPlayer) {
      const playerText = this.state.currentPlayer === 1 ? '黑棋' : '白棋';
      const aiText = this.state.isAIThinking ? ' (AI思考中...)' : '';
      this.uiElements.currentPlayer.textContent = `当前玩家: ${playerText}${aiText}`;
    }

    // 更新回合数
    if (this.uiElements.moveCount) {
      this.uiElements.moveCount.textContent = `回合: ${Math.ceil(this.state.moveCount / 2)}`;
    }

    // 更新计时器
    this.updateTimerDisplay();

    // 更新游戏模式显示
    if (this.uiElements.gameMode) {
      const modeText = this.config.gameMode === 'pve' ? '人机对战' : '双人对战';
      const diffText = this.config.gameMode === 'pve' ? ` (${this.getDifficultyText()})` : '';
      this.uiElements.gameMode.textContent = `${modeText}${diffText}`;
    }
  }

  /**
   * 获取难度文本
   * @returns {string} 难度文本
   */
  getDifficultyText() {
    const difficultyMap = {
      easy: '简单',
      medium: '中等',
      hard: '困难',
    };
    return difficultyMap[this.config.difficulty] || '简单';
  }

  /**
   * 绑定UI事件
   */
  bindUIEvents() {
    // 新游戏按钮
    if (this.uiElements.newGameBtn) {
      this.uiElements.newGameBtn.addEventListener('click', () => {
        if (confirm('确定要开始新游戏吗？')) {
          this.start();
        }
      });
    }

    // 撤销按钮
    if (this.uiElements.undoBtn) {
      this.uiElements.undoBtn.addEventListener('click', () => {
        this.undo();
      });
    }

    // 保存按钮
    if (this.uiElements.saveBtn) {
      this.uiElements.saveBtn.addEventListener('click', () => {
        this.saveGame();
      });
    }

    // 加载按钮
    if (this.uiElements.loadBtn) {
      this.uiElements.loadBtn.addEventListener('click', () => {
        this.loadGame();
      });
    }

    // 难度选择
    if (this.uiElements.difficultySelect) {
      this.uiElements.difficultySelect.addEventListener('change', (e) => {
        this.config.difficulty = e.target.value;
        this.ai.setDifficulty(this.config.difficulty);
        this.storage.updateSetting('difficulty', this.config.difficulty);
        this.updateUI();
      });
    }

    // 游戏模式选择
    if (this.uiElements.gameModeSelect) {
      this.uiElements.gameModeSelect.addEventListener('change', (e) => {
        this.config.gameMode = e.target.value;
        this.storage.updateSetting('gameMode', this.config.gameMode);
        this.start();
      });
    }

    // 音量控制
    if (this.uiElements.volumeSlider) {
      this.uiElements.volumeSlider.addEventListener('input', (e) => {
        const volume = parseFloat(e.target.value);
        this.audio.setVolume(volume);
        this.storage.updateSetting('volume', volume);
      });
    }

    // 静音按钮
    if (this.uiElements.muteBtn) {
      this.uiElements.muteBtn.addEventListener('click', () => {
        const muted = this.audio.toggleMute();
        this.storage.updateSetting('muted', muted);
        this.uiElements.muteBtn.textContent = muted ? '取消静音' : '静音';
      });
    }
  }

  /**
   * 加载设置
   */
  loadSettings() {
    const settings = this.storage.loadSettings();
    
    this.config.difficulty = settings.difficulty || 'easy';
    this.config.gameMode = settings.gameMode || 'pvp';
    
    this.audio.setVolume(settings.volume || 0.7);
    if (settings.muted) {
      this.audio.toggleMute();
    }

    // 更新UI控件
    if (this.uiElements.difficultySelect) {
      this.uiElements.difficultySelect.value = this.config.difficulty;
    }
    if (this.uiElements.gameModeSelect) {
      this.uiElements.gameModeSelect.value = this.config.gameMode;
    }
    if (this.uiElements.volumeSlider) {
      this.uiElements.volumeSlider.value = settings.volume || 0.7;
    }
  }

  /**
   * 销毁游戏
   */
  destroy() {
    this.stopTimer();
    if (this.inputHandler) {
      this.inputHandler.destroy();
    }
    if (this.audio) {
      this.audio.destroy();
    }
  }
}
