// server.js
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const gameLogic = require('./game-logic');
const database = require('./database');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

//статические файлы (фронтенд в отдельной папке)
app.use(express.static(path.join(__dirname, '../frontend')));
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});
//  уникальный ID для игры
function generateGameId() {
    return 'game_' + uuidv4();
}

//Создание новой игры
app.post('/api/game', async (req, res) => {
    try {
        console.log('Создание новой игры');
        const gameId = generateGameId();
        const board = gameLogic.generateBoard(8, 8);
        const score = 0;
        
        console.log('Поле сгенерировано без начальных комбинаций');
        
        await database.saveGame(gameId, board, score);
        
        console.log(' сохранено в БД:', gameId);
        
        res.json({
            success: true,
            game: {
                id: gameId,
                board: board,
                score: score
            }
        });
    } catch (error) {
        console.error('Ошибка создания игры:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Ошибка сервера при создании игры' 
        });
    }
});

// обработка хода 
app.put('/api/game/move', async (req, res) => {
    try {
        const { gameId, from, to } = req.body;
        
        console.log('🎯 Получен ход:', { gameId, from, to });
        
        // текущее состояние игры
        const currentGame = await database.loadGame(gameId);
        if (!currentGame) {
            return res.status(404).json({
                success: false,
                message: 'Игра не найдена'
            });
        }
        
        //обработка хода
        const result = gameLogic.processMove(currentGame, from, to);
        
        if (result.success) {
            //новое состояние в БД
            await database.saveGame(gameId, result.board, result.score);
            
            console.log('Ход успешен. Новые очки:', result.score);
            
            res.json({
                success: true,
                board: result.board,
                score: result.score,
                cascades: result.cascades
            });
        } else {
            console.log('Ход не успешен:', result.message);
            res.json({
                success: false,
                message: result.message,
                board: currentGame.board,
                score: currentGame.score
            });
        }
    } catch (error) {
        console.error('Ошибка обработки хода:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера при обработке хода'
        });
    }
});


//Сброс игры
app.delete('/api/game/:gameId', async (req, res) => {
    try {
        const { gameId } = req.params;
        await database.deleteGame(gameId);
        
        res.json({
            success: true,
            message: 'Игра удалена'
        });
    } catch (error) {
        console.error('Ошибка удаления игры:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера при удалении игры'
        });
    }
});

//запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер игры запущен на http://localhost:${PORT}`);
    console.log(`Доступные эндпоинты:`);
    console.log(`   POST   /api/game - Создать новую игру`);
    console.log(`   PUT    /api/game/move - Сделать ход`);
    console.log(`   DELETE /api/game/:id - Удалить игру`);
    console.log(`\nФронтенд будет доступен по http://localhost:${PORT}`);
});