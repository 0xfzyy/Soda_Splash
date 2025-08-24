@echo off
chcp 65001 > nul
title 启动游戏+心率检测+手势控制系统
color 0A

echo.
echo 启动游戏+心率检测+手势控制系统
echo ==========================================
echo.

:: 检查当前目录
cd /d "%~dp0"
echo 当前目录: %CD%

:: 检查必要文件
if not exist "index.html" (
    echo index.html 不存在！
    pause
    exit /b 1
)

if not exist "heart_sync.py" (
    echo heart_sync.py 不存在！
    pause
    exit /b 1
)

if not exist "gesture_control_backend.py" (
    echo gesture_control_backend.py 不存在！
    pause
    exit /b 1
)

echo 所有必要文件存在

:: 检查Python环境
python --version >nul 2>&1
if errorlevel 1 (
    echo Python未安装或不在PATH中！
    echo 请先安装Python并确保在PATH中
    pause
    exit /b 1
)

echo Python环境检查通过

:: 检查必要的Python库
echo 检查Python库...

:: 检查bleak库
python -c "import bleak" >nul 2>&1
if errorlevel 1 (
    echo bleak库未安装，正在安装...
    pip install bleak
    if errorlevel 1 (
        echo bleak库安装失败！
        echo 请手动安装：pip install bleak
        pause
        exit /b 1
    )
    echo bleak库安装成功
) else (
    echo bleak库已安装
)

:: 检查opencv库
python -c "import cv2" >nul 2>&1
if errorlevel 1 (
    echo opencv库未安装，正在安装...
    pip install opencv-python
    if errorlevel 1 (
        echo opencv库安装失败！
        echo 请手动安装：pip install opencv-python
        pause
        exit /b 1
    )
    echo opencv库安装成功
) else (
    echo opencv库已安装
)

:: 检查mediapipe库
python -c "import mediapipe" >nul 2>&1
if errorlevel 1 (
    echo mediapipe库未安装，正在安装...
    pip install mediapipe
    if errorlevel 1 (
        echo mediapipe库安装失败！
        echo 请手动安装：pip install mediapipe
        pause
        exit /b 1
    )
    echo mediapipe库安装成功
) else (
    echo mediapipe库已安装
)

:: 检查flask-socketio库
python -c "import flask_socketio" >nul 2>&1
if errorlevel 1 (
    echo flask-socketio库未安装，正在安装...
    pip install flask-socketio
    if errorlevel 1 (
        echo flask-socketio库安装失败！
        echo 请手动安装：pip install flask-socketio
        pause
        exit /b 1
    )
    echo flask-socketio库安装成功
) else (
    echo flask-socketio库已安装
)

echo 所有Python库检查完成

:: 启动本地HTTP服务器
echo 启动本地HTTP服务器...
start "游戏HTTP服务器" cmd /k "cd /d "%~dp0" & python -m http.server 8000"

:: 等待HTTP服务器启动
echo 等待HTTP服务器启动...
timeout /t 3 /nobreak >nul

:: 启动心率检测系统（优先启动）
echo 启动心率检测系统...
echo 请确保心率设备已开启并靠近电脑
echo 系统将自动扫描并连接心率设备
start "心率检测系统" cmd /k "cd /d "%~dp0" & python heart_sync.py"

:: 等待心率检测启动并找到设备
echo 等待心率检测系统启动并找到设备...
echo 请观察心率检测窗口，确认设备连接成功
echo 等待15秒让心率检测系统完成设备扫描...
timeout /t 15 /nobreak >nul

:: 检查心率数据文件是否生成
echo 检查心率检测状态...
if exist "heart_rate.json" (
    echo 心率检测系统已生成数据文件
) else (
    echo 心率检测系统可能未找到设备
    echo 请检查设备是否开启、蓝牙是否正常
    echo 继续启动其他系统...
)

:: 启动手势控制后端
echo 启动手势控制系统...
echo 请确保摄像头正常工作
start "手势控制后端" cmd /k "cd /d "%~dp0" & python gesture_control_backend.py"

:: 等待手势控制启动
echo 等待手势控制系统启动...
timeout /t 5 /nobreak >nul

:: 打开游戏页面
echo 打开游戏页面...
start http://localhost:8000/index.html

echo.
echo ==========================================
echo 完整系统启动完成！
echo.

echo 系统状态：
echo    HTTP服务器：http://localhost:8000
echo    心率检测：Python脚本运行中
echo    手势控制：Python后端运行中
echo    游戏页面：已打开
echo.

echo 使用说明：
echo    1. 心率检测：已优先启动，观察设备连接状态
echo    2. 手势控制：摄像头+手势识别系统已启动
echo    3. 游戏功能：5x4消消乐，实时心率显示
echo    4. 点击"开启手势"按钮启用手势控制
echo    5. 点击"健康总结"查看心率统计
echo.

echo 手势控制功能：
echo    掌根移动：识别手掌位置，方块高亮
echo    握拳选择：握拳确认选择，绿色边框
echo    拖动交换：握拳状态下拖动进行交换
echo    松开确认：松开拳头完成交换
echo    实时反馈：摄像头画面显示手势状态
echo.

echo 心率检测状态：
echo    系统已优先启动心率检测
echo    自动扫描并连接BLE心率设备
echo    默认搜索：HUAWEI Band HR-B70
echo    可修改heart_sync.py中的设备名称
echo    确保设备开启广播并靠近电脑
echo.

echo 游戏功能：
echo    实时心率显示（每秒更新）
echo    心率历史记录（最近100条）
echo    健康数据统计（平均值、趋势等）
echo    心跳动画效果
echo    健康总结报告
echo    手势控制游戏
echo.

echo 重要注意事项：
echo    请勿关闭任何命令行窗口
echo    心率检测已优先启动，确保设备连接成功
echo    确保摄像头正常工作（手势控制需要）
echo    检查蓝牙连接状态
echo    手势控制和心率检测同时工作
echo.

echo 故障排除：
echo    心率检测问题：检查设备连接和bleak库
echo    手势控制问题：检查摄像头和mediapipe库
echo    游戏加载问题：检查HTTP服务器状态
echo    库安装问题：手动运行pip install命令
echo.

echo 心率数据文件：
echo    文件位置：heart_rate.json
echo    包含当前心率和历史记录
echo    自动更新，无需手动操作
echo    支持数据分析和趋势查看
echo.

echo 实时显示特性：
echo    心率数值：实时BPM显示
echo    状态指示：连接状态、数据有效性
echo    颜色变化：正常(绿色)、异常(橙色)、失败(红色)
echo    心跳动画：图标随心率跳动
echo    历史趋势：上升、下降、稳定状态
echo    手势状态：实时摄像头画面反馈
echo.

echo 优化启动顺序：
echo    1. HTTP服务器（游戏文件服务）
echo    2. 心率检测系统（优先启动，确保设备连接）
echo    3. 手势控制后端（摄像头+手势识别）
echo    4. 游戏页面（浏览器自动打开）
echo    5. 系统集成（所有功能协同工作）
echo.

echo 优化建议：
echo    心率检测优先启动，确保设备连接成功
echo    将手环放在稳定位置，避免移动
echo    确保摄像头光线充足
echo    避免剧烈运动影响心率读数
echo    定期检查设备电量和连接状态
echo    保持摄像头清洁以获得更好的手势识别
echo.

echo 完整系统功能：
echo    游戏核心：5x4消消乐
echo    手势控制：掌根移动+握拳选择+拖动交换
echo    音频系统：背景音乐+音效+自定义音频
echo    心率监测：实时数据+健康分析
echo    视觉特效：金币散开+连击显示
echo    教程系统：3页详细游戏指南
echo    实时反馈：摄像头手势状态显示
echo.

echo 端口使用：
echo    HTTP服务器：8000端口
echo    手势控制：5000端口（Flask-SocketIO）
echo    心率检测：本地文件通信
echo    确保端口未被其他程序占用
echo.

echo 启动顺序优化：
echo    优先启动心率检测，确保设备连接
echo    等待设备连接成功后再启动手势控制
echo    所有系统协调工作，提供最佳体验
echo    心率数据优先显示，健康监测更可靠
echo.

pause
