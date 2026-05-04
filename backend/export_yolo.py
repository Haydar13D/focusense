from ultralytics import YOLO
import shutil
import os

# Load a pretrained YOLOv8n model
model = YOLO('yolov8n.pt')

# Export the model to ONNX format
path = model.export(format='onnx', imgsz=640)

# Move the exported model to the frontend/public directory
target_path = '../frontend/public/yolov8n.onnx'

# Ensure the target directory exists
os.makedirs(os.path.dirname(target_path), exist_ok=True)

# Copy to frontend public
shutil.copy(path, target_path)

print(f"Model exported and copied to {target_path}")
