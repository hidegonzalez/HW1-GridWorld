const btnGenerate = document.getElementById('btn-generate');
const btnEvaluate = document.getElementById('btn-evaluate');
const btnValueIter = document.getElementById('btn-value-iteration');
const gridSizeInput = document.getElementById('grid-size');
const gridContainer = document.getElementById('grid-container');
const statusMsg = document.getElementById('status-msg');
const resultsWrapper = document.getElementById('results-wrapper');
const gridValue = document.getElementById('grid-value');
const gridPolicy = document.getElementById('grid-policy');

let n = 5;
let state = 'waiting'; // waiting, select-start, select-end, select-obstacles, ready
let startCell = null;
let endCell = null;
let obstacles = [];
let maxObstacles = 0;

btnGenerate.addEventListener('click', () => {
    n = parseInt(gridSizeInput.value);
    if (n < 5 || n > 9) {
        alert('Grid size must be between 5 and 9.');
        return;
    }

    // Reset state
    startCell = null;
    endCell = null;
    obstacles = [];
    maxObstacles = n - 2;
    state = 'select-start';
    btnEvaluate.disabled = true;
    btnValueIter.disabled = true;
    statusMsg.innerText = 'Click on a cell to set the Start position (Green).';

    // Reset layout visibility
    resultsWrapper.style.display = 'none';
    gridContainer.style.display = 'inline-grid';

    // Create grid
    gridContainer.style.gridTemplateColumns = `repeat(${n}, 65px)`;
    gridContainer.innerHTML = '';

    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.r = r;
            cell.dataset.c = c;
            cell.addEventListener('click', () => handleCellClick(r, c, cell));
            gridContainer.appendChild(cell);
        }
    }
});

function handleCellClick(r, c, cellElem) {
    if (state === 'ready') return;

    // Check if already selected
    if (cellElem.classList.contains('start') || cellElem.classList.contains('end') || cellElem.classList.contains('obstacle')) {
        return;
    }

    if (state === 'select-start') {
        startCell = [r, c];
        cellElem.classList.add('start');
        state = 'select-end';
        statusMsg.innerText = 'Click on another cell to set the End position (Red).';
    }
    else if (state === 'select-end') {
        endCell = [r, c];
        cellElem.classList.add('end');
        state = 'select-obstacles';
        statusMsg.innerText = `Click on cells to set Obstacles (Gray). Remaining: ${maxObstacles}`;
    }
    else if (state === 'select-obstacles') {
        obstacles.push([r, c]);
        cellElem.classList.add('obstacle');
        maxObstacles--;

        if (maxObstacles > 0) {
            statusMsg.innerText = `Click on cells to set Obstacles (Gray). Remaining: ${maxObstacles}`;
        } else {
            state = 'ready';
            statusMsg.innerText = 'Grid setup complete. Select an RL algorithm to run.';
            btnEvaluate.disabled = false;
            btnValueIter.disabled = false;
        }
    }
}

async function runAlgorithm(endpoint) {
    btnEvaluate.disabled = true;
    btnValueIter.disabled = true;
    statusMsg.innerText = 'Computing...';

    const payload = {
        n: n,
        start: startCell,
        end: endCell,
        obstacles: obstacles
    };

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`Server responded with ${response.status}`);
        }

        const data = await response.json();
        const policies = data.policy;
        const values = data.values;
        const path = data.path || [];

        // Hide input grid, show results
        gridContainer.style.display = 'none';
        resultsWrapper.style.display = 'flex';

        gridValue.style.gridTemplateColumns = `repeat(${n}, 65px)`;
        gridPolicy.style.gridTemplateColumns = `repeat(${n}, 65px)`;

        // Clone the original initialized grids
        gridValue.innerHTML = gridContainer.innerHTML;
        gridPolicy.innerHTML = gridContainer.innerHTML;

        const valueCells = gridValue.querySelectorAll('.cell');
        const policyCells = gridPolicy.querySelectorAll('.cell');

        // Render Value Function Grid
        valueCells.forEach(cell => {
            const r = cell.dataset.r;
            const c = cell.dataset.c;
            const key = `${r},${c}`;

            if (cell.classList.contains('obstacle')) {
                cell.innerHTML = 'wall';
                return;
            }

            cell.innerHTML = `<span class="value">${values[key].toFixed(2)}</span>`;
        });

        // Render Policy Grid
        policyCells.forEach(cell => {
            const r = cell.dataset.r;
            const c = cell.dataset.c;
            const key = `${r},${c}`;

            if (cell.classList.contains('obstacle')) {
                cell.innerHTML = 'wall';
                return;
            }
            if (cell.classList.contains('end')) {
                cell.innerHTML = 'E';
                return;
            }

            const policyHtml = policies[key] ? `<span class="policy">${policies[key]}</span>` : '';

            // Highlight path
            if (path.includes(key) && !cell.classList.contains('start')) {
                cell.classList.add('optimal-path');
            }

            cell.innerHTML = policyHtml;
        });

        if (endpoint === '/value_iteration') {
            statusMsg.innerText = 'Value Iteration complete. Optimal policy displayed.';
        } else {
            statusMsg.innerText = 'Policy Evaluation complete. Random policy values displayed.';
        }

    } catch (error) {
        console.error('Error computing:', error);
        statusMsg.innerText = 'Error during computation. See console.';
    } finally {
        btnEvaluate.disabled = false;
        btnValueIter.disabled = false;
    }
}

btnEvaluate.addEventListener('click', () => runAlgorithm('/evaluate'));
btnValueIter.addEventListener('click', () => runAlgorithm('/value_iteration'));
