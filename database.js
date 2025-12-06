const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Путь к файлу базы данных
const DB_PATH = path.join(__dirname, 'game.db');

// Создаем подключение к базе данных
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Ошибка подключения к БД:', err.message);
    } else {
        console.log('Подключение к SQLite базе данных установлено');
        initializeDatabase();
    }
});

// Инициализация базы данных (создание таблиц)
function initializeDatabase() {
    db.run(`
        CREATE TABLE IF NOT EXISTS games (
            id TEXT PRIMARY KEY,
            board TEXT NOT NULL,
            score INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Ошибка создания таблицы:', err);
        } else {
            console.log('Таблица games готова к работе');
        }
    });
}

// Сохраняем игру в базу данных
function saveGame(gameId, board, score) {
    return new Promise((resolve, reject) => {
        const boardJson = JSON.stringify(board);
        
        db.run(`
            INSERT OR REPLACE INTO games (id, board, score, updated_at)
            VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        `, [gameId, boardJson, score], function(err) {
            if (err) {
                reject(err);
            } else {
                resolve(this.lastID);
            }
        });
    });
}

// Загружаем игру из базы данных
function loadGame(gameId) {
    return new Promise((resolve, reject) => {
        db.get(`
            SELECT id, board, score 
            FROM games 
            WHERE id = ?
        `, [gameId], (err, row) => {
            if (err) {
                reject(err);
            } else if (row) {
                // Преобразуем JSON строку обратно в массив
                resolve({
                    id: row.id,
                    board: JSON.parse(row.board),
                    score: row.score
                });
            } else {
                resolve(null); // Игра не найдена
            }
        });
    });
}

// Удаляем игру (для сброса прогресса)
function deleteGame(gameId) {
    return new Promise((resolve, reject) => {
        db.run(`DELETE FROM games WHERE id = ?`, [gameId], function(err) {
            if (err) {
                reject(err);
            } else {
                resolve(this.changes);
            }
        });
    });
}

// Закрываем подключение к БД при завершении приложения
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Подключение к БД закрыто');
        process.exit(0);
    });
});

// ЭКСПОРТ функций
module.exports = {
    saveGame,
    loadGame,    // ← ЭТА ФУНКЦИЯ ДОЛЖНА БЫТЬ ОПРЕДЕЛЕНА ВЫШЕ
    deleteGame
};