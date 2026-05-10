/**
 * 棋盘逻辑模块
 * 管理五子棋棋盘的状态和操作
 */

/**
 * 棋盘类
 */
export class Board {
  /**
   * 构造函数
   * @param {number} size - 棋盘大小（默认15）
   */
  constructor(size = 15) {
    this.size = size;
    this.grid = this.createEmptyBoard();
    this.moveHistory = []; // 记录落子历史
  }

  /**
   * 创建空棋盘
   * @returns {Array} 二维数组表示的棋盘
   */
  createEmptyBoard() {
    const grid = [];
    for (let i = 0; i < this.size; i++) {
      grid[i] = [];
      for (let j = 0; j < this.size; j++) {
        grid[i][j] = 0; // 0: 空位, 1: 黑棋, 2: 白棋
      }
    }
    return grid;
  }

  /**
   * 获取指定位置的棋子状态
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @returns {number} 棋子状态（0/1/2）
   */
  getCell(x, y) {
    if (!this.isValidPosition(x, y)) {
      return -1;
    }
    return this.grid[x][y];
  }

  /**
   * 设置指定位置的棋子
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @param {number} value - 棋子值（1: 黑棋, 2: 白棋）
   * @returns {boolean} 是否设置成功
   */
  setCell(x, y, value) {
    if (!this.isValidPosition(x, y) || !this.isEmpty(x, y)) {
      return false;
    }
    this.grid[x][y] = value;
    this.moveHistory.push({ x, y, player: value });
    return true;
  }

  /**
   * 检查指定位置是否为空
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @returns {boolean} 是否为空
   */
  isEmpty(x, y) {
    return this.getCell(x, y) === 0;
  }

  /**
   * 验证落子是否有效
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @returns {boolean} 是否有效
   */
  isValidMove(x, y) {
    return this.isValidPosition(x, y) && this.isEmpty(x, y);
  }

  /**
   * 验证坐标是否在棋盘范围内
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @returns {boolean} 是否在范围内
   */
  isValidPosition(x, y) {
    return x >= 0 && x < this.size && y >= 0 && y < this.size;
  }

  /**
   * 清空棋盘
   */
  clear() {
    this.grid = this.createEmptyBoard();
    this.moveHistory = [];
  }

  /**
   * 撤销最后一步
   * @returns {Object|null} 被撤销的落子信息，如果没有可撤销的则返回null
   */
  undo() {
    if (this.moveHistory.length === 0) {
      return null;
    }
    const lastMove = this.moveHistory.pop();
    this.grid[lastMove.x][lastMove.y] = 0;
    return lastMove;
  }

  /**
   * 获取棋盘上的棋子总数
   * @returns {number} 棋子数量
   */
  getPieceCount() {
    let count = 0;
    for (let i = 0; i < this.size; i++) {
      for (let j = 0; j < this.size; j++) {
        if (this.grid[i][j] !== 0) {
          count++;
        }
      }
    }
    return count;
  }

  /**
   * 检查棋盘是否已满
   * @returns {boolean} 是否已满
   */
  isFull() {
    return this.getPieceCount() === this.size * this.size;
  }

  /**
   * 获取最后一步落子位置
   * @returns {Object|null} 最后一步的位置信息
   */
  getLastMove() {
    if (this.moveHistory.length === 0) {
      return null;
    }
    return this.moveHistory[this.moveHistory.length - 1];
  }

  /**
   * 检查指定位置是否在某个方向上形成五连
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @param {number} dx - x方向增量
   * @param {number} dy - y方向增量
   * @param {number} player - 玩家（1或2）
   * @returns {Object} { win: boolean, line: Array }
   */
  checkDirection(x, y, dx, dy, player) {
    const line = [{ x, y }];

    // 正向检查
    for (let i = 1; i < 5; i++) {
      const nx = x + dx * i;
      const ny = y + dy * i;
      if (this.isValidPosition(nx, ny) && this.grid[nx][ny] === player) {
        line.push({ x: nx, y: ny });
      } else {
        break;
      }
    }

    // 反向检查
    for (let i = 1; i < 5; i++) {
      const nx = x - dx * i;
      const ny = y - dy * i;
      if (this.isValidPosition(nx, ny) && this.grid[nx][ny] === player) {
        line.push({ x: nx, y: ny });
      } else {
        break;
      }
    }

    return {
      win: line.length >= 5,
      line: line,
    };
  }

  /**
   * 检查指定位置是否获胜
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @param {number} player - 玩家（1或2）
   * @returns {Object} { win: boolean, line: Array }
   */
  checkWin(x, y, player) {
    // 四个方向：水平、垂直、对角线、反对角线
    const directions = [
      { dx: 1, dy: 0 },  // 水平
      { dx: 0, dy: 1 },  // 垂直
      { dx: 1, dy: 1 },  // 对角线
      { dx: 1, dy: -1 }, // 反对角线
    ];

    for (const dir of directions) {
      const result = this.checkDirection(x, y, dir.dx, dir.dy, player);
      if (result.win) {
        return result;
      }
    }

    return { win: false, line: [] };
  }

  /**
   * 获取棋盘的序列化数据（用于保存）
   * @returns {Object} 棋盘数据
   */
  serialize() {
    return {
      size: this.size,
      grid: this.grid,
      moveHistory: this.moveHistory,
    };
  }

  /**
   * 从序列化数据加载棋盘
   * @param {Object} data - 棋盘数据
   */
  deserialize(data) {
    this.size = data.size;
    this.grid = data.grid;
    this.moveHistory = data.moveHistory || [];
  }

  /**
   * 获取所有有棋子的位置列表
   * @returns {Array} 位置列表 [{x, y, player}]
   */
  getAllPieces() {
    const pieces = [];
    for (let i = 0; i < this.size; i++) {
      for (let j = 0; j < this.size; j++) {
        if (this.grid[i][j] !== 0) {
          pieces.push({ x: i, y: j, player: this.grid[i][j] });
        }
      }
    }
    return pieces;
  }

  /**
   * 获取指定位置周围的空位
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @param {number} range - 范围半径
   * @returns {Array} 空位列表 [{x, y}]
   */
  getNearbyEmptyPositions(x, y, range = 2) {
    const emptyPositions = [];
    const startX = Math.max(0, x - range);
    const endX = Math.min(this.size - 1, x + range);
    const startY = Math.max(0, y - range);
    const endY = Math.min(this.size - 1, y + range);

    for (let i = startX; i <= endX; i++) {
      for (let j = startY; j <= endY; j++) {
        if (this.isEmpty(i, j)) {
          emptyPositions.push({ x: i, y: j });
        }
      }
    }

    return emptyPositions;
  }
}
