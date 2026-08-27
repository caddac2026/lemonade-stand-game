// Game State
let gameState = {
    day: 1,
    money: 10.00,
    cups: 20,
    lemons: 5,
    sugar: 0,
    temperature: 70,
    phase: 'morning', // morning, afternoon, sales, gameOver
};

const PRICES = {
    cup: 0.10,
    lemon: 0.05,
    sugar: 0.25,
};

const MAX_DAYS = 7;
const MIN_TEMPERATURE = 60;
const MAX_TEMPERATURE = 95;

// Initialize Game
function initGame() {
    gameState = {
        day: 1,
        money: 10.00,
        cups: 20,
        lemons: 5,
        sugar: 0,
        temperature: getRandomTemperature(),
        phase: 'morning',
    };
    startDay();
}

// Update Display
function updateDisplay() {
    document.getElementById('dayDisplay').textContent = gameState.day;
    document.getElementById('moneyDisplay').textContent = '$' + gameState.money.toFixed(2);
    document.getElementById('cupsDisplay').textContent = gameState.cups;
    document.getElementById('lemonsDisplay').textContent = gameState.lemons;
}

// Get Random Temperature
function getRandomTemperature() {
    return Math.floor(Math.random() * (MAX_TEMPERATURE - MIN_TEMPERATURE + 1)) + MIN_TEMPERATURE;
}

// Calculate Demand
function calculateDemand(price) {
    const baseDemand = 100;
    const tempFactor = (gameState.temperature - 70) * 2; // More customers on hot days
    const priceFactor = (1.00 - price) * 50; // Lower price = more demand
    const qualityFactor = (gameState.lemons + gameState.sugar * 10) * 1.5; // Better ingredients = better reviews
    
    let demand = baseDemand + tempFactor + priceFactor + qualityFactor;
    demand = Math.max(0, Math.floor(demand));
    
    return Math.min(demand, gameState.cups);
}

// Start Day
function startDay() {
    gameState.phase = 'morning';
    updateDisplay();
    showMorningActions();
    updateStatusMessage(`Day ${gameState.day} - Temperature: ${gameState.temperature}°F`);
}

// Morning Phase
function showMorningActions() {
    hideAllPanels();
    document.getElementById('morningActions').style.display = 'block';
    
    // Reset inputs
    document.getElementById('cupsInput').value = '0';
    document.getElementById('lemonsInput').value = '0';
    document.getElementById('sugarInput').value = '0';
    
    updateCosts();
}

// Update Costs
function updateCosts() {
    const cupsQty = parseInt(document.getElementById('cupsInput').value) || 0;
    const lemonsQty = parseInt(document.getElementById('lemonsInput').value) || 0;
    const sugarQty = parseInt(document.getElementById('sugarInput').value) || 0;
    
    const cupsCost = cupsQty * PRICES.cup;
    const lemonsCost = lemonsQty * PRICES.lemon;
    const sugarCost = sugarQty * PRICES.sugar;
    const totalCost = cupsCost + lemonsCost + sugarCost;
    
    document.getElementById('cupsCost').textContent = '$' + cupsCost.toFixed(2);
    document.getElementById('lemonsCost').textContent = '$' + lemonsCost.toFixed(2);
    document.getElementById('sugarCost').textContent = '$' + sugarCost.toFixed(2);
    document.getElementById('totalCost').textContent = '$' + totalCost.toFixed(2);
    
    // Disable button if not enough money
    const buyBtn = document.querySelector('#morningActions .btn-primary');
    buyBtn.disabled = totalCost > gameState.money || (cupsQty === 0 && lemonsQty === 0 && sugarQty === 0);
}

// Add event listeners to inputs
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('cupsInput').addEventListener('change', updateCosts);
    document.getElementById('lemonsInput').addEventListener('change', updateCosts);
    document.getElementById('sugarInput').addEventListener('change', updateCosts);
});

// Buy Supplies
function buySupplies() {
    const cupsQty = parseInt(document.getElementById('cupsInput').value) || 0;
    const lemonsQty = parseInt(document.getElementById('lemonsInput').value) || 0;
    const sugarQty = parseInt(document.getElementById('sugarInput').value) || 0;
    
    const totalCost = (cupsQty * PRICES.cup) + (lemonsQty * PRICES.lemon) + (sugarQty * PRICES.sugar);
    
    if (totalCost > gameState.money) {
        updateStatusMessage("❌ You don't have enough money!");
        return;
    }
    
    if (cupsQty === 0 && lemonsQty === 0 && sugarQty === 0) {
        updateStatusMessage("⚠️ You need to buy at least something!");
        return;
    }
    
    gameState.money -= totalCost;
    gameState.cups += cupsQty;
    gameState.lemons += lemonsQty;
    gameState.sugar += sugarQty;
    
    updateDisplay();
    showAfternoonActions();
}

// Afternoon Phase
function showAfternoonActions() {
    gameState.phase = 'afternoon';
    hideAllPanels();
    document.getElementById('afternoonActions').style.display = 'block';
    updateStatusMessage('Now set your price and start selling!');
}

// Set Price
function setPrice() {
    const price = parseFloat(document.getElementById('priceInput').value);
    
    if (isNaN(price) || price < 0.10) {
        updateStatusMessage('❌ Price must be at least $0.10');
        return;
    }
    
    if (gameState.cups === 0) {
        updateStatusMessage('❌ You need cups to sell lemonade!');
        return;
    }
    
    if (gameState.lemons === 0) {
        updateStatusMessage('⚠️ Selling lemonade without lemons? That might not work well...');
    }
    
    gameState.price = price;
    conductSales();
}

// Conduct Sales
function conductSales() {
    gameState.phase = 'sales';
    hideAllPanels();
    
    const demand = calculateDemand(gameState.price);
    const cupsSold = Math.min(demand, gameState.cups);
    const revenue = cupsSold * gameState.price;
    
    // Consume lemons and sugar (depreciation)
    const lemonsUsed = Math.floor(cupsSold * (gameState.lemons / gameState.cups));
    const sugarUsed = Math.floor(cupsSold * (gameState.sugar / gameState.cups));
    
    gameState.money += revenue;
    gameState.cups -= cupsSold;
    gameState.lemons = Math.max(0, gameState.lemons - lemonsUsed);
    gameState.sugar = Math.max(0, gameState.sugar - sugarUsed);
    
    updateDisplay();
    
    // Show sales results
    let salesHTML = `
        <h3>Sales Results</h3>
        <div class="sales-stat">
            <span class="label">Temperature:</span>
            <span class="value">${gameState.temperature}°F</span>
        </div>
        <div class="sales-stat">
            <span class="label">Price per Cup:</span>
            <span class="value">$${gameState.price.toFixed(2)}</span>
        </div>
        <div class="sales-stat">
            <span class="label">Cups Sold:</span>
            <span class="value">${cupsSold}</span>
        </div>
        <div class="sales-stat">
            <span class="label">Revenue:</span>
            <span class="value profit">+$${revenue.toFixed(2)}</span>
        </div>
        <div class="sales-stat">
            <span class="label">Lemons Used:</span>
            <span class="value">${lemonsUsed}</span>
        </div>
        <div class="sales-stat">
            <span class="label">Sugar Used:</span>
            <span class="value">${sugarUsed}</span>
        </div>
    `;
    
    if (cupsSold === 0) {
        salesHTML += `
        <div class="sales-stat">
            <span class="label">💔 No sales today!</span>
            <span class="value loss">Better luck tomorrow</span>
        </div>
        `;
    }
    
    document.getElementById('salesInfo').innerHTML = salesHTML;
    document.getElementById('salesPhase').style.display = 'block';
    
    let message = `Great! You sold ${cupsSold} cups for $${revenue.toFixed(2)}!`;
    if (gameState.money < 0.50) {
        message += ' 😰 Your funds are running low!';
    }
    updateStatusMessage(message);
}

// End Day
function endDay() {
    gameState.day++;
    
    if (gameState.day > MAX_DAYS) {
        endGame();
    } else {
        gameState.temperature = getRandomTemperature();
        startDay();
    }
}

// End Game
function endGame() {
    gameState.phase = 'gameOver';
    hideAllPanels();
    document.getElementById('gameOverPanel').style.display = 'block';
    
    let message = '';
    let title = '7 Days Complete!';
    
    if (gameState.money >= 50) {
        title = '🎉 You\'re a Lemonade Mogul! 🎉';
        message = `Excellent business skills! You ended with $${gameState.money.toFixed(2)}. You\'ve earned the title of Lemonade Stand Champion!`;
    } else if (gameState.money >= 25) {
        title = '🌟 Great Job! 🌟';
        message = `You did well! You ended with $${gameState.money.toFixed(2)}. Not bad for a week's work!`;
    } else if (gameState.money >= 10) {
        title = '👍 Good Effort! 👍';
        message = `You broke even! You ended with $${gameState.money.toFixed(2)}. Better luck next time!`;
    } else {
        title = '💭 Tough Week 💭';
        message = `You ended with $${gameState.money.toFixed(2)}. Running a lemonade stand is tougher than it looks!`;
    }
    
    document.getElementById('gameOverTitle').textContent = title;
    document.getElementById('gameOverMessage').textContent = message;
}

// Start New Game
function startNewGame() {
    initGame();
}

// Hide All Panels
function hideAllPanels() {
    document.getElementById('morningActions').style.display = 'none';
    document.getElementById('afternoonActions').style.display = 'none';
    document.getElementById('salesPhase').style.display = 'none';
    document.getElementById('gameOverPanel').style.display = 'none';
    document.getElementById('phasePanel').style.display = 'none';
}

// Update Status Message
function updateStatusMessage(message) {
    document.getElementById('statusMessage').textContent = message;
}

// Start Game on Page Load
window.addEventListener('load', initGame);