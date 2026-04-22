
## Приложение для общения с нейросетью GigaChat

##  _Функции

- Чат с GigaChat API
- Markdown-форматирование
- Подсветка синтаксиса кода
- Streaming ответов
- Копирование ответа в буфер обмена
- Остановка генерации
- Боковая панель (со списком чатов)
- Создание/удаление/переименование чатов, поиск по чатам
- Автосохранение в localStorage

##  Установка / запуск

1. Клонируйте репозиторий

    git clone https://github.com/ВАШ_USERNAME/gigachat-client.git

    cd gigachat-client


2. Установите зависимости:
  
   npm install


3. Создайте файл .env в корне проекта и добавьте в него:
   REACT_APP_AUTH_KEY=ваш_authorization_key_из_Sber_Studio


4. Запустите проект:

   npm start_____Запуск в режиме разработки

   (После запуска откроется браузер с адресом: http://localhost:3000)
   npm run build__Сборка для production

   npm test______Запуск тестов


    Нажмите Y при запросе "Something is already running on port 3000"
5. Отстановка проекта

   ctrl+c