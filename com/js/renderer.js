/**
 * 渲染引擎模块
 * 负责Canvas绘制和视觉效果
 */

import { Board } from './board.js';

/**
 * 渲染器类
 */
export class Renderer {
  /**
   * 构造函数
   * @param {HTMLCanvasElement} canvas - Canvas元素
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cellSize = 0;
    this.padding = 0;
    this.boardSize = 15;
    
    // 颜色配置
    this.colors = {
      board: '#DEB887',
      line: '#8B4513',
      black: '#1a1a1a',
      white: '#f5f5f5',
      highlight: '#FF6B6B',
      winLine: '#FFD93D',
      lastMove: '#FF6B6B',
    };

    this.resize();
  }

  /**
   * 调整Canvas大小
   * @param {Board} board - 棋盘对象（可选）
   */
  resize(board = null) {
    const container = this.canvas.parentElement;
    const size = Math.min(container.clientWidth, container.clientHeight || 600);
    
    // 设置实际大小
    this.canvas.width = size;
    this.canvas.height = size;
    
    // 计算单元格大小和边距
    this.boardSize = 15;
    this.padding = size * 0.05;
    this.cellSize = (size - 2 * this.padding) / (this.boardSize - 1);
    
    // 只绘制棋盘背景，不绘制棋子（因为没有board对象）
    this.clear();
    this.drawBoardBackground();
    this.drawGrid();
    this.drawStarPoints();
  }

  /**
   * 清空画布
   */
  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * 绘制棋盘背景
   */
  drawBoardBackground() {
    this.ctx.fillStyle = this.colors.board;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * 绘制网格线
   */
  drawGrid() {
    this.ctx.strokeStyle = this.colors.line;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();

    // 绘制垂直线
    for (let i = 0; i < this.boardSize; i++) {
      const x = this.padding + i * this.cellSize;
      this.ctx.moveTo(x, this.padding);
      this.ctx.lineTo(x, this.padding + (this.boardSize - 1) * this.cellSize);
    }

    // 绘制水平线
    for (let i = 0; i < this.boardSize; i++) {
      const y = this.padding + i * this.cellSize;
      this.ctx.moveTo(this.padding, y);
      this.ctx.lineTo(this.padding + (this.boardSize - 1) * this.cellSize, y);
    }

    this.ctx.stroke();
  }

  /**
   * 绘制星位标记（天元和四角星）
   */
  drawStarPoints() {
    const starPoints = [
      { x: 3, y: 3 },
      { x: 3, y: 11 },
      { x: 7, y: 7 }, // 天元
      { x: 11, y: 3 },
      { x: 11, y: 11 },
    ];

    this.ctx.fillStyle = this.colors.line;
    
    starPoints.forEach(point => {
      const x = this.padding + point.x * this.cellSize;
      const y = this.padding + point.y * this.cellSize;
      
      this.ctx.beginPath();
      this.ctx.arc(x, y, 3, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  /**
   * 绘制棋子
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @param {number} player - 玩家（1: 黑棋, 2: 白棋）
   * @param {boolean} animate - 是否播放动画
   */
  drawPiece(x, y, player, animate = false) {
    const centerX = this.padding + x * this.cellSize;
    const centerY = this.padding + y * this.cellSize;
    const radius = this.cellSize * 0.4;

    this.ctx.save();

    // 创建渐变效果
    const gradient = this.ctx.createRadialGradient(
      centerX - radius * 0.3,
      centerY - radius * 0.3,
      radius * 0.1,
      centerX,
      centerY,
      radius
    );

    if (player === 1) {
      // 黑棋渐变
      gradient.addColorStop(0, '#4a4a4a');
      gradient.addColorStop(1, this.colors.black);
    } else {
      // 白棋渐变
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(1, '#e0e0e0');
    }

    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    this.ctx.fill();

    // 添加阴影效果
    this.ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    this.ctx.shadowBlur = 5;
    this.ctx.shadowOffsetX = 2;
    this.ctx.shadowOffsetY = 2;

    this.ctx.restore();
  }

  /**
   * 绘制最后落子标记
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   */
  drawLastMoveMarker(x, y) {
    const centerX = this.padding + x * this.cellSize;
    const centerY = this.padding + y * this.cellSize;
    const markerSize = this.cellSize * 0.15;

    this.ctx.fillStyle = this.colors.lastMove;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, markerSize, 0, Math.PI * 2);
    this.ctx.fill();
  }

  /**
   * 高亮显示指定位置
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   */
  drawHighlight(x, y) {
    const centerX = this.padding + x * this.cellSize;
    const centerY = this.padding + y * this.cellSize;
    const highlightSize = this.cellSize * 0.45;

    this.ctx.strokeStyle = this.colors.highlight;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, highlightSize, 0, Math.PI * 2);
    this.ctx.stroke();
  }

  /**
   * 绘制胜利连线
   * @param {Array} line - 胜利的棋子位置数组 [{x, y}]
   */
  drawWinLine(line) {
    if (line.length === 0) return;

    this.ctx.strokeStyle = this.colors.winLine;
    this.ctx.lineWidth = 4;
    this.ctx.lineCap = 'round';
    this.ctx.beginPath();

    const startX = this.padding + line[0].x * this.cellSize;
    const startY = this.padding + line[0].y * this.cellSize;
    this.ctx.moveTo(startX, startY);

    const endX = this.padding + line[line.length - 1].x * this.cellSize;
    const endY = this.padding + line[line.length - 1].y * this.cellSize;
    this.ctx.lineTo(endX, endY);

    this.ctx.stroke();

    // 高亮胜利的棋子
    line.forEach(pos => {
      this.drawHighlight(pos.x, pos.y);
    });
  }

  /**
   * 完整渲染游戏状态
   * @param {Board} board - 棋盘对象
   * @param {Object} gameState - 游戏状态
   */
  render(board, gameState = {}) {
    this.clear();
    this.drawBoardBackground();
    this.drawGrid();
    this.drawStarPoints();

    // 如果没有board对象，只绘制空棋盘
    if (!board) {
      console.warn('Renderer.render called without board object');
      return;
    }

    // 绘制所有棋子
    const pieces = board.getAllPieces();
    pieces.forEach(piece => {
      this.drawPiece(piece.x, piece.y, piece.player);
    });

    // 绘制最后落子标记
    const lastMove = board.getLastMove();
    if (lastMove) {
      this.drawLastMoveMarker(lastMove.x, lastMove.y);
    }

    // 绘制胜利连线
    if (gameState.winLine && gameState.winLine.length > 0) {
      this.drawWinLine(gameState.winLine);
    }

    // 高亮显示（如果有）
    if (gameState.highlight) {
      this.drawHighlight(gameState.highlight.x, gameState.highlight.y);
    }
  }

  /**
   * 坐标转换：屏幕坐标转棋盘坐标
   * @param {number} screenX - 屏幕x坐标
   * @param {number} screenY - 屏幕y坐标
   * @returns {Object|null} 棋盘坐标 {x, y} 或 null
   */
  screenToBoard(screenX, screenY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = screenX - rect.left;
    const y = screenY - rect.top;

    // 转换为棋盘坐标
    const boardX = Math.round((x - this.padding) / this.cellSize);
    const boardY = Math.round((y - this.padding) / this.cellSize);

    // 验证坐标有效性
    if (boardX >= 0 && boardX < this.boardSize && 
        boardY >= 0 && boardY < this.boardSize) {
      // 检查点击位置是否在交叉点附近
      const exactX = this.padding + boardX * this.cellSize;
      const exactY = this.padding + boardY * this.cellSize;
      const distance = Math.sqrt(
        Math.pow(x - exactX, 2) + Math.pow(y - exactY, 2)
      );

      // 如果距离在合理范围内，认为是有效点击
      if (distance <= this.cellSize * 0.45) {
        return { x: boardX, y: boardY };
      }
    }

    return null;
  }

  /**
   * 绘制预览棋子（鼠标悬停时）
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @param {number} player - 玩家
   */
  drawPreview(x, y, player) {
    const centerX = this.padding + x * this.cellSize;
    const centerY = this.padding + y * this.cellSize;
    const radius = this.cellSize * 0.4;

    this.ctx.save();
    this.ctx.globalAlpha = 0.5; // 半透明效果
    
    this.ctx.fillStyle = player === 1 ? this.colors.black : this.colors.white;
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    this.ctx.fill();
    
    this.ctx.restore();
  }
}
