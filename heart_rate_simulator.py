#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
心率数据模拟器
用于测试游戏中的心率显示功能
"""

import json
import time
import random
import os
from datetime import datetime

# 心率数据文件路径
HEART_RATE_FILE = "heart_rate.json"
MAX_HISTORY_ITEMS = 60

def generate_realistic_heart_rate():
    """生成真实的心率数据"""
    # 基础心率范围（静息状态）
    base_heart_rate = random.randint(60, 100)
    
    # 添加随机波动
    variation = random.randint(-5, 5)
    
    # 模拟运动状态（偶尔出现）
    if random.random() < 0.1:  # 10%概率
        variation += random.randint(10, 30)
    
    # 模拟压力状态（偶尔出现）
    if random.random() < 0.05:  # 5%概率
        variation += random.randint(15, 25)
    
    # 确保心率在合理范围内
    heart_rate = max(50, min(180, base_heart_rate + variation))
    
    return heart_rate

def write_heart_rate_to_file(heart_rate):
    """将心率数据写入JSON文件"""
    timestamp = datetime.now().isoformat()
    
    # 读取现有数据
    current_data = {"heart_rate": heart_rate, "history": []}
    if os.path.exists(HEART_RATE_FILE):
        try:
            with open(HEART_RATE_FILE, "r", encoding="utf-8") as f:
                current_data = json.load(f)
                if "history" not in current_data:
                    current_data["history"] = []
        except (json.JSONDecodeError, IOError):
            current_data = {"heart_rate": heart_rate, "history": []}
    
    # 更新当前心率
    current_data["heart_rate"] = heart_rate
    
    # 添加到历史记录
    history_item = {
        "heart_rate": heart_rate,
        "timestamp": timestamp
    }
    current_data["history"].append(history_item)
    
    # 保持最新60条记录
    if len(current_data["history"]) > MAX_HISTORY_ITEMS:
        current_data["history"] = current_data["history"][-MAX_HISTORY_ITEMS:]
    
    # 写入文件
    with open(HEART_RATE_FILE, "w", encoding="utf-8") as f:
        json.dump(current_data, f, ensure_ascii=False, indent=2)

def simulate_heart_rate():
    """模拟心率数据生成"""
    print("💓 心率数据模拟器已启动")
    print("📁 数据将保存到:", HEART_RATE_FILE)
    print("⏱️  更新频率: 每秒1次")
    print("🎯 心率范围: 50-180 BPM")
    print("🔄 按 Ctrl+C 停止模拟")
    print("=" * 50)
    
    try:
        while True:
            # 生成心率数据
            heart_rate = generate_realistic_heart_rate()
            
            # 写入文件
            write_heart_rate_to_file(heart_rate)
            
            # 显示状态
            timestamp = datetime.now().strftime("%H:%M:%S")
            print(f"[{timestamp}] ❤️  心率: {heart_rate:3d} BPM")
            
            # 等待1秒
            time.sleep(1)
            
    except KeyboardInterrupt:
        print("\n🛑 心率模拟已停止")
        print("💾 数据已保存到:", HEART_RATE_FILE)

def create_sample_data():
    """创建示例心率数据文件"""
    print("📊 创建示例心率数据...")
    
    # 生成一些历史数据
    sample_data = {
        "heart_rate": 75,
        "history": []
    }
    
    # 生成过去60分钟的数据
    for i in range(60):
        timestamp = datetime.now().timestamp() - (60 - i) * 60
        dt = datetime.fromtimestamp(timestamp)
        
        # 生成合理的心率数据
        if i < 20:  # 前20分钟：静息状态
            hr = random.randint(65, 85)
        elif i < 40:  # 中间20分钟：轻度活动
            hr = random.randint(80, 110)
        else:  # 后20分钟：恢复状态
            hr = random.randint(70, 90)
        
        sample_data["history"].append({
            "heart_rate": hr,
            "timestamp": dt.isoformat()
        })
    
    # 写入文件
    with open(HEART_RATE_FILE, "w", encoding="utf-8") as f:
        json.dump(sample_data, f, ensure_ascii=False, indent=2)
    
    print("✅ 示例数据创建完成")
    print(f"📁 文件位置: {HEART_RATE_FILE}")
    print(f"📊 数据条数: {len(sample_data['history'])}")

if __name__ == "__main__":
    print("🎮 心率数据模拟器")
    print("=" * 50)
    print("1. 实时模拟心率数据")
    print("2. 创建示例数据文件")
    print("=" * 50)
    
    choice = input("请选择功能 (1/2): ").strip()
    
    if choice == "1":
        simulate_heart_rate()
    elif choice == "2":
        create_sample_data()
    else:
        print("❌ 无效选择，默认启动实时模拟")
        simulate_heart_rate()
