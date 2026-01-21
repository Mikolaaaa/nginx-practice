"""
FastAPI демо-приложение для тестирования nginx reverse proxy и балансировки
"""

import os
import time
from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
import uvicorn

# Создаем FastAPI приложение
app = FastAPI(
    title="Nginx Demo Backend",
    description="Демо-приложение для тестирования nginx конфигураций",
    version="1.0.0"
)

# Получаем ID сервера из переменной окружения
SERVER_ID = os.getenv("SERVER_ID", "Backend-Unknown")
START_TIME = datetime.now()

@app.get("/")
async def root():
    """Корневой endpoint"""
    return {
        "message": f"Привет от {SERVER_ID}!",
        "server_id": SERVER_ID,
        "status": "online",
        "timestamp": datetime.now().isoformat(),
        "uptime_seconds": (datetime.now() - START_TIME).total_seconds()
    }

@app.get("/health")
async def health_check():
    """Health check endpoint для мониторинга"""
    return {
        "status": "healthy",
        "server_id": SERVER_ID,
        "message": f"Сервер {SERVER_ID} работает нормально",
        "timestamp": datetime.now().isoformat(),
        "uptime_seconds": (datetime.now() - START_TIME).total_seconds(),
        "memory_info": "OK"  # В реальном проекте здесь была бы реальная информация о памяти
    }

@app.get("/server-info")
async def server_info():
    """Подробная информация о сервере"""
    return {
        "server_id": SERVER_ID,
        "start_time": START_TIME.isoformat(),
        "current_time": datetime.now().isoformat(),
        "uptime_seconds": (datetime.now() - START_TIME).total_seconds(),
        "python_version": "3.11+",
        "fastapi_version": "0.104.1",
        "environment_vars": {
            "SERVER_ID": SERVER_ID
        }
    }

@app.get("/load-test")
async def load_test():
    """Endpoint для тестирования нагрузки"""
    # Имитируем некоторую нагрузку
    import random
    processing_time = random.uniform(0.1, 0.5)  # 100-500ms
    time.sleep(processing_time)
    
    return {
        "server_id": SERVER_ID,
        "message": "Load test completed",
        "processing_time": round(processing_time, 3),
        "timestamp": datetime.now().isoformat(),
        "random_data": random.randint(1000, 9999)
    }

@app.get("/error-test")
async def error_test():
    """Endpoint для тестирования обработки ошибок"""
    import random
    
    if random.random() < 0.3:  # 30% вероятность ошибки
        raise HTTPException(status_code=500, detail=f"Случайная ошибка от {SERVER_ID}")
    
    return {
        "server_id": SERVER_ID,
        "message": "Error test passed",
        "timestamp": datetime.now().isoformat()
    }

@app.middleware("http")
async def add_server_header(request, call_next):
    """Middleware для добавления заголовка с ID сервера"""
    response = await call_next(request)
    response.headers["X-Server-ID"] = SERVER_ID
    response.headers["X-Response-Time"] = str(time.time())
    return response

if __name__ == "__main__":
    # Запуск сервера
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=False,  # В продакшне reload должен быть False
        log_level="info"
    )