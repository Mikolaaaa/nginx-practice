// Nginx Practice - Frontend JavaScript

let requestCounter = 0;

// Функция для тестирования API
async function testAPI() {
    const resultsDiv = document.getElementById('results');
    const timestamp = new Date().toLocaleTimeString();
    
    try {
        addResult(`[${timestamp}] Отправка запроса к API...`, 'info');
        
        const response = await fetch('/api/health');
        const data = await response.json();
        
        requestCounter++;
        
        if (response.ok) {
            addResult(`[${timestamp}] ✅ Успешный ответ от ${data.server_id}:`, 'success');
            addResult(`   Status: ${data.status}`, 'info');
            addResult(`   Message: ${data.message}`, 'info');
            addResult(`   Timestamp: ${data.timestamp}`, 'info');
            addResult(`   Request #${requestCounter}`, 'info');
        } else {
            addResult(`[${timestamp}] ❌ Ошибка: ${response.status}`, 'error');
        }
    } catch (error) {
        addResult(`[${timestamp}] ❌ Ошибка соединения: ${error.message}`, 'error');
    }
    
    addResult('', 'info'); // Пустая строка для разделения
}

// Функция для тестирования балансировки нагрузки
async function testLoad() {
    const resultsDiv = document.getElementById('results');
    const timestamp = new Date().toLocaleTimeString();
    const serverCounts = {};
    
    addResult(`[${timestamp}] 🔄 Запуск теста балансировки (10 запросов)...`, 'info');
    addResult('', 'info');
    
    // Выполняем 10 параллельных запросов
    const promises = [];
    for (let i = 1; i <= 10; i++) {
        promises.push(
            fetch('/api/health')
                .then(response => response.json())
                .then(data => {
                    requestCounter++;
                    const serverId = data.server_id;
                    serverCounts[serverId] = (serverCounts[serverId] || 0) + 1;
                    
                    addResult(`Запрос ${i}: ${serverId} (Request #${requestCounter})`, 'success');
                    return { requestNum: i, serverId, data };
                })
                .catch(error => {
                    addResult(`Запрос ${i}: ❌ Ошибка - ${error.message}`, 'error');
                    return { requestNum: i, error: error.message };
                })
        );
    }
    
    try {
        await Promise.all(promises);
        
        // Показываем статистику распределения
        addResult('', 'info');
        addResult('📊 Статистика распределения запросов:', 'info');
        Object.entries(serverCounts).forEach(([server, count]) => {
            const percentage = ((count / 10) * 100).toFixed(1);
            addResult(`   ${server}: ${count} запросов (${percentage}%)`, 'success');
        });
        
    } catch (error) {
        addResult(`❌ Ошибка при выполнении теста: ${error.message}`, 'error');
    }
    
    addResult('', 'info'); // Разделитель
}

// Функция для очистки результатов
function clearResults() {
    document.getElementById('results').innerHTML = '';
    requestCounter = 0;
}

// Функция для добавления результата в список
function addResult(message, type = 'info') {
    const resultsDiv = document.getElementById('results');
    const messageElement = document.createElement('div');
    messageElement.className = `request-info status-${type}`;
    messageElement.textContent = message;
    resultsDiv.appendChild(messageElement);
    
    // Автоскролл вниз
    resultsDiv.scrollTop = resultsDiv.scrollHeight;
}

// Функция для периодического тестирования (для демонстрации)
function startPeriodicTest() {
    setInterval(async () => {
        await testAPI();
    }, 5000); // Каждые 5 секунд
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    addResult('🚀 Nginx Practice Project загружен!', 'success');
    addResult('Готов к тестированию API и балансировки нагрузки.', 'info');
    addResult('', 'info');
    
    // Добавляем обработчики для горячих клавиш
    document.addEventListener('keydown', function(event) {
        if (event.ctrlKey && event.key === 't') {
            event.preventDefault();
            testAPI();
        } else if (event.ctrlKey && event.key === 'l') {
            event.preventDefault(); 
            testLoad();
        } else if (event.ctrlKey && event.key === 'c') {
            event.preventDefault();
            clearResults();
        }
    });
    
    // Показываем подсказки по горячим клавишам
    setTimeout(() => {
        addResult('💡 Горячие клавыши:', 'info');
        addResult('   Ctrl+T - Тест API', 'info');
        addResult('   Ctrl+L - Тест балансировки', 'info');
        addResult('   Ctrl+C - Очистить результаты', 'info');
        addResult('', 'info');
    }, 1000);
});

// Функция для мониторинга производительности
function monitorPerformance() {
    if ('performance' in window) {
        const perfData = performance.getEntriesByType('navigation')[0];
        const loadTime = perfData.loadEventEnd - perfData.fetchStart;
        
        addResult(`⚡ Время загрузки страницы: ${loadTime.toFixed(2)}ms`, 'info');
        
        // Мониторинг ресурсов
        const resources = performance.getEntriesByType('resource');
        const cssFiles = resources.filter(r => r.name.includes('.css'));
        const jsFiles = resources.filter(r => r.name.includes('.js'));
        
        addResult(`📦 Загружено ресурсов: CSS(${cssFiles.length}), JS(${jsFiles.length})`, 'info');
    }
}

// Запускаем мониторинг после загрузки
window.addEventListener('load', monitorPerformance);