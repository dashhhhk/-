//новое игровое поле БЕЗ начальных комбинаций
function generateBoard(width = 8, height = 8) {
    let board; // переменная для игрового поля
    let attempts = 0; // счетчик попыток
    
    do {
        board = []; // создаем пустой массив для поля
        for (let row = 0; row < height; row++) { // для каждой строки
            const boardRow = []; // создаем массив для строки
            for (let col = 0; col < width; col++) { // для каждой колонки
                // добавляем случайное число от 1 до 5 (5 типов котов)
                boardRow.push(Math.floor(Math.random() * 5) + 1);
            }
            board.push(boardRow); // добавляем строку в поле
        }
        attempts++; // увеличиваем счетчик попыток
    } while (findMatches(board).length > 0 && attempts < 100);
    // повторяем пока есть начальные комбинации И меньше 100 попыток

    return board; // возвращаем поле без начальных комбинаций
}
//являются ли две клетки соседями
function isValidMove(board, from, to) {
    // Деструктуризация: достаем координаты из объектов from и to
    const { row: fromRow, col: fromCol } = from;
    const { row: toRow, col: toCol } = to;
    
    // Проверка: координаты в пределах поля?
    if (fromRow < 0 || fromRow >= board.length || 
        fromCol < 0 || fromCol >= board[0].length ||
        toRow < 0 || toRow >= board.length || 
        toCol < 0 || toCol >= board[0].length) {
        return false; // если вне поля - ход невалиден
    }
    
    // Вычисляем разницу в координатах
    const rowDiff = Math.abs(fromRow - toRow); // разница по строкам
    const colDiff = Math.abs(fromCol - toCol); // разница по колонкам
    
    // Ход валиден если разница = 1 по одной оси и 0 по другой
    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
}

function swapTiles(board, from, to) {
    // Создаем глубокую копию доски (чтобы не менять оригинал)
    const newBoard = JSON.parse(JSON.stringify(board));
    
    //обмен значениями через временную переменную
    const temp = newBoard[from.row][from.col];
    newBoard[from.row][from.col] = newBoard[to.row][to.col];
    newBoard[to.row][to.col] = temp;
    
    return newBoard; // возвращаем новую доску
}

// совпадения (3+ в ряд)
function findMatches(board) {
    const matches = new Set(); // Используем Set чтобы избежать дубликатов
    const width = board[0].length;
    const height = board.length;
    
    //горизонтальные совпадения
    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width - 2; col++) {
            const tile = board[row][col];
            if (tile !== 0 && 
                tile === board[row][col + 1] && 
                tile === board[row][col + 2]) {
                
              
                let matchLength = 3;
                while (col + matchLength < width && board[row][col + matchLength] === tile) {
                    matchLength++;
                }
                
            
                for (let i = 0; i < matchLength; i++) {
                    matches.add(`${row},${col + i}`);
                }
            }
        }
    }
    
    //вертикальные совпадения
    for (let col = 0; col < width; col++) {
        for (let row = 0; row < height - 2; row++) {
            const tile = board[row][col];
            if (tile !== 0 && 
                tile === board[row + 1][col] && 
                tile === board[row + 2][col]) {
                
                let matchLength = 3;
                while (row + matchLength < height && board[row + matchLength][col] === tile) {
                    matchLength++;
                }
                
                for (let i = 0; i < matchLength; i++) {
                    matches.add(`${row + i},${col}`);
                }
            }
        }
    }
    
    //Set обратно в массив объектов
    const uniqueMatches = [];
    for (const match of matches) {
        const [row, col] = match.split(',').map(Number);
        uniqueMatches.push({ row, col });
    }
    
    return uniqueMatches;
}

//очки за комбинации
function calculateScore(matches) {
    return matches.length * 10;
}


function removeMatchesAndGravity(board, matches) {
    let newBoard = JSON.parse(JSON.stringify(board));
    
    //  совпадающие фишки как пустые (0)
    for (const match of matches) {
        newBoard[match.row][match.col] = 0;
    }
    
    // фишки падают вниз
    const width = newBoard[0].length;
    const height = newBoard.length;
    
    for (let col = 0; col < width; col++) {
        ///все непустые фишки в столбце снизу вверх
        const columnTiles = [];
        for (let row = height - 1; row >= 0; row--) {
            if (newBoard[row][col] !== 0) {
                columnTiles.push(newBoard[row][col]);
            }
        }
        
        //столбец снизу с непустыми фишками, сверху с новыми
        for (let row = height - 1; row >= 0; row--) {
            if (columnTiles.length > 0) {
                newBoard[row][col] = columnTiles.shift();
            } else {
                // Вверху делаем новые случайные фишки
                newBoard[row][col] = Math.floor(Math.random() * 5) + 1;
            }
        }
    }
    
    return newBoard;
}
// Обработка хода
function processMove(gameState, from, to) {
    console.log('🎯 Обработка хода:', { from, to });
    
    // Проверяем, что ход возможен
    if (!areCellsNeighbors(from, to)) {
        return { 
            success: false, 
            message: 'Можно менять только соседние фишки' 
        };
    }
    
    // Проверяем координаты
    if (!areCoordinatesValid(gameState.board, from) || 
        !areCoordinatesValid(gameState.board, to)) {
        return { 
            success: false, 
            message: 'Координаты вне игрового поля' 
        };
    }
    
    // Пробуем поменять местами
    let tempBoard = swapTiles(gameState.board, from, to);
    
    // Создает ли это обмен комбинации
    let matches = findMatches(tempBoard);
    
    console.log('Найдено начальных комбинаций:', matches.length);
    
    // Если комбинаций нет - отменяем ход
    if (matches.length === 0) {
        return { 
            success: false, 
            message: 'Этот ход не создает комбинаций' 
        };
    }
    
    // Начинаем каскад
    let currentBoard = tempBoard;
    let totalScore = gameState.score;
    let cascadeCount = 0;
    let allMatches = [];
    let cascadeDetails = [];
    
    do {
        // Находим все совпадения на текущем поле
        matches = findMatches(currentBoard);
        
        if (matches.length === 0) break;
        
        // Добавляем к общим совпадениям
        allMatches = [...allMatches, ...matches];
        
        // Вычисляем очки за этот каскад
        const cascadeScore = calculateScore(matches);
        totalScore += cascadeScore;
        
        // Запоминаем детали каскада
        cascadeDetails.push({
            step: cascadeCount + 1,
            matches: [...matches],
            score: cascadeScore,
            boardBefore: JSON.parse(JSON.stringify(currentBoard))
        });
        
        // Удаляем совпадения и применяем гравитацию
        currentBoard = removeMatchesAndGravity(currentBoard, matches);
        
        cascadeCount++;
        console.log(`Каскад ${cascadeCount}: удалено ${matches.length} фишек, +${cascadeScore} очков`);
        
    } while (cascadeCount < 10); // Защита от бесконечного цикла
    
    console.log(`Итого: ${cascadeCount} каскадов, удалено ${allMatches.length} фишек, всего очков: ${totalScore}`);
    
    return {
        success: true,
        board: currentBoard,
        score: totalScore,
        matchesRemoved: allMatches.length,
        cascades: cascadeCount,
        cascadeDetails: cascadeDetails,
        message: `Удалено ${allMatches.length} фишек в ${cascadeCount} каскадах! +${totalScore - gameState.score} очков`
    };
}
function areCellsNeighbors(cell1, cell2) {
    const rowDiff = Math.abs(cell1.row - cell2.row);
    const colDiff = Math.abs(cell1.col - cell2.col);
    
    // Клетки соседние если разница только в одной координате = 1
    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
}
function removeMatchesAndGravity(board, matches) {
    console.log('🔧 Начало removeMatchesAndGravity');
    console.log('Входные данные:');
    console.log('Доска:', board);
    console.log('Совпадения для удаления:', matches);
    
    // Создаем ГЛУБОКУЮ копию доски
    let newBoard = [];
    for (let i = 0; i < board.length; i++) {
        newBoard[i] = [...board[i]];
    }
    
    const width = newBoard[0].length;
    const height = newBoard.length;
    
    // Шаг 1: Помечаем только УДАЛЯЕМЫЕ фишки (не все нули!)
    // Сначала создаем карту для быстрого поиска
    const matchMap = {};
    for (const match of matches) {
        const key = `${match.row},${match.col}`;
        matchMap[key] = true;
    }
    
    console.log('Карта совпадений для удаления:');
    console.log(matchMap);
    
    // Шаг 2: Удаляем ТОЛЬКО совпавшие фишки
    for (const match of matches) {
        // Проверяем, что координаты валидны
        if (match.row >= 0 && match.row < height && 
            match.col >= 0 && match.col < width) {
            newBoard[match.row][match.col] = 0; // Помечаем как пустое
        }
    }
    
    console.log('Доска после удаления СОВПАВШИХ фишек:');
    console.log(newBoard.map(row => row.join(' ')).join('\n'));
    
    // Шаг 3: Применяем гравитацию КАЖДЫЙ СТОЛБЕЦ ОТДЕЛЬНО
    for (let col = 0; col < width; col++) {
        // Собираем ВСЕ фишки в этом столбце сверху вниз
        const columnValues = [];
        for (let row = 0; row < height; row++) {
            columnValues.push(newBoard[row][col]);
        }
        
        console.log(`Столбец ${col} до гравитации:`, columnValues);
        
        // Фильтруем пустые ячейки (нули) - они "всплывают" наверх
        const nonEmpty = columnValues.filter(value => value !== 0);
        console.log(`Непустые в столбце ${col}:`, nonEmpty);
        
        // Создаем новый столбец: сначала пустые, потом фишки
        const newColumn = [];
        // Добавляем пустые сверху
        for (let i = 0; i < height - nonEmpty.length; i++) {
            newColumn.push(0);
        }
        // Добавляем существующие фишки
        newColumn.push(...nonEmpty);
        
        console.log(`Столбец ${col} после гравитации:`, newColumn);
        
        // Заполняем пустые сверху НОВЫМИ случайными фишками
        for (let row = 0; row < height; row++) {
            if (newColumn[row] === 0) {
                newColumn[row] = Math.floor(Math.random() * 5) + 1;
            }
            newBoard[row][col] = newColumn[row];
        }
        
        console.log(`Столбец ${col} после добавления новых:`, newColumn);
    }
    
    console.log('Итоговая доска после гравитации:');
    console.log(newBoard.map(row => row.join(' ')).join('\n'));
    
    // ВАЖНО: Проверяем, что мы не испортили другие фишки
    let changedCells = 0;
    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            // Если это НЕ удаляемая фишка, она должна остаться прежней
            const key = `${row},${col}`;
            if (!matchMap[key] && board[row][col] !== 0) {
                if (newBoard[row][col] !== board[row][col]) {
                    console.error(`ОШИБКА: Фишка [${row},${col}] изменилась с ${board[row][col]} на ${newBoard[row][col]}`);
                    changedCells++;
                }
            }
        }
    }
    
    if (changedCells > 0) {
        console.error(`Найдено ${changedCells} неверно измененных фишек!`);
    }
    
    return newBoard;
}
function areCoordinatesValid(board, cell) {
    return cell.row >= 0 && 
           cell.row < board.length && 
           cell.col >= 0 && 
           cell.col < board[0].length;
}
module.exports = {
    generateBoard,
    isValidMove,
    swapTiles,
    findMatches,
    calculateScore,
    removeMatchesAndGravity,
    processMove
};