/**
 * 输入处理模块
 * 管理鼠标和触摸事件
 */

import { throttle } from './utils.js';

/**
 * 输入处理器类
 */
export class InputHandler {
  /**
   * 构造函数
   * @param {HTMLCanvasElement} canvas - Canvas元素
   * @param {Function} onMove - 落子回调函数
   */
  constructor(canvas, onMove) {
    this.canvas = canvas;
    this.onMove = onMove;
    this.enabled = false; // 初始化为false，等待enable()调用
    this.previewPosition = null;

    // 绑定事件处理方法
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseMove = throttle(this.handleMouseMove.bind(this), 50);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);

    // 注册事件监听器
    this.enable();
  }

  /**
   * 启用输入
   */
  enable() {
    if (this.enabled) {
      console.log('Input already enabled');
      return; // 已经启用，不需要重复添加
    }
    
    console.log('Enabling input handler...');
    this.canvas.addEventListener('mousedown', this.handleMouseDown);
    this.canvas.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('mouseleave', this.handleMouseLeave);
    this.canvas.addEventListener('touchstart', this.handleTouchStart, { passive: false });
    this.enabled = true;
    console.log('Input handler enabled successfully');
  }

  /**
   * 禁用输入
   */
  disable() {
    if (this.enabled) {
      this.canvas.removeEventListener('mousedown', this.handleMouseDown);
      this.canvas.removeEventListener('mousemove', this.handleMouseMove);
      this.canvas.removeEventListener('mouseleave', this.handleMouseLeave);
      this.canvas.removeEventListener('touchstart', this.handleTouchStart);
      this.enabled = false;
      this.clearPreview();
    }
  }

  /**
   * 处理鼠标按下事件
   * @param {MouseEvent} e - 鼠标事件
   */
  handleMouseDown(e) {
    console.log('Mouse down event triggered', e.clientX, e.clientY);
    if (!this.enabled) {
      console.warn('Input handler is disabled');
      return;
    }
    
    e.preventDefault();
    const position = this.getBoardPosition(e.clientX, e.clientY);
    console.log('Board position:', position);
    
    if (position && this.onMove) {
      console.log('Calling onMove with:', position.x, position.y);
      this.onMove(position.x, position.y);
    }
  }

  /**
   * 处理鼠标移动事件（显示预览）
   * @param {MouseEvent} e - 鼠标事件
   */
  handleMouseMove(e) {
    if (!this.enabled) return;
    
    const position = this.getBoardPosition(e.clientX, e.clientY);
    
    if (position) {
      this.showPreview(position.x, position.y);
    } else {
      this.clearPreview();
    }
  }

  /**
   * 处理鼠标离开事件
   * @param {MouseEvent} e - 鼠标事件
   */
  handleMouseLeave(e) {
    this.clearPreview();
  }

  /**
   * 处理触摸开始事件
   * @param {TouchEvent} e - 触摸事件
   */
  handleTouchStart(e) {
    if (!this.enabled) return;
    
    e.preventDefault();
    const touch = e.touches[0];
    const position = this.getBoardPosition(touch.clientX, touch.clientY);
    
    if (position && this.onMove) {
      this.onMove(position.x, position.y);
    }
  }

  /**
   * 获取棋盘坐标
   * @param {number} clientX - 客户端x坐标
   * @param {number} clientY - 客户端y坐标
   * @returns {Object|null} 棋盘坐标或null
   */
  getBoardPosition(clientX, clientY) {
    // 这个方法需要renderer提供，通过回调实现
    if (this.screenToBoardCallback) {
      return this.screenToBoardCallback(clientX, clientY);
    }
    return null;
  }

  /**
   * 设置坐标转换回调
   * @param {Function} callback - 坐标转换函数
   */
  setScreenToBoardCallback(callback) {
    this.screenToBoardCallback = callback;
  }

  /**
   * 显示预览棋子
   * @param {number} x - x坐标
   * @param {number} y - y坐标
   */
  showPreview(x, y) {
    if (this.previewPosition && 
        this.previewPosition.x === x && 
        this.previewPosition.y === y) {
      return; // 位置未改变，不重复绘制
    }
    
    this.previewPosition = { x, y };
    
    if (this.onPreviewCallback) {
      this.onPreviewCallback(x, y);
    }
  }

  /**
   * 清除预览
   */
  clearPreview() {
    if (this.previewPosition) {
      this.previewPosition = null;
      if (this.onPreviewCallback) {
        this.onPreviewCallback(null, null);
      }
    }
  }

  /**
   * 设置预览回调
   * @param {Function} callback - 预览回调函数
   */
  setPreviewCallback(callback) {
    this.onPreviewCallback = callback;
  }

  /**
   * 销毁输入处理器
   */
  destroy() {
    this.disable();
    this.onMove = null;
    this.onPreviewCallback = null;
    this.screenToBoardCallback = null;
  }
}
