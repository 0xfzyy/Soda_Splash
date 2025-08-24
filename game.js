// 教程系统
let currentTutorialStep = 1;
const totalTutorialSteps = 3;

// ====== 音效管理器 ======
class SoundManager {
    constructor() {
        this.soundEnabled = true;
        this.backgroundMusicEnabled = true;
        this.audioContext = null;
        
        // 检查浏览器是否支持Web Audio API
        this.audioSupported = 'AudioContext' in window || 'webkitAudioContext' in window;
        
        // 背景音乐相关
        this.backgroundMusic = null;
        this.backgroundMusicGain = null;
        this.isPlayingBackgroundMusic = false;
        
        if (this.audioSupported) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                console.log('🎵 音效系统初始化成功');
                this.initBackgroundMusic();
            } catch (error) {
                console.warn('⚠️ 音效系统初始化失败:', error);
            }
        } else {
            console.warn('⚠️ 浏览器不支持Web Audio API');
        }
    }
    
    // 播放握拳选择成功音效
    playFistSelectSound() {
        // 优先使用音频资源管理器
        if (window.audioResourceManager) {
            window.audioResourceManager.playFistSelectSound();
            return;
        }
        
        // 备用方案：使用Web Audio API
        if (!this.soundEnabled || !this.audioSupported || !this.audioContext) {
            return;
        }
        
        try {
            // 创建音频节点
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            // 连接音频节点
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // 设置音频参数 - 清脆的确认音
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.type = 'sine';
            
            // 设置音量包络（淡入淡出）
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.6, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
            
            // 播放音效
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.3);
            
            console.log('🎵 播放握拳选择音效');
            
        } catch (error) {
            console.error('❌ 音效播放失败:', error);
        }
    }
    
    // 播放消除成功音效 - 热烈"噔噔蹬蹬蹬"动感音效
    playEliminateSound() {
        if (!this.soundEnabled || !this.audioSupported || !this.audioContext) {
            return;
        }
        
        try {
            const startTime = this.audioContext.currentTime;
            
            // 创建五个音调 - 柔和的"噔噔蹬蹬蹬"
            const tones = [
                { freq: 400, duration: 0.12, volume: 0.5 },   // 噔 (低音开始)
                { freq: 500, duration: 0.12, volume: 0.6 },   // 噔 (中低音)
                { freq: 600, duration: 0.12, volume: 0.7 },   // 蹬 (中音)
                { freq: 700, duration: 0.15, volume: 0.8 },   // 蹬 (中高音)
                { freq: 800, duration: 0.2, volume: 0.9 }     // 蹬 (高音结束)
            ];
            
            let currentTime = startTime;
            
            // 播放五个音调
            tones.forEach((tone, index) => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                // 连接音频节点
                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);
                
                // 设置音调参数
                oscillator.frequency.setValueAtTime(tone.freq, currentTime);
                oscillator.type = 'sine'; // 使用正弦波，更柔和悦耳
                
                // 设置音量包络 - 快速起音，自然衰减
                gainNode.gain.setValueAtTime(0, currentTime);
                gainNode.gain.linearRampToValueAtTime(tone.volume, currentTime + 0.005);
                gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + tone.duration);
                
                // 播放音调
                oscillator.start(currentTime);
                oscillator.stop(currentTime + tone.duration);
                
                // 下一个音调的时间 - 更紧凑的间隔
                currentTime += tone.duration + 0.03; // 0.03秒间隔，更热烈
            });
            
            console.log('🎵 播放柔和"噔噔蹬蹬蹬"悦耳消除音效');
            
        } catch (error) {
            console.error('❌ 消除音效播放失败:', error);
        }
    }
    
    // 切换音效开关
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        console.log(`🎵 音效已${this.soundEnabled ? '开启' : '关闭'}`);
        return this.soundEnabled;
    }
    
    // 初始化背景音乐
    initBackgroundMusic() {
        if (!this.audioSupported || !this.audioContext) {
            return;
        }
        
        try {
            // 创建背景音乐增益节点
            this.backgroundMusicGain = this.audioContext.createGain();
            this.backgroundMusicGain.connect(this.audioContext.destination);
            this.backgroundMusicGain.gain.setValueAtTime(0.15, this.audioContext.currentTime); // 设置背景音乐音量（调低）
            
            console.log('🎵 背景音乐系统初始化成功');
        } catch (error) {
            console.warn('⚠️ 背景音乐系统初始化失败:', error);
        }
    }
    
    // 播放欢快的背景音乐
    playBackgroundMusic() {
        if (!this.backgroundMusicEnabled || !this.audioSupported || !this.audioContext || !this.backgroundMusicGain) {
            return;
        }
        
        if (this.isPlayingBackgroundMusic) {
            return; // 已经在播放了
        }
        
        try {
            this.isPlayingBackgroundMusic = true;
            this.playBackgroundMusicLoop();
            console.log('🎵 开始播放背景音乐');
        } catch (error) {
            console.error('❌ 背景音乐播放失败:', error);
            this.isPlayingBackgroundMusic = false;
        }
    }
    
    // 背景音乐循环播放
    playBackgroundMusicLoop() {
        if (!this.isPlayingBackgroundMusic) {
            return;
        }
        
        try {
            // 创建欢快的背景音乐 - 使用和弦进行
            const startTime = this.audioContext.currentTime;
            const duration = 4.0; // 4秒一个循环
            
            // 主旋律 - 更欢快的C大调进行
            const melodyNotes = [
                { freq: 523.25, start: 0, duration: 0.4 },    // C5
                { freq: 659.25, start: 0.4, duration: 0.4 },  // E5
                { freq: 783.99, start: 0.8, duration: 0.4 },  // G5
                { freq: 1046.50, start: 1.2, duration: 0.4 }, // C6
                { freq: 783.99, start: 1.6, duration: 0.4 },  // G5
                { freq: 659.25, start: 2.0, duration: 0.4 },  // E5
                { freq: 523.25, start: 2.4, duration: 0.4 },  // C5
                { freq: 659.25, start: 2.8, duration: 0.4 },  // E5
                { freq: 783.99, start: 3.2, duration: 0.4 },  // G5
                { freq: 1046.50, start: 3.6, duration: 0.4 }  // C6
            ];
            
            // 播放主旋律
            melodyNotes.forEach(note => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.backgroundMusicGain);
                
                oscillator.frequency.setValueAtTime(note.freq, startTime + note.start);
                oscillator.type = 'sine';
                
                // 音量包络
                gainNode.gain.setValueAtTime(0, startTime + note.start);
                gainNode.gain.linearRampToValueAtTime(0.2, startTime + note.start + 0.01);
                gainNode.gain.linearRampToValueAtTime(0.2, startTime + note.start + note.duration - 0.1);
                gainNode.gain.linearRampToValueAtTime(0, startTime + note.start + note.duration);
                
                oscillator.start(startTime + note.start);
                oscillator.stop(startTime + note.start + note.duration);
            });
            
            // 添加和弦伴奏 - 更欢快的节奏
            const chordNotes = [
                { freq: 261.63, start: 0, duration: 0.8 },     // C4
                { freq: 329.63, start: 0, duration: 0.8 },     // E4
                { freq: 392.00, start: 0, duration: 0.8 },     // G4
                { freq: 261.63, start: 0.8, duration: 0.8 },   // C4
                { freq: 329.63, start: 0.8, duration: 0.8 },   // E4
                { freq: 392.00, start: 0.8, duration: 0.8 },   // G4
                { freq: 261.63, start: 1.6, duration: 0.8 },   // C4
                { freq: 329.63, start: 1.6, duration: 0.8 },   // E4
                { freq: 392.00, start: 1.6, duration: 0.8 },   // G4
                { freq: 261.63, start: 2.4, duration: 0.8 },   // C4
                { freq: 329.63, start: 2.4, duration: 0.8 },   // E4
                { freq: 392.00, start: 2.4, duration: 0.8 },   // G4
                { freq: 261.63, start: 3.2, duration: 0.8 },   // C4
                { freq: 329.63, start: 3.2, duration: 0.8 },   // E4
                { freq: 392.00, start: 3.2, duration: 0.8 }    // G4
            ];
            
            // 播放和弦伴奏
            chordNotes.forEach(note => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.backgroundMusicGain);
                
                oscillator.frequency.setValueAtTime(note.freq, startTime + note.start);
                oscillator.type = 'triangle'; // 使用三角波，更柔和
                
                // 音量包络
                gainNode.gain.setValueAtTime(0, startTime + note.start);
                gainNode.gain.linearRampToValueAtTime(0.08, startTime + note.start + 0.1);
                gainNode.gain.linearRampToValueAtTime(0.08, startTime + note.start + note.duration - 0.1);
                gainNode.gain.linearRampToValueAtTime(0, startTime + note.start + note.duration);
                
                oscillator.start(startTime + note.start);
                oscillator.stop(startTime + note.start + note.duration);
            });
            
            // 添加欢快的装饰音符
            const decorationNotes = [
                { freq: 659.25, start: 0.2, duration: 0.2 },   // E5装饰音
                { freq: 783.99, start: 1.0, duration: 0.2 },   // G5装饰音
                { freq: 1046.50, start: 1.8, duration: 0.2 },  // C6装饰音
                { freq: 659.25, start: 2.6, duration: 0.2 },   // E5装饰音
                { freq: 783.99, start: 3.4, duration: 0.2 }    // G5装饰音
            ];
            
            // 播放装饰音符
            decorationNotes.forEach(note => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.backgroundMusicGain);
                
                oscillator.frequency.setValueAtTime(note.freq, startTime + note.start);
                oscillator.type = 'sine';
                
                // 音量包络 - 装饰音更轻柔
                gainNode.gain.setValueAtTime(0, startTime + note.start);
                gainNode.gain.linearRampToValueAtTime(0.06, startTime + note.start + 0.01);
                gainNode.gain.linearRampToValueAtTime(0.06, startTime + note.start + note.duration - 0.1);
                gainNode.gain.linearRampToValueAtTime(0, startTime + note.start + note.duration);
                
                oscillator.start(startTime + note.start);
                oscillator.stop(startTime + note.start + note.duration);
            });
            
            // 4秒后循环播放
            setTimeout(() => {
                if (this.isPlayingBackgroundMusic) {
                    this.playBackgroundMusicLoop();
                }
            }, duration * 1000);
            
        } catch (error) {
            console.error('❌ 背景音乐循环播放失败:', error);
            this.isPlayingBackgroundMusic = false;
        }
    }
    
    // 停止背景音乐
    stopBackgroundMusic() {
        this.isPlayingBackgroundMusic = false;
        console.log('🎵 背景音乐已停止');
    }
    
    // 切换背景音乐开关
    toggleBackgroundMusic() {
        this.backgroundMusicEnabled = !this.backgroundMusicEnabled;
        if (this.backgroundMusicEnabled) {
            this.playBackgroundMusic();
        } else {
            this.stopBackgroundMusic();
        }
        console.log('🎵 背景音乐:', this.backgroundMusicEnabled ? '开启' : '关闭');
    }
    
    // 设置背景音乐音量
    setBackgroundMusicVolume(volume) {
        if (this.backgroundMusicGain) {
            this.backgroundMusicGain.gain.setValueAtTime(volume, this.audioContext.currentTime);
        }
    }
    
    // 播放自定义音频文件
    playCustomAudio(audioFile, volume = 0.5) {
        if (!this.soundEnabled || !this.audioSupported) {
            return;
        }
        
        try {
            const audio = new Audio();
            audio.src = audioFile;
            audio.volume = volume;
            audio.play();
            
            console.log(`🎵 播放自定义音频: ${audioFile}`);
        } catch (error) {
            console.error('❌ 自定义音频播放失败:', error);
        }
    }
    
    // 播放自定义音效（带循环）
    playCustomAudioLoop(audioFile, volume = 0.3) {
        if (!this.soundEnabled || !this.audioSupported) {
            return;
        }
        
        try {
            const audio = new Audio();
            audio.src = audioFile;
            audio.volume = volume;
            audio.loop = true;
            audio.play();
            
            console.log(`🎵 播放循环自定义音频: ${audioFile}`);
            return audio; // 返回audio对象供后续控制
        } catch (error) {
            console.error('❌ 循环自定义音频播放失败:', error);
        }
    }
    
    // 停止自定义音频
    stopCustomAudio(audioElement) {
        if (audioElement) {
            audioElement.pause();
            audioElement.currentTime = 0;
            console.log('🎵 停止自定义音频');
        }
    }
    
    // 清理资源
    cleanup() {
        this.stopBackgroundMusic();
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
    }
}

// ====== 全局音效管理器实例 ======
const soundManager = new SoundManager();

// ====== 可调节方块位置参数 ======
const blockPositionConfig = {
    // 网格左上角的偏移量（相对于父容器app）
    offsetX: 0, // px
    offsetY: 0, // px
    // 方块间距（可选，默认为0）
    gap: 0      // px
};
// ====== END ======

// ====== 游戏配置和常量 ======
const GAME_CONFIG = {
    initialGridCols: 5,
    initialGridRows: 4,
    maxGridCols: 5, // 限制最大列数为5
    maxGridRows: 4, // 限制最大行数为4
    blockSize: 150, // 方块大小
    animationDuration: 300, // 动画持续时间
    minComboForBonus: 3, // 连击奖励阈值
    infiniteMode: false // 关闭无限模式，固定5×4网格
};

// ====== 游戏状态管理 ======
class GameState {
    constructor() {
        this.currentLevel = 1;
        this.currentGridCols = GAME_CONFIG.initialGridCols;
        this.currentGridRows = GAME_CONFIG.initialGridRows;
        this.score = 0;
        this.combo = 0;
        this.highScore = parseInt(localStorage.getItem('highScore')) || 0;
        this.isGameActive = true;
        this.isSwapping = false;
        this.isDragging = false;
        this.dragCell = null;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.cellStartX = 0;
        this.cellStartY = 0;
        this.totalMatches = 0; // 总消除次数
        this.totalSwaps = 0; // 总交换次数
    }

    // 重置游戏状态
    reset() {
        this.currentLevel = 1;
        this.currentGridCols = GAME_CONFIG.initialGridCols;
        this.currentGridRows = GAME_CONFIG.initialGridRows;
        this.score = 0;
        this.combo = 0;
        this.isGameActive = true;
        this.isSwapping = false;
        this.isDragging = false;
        this.dragCell = null;
        this.totalMatches = 0;
        this.totalSwaps = 0;
    }

    // 更新最高分
    updateHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('highScore', this.highScore.toString());
            return true;
        }
        return false;
    }

    // 固定网格模式：网格始终保持5×4
    autoUpgradeGrid() {
        // 网格固定为5×4，不进行升级
        return false;
    }

    // 记录消除
    recordMatch() {
        this.totalMatches++;
    }

    // 记录交换
    recordSwap() {
        this.totalSwaps++;
    }
}

// ====== 全局游戏状态实例 ======
const gameState = new GameState();

// 教程步骤控制
function showTutorialStep(step) {
    document.querySelectorAll('.tutorial-step').forEach(stepEl => {
        stepEl.classList.remove('active');
    });
    const targetStep = document.querySelector(`[data-step="${step}"]`);
    if (targetStep) {
        targetStep.classList.add('active');
    }
    document.querySelectorAll('.step-dot').forEach(dot => {
        dot.classList.remove('active');
    });
    const targetDot = document.querySelector(`[data-step="${step}"]`);
    if (targetDot) {
        targetDot.classList.add('active');
    }
    updateTutorialNavigation();
}

function nextTutorialStep() {
    if (currentTutorialStep < totalTutorialSteps) {
        currentTutorialStep++;
        showTutorialStep(currentTutorialStep);
    }
}

function prevTutorialStep() {
    if (currentTutorialStep > 1) {
        currentTutorialStep--;
        showTutorialStep(currentTutorialStep);
    }
}

function updateTutorialNavigation() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    prevBtn.disabled = currentTutorialStep === 1;
    nextBtn.disabled = currentTutorialStep === totalTutorialSteps;
    if (currentTutorialStep === totalTutorialSteps) {
        nextBtn.textContent = '完成';
    } else {
        nextBtn.textContent = '下一步 →';
    }
}

function startGame() {
    document.getElementById('welcome-screen').style.display = 'none';
    document.getElementById('game-container').style.display = 'block';
    initializeGame();
}

function showTutorial() {
    document.getElementById('game-container').style.display = 'none';
    document.getElementById('welcome-screen').style.display = 'flex';
    currentTutorialStep = 1;
    showTutorialStep(1);
}

function initializeTutorial() {
    document.querySelectorAll('.step-dot').forEach(dot => {
        dot.addEventListener('click', () => {
            const step = parseInt(dot.dataset.step);
            currentTutorialStep = step;
            showTutorialStep(step);
        });
    });
    showTutorialStep(1);
}

function initializeGame() {
    console.log('🎮 游戏已启动！%c🎨', 'background: linear-gradient(45deg, #2c3e50, #7f8c8d, #bdc3c7); color: white; padding: 5px 10px; border-radius: 8px; font-weight: bold; font-size: 14px;');
}

// 像素消消乐游戏 - MVP版本
const app = document.getElementById('app');
const btn = document.getElementById('btn');
const scoreBoard = document.getElementById('score-board');
const scoreElement = document.getElementById('score');
const comboElement = document.getElementById('combo');
const highScoreElement = document.getElementById('high-score');

const emojis = [
    'assets/xiangsu-pisa.svg',
    'assets/像素_小鸭.svg',
    'assets/xiangsu-hanbao.svg',
    'assets/像素_西瓜.svg',
    'assets/像素-可乐.svg',
];
let cells = [];

class GameMap {
    constructor(x, y, size) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.matrix = [];
        this.useSwap = false;
        this.handleable = true;
        this.types = emojis.length;
    }
    
    genMatrix() {
        const { x, y } = this;
        const row = new Array(x).fill(undefined);
        const matrix = new Array(y).fill(undefined).map(() => [...row]);
        this.matrix = matrix;
        return this;
    }
    
    genRandom() {
        const { x, y } = this;
        this.matrix = this.matrix.map(row => row.map(() => Math.floor(Math.random() * this.types)));
        return this;
    }
    
    init() {
        cells = [];
        const { x, y } = this;
        for (let i = 0; i < y; i++) {
            for (let j = 0; j < x; j++) {
                const type = this.matrix[i][j];
                const random = Math.floor(Math.random() * this.types);
                cells.push(new Cell({
                    type: type === undefined ? random : type,
                    position: [j, i],
                    status: type === undefined ? 'emerge' : 'common',
                    left: undefined,
                    top: undefined,
                    right: undefined,
                    bottom: undefined,
                    instance: undefined
                }));
            }
        }
        cells.forEach(cell => {
            const [row, col] = cell.position;
            cell.left = cells.find(_cell => {
                const [_row, _col] = _cell.position;
                return _row === row - 1 && _col === col;
            });
            cell.right = cells.find(_cell => {
                const [_row, _col] = _cell.position;
                return _row === row + 1 && _col === col;
            });
            cell.top = cells.find(_cell => {
                const [_row, _col] = _cell.position;
                return _row === row && _col === col - 1;
            });
            cell.bottom = cells.find(_cell => {
                const [_row, _col] = _cell.position;
                return _row === row && _col === col + 1;
            });
            cell.genCell();
        });
        return this;
    }
    
    genCellMap() {
        app.innerHTML = '';
        cells.forEach(cell => {
            app.append(cell.instance);
        });
        return this;
    }
    
    async genSwap(firstCell, secondCell) {
        return new Promise((resolve, reject) => {
            const { instance: c1, type: t1 } = firstCell;
            const { instance: c2, type: t2 } = secondCell;
            const { left: x1, top: y1 } = c1.style;
            const { left: x2, top: y2 } = c2.style;
            
            setTimeout(() => {
                c1.style.left = x2;
                c1.style.top = y2;
                c2.style.left = x1;
                c2.style.top = y1;
            }, 0);
            
            setTimeout(() => {
                firstCell.instance = c2;
                firstCell.type = t2;
                secondCell.instance = c1;
                secondCell.type = t1;
                resolve('ok');
            }, 300);
        });
    }
    
    checkCollapse() {
        return cells.some(cell => cell.status === 'collapse');
    }
    
    markCollapseCells() {
        cells.forEach(cell => {
            if (cell.status === 'collapse') {
                cell.status = 'common';
            }
        });
        
        cells.forEach(cell => {
            const { left, right, top, bottom, type } = cell;
            if (left?.type === type && right?.type === type) {
                left.status = 'collapse';
                cell.status = 'collapse';
                right.status = 'collapse';
            }
            if (top?.type === type && bottom?.type === type) {
                top.status = 'collapse';
                cell.status = 'collapse';
                bottom.status = 'collapse';
            }
        });
        return this;
    }
    
    genEmerge() {
        return new Promise((resolve, reject) => {
            this.regenCellMap();
            this.genCellMap();

            setTimeout(() => {
            cells.forEach(cell => {
                if (cell.status === 'emerge') {
                        cell.instance.style.transform = 'scale(1)';
                }
            });
            }, 100);
            
            setTimeout(() => { resolve('ok'); }, 300);
        });
    }
    
    genCollapse() {
        return new Promise((resolve, reject) => {
            this.handleable = false;
            this.markCollapseCells();
            
            let collapseCount = 0;
            let collapseCells = [];
            
            setTimeout(() => {
                cells.forEach(cell => {
                    if (cell.status === 'collapse') {
                        setTimeout(() => {
                            cell.instance.style.transform = 'scale(0)';
                        }, 200);
                        collapseCount++;
                        collapseCells.push(cell);
                    }
                });
                
                if (collapseCount > 0) {
                    gameState.combo++;
                    gameState.score += collapseCount * 10 * gameState.combo;
                    updateScore();
                    
                    // 播放消除成功音效
                    if (soundManager) {
                        soundManager.playEliminateSound();
                    }
                    
                    // 播放连击音效（如果有连击）
                    if (gameState.combo > 1 && window.audioResourceManager) {
                        window.audioResourceManager.playComboSound();
                    }
                    
                    // 播放金币散开特效
                    this.playCoinEffect(collapseCells);
                } else {
                    gameState.combo = 0;
                }
            }, 0);
            
            setTimeout(() => {
                resolve('ok');
            }, 500);
        });
    }
    
    // 播放金币散开特效
    playCoinEffect(collapseCells) {
        // 根据连击数调整特效强度
        const comboMultiplier = Math.min(gameState.combo, 5);
        const baseCoinCount = 3;
        const totalCoins = baseCoinCount + Math.floor(comboMultiplier * 0.5);
        
        collapseCells.forEach(cell => {
            if (cell.instance) {
                const rect = cell.instance.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                
                // 为每个消除的方块创建金币粒子，连击越多金币越多
                const coinCount = Math.floor(Math.random() * 3) + totalCoins;
                for (let i = 0; i < coinCount; i++) {
                    this.createCoinParticle(centerX, centerY, comboMultiplier);
                }
            }
        });
        
        // 连击特效提示
        if (gameState.combo > 1) {
            this.showComboEffect(gameState.combo);
        }
    }
    
    // 显示连击特效
    showComboEffect(combo) {
        const comboText = document.createElement('div');
        comboText.innerHTML = `${combo}连击！`;
        comboText.style.cssText = `
            position: fixed;
            left: 50%;
            top: 30%;
            transform: translate(-50%, -50%) scale(0);
            font-size: ${24 + combo * 2}px;
            font-weight: bold;
            color: #FFD700;
            text-shadow: 0 0 20px rgba(255, 215, 0, 0.8);
            pointer-events: none;
            z-index: 1001;
            transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        `;
        
        document.body.appendChild(comboText);
        
        // 连击文字动画
        setTimeout(() => {
            comboText.style.transform = 'translate(-50%, -50%) scale(1.2)';
        }, 100);
            
            setTimeout(() => {
            comboText.style.transform = 'translate(-50%, -50%) scale(1)';
            }, 300);
        
        setTimeout(() => {
            comboText.style.transform = 'translate(-50%, -50%) scale(0)';
            comboText.style.opacity = '0';
        }, 800);
        
        // 清理连击文字
        setTimeout(() => {
            if (comboText.parentNode) {
                comboText.parentNode.removeChild(comboText);
            }
        }, 900);
    }
    
    // 创建金币粒子
    createCoinParticle(x, y, comboMultiplier = 1) {
        const coin = document.createElement('div');
        
        // 使用金币emoji
        coin.innerHTML = '🪙';
        
        // 随机大小
        const size = 18 + Math.random() * 8;
        
        coin.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            font-size: ${size}px;
            pointer-events: none;
            z-index: 1000;
            transform: scale(0) rotate(0deg);
            transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
            opacity: 0;
            text-shadow: 0 0 10px rgba(255, 215, 0, 0.8);
        `;
        
        document.body.appendChild(coin);
        
        // 随机散开方向和距离
        const angle = Math.random() * Math.PI * 2;
        const distance = 60 + Math.random() * 120 + (comboMultiplier * 10);
        const endX = x + Math.cos(angle) * distance;
        const endY = y + Math.sin(angle) * distance;
        
        // 随机延迟，创造层次感，连击越多延迟越短
        const delay = Math.random() * (100 - comboMultiplier * 10);
        
        // 动画序列
        setTimeout(() => {
            coin.style.transform = 'scale(1) rotate(0deg)';
            coin.style.opacity = '1';
        }, 50 + delay);
        
        setTimeout(() => {
            coin.style.left = endX + 'px';
            coin.style.top = endY + 'px';
            coin.style.transform = 'scale(1.3) rotate(360deg)';
            coin.style.opacity = '0.9';
        }, 150 + delay);
        
        setTimeout(() => {
            coin.style.transform = 'scale(0.9) rotate(720deg)';
            coin.style.opacity = '0.6';
        }, 650 + delay);
        
        setTimeout(() => {
            coin.style.transform = 'scale(0) rotate(1080deg)';
            coin.style.opacity = '0';
        }, 850 + delay);
        
        // 清理粒子
        setTimeout(() => {
            if (coin.parentNode) {
                coin.parentNode.removeChild(coin);
            }
        }, 900 + delay);
    }
    
    genDownfall() {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                cells.forEach(cell => {
                    if (cell.status !== 'collapse') {
                        let downfallRange = 0;
                        let bottom = cell.bottom;
                        while (bottom) {
                            if (bottom.status === 'collapse') {
                                downfallRange += 1;
                            }
                            bottom = bottom.bottom;
                        }
                        if (downfallRange > 0) {
                            const currentTop = parseInt(cell.instance.style.top);
                            cell.instance.style.top = (currentTop + gameMap.size * downfallRange + blockPositionConfig.gap * downfallRange) + 'px';
                        }
                    }
                });
            }, 0);
            
                setTimeout(() => {
                resolve('ok');
            }, 300);
        });
    }
    
    genShuffle() {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const len = this.x * this.y;
                const arr = new Array(len).fill(0).map((_, i) => i);
                const shuffle = arr => arr.sort(() => 0.5 - Math.random());
                const shuffleArray = shuffle(arr);

                cells.forEach((cell, index) => {
                    const newPosition = shuffleArray[index];
                    cell.instance.style.top = (Math.floor(newPosition / this.x) * this.size + blockPositionConfig.offsetY + Math.floor(newPosition / this.x) * blockPositionConfig.gap) + 'px';
                    cell.instance.style.left = (newPosition % this.x * this.size + blockPositionConfig.offsetX + (newPosition % this.x) * blockPositionConfig.gap) + 'px';
                });
            }, 0);

                setTimeout(() => {
                this.regenCellMap();
                this.genCellMap();
                    this.genLoop();
                resolve('ok');
            }, 300);
        });
    }
    
    async genLoop() {
        await gameMap.genCollapse();
        let status = cells.some(cell => cell.status === 'collapse');
        while (cells.some(cell => cell.status === 'collapse')) {
            await gameMap.genDownfall();
            await gameMap.genEmerge();
            await gameMap.genCollapse();
        }
        gameMap.handleable = true;
        return status;
    }

    regenCellMap() {
        const size = gameMap.size;
        const findInstance = (x, y) => {
            return cells.find(item => {
                const { offsetLeft, offsetTop } = item.instance;
                return (item.status !== 'collapse' && (x === Math.round((offsetLeft - blockPositionConfig.offsetX) / (size + blockPositionConfig.gap))) && (y === Math.round((offsetTop - blockPositionConfig.offsetY) / (size + blockPositionConfig.gap))));
            })?.instance;
        };
        this.genMatrix();
        this.matrix = this.matrix.map((row, rowIndex) => row.map((item, itemIndex) => findInstance(itemIndex, rowIndex)?.type));
        this.init();
    }
}

class Cell {
    constructor(options) {
        const { position, status, type, left, top, right, bottom, instance } = options;
        this.type = type;
        this.position = position;
        this.status = status;
        this.top = top;
        this.bottom = bottom;
        this.left = left;
        this.right = right;
        this.instance = instance;
    }
    
    genCell() {
        const cell = document.createElement('div');
        const size = gameMap.size;
        const [x, y] = this.position;
        cell.type = this.type;
        // 计算位置
        const left = blockPositionConfig.offsetX + x * (size + blockPositionConfig.gap);
        const top = blockPositionConfig.offsetY + y * (size + blockPositionConfig.gap);
        cell.style.cssText = `
            width:${size}px;
            height:${size}px;
            left:${left}px;
            top:${top}px;
            box-sizing:border-box;
            border:3px solid #888;
            transition:0.3s;
            position:absolute;
            transform:scale(${this.status === 'emerge' ? '0' : '1'});
            display:flex;
            justify-content:center;
            align-items:center;
            cursor:pointer;
            z-index:1;
            background-color: rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.5);
            overflow: hidden;
        `;
        
        const svg = document.createElement('img');
        svg.src = emojis[this.type];
        svg.style.cssText = `
            width: ${size * 0.9}px;
            height: ${size * 0.9}px;
            object-fit: contain;
            opacity: 0.85;
            filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3)) blur(0.5px);
            transition: all 0.3s ease;
        `;
        
        cell.appendChild(svg);
        this.instance = cell;
    }
    
    updateDisplay() {
        this.instance.innerHTML = '';
        const svg = document.createElement('img');
        svg.src = emojis[this.type];
        svg.style.cssText = `
            width: ${gameMap.size * 0.9}px;
            height: ${gameMap.size * 0.9}px;
            object-fit: contain;
            opacity: 0.85;
            filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3)) blur(0.5px);
            transition: all 0.3s ease;
        `;
        this.instance.appendChild(svg);
    }
}

function updateScoreBoard() {
    scoreElement.textContent = gameState.score;
    comboElement.textContent = gameState.combo;
    highScoreElement.textContent = gameState.highScore;

    const levelElement = document.getElementById('level');
    const targetElement = document.getElementById('target');
    
    if (levelElement) levelElement.textContent = `${gameState.currentGridCols}×${gameState.currentGridRows}`;
    if (targetElement) targetElement.textContent = '∞'; // 无限模式下目标分数显示为∞
    
    if (gameState.combo >= GAME_CONFIG.minComboForBonus) {
        comboElement.textContent = `COMBO x${gameState.combo}`;
        comboElement.style.color = '#ff6600';
    } else {
        comboElement.textContent = gameState.combo;
        comboElement.style.color = '#ffcc00';
    }
    if (gameState.score > gameState.highScore) {
        gameState.updateHighScore();
        updateScoreBoard();
    }
}

function checkLevelComplete() {
    // 固定5×4网格模式，不进行网格升级
    // 可以在这里添加其他关卡完成逻辑
}

function levelComplete() {
    gameState.isGameActive = false;
    const levelCompleteMessage = document.createElement('div');
    levelCompleteMessage.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background-color: rgba(0, 0, 0, 0.9);
        color: #fff;
        padding: 30px;
        border-radius: 15px;
        text-align: center;
        font-family: 'Noto Sans SC', 'Microsoft YaHei', '微软雅黑', sans-serif;
        z-index: 1000;
        border: 3px solid #ffd700;
        box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
    `;
    
    levelCompleteMessage.innerHTML = `
        <h2 style="color: #ffd700; margin-bottom: 20px;">🎉 关卡完成！</h2>
        <p style="font-size: 16px; margin-bottom: 15px;">当前网格: ${gameState.currentGridCols}x${gameState.currentGridRows}</p>
        <p style="font-size: 16px; margin-bottom: 15px;">得分: ${gameState.score}</p>
        <p style="color: #ff6600; font-size: 14px; margin-bottom: 20px;">🎯 固定5×4网格，专注消除技巧！</p>
        <button id="next-level-btn" style="
            margin-top: 20px;
            padding: 15px 30px;
            font-size: 16px;
            cursor: pointer;
            background-color: #00aa00;
            border: 3px solid #00ff00;
            color: #fff;
            border-radius: 10px;
            font-family: 'Noto Sans SC', 'Microsoft YaHei', '微软雅黑', sans-serif;
            transition: all 0.3s ease;
        ">🔄 重新开始</button>
    `;
    
    app.appendChild(levelCompleteMessage);
    document.getElementById('next-level-btn').addEventListener('click', () => {
        // 重新开始游戏，保持5×4网格
            resetGame();
        app.removeChild(levelCompleteMessage);
    });
    
    if (gameState.score > gameState.highScore) {
        gameState.updateHighScore();
        updateScoreBoard();
    }
}

function updateScore() {
    updateScoreBoard();
    checkLevelComplete();
}

// 初始化游戏
let gameMap = new GameMap(gameState.currentGridCols, gameState.currentGridRows, GAME_CONFIG.blockSize);
gameMap.genMatrix().genRandom();
gameMap.init().genCellMap();

highScoreElement.textContent = gameState.highScore;

(async () => {
    await gameMap.genLoop();
})();

updateScore();






let firstCell = null;
let secondCell = null;

app.addEventListener('click', (event) => {
    if (isGestureControlActive()) {
        console.log('🎮 手势模式激活，鼠标点击已禁用');
        return;
    }
    if (!gameMap.handleable || gameState.isSwapping) return;
    const target = event.target.closest('div');
    if (!target) return;
    const clickedCell = cells.find(cell => cell.instance === target);
    if (!clickedCell) return;
    if (!firstCell) {
        firstCell = clickedCell;
        target.style.border = '3px solid yellow';
    } else if (firstCell === clickedCell) {
        firstCell.instance.style.border = '3px solid #888';
        firstCell = null;
    } else {
        secondCell = clickedCell;
        const isAdjacent = [
            firstCell.left, firstCell.right,
            firstCell.top, firstCell.bottom
        ].includes(secondCell);
        if (isAdjacent) {
            gameState.isSwapping = true;
            gameState.recordSwap(); // 记录交换次数
            firstCell.instance.style.border = '3px solid #888';
            (async () => {
                await gameMap.genSwap(firstCell, secondCell);
                gameMap.markCollapseCells();
                const hasCollapse = gameMap.checkCollapse();
                if (hasCollapse) {
                    gameState.recordMatch(); // 记录消除次数
                    
                    // 播放消除成功音效
                    if (soundManager) {
                        soundManager.playEliminateSound();
                    }
                    
                    await gameMap.genLoop();
                } else {
                    await gameMap.genSwap(firstCell, secondCell);
                }
                firstCell = null;
                secondCell = null;
                gameState.isSwapping = false;
                updateScoreBoard(); // 更新计分板显示统计信息
            })();
        } else {
            firstCell.instance.style.border = '3px solid #888';
            firstCell = clickedCell;
            clickedCell.instance.style.border = '3px solid yellow';
        }
    }
});

btn.onclick = () => {
    if (!gameMap.handleable || !gameState.isGameActive) return;
    
    // 播放洗牌音效
    if (window.audioResourceManager) {
        window.audioResourceManager.playShuffleSound();
    }
    
    try {
        gameMap.genShuffle();
        gameState.combo = 0;
        updateScore();
        console.log(`🔄 洗牌完成，当前网格大小: ${gameState.currentGridCols}x${gameState.currentGridRows}`);
    } catch (error) {
        console.error('❌ 洗牌失败:', error);
        try {
            gameMap = new GameMap(gameState.currentGridCols, gameState.currentGridRows, GAME_CONFIG.blockSize);
            gameMap.genMatrix().genRandom();
            gameMap.init().genCellMap();
            console.log('✅ 游戏重新初始化成功');
        } catch (reinitError) {
            console.error('❌ 游戏重新初始化失败:', reinitError);
        }
    }
};

function nextLevel() {
    // 固定5×4网格模式，不进行网格升级
    // 可以在这里添加其他关卡逻辑
    console.log(`🎮 当前关卡: ${gameState.currentLevel}，网格大小: ${gameState.currentGridCols}x${gameState.currentGridRows}`);
}

function resetGame() {
    gameState.reset();
    gameMap = new GameMap(gameState.currentGridCols, gameState.currentGridRows, GAME_CONFIG.blockSize);
    gameMap.genMatrix().genRandom();
    gameMap.init().genCellMap();
    updateScoreBoard();
    console.log('🔄 游戏已重置');
}

// ====== 手势控制状态管理 ======
class GestureControlState {
    constructor() {
        this.isGestureMode = false;
        this.gestureConnected = false;
        this.hoveredCell = null;
        this.selectedCell = null;
        this.gestureSocket = null;
    }

    // 重置手势状态
    reset() {
        this.isGestureMode = false;
        this.hoveredCell = null;
        this.selectedCell = null;
        this.clearHover();
        this.clearSelection();
    }

    // 清除悬停状态
    clearHover() {
        if (this.hoveredCell && this.hoveredCell.instance) {
            this.hoveredCell.instance.style.border = '4px solid #666';
            this.hoveredCell.instance.style.transform = 'scale(1)';
            this.hoveredCell.instance.style.zIndex = '1';
            this.hoveredCell = null;
        }
    }

    // 清除选择状态
    clearSelection() {
        if (this.selectedCell && this.selectedCell.instance) {
            this.selectedCell.instance.style.border = '4px solid #666';
            this.selectedCell = null;
        }
    }

    // 检查手势控制是否激活
    isActive() {
        return this.isGestureMode && this.gestureConnected;
    }
}

// ====== 全局手势控制状态实例 ======
const gestureState = new GestureControlState();

// ====== 手势控制函数优化 ======
function toggleGestureMode() {
    if (!gestureState.gestureConnected) {
        alert('请先启动Python手势控制后端程序！');
        return;
    }
    
    gestureState.isGestureMode = !gestureState.isGestureMode;
    updateGestureStatus();
    
    // 更新开关按钮状态
    const gestureButton = document.getElementById('gesture-toggle');
    const toggleIcon = gestureButton.querySelector('.toggle-icon');
    const toggleText = gestureButton.querySelector('.toggle-text');
    
    if (gestureState.isGestureMode) {
        console.log('🎮 手势模式已启用');
        gestureButton.classList.add('active');
        toggleIcon.textContent = '🔓'; // 开启状态显示解锁图标
        toggleText.textContent = '关闭手势'; // 开启状态显示关闭手势文字
        
        // 清除鼠标选择状态
        if (firstCell && firstCell.instance) {
            firstCell.instance.style.border = '4px solid #666';
            firstCell = null;
        }
    } else {
        console.log('🖱️ 鼠标模式已启用');
        gestureButton.classList.remove('active');
        toggleIcon.textContent = '🔒'; // 关闭状态显示锁定图标
        toggleText.textContent = '开启手势'; // 关闭状态显示开启手势文字
        
        // 清除手势状态
        gestureState.clearHover();
        gestureState.clearSelection();
        
        // 确保清除所有绿色光效
        if (gestureState.selectedCell && gestureState.selectedCell.instance) {
            gestureState.selectedCell.instance.style.border = '3px solid #888';
            gestureState.selectedCell.instance.style.boxShadow = '';
            gestureState.selectedCell.instance.style.transform = 'scale(1)';
            gestureState.selectedCell.instance.style.zIndex = '1';
            gestureState.selectedCell.instance.style.transition = '';
            
            // 清除成功选择提示
            const prevSuccessText = gestureState.selectedCell.instance.querySelector('.success-select-text');
            if (prevSuccessText) {
                prevSuccessText.remove();
            }
            
            // 清除拖拽指示
            const dragIndicator = gestureState.selectedCell.instance.querySelector('.drag-indicator');
            if (dragIndicator) {
                dragIndicator.remove();
            }
            
            gestureState.selectedCell = null;
        }
    }
}

function updateGestureStatus() {
    const gestureButtons = document.querySelectorAll('#gesture-toggle');
    gestureButtons.forEach(button => {
        const toggleIcon = button.querySelector('.toggle-icon');
        const toggleText = button.querySelector('.toggle-text');
        if (gestureState.gestureConnected) {
            if (gestureState.isGestureMode) {
                button.classList.add('active');
                toggleIcon.textContent = '🔓'; // 开启状态显示解锁图标
                toggleText.textContent = '关闭手势'; // 开启状态显示关闭手势文字
            } else {
                button.classList.remove('active');
                toggleIcon.textContent = '🔒'; // 关闭状态显示锁定图标
                toggleText.textContent = '开启手势'; // 关闭状态显示开启手势文字
            }
        } else {
            button.classList.remove('active');
            toggleIcon.textContent = '❌'; // 未连接状态显示错误图标
            toggleText.textContent = '未连接'; // 未连接状态显示未连接文字
        }
    });
}

function isGestureControlActive() {
    return gestureState.isActive();
}

function connectGestureBackend() {
    try {
        gestureState.gestureSocket = io('http://localhost:5000');
        gestureState.gestureSocket.on('connect', function() {
            console.log('✅ 已连接到Python手势控制后端');
            gestureState.gestureConnected = true;
            updateGestureStatus();
        });
        gestureState.gestureSocket.on('disconnect', function() {
            console.log('❌ 与Python手势控制后端断开连接');
            gestureState.gestureConnected = false;
            updateGestureStatus();
        });
        gestureState.gestureSocket.on('status', function(data) {
            console.log('📡 后端状态:', data.message);
        });
        gestureState.gestureSocket.on('gesture_command', function(data) {
            handleGestureCommand(data);
        });
    } catch (error) {
        console.error('❌ 无法连接到手势控制后端:', error);
    }
}

function handleGestureCommand(data) {
    if (!gestureState.isActive() || !gameMap.handleable) {
        return;
    }
    const { action, position, from_position, to_position } = data;
    switch (action) {
        case 'hover_cell':
            handleGestureHover(position);
            break;
        case 'clear_hover':
            handleGestureClearHover();
            break;
        case 'select_cell':
            handleGestureSelect(position);
            break;
        case 'swap_cells':
            handleGestureSwap(from_position, to_position);
            break;
        case 'drag_start':
            handleGestureDragStart(from_position);
            break;
        case 'drag_update':
            handleGestureDragUpdate(to_position);
            break;
        case 'drag_end':
            handleGestureDragEnd();
            break;
        case 'clear_selection':
            handleGestureClearSelection();
            break;
    }
}

function handleGestureHover(position) {
    handleGestureClearHover();
    const targetCell = findCellByPosition(position.row, position.col);
    if (targetCell && targetCell.instance) {
        gestureState.hoveredCell = targetCell;
        targetCell.instance.style.border = '3px solid #ffff00';
        targetCell.instance.style.transform = 'scale(1.1)';
        targetCell.instance.style.zIndex = '100';
    }
}

function handleGestureClearHover() {
    if (gestureState.hoveredCell && gestureState.hoveredCell.instance) {
        gestureState.hoveredCell.instance.style.border = '3px solid #888';
        gestureState.hoveredCell.instance.style.transform = 'scale(1)';
        gestureState.hoveredCell.instance.style.zIndex = '1';
        gestureState.hoveredCell = null;
    }
    
    // 注意：不清除选择状态，保持被选择方块的绿色光效
    // 只有在明确的手势命令下才清除选择状态
    console.log('🖐️ 张开手掌，清除悬停状态，保持选择状态');
}

function handleGestureClearSelection() {
    if (gestureState.selectedCell && gestureState.selectedCell.instance) {
        // 清除绿色光效和选择状态
        gestureState.selectedCell.instance.style.border = '3px solid #888';
        gestureState.selectedCell.instance.style.boxShadow = '';
        gestureState.selectedCell.instance.style.transform = 'scale(1)';
        gestureState.selectedCell.instance.style.zIndex = '1';
        gestureState.selectedCell.instance.style.transition = '';
        
        // 清除成功选择提示
        const prevSuccessText = gestureState.selectedCell.instance.querySelector('.success-select-text');
        if (prevSuccessText) {
            prevSuccessText.remove();
        }
        
        // 清除拖拽指示
        const dragIndicator = gestureState.selectedCell.instance.querySelector('.drag-indicator');
        if (dragIndicator) {
            dragIndicator.remove();
        }
        
        // 重置选择状态
        gestureState.selectedCell = null;
        
        console.log('❌ 手势取消选择，清除绿色光效');
    }
}

function handleGestureSelect(position) {
    if (gestureState.selectedCell && gestureState.selectedCell.instance) {
        // 完全清除之前方块的所有选择样式
        gestureState.selectedCell.instance.style.border = '3px solid #888';
        gestureState.selectedCell.instance.style.boxShadow = '';
        gestureState.selectedCell.instance.style.transform = 'scale(1)';
        gestureState.selectedCell.instance.style.zIndex = '1';
        gestureState.selectedCell.instance.style.transition = '';
        
        // 清除之前的成功选择提示
        const prevSuccessText = gestureState.selectedCell.instance.querySelector('.success-select-text');
        if (prevSuccessText) {
            prevSuccessText.remove();
        }
        
        // 清除拖拽指示
        const dragIndicator = gestureState.selectedCell.instance.querySelector('.drag-indicator');
        if (dragIndicator) {
            dragIndicator.remove();
        }
    }
    const targetCell = findCellByPosition(position.row, position.col);
    if (targetCell && targetCell.instance) {
        gestureState.selectedCell = targetCell;
        
        // 更明显的选择效果：更粗的边框、发光效果、缩放
        targetCell.instance.style.border = '5px solid #00ff00';
        targetCell.instance.style.boxShadow = '0 0 20px #00ff00, 0 0 30px #00ff00, 0 0 40px #00ff00';
        targetCell.instance.style.transform = 'scale(1.15)';
        targetCell.instance.style.zIndex = '1000';
        targetCell.instance.style.transition = 'all 0.3s ease';
        
        // 添加"成功选择"绿色字样
        const successText = document.createElement('div');
        successText.className = 'success-select-text';
        successText.textContent = '✅ 成功选择';
        successText.style.cssText = `
            position: absolute;
            top: -30px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(45deg, #00ff00, #00cc00);
            color: white;
            padding: 5px 12px;
            border-radius: 15px;
            font-size: 14px;
            font-weight: bold;
            white-space: nowrap;
            box-shadow: 0 2px 10px rgba(0, 255, 0, 0.5);
            z-index: 1001;
            animation: successTextFloat 2s ease-in-out;
        `;
        
        // 添加动画样式
        if (!document.querySelector('#success-text-animation')) {
            const style = document.createElement('style');
            style.id = 'success-text-animation';
            style.textContent = `
                @keyframes successTextFloat {
                    0% { 
                        opacity: 0; 
                        transform: translateX(-50%) translateY(10px);
                    }
                    20% { 
                        opacity: 1; 
                        transform: translateX(-50%) translateY(0);
                    }
                    80% { 
                        opacity: 1; 
                        transform: translateX(-50%) translateY(0);
                    }
                    100% { 
                        opacity: 0; 
                        transform: translateX(-50%) translateY(-10px);
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        targetCell.instance.appendChild(successText);
        
        // 2秒后自动移除成功选择提示
        setTimeout(() => {
            if (successText.parentNode) {
                successText.remove();
            }
        }, 2000);
        
        console.log(`🎯 手势选择方块: (${position.col}, ${position.row})`);
        
        // 播放握拳选择成功音效
        if (soundManager) {
            soundManager.playFistSelectSound();
        }
    }
}

function handleGestureSwap(fromPos, toPos) {
    const fromCell = findCellByPosition(fromPos.row, fromPos.col);
    const toCell = findCellByPosition(toPos.row, toPos.col);
    if (fromCell && toCell) {
        console.log(`🔄 手势交换: (${fromPos.col}, ${fromPos.row}) -> (${toPos.col}, ${toPos.row})`);
        if (gestureState.selectedCell && gestureState.selectedCell.instance) {
            // 清除绿色光效和选择状态
            gestureState.selectedCell.instance.style.border = '3px solid #888';
            gestureState.selectedCell.instance.style.boxShadow = '';
            gestureState.selectedCell.instance.style.transform = 'scale(1)';
            gestureState.selectedCell.instance.style.zIndex = '1';
            gestureState.selectedCell.instance.style.transition = '';
            
            // 清除成功选择提示
            const prevSuccessText = gestureState.selectedCell.instance.querySelector('.success-select-text');
            if (prevSuccessText) {
                prevSuccessText.remove();
            }
            
            // 清除拖拽指示
            const dragIndicator = gestureState.selectedCell.instance.querySelector('.drag-indicator');
            if (dragIndicator) {
                dragIndicator.remove();
            }
        }
        gestureState.selectedCell = null;
        executeGestureSwap(fromCell, toCell);
    }
}

// 处理拖拽开始
function handleGestureDragStart(position) {
    console.log(`🔄 拖拽开始: (${position.col}, ${position.row})`);
    // 拖拽开始时，确保被选择的方块保持绿色光效
    if (gestureState.selectedCell && gestureState.selectedCell.instance) {
        // 保持绿色光效，但可以添加拖拽指示
        gestureState.selectedCell.instance.style.boxShadow = '0 0 20px #00ff00, 0 0 30px #00ff00, 0 0 40px #00ff00, 0 0 50px #00ff00';
        gestureState.selectedCell.instance.style.animation = 'dragPulse 1s infinite';
        
        // 添加拖拽指示样式
        if (!gestureState.selectedCell.instance.querySelector('.drag-indicator')) {
            const dragIndicator = document.createElement('div');
            dragIndicator.className = 'drag-indicator';
            dragIndicator.textContent = '🔄 拖拽中';
            dragIndicator.style.cssText = `
                position: absolute;
                top: -40px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(45deg, #00ff00, #00cc00);
                color: white;
                padding: 5px 10px;
                border-radius: 15px;
                font-size: 12px;
                font-weight: bold;
                white-space: nowrap;
                z-index: 1001;
                box-shadow: 0 2px 10px rgba(0, 255, 0, 0.5);
            `;
            gestureState.selectedCell.instance.appendChild(dragIndicator);
        }
    }
}

// 处理拖拽更新
function handleGestureDragUpdate(position) {
    console.log(`🔄 拖拽更新: (${position.col}, ${position.row})`);
    // 拖拽过程中，被选择的方块应该保持绿色光效
    // 这里可以添加拖拽路径的可视化效果
    if (gestureState.selectedCell && gestureState.selectedCell.instance) {
        // 保持绿色光效
        gestureState.selectedCell.instance.style.border = '5px solid #00ff00';
        gestureState.selectedCell.instance.style.boxShadow = '0 0 20px #00ff00, 0 0 30px #00ff00, 0 0 40px #00ff00';
        gestureState.selectedCell.instance.style.transform = 'scale(1.15)';
        gestureState.selectedCell.instance.style.zIndex = '1000';
    }
}

// 处理拖拽结束
function handleGestureDragEnd() {
    console.log('🔄 拖拽结束');
    // 拖拽结束后，保持被选择方块的绿色光效
    if (gestureState.selectedCell && gestureState.selectedCell.instance) {
        // 移除拖拽指示
        const dragIndicator = gestureState.selectedCell.instance.querySelector('.drag-indicator');
        if (dragIndicator) {
            dragIndicator.remove();
        }
        
        // 恢复正常的选择状态样式
        gestureState.selectedCell.instance.style.boxShadow = '0 0 20px #00ff00, 0 0 30px #00ff00, 0 0 40px #00ff00';
        gestureState.selectedCell.instance.style.animation = '';
        
        console.log('✅ 拖拽结束，保持选择状态和绿色光效');
    }
}

async function executeGestureSwap(firstCell, secondCell) {
    if (!gameMap.handleable || gameState.isSwapping) {
        return;
    }
    const isAdjacent = [
        firstCell.left, firstCell.right,
        firstCell.top, firstCell.bottom
    ].includes(secondCell);
    if (isAdjacent) {
        gameState.isSwapping = true;
        gameState.recordSwap(); // 记录交换次数
        try {
            await gameMap.genSwap(firstCell, secondCell);
            gameMap.markCollapseCells();
            const hasCollapse = gameMap.checkCollapse();
            if (hasCollapse) {
                gameState.recordMatch(); // 记录消除次数
                
                // 播放消除成功音效
                if (soundManager) {
                    soundManager.playEliminateSound();
                }
                
                // 播放连击音效（如果有连击）
                if (gameState.combo > 1 && window.audioResourceManager) {
                    window.audioResourceManager.playComboSound();
                }
                
                await gameMap.genLoop();
            } else {
                await gameMap.genSwap(firstCell, secondCell);
            }
            updateScoreBoard(); // 更新计分板显示统计信息
        } catch (error) {
            console.error('交换出错:', error);
        } finally {
            gameState.isSwapping = false;
        }
    } else {
        console.log('❌ 方块不相邻，无法交换');
    }
}

function findCellByPosition(row, col) {
    return cells.find(cell => {
        const [cellCol, cellRow] = cell.position;
        return cellCol === col && cellRow === row;
    });
}

function toggleTips() {
    const tipsPanel = document.getElementById('tips-panel');
    if (tipsPanel.style.display === 'none' || tipsPanel.style.display === '') {
        tipsPanel.style.display = 'block';
    } else {
        tipsPanel.style.display = 'none';
    }
}

// 自定义音频控制面板切换
function toggleCustomAudioPanel() {
    const audioPanel = document.getElementById('custom-audio-panel');
    if (audioPanel.style.display === 'none' || audioPanel.style.display === '') {
        audioPanel.style.display = 'block';
        initializeCustomAudioPanel();
    } else {
        audioPanel.style.display = 'none';
    }
}

// 初始化自定义音频面板
function initializeCustomAudioPanel() {
    const fileInput = document.getElementById('audio-file-input');
    const audioList = document.getElementById('audio-list');
    
    // 清空音频列表
    audioList.innerHTML = '';
    
    // 文件上传事件监听
    fileInput.addEventListener('change', handleAudioFileUpload);
    
    // 从localStorage加载已保存的音频
    loadSavedAudios();
}

// 处理音频文件上传
function handleAudioFileUpload(event) {
    const files = event.target.files;
    
    for (let file of files) {
        if (file.type.startsWith('audio/')) {
            // 创建音频URL
            const audioUrl = URL.createObjectURL(file);
            
            // 保存音频信息到localStorage
            const audioInfo = {
                name: file.name,
                url: audioUrl,
                size: file.size,
                type: file.type,
                timestamp: Date.now()
            };
            
            saveAudioToStorage(audioInfo);
            
            // 添加到音频列表
            addAudioToList(audioInfo);
            
            console.log(`🎵 音频文件已上传: ${file.name}`);
        }
    }
}

// 保存音频到localStorage
function saveAudioToStorage(audioInfo) {
    let savedAudios = JSON.parse(localStorage.getItem('customAudios') || '[]');
    savedAudios.push(audioInfo);
    localStorage.setItem('customAudios', JSON.stringify(savedAudios));
}

// 从localStorage加载音频
function loadSavedAudios() {
    const savedAudios = JSON.parse(localStorage.getItem('customAudios') || '[]');
    
    savedAudios.forEach(audioInfo => {
        addAudioToList(audioInfo);
    });
}

// 添加音频到列表
function addAudioToList(audioInfo) {
    const audioList = document.getElementById('audio-list');
    const template = document.getElementById('audio-item-template');
    const audioItem = template.cloneNode(true);
    
    // 设置音频名称
    audioItem.querySelector('.audio-name').textContent = audioInfo.name;
    
    // 设置按钮事件
    const playBtn = audioItem.querySelector('.play-btn');
    const stopBtn = audioItem.querySelector('.stop-btn');
    const loopBtn = audioItem.querySelector('.loop-btn');
    const volumeSlider = audioItem.querySelector('.volume-slider');
    
    let currentAudio = null;
    let isLooping = false;
    
    // 播放按钮
    playBtn.addEventListener('click', () => {
        if (currentAudio) {
            currentAudio.pause();
        }
        
        if (isLooping) {
            currentAudio = soundManager.playCustomAudioLoop(audioInfo.url, volumeSlider.value);
        } else {
            soundManager.playCustomAudio(audioInfo.url, volumeSlider.value);
        }
    });
    
    // 停止按钮
    stopBtn.addEventListener('click', () => {
        if (currentAudio) {
            soundManager.stopCustomAudio(currentAudio);
            currentAudio = null;
        }
    });
    
    // 循环按钮
    loopBtn.addEventListener('click', () => {
        isLooping = !isLooping;
        loopBtn.textContent = isLooping ? '单次' : '循环';
        loopBtn.style.background = isLooping ? '#dc3545' : '#ffc107';
    });
    
    // 音量控制
    volumeSlider.addEventListener('input', (e) => {
        if (currentAudio) {
            currentAudio.volume = e.target.value;
        }
    });
    
    // 显示音频项
    audioItem.style.display = 'flex';
    audioList.appendChild(audioItem);
}

document.addEventListener('DOMContentLoaded', () => {
    initializeTutorial();
    
    // 启动心率监测
    setTimeout(() => {
        heartRateMonitor.startMonitoring();
        console.log('💓 心率监测系统已启动');
    }, 2000);
    
    // 启动音频资源系统
    setTimeout(() => {
        if (window.audioResourceManager) {
            // 播放游戏开始音效
            window.audioResourceManager.playGameStartSound();
            
            // 启动主背景音乐
            window.audioResourceManager.playBackgroundMusic('main');
            console.log('🎵 音频资源系统已启动');
        } else {
            // 备用方案：使用原有背景音乐
            soundManager.playBackgroundMusic();
            console.log('🎵 背景音乐已启动');
        }
    }, 3000);
    
    // 健康总结按钮事件由HTML onclick属性处理
    // 移除重复的事件监听器以避免冲突
    
    setTimeout(() => {
        connectGestureBackend();
    }, 1000);
});

// 导出游戏实例供手势控制使用
window.gameMap = gameMap;
window.cells = cells;
window.toggleGestureMode = toggleGestureMode;
window.nextLevel = nextLevel;
window.resetGame = resetGame;
window.toggleTips = toggleTips;
window.showTutorial = showTutorial;
window.toggleBackgroundMusic = () => soundManager.toggleBackgroundMusic();

// 自定义音频控制功能
window.toggleCustomAudioPanel = toggleCustomAudioPanel;
window.playCustomAudio = (file) => soundManager.playCustomAudio(file);
window.playCustomAudioLoop = (file) => soundManager.playCustomAudioLoop(file);
window.stopCustomAudio = (audio) => soundManager.stopCustomAudio(audio);

// ====== 工具函数和错误处理 ======
class GameUtils {
    // 安全的DOM元素获取
    static getElement(id) {
        const element = document.getElementById(id);
        if (!element) {
            console.warn(`⚠️ 未找到ID为"${id}"的元素`);
        }
        return element;
    }

    // 安全的数值转换
    static safeParseInt(value, defaultValue = 0) {
        const parsed = parseInt(value);
        return isNaN(parsed) ? defaultValue : parsed;
    }

    // 延迟执行
    static delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // 随机数生成
    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // 检查两个方块是否相邻
    static areAdjacent(cell1, cell2) {
        if (!cell1 || !cell2) return false;
        const [col1, row1] = cell1.position;
        const [col2, row2] = cell2.position;
        return (Math.abs(col1 - col2) === 1 && row1 === row2) || 
               (Math.abs(row1 - row2) === 1 && col1 === col2);
    }

    // 日志记录
    static log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const prefix = {
            'info': 'ℹ️',
            'success': '✅',
            'warning': '⚠️',
            'error': '❌'
        }[type] || 'ℹ️';
        
        console.log(`${prefix} [${timestamp}] ${message}`);
    }

    // 错误处理
    static handleError(error, context = '') {
        const errorMessage = `错误${context ? ` (${context})` : ''}: ${error.message}`;
        console.error(`❌ ${errorMessage}`);
        console.error('错误堆栈:', error.stack);
        
        // 可以在这里添加用户友好的错误提示
        if (context === 'game') {
            alert(`游戏出现错误: ${error.message}`);
        }
    }
}

// ====== 游戏事件系统 ======
class GameEventSystem {
    constructor() {
        this.events = {};
    }

    // 注册事件监听器
    on(eventName, callback) {
        if (!this.events[eventName]) {
            this.events[eventName] = [];
        }
        this.events[eventName].push(callback);
    }

    // 触发事件
    emit(eventName, data) {
        if (this.events[eventName]) {
            this.events[eventName].forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    GameUtils.handleError(error, `事件处理: ${eventName}`);
                }
            });
        }
    }

    // 移除事件监听器
    off(eventName, callback) {
        if (this.events[eventName]) {
            this.events[eventName] = this.events[eventName].filter(cb => cb !== callback);
        }
    }
}

// ====== 全局事件系统实例 ======
const gameEvents = new GameEventSystem();

// ====== 心率监测系统 ======
class HeartRateMonitor {
    constructor() {
        this.heartRateFile = 'heart_rate.json';
        this.refreshInterval = 1000; // 刷新间隔（毫秒）
        this.currentHeartRate = null;
        this.heartRateHistory = [];
        this.isMonitoring = false;
        this.monitorInterval = null;
    }

    // 开始监测心率
    startMonitoring() {
        if (this.isMonitoring) return;
        
        this.isMonitoring = true;
        this.updateHeartRate();
        this.monitorInterval = setInterval(() => {
            this.updateHeartRate();
        }, this.refreshInterval);
        
        console.log('💓 心率监测已启动');
    }

    // 停止监测心率
    stopMonitoring() {
        if (!this.isMonitoring) return;
        
        this.isMonitoring = false;
        if (this.monitorInterval) {
            clearInterval(this.monitorInterval);
            this.monitorInterval = null;
        }
        
        console.log('💓 心率监测已停止');
    }

    // 更新心率数据
    async updateHeartRate() {
        try {
            const timestamp = new Date().getTime();
            const response = await fetch(`${this.heartRateFile}?t=${timestamp}`, {
                cache: 'no-cache',
                headers: {
                    'Cache-Control': 'no-cache',
                    'Pragma': 'no-cache'
                }
            });
            
            if (!response.ok) throw new Error(`HTTP ${response.status}: 无法读取心率数据`);

            const data = await response.json();
            const heartRate = data.heart_rate;
            
            // 检查心率数据有效性
            if (heartRate === undefined || heartRate === null) {
                this.updateHeartRateDisplay('连接中...', '#ffcc00');
                return;
            }
            
            // 检查心率数据是否合理（人类心率通常在30-220之间）
            if (typeof heartRate === 'number' && heartRate >= 30 && heartRate <= 220) {
                this.currentHeartRate = heartRate;
                this.heartRateHistory.push({
                    heartRate: heartRate,
                    timestamp: new Date().toISOString()
                });
                
                // 保持历史记录在合理范围内
                if (this.heartRateHistory.length > 100) {
                    this.heartRateHistory = this.heartRateHistory.slice(-100);
                }
                
                this.updateHeartRateDisplay(`${heartRate} BPM`, '#00ff00');
                this.triggerHeartBeatAnimation();
            } else {
                this.updateHeartRateDisplay(`${heartRate} BPM (异常)`, '#ff9900');
            }
        } catch (error) {
            console.error('❌ 心率数据获取失败:', error);
            this.updateHeartRateDisplay('连接失败', '#ff0000');
        }
    }

    // 更新心率显示
    updateHeartRateDisplay(text, color) {
        const heartRateText = document.getElementById('heart-rate-text');
        if (heartRateText) {
            heartRateText.textContent = `心率: ${text}`;
            heartRateText.style.color = color;
        }
    }

    // 触发心跳动画
    triggerHeartBeatAnimation() {
        const heartIcon = document.querySelector('.heart-icon');
        if (heartIcon) {
            heartIcon.style.animation = 'none';
            setTimeout(() => {
                heartIcon.style.animation = 'heartBeat 1.5s ease-in-out infinite';
            }, 10);
        }
    }

    // 获取心率统计
    getHeartRateStats() {
        if (this.heartRateHistory.length === 0) {
            return {
                current: '--',
                average: '--',
                min: '--',
                max: '--',
                trend: '--'
            };
        }

        const rates = this.heartRateHistory.map(h => h.heartRate);
        const current = this.currentHeartRate || rates[rates.length - 1];
        const average = Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
        const min = Math.min(...rates);
        const max = Math.max(...rates);
        
        // 计算趋势（最近10个数据点的变化）
        let trend = '--';
        if (rates.length >= 10) {
            const recent = rates.slice(-10);
            const firstHalf = recent.slice(0, 5);
            const secondHalf = recent.slice(5);
            const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / 5;
            const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / 5;
            
            if (secondAvg > firstAvg + 5) trend = '上升';
            else if (secondAvg < firstAvg - 5) trend = '下降';
            else trend = '稳定';
        }

        return { current, average, min, max, trend };
    }

    // 显示健康总结
    showHealthSummary() {
        const stats = this.getHeartRateStats();
        const summary = `
            <div style="text-align: center; padding: 20px;">
                <h3 style="color: #ff6b6b; margin-bottom: 20px;">💓 心率健康总结</h3>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                    <div style="background: rgba(255, 107, 107, 0.1); padding: 15px; border-radius: 8px;">
                        <div style="font-size: 14px; color: #ccc;">当前心率</div>
                        <div style="font-size: 24px; color: #00ff00; font-weight: bold;">${stats.current}</div>
                    </div>
                    <div style="background: rgba(255, 107, 107, 0.1); padding: 15px; border-radius: 8px;">
                        <div style="font-size: 14px; color: #ccc;">平均心率</div>
                        <div style="font-size: 24px; color: #ffcc00; font-weight: bold;">${stats.average}</div>
                    </div>
                    <div style="background: rgba(255, 107, 107, 0.1); padding: 15px; border-radius: 8px;">
                        <div style="font-size: 14px; color: #ccc;">最低心率</div>
                        <div style="font-size: 24px; color: #00ffff; font-weight: bold;">${stats.min}</div>
                    </div>
                    <div style="background: rgba(255, 107, 107, 0.1); padding: 15px; border-radius: 8px;">
                        <div style="font-size: 14px; color: #ccc;">最高心率</div>
                        <div style="font-size: 24px; color: #ff6666; font-weight: bold;">${stats.max}</div>
                    </div>
                </div>
                <div style="background: rgba(255, 107, 107, 0.1); padding: 15px; border-radius: 8px;">
                    <div style="font-size: 14px; color: #ccc;">心率趋势</div>
                    <div style="font-size: 20px; color: #ffcc00; font-weight: bold;">${stats.trend}</div>
                </div>
                <div style="margin-top: 20px; font-size: 12px; color: #999;">
                    监测时间: ${this.heartRateHistory.length > 0 ? 
                        new Date(this.heartRateHistory[0].timestamp).toLocaleString() : '--'} 
                    至 ${this.heartRateHistory.length > 0 ? 
                        new Date(this.heartRateHistory[this.heartRateHistory.length - 1].timestamp).toLocaleString() : '--'}
                </div>
            </div>
        `;
        
        alert(summary);
    }
}

// ====== 全局心率监测实例 ======
const heartRateMonitor = new HeartRateMonitor();

// ====== 全局健康总结函数 ======
function showHealthSummary() {
    if (window.healthSummaryManager) {
        // 优先使用LLM总结功能
        window.healthSummaryManager.showLLMSummaryPanel();
        console.log('✅ AI智能健康总结面板已显示');
    } else {
        console.warn('❌ 健康总结管理器未初始化');
        // 显示提示信息而不是调用可能显示信息框的函数
        alert('健康总结系统正在初始化中，请稍后再试');
    }
}
