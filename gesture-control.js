// 手势控制消消乐游戏
class GestureControl {
    constructor(gameInstance) {
        this.game = gameInstance;
        this.isActive = false;
        this.video = null;
        this.canvas = null;
        this.ctx = null;
        this.stream = null;
        this.hands = null;
        this.drawingUtils = null;
        this.animationId = null;
        
        // 手势状态
        this.isPinching = false;
        this.pinchStartTime = 0;
        this.pinchHoldTime = 0;
        this.selectedCell = null;
        this.dragStartPos = null;
        
        // 手势参数
        this.pinchThreshold = 0.06;
        this.pinchHoldThreshold = 0.3; // 300ms
        
        // 游戏区域映射
        this.gameBounds = null;
        this.gridSize = { rows: 6, cols: 8 };
        
        this.init();
    }
    
    async init() {
        try {
            // 加载MediaPipe
            await this.loadMediaPipe();
            
            // 初始化手势识别
            this.initHandTracking();
            
            // 绑定事件
            this.bindEvents();
            
            console.log('✅ 手势控制初始化完成');
        } catch (error) {
            console.error('❌ 手势控制初始化失败:', error);
        }
    }
    
    async loadMediaPipe() {
        // 动态加载MediaPipe
        if (typeof mp === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';
            document.head.appendChild(script);
            
            await new Promise((resolve, reject) => {
                script.onload = resolve;
                script.onerror = reject;
            });
            
            const handsScript = document.createElement('script');
            handsScript.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
            document.head.appendChild(handsScript);
            
            await new Promise((resolve, reject) => {
                handsScript.onload = resolve;
                handsScript.onerror = reject;
            });
        }
    }
    
    initHandTracking() {
        this.hands = new mp.hands.Hands({
            staticImageMode: false,
            maxNumHands: 1,
            minDetectionConfidence: 0.7,
            minTrackingConfidence: 0.5
        });
        
        this.drawingUtils = new mp.drawing_utils.DrawingUtils();
    }
    
    bindEvents() {
        // 手势开关按钮
        const gestureToggle = document.getElementById('gesture-toggle');
        const gestureArea = document.getElementById('gesture-area');
        const closeGesture = document.getElementById('close-gesture');
        const gestureStatus = document.getElementById('gesture-status');
        
        gestureToggle.addEventListener('click', () => {
            if (this.isActive) {
                this.stopGestureControl();
                gestureToggle.textContent = '🎮 开启手势';
                gestureStatus.textContent = '🎮 手势模式: 关闭';
            } else {
                this.startGestureControl();
                gestureToggle.textContent = '🎮 关闭手势';
                gestureStatus.textContent = '🎮 手势模式: 开启';
            }
        });
        
        closeGesture.addEventListener('click', () => {
            this.stopGestureControl();
            gestureArea.style.display = 'none';
            gestureToggle.textContent = '🎮 开启手势';
            gestureStatus.textContent = '🎮 手势模式: 关闭';
        });
    }
    
    async startGestureControl() {
        try {
            // 显示手势区域
            document.getElementById('gesture-area').style.display = 'block';
            
            // 获取摄像头权限
            this.stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    width: 640, 
                    height: 480,
                    facingMode: 'user'
                } 
            });
            
            // 设置视频元素
            this.video = document.getElementById('gesture-video');
            this.video.srcObject = this.stream;
            
            // 设置画布
            this.canvas = document.getElementById('gesture-canvas');
            this.ctx = this.canvas.getContext('2d');
            this.canvas.width = 640;
            this.canvas.height = 480;
            
            // 等待视频加载
            await new Promise((resolve) => {
                this.video.onloadedmetadata = resolve;
            });
            
            // 开始手势识别
            this.isActive = true;
            this.startHandTracking();
            
            // 初始化游戏区域映射
            this.initGameMapping();
            
            console.log('✅ 手势控制已启动');
        } catch (error) {
            console.error('❌ 启动手势控制失败:', error);
            alert('无法访问摄像头，请检查权限设置');
        }
    }
    
    stopGestureControl() {
        this.isActive = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        
        if (this.video) {
            this.video.srcObject = null;
        }
        
        // 清除选择状态
        this.clearSelection();
        
        console.log('🛑 手势控制已停止');
    }
    
    initGameMapping() {
        // 获取游戏区域边界
        const app = document.getElementById('app');
        const appRect = app.getBoundingClientRect();
        const gestureArea = document.getElementById('gesture-area');
        const gestureRect = gestureArea.getBoundingClientRect();
        
        this.gameBounds = {
            left: gestureRect.left,
            top: gestureRect.top,
            width: appRect.width,
            height: appRect.height
        };
        
        // 创建手势网格覆盖层
        this.createGestureGrid();
    }
    
    createGestureGrid() {
        const gestureGrid = document.getElementById('gesture-grid');
        gestureGrid.innerHTML = '';
        
        const cellWidth = this.gameBounds.width / this.gridSize.cols;
        const cellHeight = this.gameBounds.height / this.gridSize.rows;
        
        for (let row = 0; row < this.gridSize.rows; row++) {
            for (let col = 0; col < this.gridSize.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'gesture-grid-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.style.cssText = `
                    position: absolute;
                    left: ${col * cellWidth}px;
                    top: ${row * cellHeight}px;
                    width: ${cellWidth}px;
                    height: ${cellHeight}px;
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    pointer-events: none;
                    z-index: 10;
                `;
                gestureGrid.appendChild(cell);
            }
        }
    }
    
    startHandTracking() {
        const processFrame = async () => {
            if (!this.isActive) return;
            
            // 处理视频帧
            if (this.video.readyState === this.video.HAVE_ENOUGH_DATA) {
                // 绘制视频到画布
                this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
                
                // 处理手势识别
                const results = await this.hands.process(this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height));
                
                if (results.multiHandLandmarks) {
                    this.processHandLandmarks(results.multiHandLandmarks[0]);
                }
            }
            
            this.animationId = requestAnimationFrame(processFrame);
        };
        
        processFrame();
    }
    
    processHandLandmarks(landmarks) {
        // 获取关键点
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        
        // 计算指间距离
        const distance = this.calculateDistance(thumbTip, indexTip);
        
        // 更新距离显示
        document.getElementById('touch-distance').textContent = `指间距: ${distance.toFixed(3)}`;
        
        // 检测捏合手势
        const isPinching = distance < this.pinchThreshold;
        
        if (isPinching) {
            if (!this.isPinching) {
                // 开始捏合
                this.isPinching = true;
                this.pinchStartTime = Date.now();
                this.handlePinchStart(landmarks);
            } else {
                // 持续捏合
                const holdTime = (Date.now() - this.pinchStartTime) / 1000;
                if (holdTime > this.pinchHoldThreshold) {
                    this.handlePinchHold(landmarks);
                }
            }
        } else {
            if (this.isPinching) {
                // 结束捏合
                this.isPinching = false;
                this.handlePinchEnd();
            }
        }
    }
    
    calculateDistance(point1, point2) {
        const dx = point1.x - point2.x;
        const dy = point1.y - point2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    handlePinchStart(landmarks) {
        // 获取拇指位置
        const thumbTip = landmarks[4];
        const position = this.mapGestureToGame(thumbTip.x, thumbTip.y);
        
        if (position) {
            this.selectedCell = position;
            this.highlightCell(position.row, position.col);
            document.getElementById('gesture-action').textContent = '👆 选中方块';
        }
    }
    
    handlePinchHold(landmarks) {
        if (!this.selectedCell) return;
        
        // 获取拇指位置
        const thumbTip = landmarks[4];
        const position = this.mapGestureToGame(thumbTip.x, thumbTip.y);
        
        if (position && position.row === this.selectedCell.row && position.col === this.selectedCell.col) {
            // 在同一位置持续捏合，准备拖拽
            if (!this.dragStartPos) {
                this.dragStartPos = position;
                document.getElementById('gesture-action').textContent = '🔄 准备拖拽';
            }
        } else if (position && this.dragStartPos) {
            // 拖拽到新位置
            this.handleDrag(position);
        }
    }
    
    handlePinchEnd() {
        if (this.dragStartPos && this.selectedCell) {
            // 执行交换
            this.executeSwap();
        }
        
        // 清除状态
        this.clearSelection();
        document.getElementById('gesture-action').textContent = '👋 准备手势识别';
    }
    
    mapGestureToGame(gestureX, gestureY) {
        // 将手势坐标映射到游戏网格
        const gestureArea = document.getElementById('gesture-area');
        const gestureRect = gestureArea.getBoundingClientRect();
        
        const relativeX = (gestureX - gestureRect.left) / gestureRect.width;
        const relativeY = (gestureY - gestureRect.top) / gestureRect.height;
        
        if (relativeX >= 0 && relativeX <= 1 && relativeY >= 0 && relativeY <= 1) {
            const col = Math.floor(relativeX * this.gridSize.cols);
            const row = Math.floor(relativeY * this.gridSize.rows);
            
            if (row >= 0 && row < this.gridSize.rows && col >= 0 && col < this.gridSize.cols) {
                return { row, col };
            }
        }
        
        return null;
    }
    
    highlightCell(row, col) {
        // 高亮选中的方块
        const cells = document.querySelectorAll('.gesture-grid-cell');
        cells.forEach(cell => cell.style.border = '1px solid rgba(255, 255, 255, 0.3)');
        
        const targetCell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (targetCell) {
            targetCell.style.border = '2px solid #ffd700';
            targetCell.style.backgroundColor = 'rgba(255, 215, 0, 0.2)';
        }
    }
    
    handleDrag(targetPosition) {
        if (!this.selectedCell || !this.dragStartPos) return;
        
        // 检查是否相邻
        const isAdjacent = this.isAdjacent(this.selectedCell, targetPosition);
        
        if (isAdjacent) {
            document.getElementById('gesture-action').textContent = '✅ 可以交换';
            this.selectedCell = targetPosition;
            this.highlightCell(targetPosition.row, targetPosition.col);
        } else {
            document.getElementById('gesture-action').textContent = '❌ 不相邻';
        }
    }
    
    isAdjacent(pos1, pos2) {
        const rowDiff = Math.abs(pos1.row - pos2.row);
        const colDiff = Math.abs(pos1.col - pos2.col);
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }
    
    executeSwap() {
        if (!this.selectedCell || !this.dragStartPos) return;
        
        // 找到对应的游戏方块
        const startCell = this.findGameCell(this.dragStartPos.row, this.dragStartPos.col);
        const endCell = this.findGameCell(this.selectedCell.row, this.selectedCell.col);
        
        if (startCell && endCell) {
            // 执行交换
            this.game.genSwap(startCell, endCell).then(() => {
                // 检查是否形成消除
                this.game.markCollapseCells();
                const hasCollapse = this.game.checkCollapse();
                
                if (hasCollapse) {
                    // 有消除，执行游戏循环
                    this.game.genLoop();
                } else {
                    // 没有消除，交换回来
                    this.game.genSwap(startCell, endCell);
                }
            });
            
            document.getElementById('gesture-action').textContent = '🔄 执行交换';
        }
    }
    
    findGameCell(row, col) {
        // 在游戏方块数组中查找对应位置的方块
        return this.game.cells.find(cell => 
            cell.position[0] === col && cell.position[1] === row
        );
    }
    
    clearSelection() {
        this.selectedCell = null;
        this.dragStartPos = null;
        
        // 清除高亮
        const cells = document.querySelectorAll('.gesture-grid-cell');
        cells.forEach(cell => {
            cell.style.border = '1px solid rgba(255, 255, 255, 0.3)';
            cell.style.backgroundColor = 'transparent';
        });
    }
}

// 导出类
window.GestureControl = GestureControl;
