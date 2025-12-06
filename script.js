const BASE_URL = 'http://localhost:3000/api';

let gameId = null;
let score = 0;
let selectedCell = null;
let gameBoard = [];
let serverAvailable = false;

// Инициализация игры
async function initGame() {
    console.log('Инициализация игры...');
    
    try {
        // Проверяем доступность сервера
        const testResponse = await fetch(`${BASE_URL}/game`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await testResponse.json();
        console.log('Ответ сервера:', data);
        
        if (data.success) {
            serverAvailable = true;
            gameId = data.game.id;
            gameBoard = data.game.board;
            score = data.game.score;
            console.log('Игра создана на сервере. ID:', gameId);
        }
    } catch (error) {
        console.warn('Сервер недоступен, используем локальную логику:', error);
        serverAvailable = false;
        // Создаем локальное поле
        createLocalBoard();
    }
    
    // В любом случае рисуем поле
    renderBoard();
    updateScore();
}

// Создание локального поля
function createLocalBoard() {
    console.log('Создание локального поля...');
    gameBoard = [];
    for (let row = 0; row < 8; row++) {
        gameBoard[row] = [];
        for (let col = 0; col < 8; col++) {
            gameBoard[row][col] = Math.floor(Math.random() * 5) + 1;
        }
    }
    score = 0;
}

// Отрисовка поля
function renderBoard() {
    console.log('Отрисовка поля...', gameBoard);
    const board = document.getElementById('gameBoard');
    
    if (!board) {
        console.error('Элемент #gameBoard не найден!');
        return;
    }
    
    board.innerHTML = '';

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            // Создаем изображение кота
            const catImg = document.createElement('img');
            catImg.className = 'cat';
            catImg.src = `image/cat${gameBoard[row][col]}.svg`;
            catImg.alt = `Кот ${gameBoard[row][col]}`;
            
            cell.appendChild(catImg);
            cell.addEventListener('click', handleCellClick);
            
            board.appendChild(cell);
        }
    }
}

// Обновление счета
function updateScore() {
    const scoreElement = document.getElementById('score');
    if (scoreElement) {
        scoreElement.textContent = score;
    }
}

// Обработчик клика по клетке
async function handleCellClick(event) {
    console.log('Клик по клетке');
    const cell = event.currentTarget;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);

    if (!selectedCell) {
        selectedCell = { row, col, element: cell };
        cell.classList.add('selected');
        return;
    }

    if (selectedCell.row === row && selectedCell.col === col) {
        selectedCell.element.classList.remove('selected');
        selectedCell = null;
        return;
    }

    const isNeighbor = 
        (Math.abs(selectedCell.row - row) === 1 && selectedCell.col === col) ||
        (Math.abs(selectedCell.col - col) === 1 && selectedCell.row === row);

    if (isNeighbor) {
        if (serverAvailable) {
            await makeMove(selectedCell.row, selectedCell.col, row, col);
        } else {
            // Локальная логика
            swapCats(selectedCell.row, selectedCell.col, row, col);
        }
        
        selectedCell.element.classList.remove('selected');
        selectedCell = null;
    } else {
        selectedCell.element.classList.remove('selected');
        selectedCell = { row, col, element: cell };
        cell.classList.add('selected');
    }
}

// Отправка хода на сервер
async function makeMove(fromRow, fromCol, toRow, toCol) {
    try {
        const response = await fetch(`${BASE_URL}/game/move`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                gameId: gameId,
                from: { row: fromRow, col: fromCol },
                to: { row: toRow, col: toCol }
            })
        });
        
        const data = await response.json();
        console.log('Ответ на ход:', data);
        
        if (data.success) {
            gameBoard = data.board;
            score = data.score;
            
            renderBoard();
            updateScore();
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Ошибка при отправке хода:', error);
        serverAvailable = false;
        // Возвращаемся к локальной логике
        swapCats(fromRow, fromCol, toRow, toCol);
    }
}

// Локальный обмен фишками
function swapCats(row1, col1, row2, col2) {
    const temp = gameBoard[row1][col1];
    gameBoard[row1][col1] = gameBoard[row2][col2];
    gameBoard[row2][col2] = temp;

    renderBoard();
    // Простая проверка совпадений
    checkLocalMatches();
}

// Простая локальная проверка совпадений
function checkLocalMatches() {
    // Увеличиваем счет за каждый ход
    score += 10;
    updateScore();
}

// Запуск игры при загрузке страницы
document.addEventListener('DOMContentLoaded', initGame);