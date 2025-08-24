import json
import asyncio
import os
from datetime import datetime
from bleak import BleakClient, BleakScanner

# 心率服务 & 特征 UUID (标准 GATT)
HEART_RATE_SERVICE = "0000180d-0000-1000-8000-00805f9b34fb"
HEART_RATE_MEASUREMENT = "00002a37-0000-1000-8000-00805f9b34fb"

# 心率数据文件路径
HEART_RATE_FILE = "heart_rate.json"
MAX_HISTORY_ITEMS = 60  # 保留最新60条历史记录

def write_heart_rate_to_file(heart_rate):
    """将心率数据写入 JSON 文件，包含历史数据"""
    timestamp = datetime.now().isoformat()
    
    # 读取现有数据
    current_data = {"heart_rate": heart_rate, "history": []}
    if os.path.exists(HEART_RATE_FILE):
        try:
            with open(HEART_RATE_FILE, "r", encoding="utf-8") as f:
                current_data = json.load(f)
                # 确保历史数据字段存在
                if "history" not in current_data:
                    current_data["history"] = []
        except (json.JSONDecodeError, IOError):
            # 文件损坏或不存在，使用默认数据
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

async def heart_rate_handler(sender, data: bytearray):
    """解析心率数据"""
    if len(data) > 1:
        hr_value = data[1]
        print(f"❤️ Heart Rate: {hr_value} BPM")
        write_heart_rate_to_file(hr_value)

async def main():
    while True:
        try:
            print("🔍 扫描设备中...")
            devices = await BleakScanner.discover(timeout=8.0)

            band = None
            for d in devices:
                if d.name and "HUAWEI Band HR-B70" in d.name:  # 根据名字匹配
                    band = d
                    break

            if not band:
                print("❌ 没找到 HUAWEI Band HR-B70，请确认设备已开启广播并靠近电脑。")
                await asyncio.sleep(5)  # 等待后重试
                continue

            print(f"✅ 找到设备: {band.name} [{band.address}]")

            async with BleakClient(band.address) as client:
                print("🔗 已连接到手环")

                # 启用心率通知
                try:
                    await client.start_notify(HEART_RATE_MEASUREMENT, heart_rate_handler)
                    print("⏳ 正在接收心率数据...(Ctrl+C退出)")
                    while True:
                        await asyncio.sleep(1)
                except Exception as e:
                    print(f"⚠️ 订阅心率失败: {e}")
                    print("👉 尝试重新连接...")
        except Exception as e:
            print(f"⚠️ 连接失败: {e}")
            print("👉 尝试重新扫描设备...")
        await asyncio.sleep(5)  # 等待后重试

if __name__ == "__main__":
    asyncio.run(main())