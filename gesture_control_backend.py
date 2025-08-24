#!/usr/bin/env python3
"""
🎯 DelCole消消乐游戏手势控制后端
使用OpenCV + MediaPipe实现手势识别
通过WebSocket与前端游戏通信
"""

import cv2
import mediapipe as mp
import math
import time
import webbrowser
import threading
import json
from flask import Flask
from flask_socketio import SocketIO, emit

class DelColeGestureControl:
    def __init__(self):
        # MediaPipe设置
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=1,
            min_detection_confidence=0.7,
            min_tracking_confidence=0.5
        )
        self.mp_drawing = mp.solutions.drawing_utils
        self.mp_drawing_styles = mp.solutions.drawing_styles
        
        # 手势状态 - 重新设计的握拳检测系统
        self.fist_threshold = 0.15  # 增加握拳检测阈值，使检测更宽松
        self.last_fist_state = False
        self.fist_start_time = 0
        
        # 选择状态
        self.selected_position = None
        self.is_selecting = False
        
        # 拖拽状态
        self.is_dragging = False
        self.drag_start_pos = None
        self.drag_current_pos = None
        
        # 悬停状态
        self.hover_position = None
        
        # DelCole游戏参数
        self.game_cols = 5
        self.game_rows = 4
        self.game_area_ratio = 0.8
        
        # Flask服务器
        self.app = Flask(__name__)
        self.app.config['SECRET_KEY'] = 'delcole_gesture_control'
        self.socketio = SocketIO(self.app, cors_allowed_origins="*")
        self.setup_routes()
        
        print("🎮 DelCole消消乐手势控制后端启动")
        print("👋 掌根移动控制位置，握拳选择方块")
        print("💡 握拳要求：至少3个手指弯曲（Y坐标检测）")
        print("💡 操作逻辑：握拳选择 → 拖动松开交换")
        print(f"🔧 握拳检测阈值: {self.fist_threshold}")
        
    def setup_routes(self):
        @self.app.route('/')
        def index():
            return f"""
            <h1>🎮 DelCole手势控制后台服务</h1>
            <p>状态：运行中</p>
            <p>游戏尺寸：{self.game_cols}x{self.game_rows}</p>
            <p>时间：{time.strftime('%Y-%m-%d %H:%M:%S')}</p>
            <p><a href="index.html" target="_blank">🎮 打开DelCole消消乐游戏</a></p>
            <style>
                body {{ font-family: Arial; background: #333; color: #fff; padding: 20px; }}
                a {{ color: #ffd700; }}
            </style>
            """
        
        @self.socketio.on('connect')
        def handle_connect():
            print("🎮 DelCole游戏客户端已连接")
            emit('status', {
                'message': 'DelCole手势识别已连接',
                'game_size': {'cols': self.game_cols, 'rows': self.game_rows}
            })
        
        @self.socketio.on('disconnect')
        def handle_disconnect():
            print("🎮 DelCole游戏客户端已断开")
        
        @self.socketio.on('grid_size_update')
        def handle_grid_size_update(data):
            if 'cols' in data and 'rows' in data:
                self.game_cols = data['cols']
                self.game_rows = data['rows']
                print(f"🎯 游戏网格尺寸已更新: {self.game_cols}x{self.game_rows}")
                emit('grid_size_confirmed', {'cols': self.game_cols, 'rows': self.game_rows})
            elif 'size' in data:
                # 兼容旧版本
                new_size = data['size']
                self.game_cols = new_size
                self.game_rows = new_size
                print(f"🎯 游戏网格尺寸已更新: {new_size}x{new_size}")
                emit('grid_size_confirmed', {'cols': new_size, 'rows': new_size})
    
    def calculate_distance(self, point1, point2):
        """计算两点间距离"""
        return math.sqrt((point1.x - point2.x)**2 + (point1.y - point2.y)**2)
    
    def detect_fist_gesture(self, landmarks):
        """检测握拳手势 - 参考更简洁的逻辑"""
        # 获取关键点
        palm_center = landmarks[0]      # 手掌中心 (landmark 0)
        thumb_tip = landmarks[4]        # 拇指指尖
        index_tip = landmarks[8]        # 食指指尖
        middle_tip = landmarks[12]      # 中指指尖
        ring_tip = landmarks[16]        # 无名指指尖
        pinky_tip = landmarks[20]       # 小指指尖
        
        # 获取指关节位置
        index_pip = landmarks[6]        # 食指第二关节
        middle_pip = landmarks[10]      # 中指第二关节
        ring_pip = landmarks[14]        # 无名指第二关节
        pinky_pip = landmarks[18]       # 小指第二关节
        
        # 计算指尖到手掌中心的距离
        thumb_dist = self.calculate_distance(thumb_tip, palm_center)
        index_dist = self.calculate_distance(index_tip, palm_center)
        middle_dist = self.calculate_distance(middle_tip, palm_center)
        ring_dist = self.calculate_distance(ring_tip, palm_center)
        pinky_dist = self.calculate_distance(pinky_tip, palm_center)
        
        # 检测手指弯曲（通过比较指尖和指关节的Y坐标）
        # 如果指尖Y坐标大于指关节Y坐标，说明手指弯曲
        index_bent = index_tip.y > index_pip.y
        middle_bent = middle_tip.y > middle_pip.y
        ring_bent = ring_tip.y > ring_pip.y
        pinky_bent = pinky_tip.y > pinky_pip.y
        
        # 计算弯曲的手指数量
        bent_count = sum([index_bent, middle_bent, ring_bent, pinky_bent])
        
        # 握拳检测：至少3个手指弯曲
        is_fisting = bent_count >= 3
        
        # 掌根位置（使用手掌中心）
        palm_root_x = palm_center.x
        palm_root_y = palm_center.y
        
        current_time = time.time()
        
        if is_fisting and not self.last_fist_state:
            # 开始握拳 - 进入选择模式
            self.fist_start_time = current_time
            self.last_fist_state = True
            self.is_selecting = True
            
            # 选择当前位置的方块
            self.selected_position = self.convert_to_game_coords((palm_root_x, palm_root_y))
            self.drag_start_pos = self.selected_position
            print(f"✊ 握拳选择方块: {self.selected_position} (弯曲手指数: {bent_count})")
            
            return True, "select", palm_root_x, palm_root_y
            
        elif is_fisting and self.last_fist_state:
            # 持续握拳 - 检查拖拽
            if self.is_selecting:
                current_pos = self.convert_to_game_coords((palm_root_x, palm_root_y))
                
                # 检查是否开始拖拽（移动超过阈值）
                if not self.is_dragging:
                    dx = abs(current_pos[0] - self.drag_start_pos[0])
                    dy = abs(current_pos[1] - self.drag_start_pos[1])
                    
                    if dx >= 1 or dy >= 1:  # 移动至少一个方块距离
                        self.is_dragging = True
                        self.drag_current_pos = current_pos
                        print(f"🔥 开始拖拽: {self.drag_start_pos} -> {current_pos}")
                
                # 更新拖拽位置
                if self.is_dragging:
                    self.drag_current_pos = current_pos
                
                return True, "drag", palm_root_x, palm_root_y
            else:
                return True, "hold", palm_root_x, palm_root_y
                
        else:
            # 结束握拳
            if self.last_fist_state:
                self.handle_fist_end()
            self.last_fist_state = False
            return False, "none", palm_root_x, palm_root_y
    
    def handle_fist_end(self):
        """处理握拳结束 - 只有在真正拖拽时才交换"""
        if self.is_dragging and self.drag_start_pos and self.drag_current_pos:
            # 计算拖拽距离
            dx = abs(self.drag_current_pos[0] - self.drag_start_pos[0])
            dy = abs(self.drag_current_pos[1] - self.drag_start_pos[1])
            
            # 只有拖拽距离足够大时才执行交换
            if dx >= 1 or dy >= 1:
                # 确定拖拽方向
                if abs(dx) > abs(dy):
                    # 水平拖拽
                    if self.drag_current_pos[0] > self.drag_start_pos[0]:
                        direction = "右"
                        target_pos = (self.drag_start_pos[0] + 1, self.drag_start_pos[1])
                    else:
                        direction = "左"
                        target_pos = (self.drag_start_pos[0] - 1, self.drag_start_pos[1])
                else:
                    # 垂直拖拽
                    if self.drag_current_pos[1] > self.drag_start_pos[1]:
                        direction = "下"
                        target_pos = (self.drag_start_pos[0], self.drag_start_pos[1] + 1)
                    else:
                        direction = "上"
                        target_pos = (self.drag_start_pos[0], self.drag_start_pos[1] - 1)
                
                # 检查目标位置是否有效
                if (0 <= target_pos[0] < self.game_cols and 
                    0 <= target_pos[1] < self.game_rows):
                    
                    # 执行交换
                    print(f"🔄 拖拽交换: {self.drag_start_pos} -> {target_pos} ({direction})")
                    self.socketio.emit('gesture_command', {
                        'action': 'swap_cells',
                        'from_position': {'row': self.drag_start_pos[1], 'col': self.drag_start_pos[0]},
                        'to_position': {'row': target_pos[1], 'col': target_pos[0]},
                        'timestamp': time.time()
                    })
                else:
                    print(f"❌ 目标位置无效: {target_pos}")
            else:
                print(f"💡 拖拽距离不足，不执行交换")
        else:
            print(f"💡 握拳结束，未拖拽")
        
        # 重置所有状态
        self.is_selecting = False
        self.is_dragging = False
        self.selected_position = None
        self.drag_start_pos = None
        self.drag_current_pos = None
    
    def convert_to_game_coords(self, position):
        """将手势坐标转换为游戏坐标"""
        x, y = position
        
        # 计算居中游戏区域的边界
        margin = (1 - self.game_area_ratio) / 2
        game_area_start = margin
        game_area_end = 1 - margin
        
        # 检查是否在游戏区域内
        if x < game_area_start or x > game_area_end or y < game_area_start or y > game_area_end:
            # 限制在游戏区域内
            x = max(game_area_start, min(x, game_area_end))
            y = max(game_area_start, min(y, game_area_end))
        
        # 映射到游戏网格坐标
        game_x = int((x - game_area_start) / self.game_area_ratio * self.game_cols)
        game_y = int((y - game_area_start) / self.game_area_ratio * self.game_rows)
        
        # 确保坐标在有效范围内
        game_x = max(0, min(game_x, self.game_cols - 1))
        game_y = max(0, min(game_y, self.game_rows - 1))
        
        return (game_x, game_y)
    
    def is_adjacent(self, pos1, pos2):
        """检查两个位置是否相邻"""
        if not pos1 or not pos2:
            return False
        
        dx = abs(pos1[0] - pos2[0])
        dy = abs(pos1[1] - pos2[1])
        
        # 曼哈顿距离为1表示相邻
        return (dx == 1 and dy == 0) or (dx == 0 and dy == 1)
    
    def handle_palm_movement(self, palm_position):
        """处理掌根移动 - 用于位置识别和悬停"""
        current_hover = self.convert_to_game_coords(palm_position)
        
        if current_hover != self.hover_position:
            self.hover_position = current_hover
            
            # 发送悬停事件
            self.socketio.emit('gesture_command', {
                'action': 'hover_cell',
                'position': {'row': current_hover[1], 'col': current_hover[0]},
                'timestamp': time.time()
            })
    
    def clear_hover(self):
        """清除悬停状态"""
        if self.hover_position is not None:
            self.hover_position = None
            self.socketio.emit('gesture_command', {
                'action': 'clear_hover',
                'timestamp': time.time()
            })
    
    def handle_drag(self, current_position):
        """处理拖拽"""
        if not self.is_dragging:
            # 开始拖拽
            self.is_dragging = True
            self.drag_start_pos = current_position
            print(f"🔥 开始拖拽: {current_position}")
            
            # 发送选择事件
            self.socketio.emit('gesture_command', {
                'action': 'select_cell',
                'position': {'row': current_position[1], 'col': current_position[0]},
                'timestamp': time.time()
            })
        else:
            # 更新拖拽位置
            if current_position != self.selected_position:
                self.selected_position = current_position
    
    def draw_game_area(self, frame):
        """在摄像头画面上绘制游戏区域和网格"""
        height, width = frame.shape[:2]
        
        # 计算居中的游戏区域
        min_dimension = min(width, height)
        game_area_size = int(min_dimension * self.game_area_ratio)
        
        start_x = (width - game_area_size) // 2
        start_y = (height - game_area_size) // 2
        end_x = start_x + game_area_size
        end_y = start_y + game_area_size
        
        # 绘制游戏区域边框
        cv2.rectangle(frame, (start_x, start_y), (end_x, end_y), (255, 255, 255), 4)
        
        # 绘制网格
        cell_width = game_area_size // self.game_cols
        cell_height = game_area_size // self.game_rows
        
        # 绘制垂直线
        for col in range(self.game_cols + 1):
            x = start_x + col * cell_width
            cv2.line(frame, (x, start_y), (x, end_y), (200, 200, 200), 1)
        
        # 绘制水平线
        for row in range(self.game_rows + 1):
            y = start_y + row * cell_height
            cv2.line(frame, (start_x, y), (end_x, y), (200, 200, 200), 1)
        
        # 填充每个单元格
        for row in range(self.game_rows):
            for col in range(self.game_cols):
                cell_start_x = start_x + col * cell_width
                cell_start_y = start_y + row * cell_height
                cell_end_x = cell_start_x + cell_width
                cell_end_y = cell_start_y + cell_height
                
                # 单元格背景
                cv2.rectangle(frame, (cell_start_x + 1, cell_start_y + 1), 
                            (cell_end_x - 1, cell_end_y - 1), (50, 50, 50), -1)
                
                # 坐标标识
                center_x = cell_start_x + cell_width // 2
                center_y = cell_start_y + cell_height // 2
                coord_text = f"{col},{row}"
                text_size = cv2.getTextSize(coord_text, cv2.FONT_HERSHEY_SIMPLEX, 0.3, 1)[0]
                text_x = center_x - text_size[0] // 2
                text_y = center_y + text_size[1] // 2
                cv2.putText(frame, coord_text, (text_x, text_y), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.3, (150, 150, 150), 1)
        
        # 高亮悬停单元格（黄色）
        if self.hover_position:
            col, row = self.hover_position
            cell_start_x = start_x + col * cell_width
            cell_start_y = start_y + row * cell_height
            cell_end_x = cell_start_x + cell_width
            cell_end_y = cell_start_y + cell_height
            
            cv2.rectangle(frame, (cell_start_x + 2, cell_start_y + 2), 
                        (cell_end_x - 2, cell_end_y - 2), (0, 255, 255), -1)
            cv2.rectangle(frame, (cell_start_x, cell_start_y), 
                        (cell_end_x, cell_end_y), (0, 255, 255), 3)
        
        # 高亮选中单元格（绿色）
        if self.is_dragging and self.drag_start_pos:
            col, row = self.drag_start_pos
            cell_start_x = start_x + col * cell_width
            cell_start_y = start_y + row * cell_height
            cell_end_x = cell_start_x + cell_width
            cell_end_y = cell_start_y + cell_height
            
            cv2.rectangle(frame, (cell_start_x + 2, cell_start_y + 2), 
                        (cell_end_x - 2, cell_end_y - 2), (0, 255, 0), -1)
            cv2.rectangle(frame, (cell_start_x, cell_start_y), 
                        (cell_end_x, cell_end_y), (0, 255, 0), 4)
        
        # 显示游戏信息
        info_text = f"DelCole游戏区域: {self.game_cols}x{self.game_rows}"
        cv2.putText(frame, info_text, (start_x, start_y - 15), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
    
    def run_camera(self):
        """运行摄像头识别循环"""
        cap = cv2.VideoCapture(0)
        
        if not cap.isOpened():
            print("❌ 无法打开摄像头")
            return
        
        print("📹 摄像头已启动")
        print("👋 掌根移动控制位置，握拳选择方块")
        print("💡 握拳要求：至少3个手指弯曲（Y坐标检测）")
        print("💡 操作逻辑：握拳选择 → 拖动松开交换")
        
        while True:
            ret, frame = cap.read()
            if not ret:
                continue
            
            # 水平翻转
            frame = cv2.flip(frame, 1)
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # 手势识别
            results = self.hands.process(rgb_frame)
            
            if results.multi_hand_landmarks:
                for hand_landmarks in results.multi_hand_landmarks:
                    # 绘制手部骨骼
                    self.mp_drawing.draw_landmarks(
                        frame, hand_landmarks, self.mp_hands.HAND_CONNECTIONS,
                        self.mp_drawing_styles.get_default_hand_landmarks_style(),
                        self.mp_drawing_styles.get_default_hand_connections_style())
                    
                    # 获取关键点
                    landmarks = hand_landmarks.landmark
                    
                    # 计算掌根位置（手腕中心）- 改为掌根控制
                    wrist = landmarks[0]  # 手腕中心点
                    palm_root_x = wrist.x
                    palm_root_y = wrist.y
                    palm_position = (palm_root_x, palm_root_y)
                    
                    # 处理掌根移动（悬停）
                    self.handle_palm_movement(palm_position)
                    
                    # 检测握拳手势
                    is_fisting, fist_type, palm_x, palm_y = self.detect_fist_gesture(landmarks)
                    
                    # 获取握拳检测的详细信息用于显示
                    bent_count = 0
                    if is_fisting:
                        # 重新计算弯曲手指数用于显示
                        palm_center = landmarks[0]
                        index_tip = landmarks[8]
                        middle_tip = landmarks[12]
                        ring_tip = landmarks[16]
                        pinky_tip = landmarks[20]
                        
                        index_pip = landmarks[6]
                        middle_pip = landmarks[10]
                        ring_pip = landmarks[14]
                        pinky_pip = landmarks[18]
                        
                        # 检测手指弯曲（通过比较Y坐标）
                        index_bent = index_tip.y > index_pip.y
                        middle_bent = middle_tip.y > middle_pip.y
                        ring_bent = ring_tip.y > ring_pip.y
                        pinky_bent = pinky_tip.y > pinky_pip.y
                        
                        bent_count = sum([index_bent, middle_bent, ring_bent, pinky_bent])
                    
                    # 处理拖拽
                    if is_fisting and fist_type == "drag":
                        current_pos = self.convert_to_game_coords((palm_x, palm_y))
                        self.handle_drag(current_pos)
                    
                    # 显示手势状态
                    if is_fisting:
                        if fist_type == "select":
                            status_text = f"✊ 握拳选择方块"
                            color = (0, 255, 255)  # 青色表示选择
                        elif fist_type == "drag":
                            status_text = f"🔥 拖拽中..."
                            color = (0, 255, 0)  # 绿色表示拖拽
                        else:
                            status_text = f"✊ 握拳中..."
                            color = (255, 255, 0)  # 黄色表示握拳
                        
                        cv2.putText(frame, status_text, (10, 40), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 1.0, color, 3)
                        
                        # 显示掌根位置
                        pos_text = f"掌根: ({palm_x:.3f}, {palm_y:.3f})"
                        cv2.putText(frame, pos_text, (10, 80), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
                        
                        # 显示选择状态
                        if self.selected_position:
                            pos_text = f"🎯 已选择: ({self.selected_position[0]}, {self.selected_position[1]})"
                            cv2.putText(frame, pos_text, (10, 120), 
                                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 100, 0), 2)
                        
                        # 显示拖拽状态
                        if self.is_dragging and self.drag_current_pos:
                            drag_text = f"🔥 拖拽到: ({self.drag_current_pos[0]}, {self.drag_current_pos[1]})"
                            cv2.putText(frame, drag_text, (10, 160), 
                                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
                        
                        # 显示操作提示
                        if fist_type == "select":
                            cv2.putText(frame, "💡 握拳选择方块成功", (10, 200), 
                                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
                        elif fist_type == "drag":
                            cv2.putText(frame, "💡 松开握拳完成交换", (10, 200), 
                                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
                        else:
                            cv2.putText(frame, "💡 保持握拳状态", (10, 200), 
                                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 0), 2)
                        
                        # 显示握拳检测信息
                        cv2.putText(frame, f"💡 握拳检测: {bent_count}/5 手指弯曲", (10, 220), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 0.5, (200, 200, 200), 1)
                    else:
                        # 显示握拳检测状态
                        cv2.putText(frame, "👆 掌根移动控制位置，握拳选择", (10, 40), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 0.8, (150, 150, 150), 2)
                        
                        # 显示手指弯曲状态提示
                        cv2.putText(frame, "💡 提示: 至少4个手指弯曲即可握拳", (10, 80), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200, 200, 200), 2)
                        cv2.putText(frame, "💡 握拳选择后拖拽进行交换", (10, 110), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (200, 200, 200), 2)
                    
                    # 显示悬停位置
                    if self.hover_position:
                        hover_text = f"👍 悬停: ({self.hover_position[0]}, {self.hover_position[1]})"
                        cv2.putText(frame, hover_text, (10, 260), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 0), 2)
                    
                    # 在掌根位置绘制指示点
                    palm_pixel_x = int(palm_root_x * frame.shape[1])
                    palm_pixel_y = int(palm_root_y * frame.shape[0])
                    cv2.circle(frame, (palm_pixel_x, palm_pixel_y), 8, (0, 255, 255), -1)
                    cv2.circle(frame, (palm_pixel_x, palm_pixel_y), 12, (255, 255, 255), 2)
            else:
                # 没有手时清除悬停
                self.clear_hover()
            
            # 绘制游戏区域
            self.draw_game_area(frame)
            
            # 显示指令
            cv2.putText(frame, 'DelCole手势控制 - 掌根移动+握拳选择+拖拽交换 - 按Q退出', 
                       (10, frame.shape[0] - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
            
            cv2.imshow('DelCole Gesture Control', frame)
            
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
        
        cap.release()
        cv2.destroyAllWindows()
    
    def run_server(self):
        """运行Flask WebSocket服务器"""
        print("🌐 启动Flask服务器: http://localhost:5000")
        self.socketio.run(self.app, host='0.0.0.0', port=5000, debug=False)
    
    def run(self):
        """主运行方法"""
        # 后台启动服务器
        server_thread = threading.Thread(target=self.run_server)
        server_thread.daemon = True
        server_thread.start()
        
        time.sleep(2)
        
        # 自动打开游戏
        try:
            webbrowser.open('index.html')
            print("🎮 DelCole消消乐游戏已在浏览器中打开")
        except:
            print("⚠️ 无法自动打开游戏，请手动打开 index.html")
        
        # 运行摄像头
        self.run_camera()

if __name__ == "__main__":
    print("🎮 启动DelCole消消乐手势控制后端...")
    controller = DelColeGestureControl()
    controller.run()
