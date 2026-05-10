/**
 * AI对手系统
 * 实现不同难度的AI逻辑
 */

/**
 * AI类
 */
export class AI {
  /**
   * 构造函数
   * @param {string} difficulty - 难度级别（easy/medium/hard）
   */
  constructor(difficulty = 'easy') {
    this.difficulty = difficulty;
    this.player = 2; // AI默认使用白棋
    this.opponent = 1; // 玩家使用黑棋
  }

  /**
   * AI落子决策
   * @param {Object} board - 棋盘对象
   * @returns {Object} 落子位置 {x, y}
   */
  makeMove(board) {
    switch (this.difficulty) {
      case 'easy':
        return this.easyMove(board);
      case 'medium':
        return this.mediumMove(board);
      case 'hard':
        return this.hardMove(board);
      default:
        return this.easyMove(board);
    }
  }

  /**
   * 简单难度：随机落子 + 基础防守
   * @param {Object} board - 棋盘对象
   * @returns {Object} 落子位置
   */
  easyMove(board) {
    // 优先检查是否可以获胜
    const winMove = this.findWinningMove(board, this.player);
    if (winMove) return winMove;

    // 阻止玩家获胜
    const blockMove = this.findWinningMove(board, this.opponent);
    if (blockMove) return blockMove;

    // 随机选择空位
    const emptyPositions = this.getEmptyPositions(board);
    if (emptyPositions.length === 0) return null;

    // 优先选择有棋子周围的位置
    const nearPieces = this.getNearbyEmptyPositions(board, emptyPositions);
    if (nearPieces.length > 0) {
      return nearPieces[Math.floor(Math.random() * nearPieces.length)];
    }

    return emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
  }

  /**
   * 中等难度：启发式评估
   * @param {Object} board - 棋盘对象
   * @returns {Object} 落子位置
   */
  mediumMove(board) {
    const emptyPositions = this.getEmptyPositions(board);
    if (emptyPositions.length === 0) return null;

    let bestScore = -Infinity;
    let bestMove = emptyPositions[0];

    // 评估每个空位
    for (const pos of emptyPositions) {
      const attackScore = this.evaluatePosition(board, pos.x, pos.y, this.player);
      const defenseScore = this.evaluatePosition(board, pos.x, pos.y, this.opponent);
      
      // 综合攻防评分，稍微偏向进攻
      const score = attackScore * 1.1 + defenseScore;

      if (score > bestScore) {
        bestScore = score;
        bestMove = pos;
      }
    }

    return bestMove;
  }

  /**
   * 困难难度：Minimax算法 + Alpha-Beta剪枝
   * @param {Object} board - 棋盘对象
   * @returns {Object} 落子位置
   */
  hardMove(board) {
    // 首先检查是否有立即获胜或需要阻止的走法
    const winMove = this.findWinningMove(board, this.player);
    if (winMove) return winMove;

    const blockMove = this.findWinningMove(board, this.opponent);
    if (blockMove) return blockMove;

    // 根据棋盘上的棋子数量动态调整深度
    const pieceCount = board.getPieceCount();
    let depth = 3;
    
    if (pieceCount < 10) {
      depth = 2; // 开局阶段减少深度
    } else if (pieceCount > 20) {
      depth = 4; // 残局可以增加深度
    }

    // 使用Minimax算法搜索最佳走法
    const bestMove = this.minimaxSearch(board, depth);
    
    return bestMove || this.mediumMove(board);
  }

  /**
   * Minimax搜索
   * @param {Object} board - 棋盘对象
   * @param {number} depth - 搜索深度
   * @returns {Object} 最佳落子位置
   */
  minimaxSearch(board, depth) {
    const candidates = this.getCandidateMoves(board);
    if (candidates.length === 0) return null;

    let bestMove = candidates[0];
    let bestScore = -Infinity;

    for (const move of candidates) {
      // 模拟落子
      board.setCell(move.x, move.y, this.player);
      
      const score = this.minimax(
        board,
        depth - 1,
        -Infinity,
        Infinity,
        false
      );

      // 撤销落子
      board.undo();

      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }

    return bestMove;
  }

  /**
   * Minimax算法实现
   * @param {Object} board - 棋盘对象
   * @param {number} depth - 剩余深度
   * @param {number} alpha - Alpha值
   * @param {number} beta - Beta值
   * @param {boolean} isMaximizing - 是否最大化玩家
   * @returns {number} 评估分数
   */
  minimax(board, depth, alpha, beta, isMaximizing) {
    if (depth === 0) {
      return this.evaluateBoard(board);
    }

    const candidates = this.getCandidateMoves(board);
    if (candidates.length === 0) return 0;

    if (isMaximizing) {
      let maxScore = -Infinity;
      for (const move of candidates) {
        board.setCell(move.x, move.y, this.player);
        const score = this.minimax(board, depth - 1, alpha, beta, false);
        board.undo();
        
        maxScore = Math.max(maxScore, score);
        alpha = Math.max(alpha, score);
        if (beta <= alpha) break; // Alpha-Beta剪枝
      }
      return maxScore;
    } else {
      let minScore = Infinity;
      for (const move of candidates) {
        board.setCell(move.x, move.y, this.opponent);
        const score = this.minimax(board, depth - 1, alpha, beta, true);
        board.undo();
        
        minScore = Math.min(minScore, score);
        beta = Math.min(beta, score);
        if (beta <= alpha) break; // Alpha-Beta剪枝
      }
      return minScore;
    }
  }

  /**
   * 评估整个棋盘
   * @param {Object} board - 棋盘对象
   * @returns {number} 评估分数
   */
  evaluateBoard(board) {
    let score = 0;
    const pieces = board.getAllPieces();

    for (const piece of pieces) {
      const positionScore = this.evaluatePosition(
        board,
        piece.x,
        piece.y,
        piece.player
      );
      
      if (piece.player === this.player) {
        score += positionScore;
      } else {
        score -= positionScore;
      }
    }

    return score;
  }

  /**
   * 评估指定位置的分数
   * @param {Object} board - 棋盘对象
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @param {number} player - 玩家
   * @returns {number} 评分
   */
  evaluatePosition(board, x, y, player) {
    let score = 0;

    // 四个方向评估
    const directions = [
      { dx: 1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 1, dy: 1 },
      { dx: 1, dy: -1 },
    ];

    for (const dir of directions) {
      const lineInfo = this.getLineInfo(board, x, y, dir.dx, dir.dy, player);
      score += this.scoreLine(lineInfo);
    }

    return score;
  }

  /**
   * 获取某方向的连线信息
   * @param {Object} board - 棋盘对象
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   * @param {number} dx - x方向增量
   * @param {number} dy - y方向增量
   * @param {number} player - 玩家
   * @returns {Object} 连线信息
   */
  getLineInfo(board, x, y, dx, dy, player) {
    let count = 1;
    let blockedEnds = 0;

    // 正向检查
    let i = 1;
    while (i < 5) {
      const nx = x + dx * i;
      const ny = y + dy * i;
      if (!board.isValidPosition(nx, ny)) {
        blockedEnds++;
        break;
      }
      const cell = board.getCell(nx, ny);
      if (cell === player) {
        count++;
      } else if (cell !== 0) {
        blockedEnds++;
        break;
      } else {
        break;
      }
      i++;
    }

    // 反向检查
    i = 1;
    while (i < 5) {
      const nx = x - dx * i;
      const ny = y - dy * i;
      if (!board.isValidPosition(nx, ny)) {
        blockedEnds++;
        break;
      }
      const cell = board.getCell(nx, ny);
      if (cell === player) {
        count++;
      } else if (cell !== 0) {
        blockedEnds++;
        break;
      } else {
        break;
      }
      i++;
    }

    return { count, blockedEnds };
  }

  /**
   * 根据连线信息评分
   * @param {Object} lineInfo - 连线信息 {count, blockedEnds}
   * @returns {number} 分数
   */
  scoreLine(lineInfo) {
    const { count, blockedEnds } = lineInfo;

    if (count >= 5) return 100000; // 五连
    if (blockedEnds >= 2) return 0; // 两端被堵

    switch (count) {
      case 4:
        return blockedEnds === 0 ? 10000 : 1000; // 活四/冲四
      case 3:
        return blockedEnds === 0 ? 500 : 100; // 活三/眠三
      case 2:
        return blockedEnds === 0 ? 50 : 10; // 活二/眠二
      case 1:
        return 1;
      default:
        return 0;
    }
  }

  /**
   * 寻找获胜走法
   * @param {Object} board - 棋盘对象
   * @param {number} player - 玩家
   * @returns {Object|null} 获胜位置或null
   */
  findWinningMove(board, player) {
    const emptyPositions = this.getEmptyPositions(board);

    for (const pos of emptyPositions) {
      board.setCell(pos.x, pos.y, player);
      const result = board.checkWin(pos.x, pos.y, player);
      board.undo();

      if (result.win) {
        return pos;
      }
    }

    return null;
  }

  /**
   * 获取所有空位
   * @param {Object} board - 棋盘对象
   * @returns {Array} 空位列表
   */
  getEmptyPositions(board) {
    const positions = [];
    for (let i = 0; i < board.size; i++) {
      for (let j = 0; j < board.size; j++) {
        if (board.isEmpty(i, j)) {
          positions.push({ x: i, y: j });
        }
      }
    }
    return positions;
  }

  /**
   * 获取候选走法（优化搜索空间）
   * @param {Object} board - 棋盘对象
   * @returns {Array} 候选位置列表
   */
  getCandidateMoves(board) {
    const pieces = board.getAllPieces();
    if (pieces.length === 0) {
      // 如果棋盘为空，返回中心位置
      const center = Math.floor(board.size / 2);
      return [{ x: center, y: center }];
    }

    const candidates = new Set();
    const seen = new Set();

    // 只考虑已有棋子周围2格范围内的空位
    for (const piece of pieces) {
      const nearby = board.getNearbyEmptyPositions(piece.x, piece.y, 2);
      for (const pos of nearby) {
        const key = `${pos.x},${pos.y}`;
        if (!seen.has(key)) {
          candidates.add(pos);
          seen.add(key);
        }
      }
    }

    const candidateArray = Array.from(candidates);
    
    // 按启发式评分排序，提高Alpha-Beta剪枝效率
    candidateArray.sort((a, b) => {
      const scoreA = this.evaluatePosition(board, a.x, a.y, this.player);
      const scoreB = this.evaluatePosition(board, b.x, b.y, this.player);
      return scoreB - scoreA; // 降序排列，优先评估高分走法
    });

    return candidateArray;
  }

  /**
   * 获取有棋子周围的空位
   * @param {Object} board - 棋盘对象
   * @param {Array} emptyPositions - 所有空位
   * @returns {Array} 附近的空位
   */
  getNearbyEmptyPositions(board, emptyPositions) {
    const pieces = board.getAllPieces();
    const nearby = [];

    for (const pos of emptyPositions) {
      for (const piece of pieces) {
        const distance = Math.abs(pos.x - piece.x) + Math.abs(pos.y - piece.y);
        if (distance <= 2) {
          nearby.push(pos);
          break;
        }
      }
    }

    return nearby;
  }

  /**
   * 设置难度
   * @param {string} difficulty - 难度级别
   */
  setDifficulty(difficulty) {
    this.difficulty = difficulty;
  }
}
