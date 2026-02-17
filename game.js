const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const levelIndicator = document.getElementById('levelIndicator');
const levelUpEffect = document.getElementById('levelUpEffect');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Load obstacle images
const snowflakeImage = new Image();
snowflakeImage.src = 'images/snowflakes.png';
const asteroidImage = new Image();
asteroidImage.src = 'images/asteroid.png';

// Game configuration
const levels = [
    {
        name: "Forest",
        pipeSpeed: 7,
        gravity: 0.3,
        birdSrc: "images/bird_lvl2.png", // Single bird image for all levels
        bgSrc: "images/background3.jpg",
        bgColor: "#87CEEB",
        coinsRequired: 200,
        levelLength: 20000,
        coinDensity: 0.3,
        coinHeightRange: 150,
        obstacles: {
            wind: {
                active: true,
                strength: 0.5,
                directionChangeFrequency: 5000
            }
        },
        pipes: {
            types: ["basic"],
            speed: 7,
            gap: 500,
            frequency: 1800,
            specialChance: 0,
            colors: {
                basic: ['#006600','#99cc00'],
            }
        }
    },
    {
        name: "Desert",
        pipeSpeed: 8,
        gravity: 0.35,
        birdSrc: "images/bird_lvl2.png", // Same bird image
        bgSrc: "images/background1.png",
        bgColor: "#f4a460",
        coinsRequired: 220,
        levelLength: 25000,
        coinDensity: 0.4,
        coinHeightRange: 200,
        obstacles: {
            wind: {
                active: true,
                strength: 0.8,
                directionChangeFrequency: 4000
            },
            sandstorms: {
                active: true,
                frequency: 8000,
                duration: 3000,
                visibilityReduction: 0.5
            }
        },
        pipes: {
            types: ["basic", "moving"],
            speed: 8,
            gap: 450,
            frequency: 1700,
            specialChance: 0.1,
            movingSpeed: 2,
            colors: {
                basic: ['#a02063','#e56733'],
                moving: ['#044d29','#138f53'],
            }
        }
    },
    {
        name: "Arctic",
        pipeSpeed: 9,
        gravity: 0.4,
        birdSrc: "images/bird_lvl2.png", // Same bird image
        bgSrc: "images/background4.png",
        bgColor: "#b0e0e6",
        coinsRequired: 25000,
        levelLength: 270,
        coinDensity: 0.5,
        coinHeightRange: 250,
        obstacles: {
            wind: {
                active: true,
                strength: 1.0,
                directionChangeFrequency: 3000
            },
            snowflakes: {
                active: true,
                density: 0.9,
                speed: 1.5,
                sizeRange: [100, 80],
                type: 'snowflake'
            },
            icePatches: {
                active: true,
                frequency: 10000,
                duration: 4000,
                slipFactor: 0.4
            }
        },
        pipes: {
            types: ["basic", "moving", "narrow"],
            speed: 9,
            gap: 400,
            narrowGap: 350,
            frequency: 1600,
            specialChance: 0.2,
            movingSpeed: 2.5,
            colors: {
                basic: ['#003399','#3399ff'],
                moving: ['#333399','#ccffff'],
                narrow: ['#003399','#ccffff'],
            }
        }
    },
    {
        name: "Night",
        pipeSpeed: 10,
        gravity: 0.45,
        birdSrc: "images/bird_lvl2.png", // Same bird image
        bgSrc: "images/background 1.jpg",
        bgColor: "transparent",
        coinsRequired: 270,
        levelLength: 30000,
        coinDensity: 0.6,
        coinHeightRange: 300,
        obstacles: {
            wind: {
                active: true,
                strength: 1.2,
                directionChangeFrequency: 2500
            },
            fog: {
                active: false,
                density: 0.3,
                visibilityReduction: 0.7
            }
        },
        pipes: {
            types: ["basic", "moving", "narrow", "ghost"],
            speed: 10,
            gap: 350,
            narrowGap: 300,
            frequency: 1500,
            specialChance: 0.3,
            movingSpeed: 3,
            ghostAlpha: 0.3,
            colors: {
                basic: ['#3a1c71','#ffafbd'],
                moving: ['#0b1d3a','#fcae7b'],
                narrow: ['#2c3e50','#fd746c'],
                ghost: ['#2b5876','#4e4376'],
            }
        }
    },
    {
        name: "Space",
        pipeSpeed: 15,
        gravity: 0.5,
        birdSrc: "images/bird_lvl2.png", // Same bird image
        bgSrc: "images/background2.jpg",
        bgColor: "#000033",
        coinsRequired: 300,
        levelLength: 32000,
        coinDensity: 0.7,
        coinHeightRange: 350,
        obstacles: {
            gravityWells: {
                active: true,
                frequency: 12000,
                duration: 5000,
                pullStrength: 0.6
            },
            asteroids: {
                active: true,
                density: 0.25,
                speed: 3,
                sizeRange: [60, 80],
                type: 'asteroid'
            },
            solarFlare: {
                active: true,
                frequency: 15000,
                duration: 2000,
                pushStrength: 1.0
            }
        },
        pipes: {
            types: ["basic", "moving", "narrow", "ghost", "teleport"],
            speed: 15,
            gap: 300,
            narrowGap: 250,
            frequency: 1400,
            specialChance: 0.4,
            movingSpeed: 3.5,
            ghostAlpha: 0.5,
            colors: {
                basic: ['#fffd87','#00c896'],
                moving: ['#fffc00','#00dbde'],
                narrow: ['#f9d423','#24c6dc'],
                ghost: ['#f5f745','#00ffbf'],
                teleport: ['#fdee55','#009f58'],
            }
        }
    }
];

// Game state
let currentLevel = 0;
let coinsCollected = 0;
let distanceTraveled = 0;
let coins = [];
let pipes = [];
let gameOver = false;
let gameStarted = false;
let score = 0;
let highScore = localStorage.getItem('highScore') || 0;
let passedPipes = 0;
let levelTransition = false;
let latestBadge = "";
let badgeDisplayTimeout = null;
let currentFunnyComment = "";
let lastPipeTime = 0;

// Obstacle state
let windDirection = 1;
let lastWindChange = 0;
let activeObstacles = [];
let sandstormActive = false;
let sandstormEndTime = 0;
let icePatchActive = false;
let icePatchEndTime = 0;
let gravityWellActive = false;
let gravityWellEndTime = 0;
let gravityWellPosition = 0;
let solarFlareActive = false;
let solarFlareEndTime = 0;

// Game elements
const birdImage = new Image();
birdImage.onerror = () => console.error("Failed to load bird image");
birdImage.src = levels[0].birdSrc;

const bgImage = new Image();
bgImage.onerror = () => console.error("Failed to load background image");
bgImage.src = levels[0].bgSrc;

const coinImage = new Image();
coinImage.onerror = () => console.error("Failed to load coin image");
coinImage.src = 'images/coin.png';

const backgroundMusic = new Audio('audio/background.mp3');
backgroundMusic.loop = true;
backgroundMusic.volume = 0.3;

// Bird properties
let birdX = canvas.width / 3;
let birdY = canvas.height / 2;
const birdWidth = 65;
const birdHeight = 65;
let velocity = 0;
const lift = -8;

// Stars for background effect
let stars = [];
for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2,
        speed: Math.random() * 0.5 + 0.2,
        alpha: Math.random(),
        alphaChange: Math.random() * 0.02
    });
}

// Funny comments
const funnyComments = [
    "Woohoo! I'm a bird with a mission!",
    "Not today, pipes! I'm unstoppable!",
    "Flap, flap, BOOM! Another pipe down!",
    "Bird power activated! Woohoo!",
    "Pipes? What pipes? I fly through them!",
    "Legend says the bird never falls!",
    "I'm basically an avian superhero!"
];

// Badge system
const badgeThresholds = [
    { score: 3, name: "Beginner Flyer", color: "rgba(173, 216, 230, 0.9)" },
    { score: 9, name: "Pipe Dodger", color: "rgba(129, 248, 129, 0.9)" },
    { score: 18, name: "Flappy Master", color: "rgba(241, 214, 59, 0.9)" },
    { score: 30, name: "Sky Legend", color: "rgba(251, 100, 130, 0.9)" },
    { score: 50, name: "Cosmic Champion", color: "rgba(187, 126, 243, 0.9)" }
];

// Initialize game
function initGame() {
    coinsCollected = 0;
    distanceTraveled = 0;
    coins = [];
    pipes = [];
    birdY = canvas.height / 2;
    velocity = 0;
    score = 0;
    passedPipes = 0;
    latestBadge = "";
    lastPipeTime = 0;
    activeObstacles = [];
    sandstormActive = false;
    icePatchActive = false;
    gravityWellActive = false;
    solarFlareActive = false;
    
    birdImage.src = levels[currentLevel].birdSrc;
    bgImage.src = levels[currentLevel].bgSrc;
    document.body.style.backgroundColor = levels[currentLevel].bgColor;
    
    levelIndicator.textContent = `Level ${currentLevel + 1}: ${levels[currentLevel].name}`;
    updateBadgeDisplay();
    generateCoins(5);
}

function generateCoins(count) {
    for (let i = 0; i < count; i++) {
        generateSafeCoin();
    }
}

function generateSafeCoin() {
    const level = levels[currentLevel];
    const minY = 100;
    const maxY = canvas.height - 100;
    const minX = distanceTraveled + canvas.width;
    const maxX = distanceTraveled + canvas.width + 1000;
    const centerY = canvas.height / 2;
    
    const newCoin = {
        x: minX + Math.random() * (maxX - minX),
        y: centerY + (Math.random() - 0.5) * level.coinHeightRange,
        width: 35,
        height: 40,
        collected: false
    };
    
    newCoin.y = Math.max(minY, Math.min(maxY, newCoin.y));
    coins.push(newCoin);
}

function createPipe() {
    const level = levels[currentLevel];
    const pipeConfig = level.pipes;
    
    const pipeType = Math.random() < pipeConfig.specialChance ? 
        pipeConfig.types[Math.floor(Math.random() * (pipeConfig.types.length - 1)) + 1] : 
        "basic";

    const gap = pipeType === "narrow" ? pipeConfig.narrowGap : pipeConfig.gap;
    const pipeY = Math.floor(Math.random() * (canvas.height - gap - 100)) + 50;
    
    const newPipe = {
        x: distanceTraveled + canvas.width,
        y: pipeY,
        type: pipeType,
        width: 80,
        gap: gap,
        movingOffset: 0,
        movingDirection: Math.random() > 0.5 ? 1 : -1,
        movingSpeed: pipeConfig.movingSpeed || 0,
        passed: false
    };

    pipes.push(newPipe);
    lastPipeTime = Date.now();
}

function updateObstacles() {
    const level = levels[currentLevel];
    const currentTime = Date.now();
    
    if (level.obstacles.wind?.active && currentTime - lastWindChange > level.obstacles.wind.directionChangeFrequency) {
        windDirection *= -1;
        lastWindChange = currentTime;
    }
    
    if (level.obstacles.sandstorms?.active && !sandstormActive && Math.random() < 0.0002) {
        sandstormActive = true;
        sandstormEndTime = currentTime + level.obstacles.sandstorms.duration;
    }
    if (sandstormActive && currentTime > sandstormEndTime) {
        sandstormActive = false;
    }
    
    if (level.obstacles.icePatches?.active && !icePatchActive && Math.random() < 0.00015) {
        icePatchActive = true;
        icePatchEndTime = currentTime + level.obstacles.icePatches.duration;
    }
    if (icePatchActive && currentTime > icePatchEndTime) {
        icePatchActive = false;
    }
    
    if (level.obstacles.gravityWells?.active && !gravityWellActive && Math.random() < 0.0001) {
        gravityWellActive = true;
        gravityWellPosition = distanceTraveled + canvas.width/2;
        gravityWellEndTime = currentTime + level.obstacles.gravityWells.duration;
    }
    if (gravityWellActive && currentTime > gravityWellEndTime) {
        gravityWellActive = false;
    }
    
    if (level.obstacles.solarFlare?.active && !solarFlareActive && Math.random() < 0.00008) {
        solarFlareActive = true;
        solarFlareEndTime = currentTime + level.obstacles.solarFlare.duration;
    }
    if (solarFlareActive && currentTime > solarFlareEndTime) {
        solarFlareActive = false;
    }
    
    if (Math.random() < 0.02) {
        generateFloatingObstacles();
    }
}

function generateFloatingObstacles() {
    const level = levels[currentLevel];
    const types = [];
    
    if (level.obstacles.snowflakes?.active) types.push('snowflake');
    if (level.obstacles.asteroids?.active) types.push('asteroid');
    
    if (types.length === 0) return;
    
    const type = types[Math.floor(Math.random() * types.length)];
    const density = level.obstacles[type === 'snowflake' ? 'snowflakes' : 'asteroids']?.density || 0.1;
    
    if (Math.random() < density) {
        const obstacle = {
            x: distanceTraveled + canvas.width + Math.random() * 200,
            y: Math.random() * (canvas.height - 100) + 50,
            width: type === 'asteroid' ? 
                  Math.random() * (level.obstacles.asteroids.sizeRange[1] - level.obstacles.asteroids.sizeRange[0]) + level.obstacles.asteroids.sizeRange[0] : 
                  30 + Math.random() * 20,
            height: type === 'asteroid' ? 
                   Math.random() * (level.obstacles.asteroids.sizeRange[1] - level.obstacles.asteroids.sizeRange[0]) + level.obstacles.asteroids.sizeRange[0] : 
                   30 + Math.random() * 20,
            type: type,
            speed: level.obstacles[type === 'snowflake' ? 'snowflakes' : 'asteroids']?.speed || 2,
            direction: Math.random() > 0.5 ? 1 : -1
        };
        
        activeObstacles.push(obstacle);
    }
}

function applyObstacleEffects() {
    const level = levels[currentLevel];
    
    if (level.obstacles.wind?.active) {
        birdX += level.obstacles.wind.strength * windDirection;
    }
    
    if (icePatchActive) {
        velocity *= 0.95;
    }
    
    if (gravityWellActive) {
        const distanceToWell = Math.abs((distanceTraveled + birdX) - gravityWellPosition);
        if (distanceToWell < 300) {
            const pullStrength = level.obstacles.gravityWells.pullStrength * (1 - distanceToWell/300);
            const direction = (distanceTraveled + birdX) < gravityWellPosition ? 1 : -1;
            birdX += direction * pullStrength * 2;
            birdY += pullStrength;
        }
    }
    
    if (solarFlareActive) {
        velocity -= level.obstacles.solarFlare.pushStrength;
    }
    
    activeObstacles.forEach((obstacle, index) => {
        const obstacleX = obstacle.x - distanceTraveled;
        
        if (obstacleX + obstacle.width < 0) {
            activeObstacles.splice(index, 1);
            return;
        }
        
        if (obstacleX < birdX + birdWidth && 
            obstacleX + obstacle.width > birdX &&
            obstacle.y < birdY + birdHeight && 
            obstacle.y + obstacle.height > birdY) {
            gameOver = true;
            endGame();
        }
    });
}

function update() {
    if (!gameStarted || gameOver || levelTransition) return;
    
    const currentTime = Date.now();
    const level = levels[currentLevel];
    
    distanceTraveled += level.pipeSpeed;
    
    updateObstacles();
    
    velocity += level.gravity;
    birdY += velocity;
    
    applyObstacleEffects();
    
    activeObstacles.forEach(obstacle => {
        obstacle.x -= level.pipeSpeed;
        obstacle.y += Math.sin(currentTime/500) * 0.5;
        obstacle.x += obstacle.direction * obstacle.speed * 0.5;
    });
    
    if (Math.random() < 0.02) {
        generateSafeCoin();
    }
    
    if (pipes.length === 0 || 
        (currentTime - lastPipeTime > level.pipes.frequency && 
         pipes[pipes.length-1].x < distanceTraveled + canvas.width - 300)) {
        createPipe();
    }
    
    pipes.forEach(pipe => {
        if (pipe.type === "moving") {
            pipe.movingOffset += pipe.movingSpeed * pipe.movingDirection;
            if (pipe.movingOffset > 100 || pipe.movingOffset < -100) {
                pipe.movingDirection *= -1;
            }
        }
    });
    
    checkPipeCollisions();
    checkCoinCollisions();
    checkBoundaries();
    
    if (distanceTraveled >= level.levelLength) {
        completeLevel();
    }
}

function checkPipeCollisions() {
    pipes.forEach(pipe => {
        const pipeX = pipe.x - distanceTraveled;
        const effectiveY = pipe.y + (pipe.type === "moving" ? pipe.movingOffset : 0);
        
        if (!pipe.passed && pipeX + pipe.width < birdX) {
            pipe.passed = true;
            passedPipes++;
            score++;
            awardBadge(score);
            if (passedPipes % 3 === 0) {
                currentFunnyComment = funnyComments[Math.floor(Math.random() * funnyComments.length)];
            }
        }

        if (birdX + birdWidth > pipeX && 
            birdX < pipeX + pipe.width) {
            
            if (pipe.type === "ghost" && Math.random() > 0.3) {
                return;
            }
            
            if (pipe.type === "teleport") {
                birdY = canvas.height/2 + (Math.random() - 0.5) * 200;
                velocity = 0;
                return;
            }
            
            if (birdY < effectiveY || birdY + birdHeight > effectiveY + pipe.gap) {
                gameOver = true;
                endGame();
            }
        }
    });
}

function checkCoinCollisions() {
    coins.forEach(coin => {
        if (!coin.collected &&
            birdX < coin.x - distanceTraveled + coin.width &&
            birdX + birdWidth > coin.x - distanceTraveled &&
            birdY < coin.y + coin.height &&
            birdY + birdHeight > coin.y) {
            coin.collected = true;
            coinsCollected++;
            score += 5;
            currentFunnyComment = funnyComments[Math.floor(Math.random() * funnyComments.length)];
        }
    });
}

function checkBoundaries() {
    if (birdY + birdHeight > canvas.height || birdY < 0) {
        gameOver = true;
        endGame();
    }
}

function completeLevel() {
    if (currentLevel < levels.length - 1) {
        levelTransition = true;
        currentLevel++;
        showLevelComplete();
        setTimeout(() => {
            initGame();
            levelTransition = false;
        }, 2000);
    } else {
        gameOver = true;
        showGameComplete();
    }
}

function endGame() {
    document.getElementById('restartBtn').style.display = 'block';
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore);
    }
}

function awardBadge(score) {
    let newBadge = "";
    
    for (let i = badgeThresholds.length - 1; i >= 0; i--) {
        if (score >= badgeThresholds[i].score && latestBadge !== badgeThresholds[i].name) {
            newBadge = badgeThresholds[i].name;
            break;
        }
    }

    if (newBadge !== "") {
        latestBadge = newBadge;
        showBadgeNotification(newBadge);
        updateBadgeDisplay();
        currentFunnyComment = `Earned: ${newBadge} badge!`;
    }
}

function showBadgeNotification(badgeName) {
    const notification = document.getElementById('badgeNotification');
    notification.textContent = `New Badge: ${badgeName}!`;
    notification.style.opacity = '1';
    
    badgeDisplayTimeout = setTimeout(() => {
        notification.style.opacity = '0';
    }, 3000);
    
    notification.animate([
        { transform: 'translateX(20px)', opacity: 0 },
        { transform: 'translateX(0)', opacity: 1 }
    ], {
        duration: 300,
        easing: 'ease-out'
    });
}

function updateBadgeDisplay() {
    const badgeDisplay = document.getElementById('badgeDisplay');
    const currentBadge = document.getElementById('currentBadge');
    
    badgeDisplay.style.display = 'block';
    currentBadge.textContent = latestBadge || "None";
    
    const badgeColor = badgeThresholds.find(b => b.name === latestBadge)?.color || 'rgba(255, 255, 255, 0.9)';
    badgeDisplay.style.background = badgeColor;
}

function drawStars() {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach(star => {
        ctx.beginPath();
        ctx.globalAlpha = star.alpha;
        ctx.fillStyle = 'white';
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;
}

function drawObstacles() {
    const level = levels[currentLevel];
    
    if (sandstormActive) {
        ctx.fillStyle = `rgba(194, 178, 128, ${level.obstacles.sandstorms.visibilityReduction})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    if (level.obstacles.fog?.active) {
        ctx.fillStyle = `rgba(100, 100, 100, ${level.obstacles.fog.visibilityReduction})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    activeObstacles.forEach(obstacle => {
        const obstacleX = obstacle.x - distanceTraveled;
        
        if (obstacleX > -obstacle.width && obstacleX < canvas.width) {
            ctx.save();
            
            switch (obstacle.type) {
                case 'snowflake':
                    if (snowflakeImage.complete) {
                        ctx.drawImage(snowflakeImage, obstacleX, obstacle.y, obstacle.width, obstacle.height);
                    } else {
                        ctx.fillStyle = '#FFFFFF';
                        ctx.beginPath();
                        for (let i = 0; i < 6; i++) {
                            const angle = (i * Math.PI / 3);
                            ctx.moveTo(obstacleX, obstacle.y);
                            ctx.lineTo(
                                obstacleX + Math.cos(angle) * obstacle.width/2,
                                obstacle.y + Math.sin(angle) * obstacle.height/2
                            );
                        }
                        ctx.stroke();
                    }
                    break;
                    
                case 'asteroid':
                    if (asteroidImage.complete) {
                        ctx.drawImage(asteroidImage, obstacleX, obstacle.y, obstacle.width, obstacle.height);
                    } else {
                        ctx.fillStyle = '#777777';
                        ctx.beginPath();
                        ctx.arc(obstacleX, obstacle.y, obstacle.width/2, 0, Math.PI*2);
                        ctx.fill();
                    }
                    break;
            }
            
            ctx.restore();
        }
    });
    
    if (gravityWellActive) {
        const wellX = gravityWellPosition - distanceTraveled;
        if (wellX > -100 && wellX < canvas.width + 100) {
            ctx.save();
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = 'purple';
            ctx.beginPath();
            ctx.arc(wellX, canvas.height/2, 100, 0, Math.PI*2);
            ctx.fill();
            
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(wellX, canvas.height/2, 80 + i*10, 0, Math.PI*2);
                ctx.stroke();
            }
            ctx.restore();
        }
    }
    
    if (icePatchActive) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = 'lightblue';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '24px Arial';
        ctx.fillStyle = 'white';
        ctx.globalAlpha = 1;
        ctx.textAlign = 'center';
        ctx.fillText('ICY CONDITIONS - REDUCED CONTROL', canvas.width/2, 50);
        ctx.restore();
    }
    
    if (solarFlareActive) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = 'yellow';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '24px Arial';
        ctx.fillStyle = 'red';
        ctx.globalAlpha = 1;
        ctx.textAlign = 'center';
        ctx.fillText('SOLAR FLARE WARNING!', canvas.width/2, 50);
        ctx.restore();
    }
}

function drawPipes() {
  pipes.forEach(pipe => {
    const pipeX = pipe.x - distanceTraveled;
    if (pipeX < -pipe.width || pipeX > canvas.width) return;

    const colors = levels[currentLevel].pipes.colors[pipe.type] || ['#32CD32', '#228B22'];
    const effectiveY = pipe.y + (pipe.type === "moving" ? pipe.movingOffset : 0);

    // Create gradient (vertical for better visibility)
    const gradient = ctx.createLinearGradient(pipeX, 0, pipeX, effectiveY);
    gradient.addColorStop(0, colors[0]);  // Top color
    gradient.addColorStop(1, colors[1]);  // Bottom color

    // Draw pipe
    ctx.fillStyle = gradient;
    if (pipe.type === "ghost") ctx.globalAlpha = 0.6;
    
    // Top pipe segment
    ctx.fillRect(pipeX, 0, pipe.width, effectiveY);
    ctx.beginPath();
    ctx.arc(pipeX + pipe.width/2, effectiveY, pipe.width/2, Math.PI, 0);
    ctx.fill();

    // Bottom pipe segment (reuse gradient)
    ctx.fillRect(pipeX, effectiveY + pipe.gap, pipe.width, canvas.height);
    ctx.beginPath();
    ctx.arc(pipeX + pipe.width/2, effectiveY + pipe.gap, pipe.width/2, 0, Math.PI);
    ctx.fill();

    if (pipe.type === "ghost") ctx.globalAlpha = 1.0;
  });
}

function draw() {
    if (!gameStarted) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawStars();
    const bgX = -distanceTraveled % canvas.width;
    ctx.drawImage(bgImage, bgX, 0, canvas.width, canvas.height);
    ctx.drawImage(bgImage, bgX + canvas.width, 0, canvas.width, canvas.height);
    
    drawObstacles();
    drawPipes();
    
    coins.forEach(coin => {
        const coinX = coin.x - distanceTraveled;
        if (!coin.collected && coinX > -50 && coinX < canvas.width) {
            ctx.drawImage(coinImage, coinX, coin.y, coin.width, coin.height);
        }
    });
    
    ctx.drawImage(birdImage, birdX, birdY, birdWidth, birdHeight);
    
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(10, 10, 250, 150);
    ctx.fillStyle = 'black';
    ctx.font = '24px Times New Roman';
    ctx.fillText(`Score: ${score}`, 30, 50);
    ctx.fillText(`High Score: ${highScore}`, 30, 90);
    ctx.fillText(`Coins: ${coinsCollected}/${levels[currentLevel].coinsRequired}`, 30, 130);

    ctx.fillStyle = 'rgba(255,182,193,0.8)';
    ctx.fillRect(canvas.width - 410, 10, 400, 100);
    ctx.fillStyle = 'black';
    ctx.font = '20px Times New Roman';
    ctx.fillText('Funny Comment:', canvas.width - 390, 40);
    ctx.font = '18px Times New Roman';
    ctx.fillText(currentFunnyComment, canvas.width - 390, 80);

    if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(canvas.width/2 - 200, canvas.height/2 - 100, 400, 200);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 36px Times New Roman';
        ctx.textAlign = 'center';
        ctx.fillText(currentLevel === levels.length - 1 ? 'You Won!' : 'Game Over', 
                     canvas.width/2, canvas.height/2 - 30);
        ctx.font = '28px Times New Roman';
        ctx.fillText(`Final Score: ${score}`, canvas.width/2, canvas.height/2 + 30);
        ctx.textAlign = 'left';
    }
}

function gameLoop() {
    update();
    draw();
    if (!gameOver) {
        requestAnimationFrame(gameLoop);
    }
}

function showLevelComplete() {
    levelUpEffect.style.display = 'block';
    levelUpEffect.innerHTML = '';
    
    const levelText = document.createElement('div');
    levelText.className = 'level-up-text';
    levelText.textContent = `Level ${currentLevel} Complete!`;
    levelUpEffect.appendChild(levelText);
    
    setTimeout(() => {
        levelText.style.transition = 'opacity 1s ease-in-out';
        levelText.style.opacity = '1';
    }, 100);
    
    createConfetti();
    
    setTimeout(() => {
        levelText.style.opacity = '0';
        setTimeout(() => {
            levelUpEffect.style.display = 'none';
            levelUpEffect.innerHTML = '';
        }, 1000);
    }, 1500);
}

function createConfetti() {
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
    
    for (let i = 0; i < 150; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.top = `${Math.random() * 100}%`;
        confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
        confetti.style.width = `${Math.random() * 10 + 5}px`;
        confetti.style.height = `${Math.random() * 10 + 5}px`;
        
        levelUpEffect.appendChild(confetti);
        
        const animation = confetti.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${Math.random() * 300 - 150}px) translateX(${Math.random() * 200 - 100}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
        ], {
            duration: 1500,
            easing: 'cubic-bezier(0.1, 0.8, 0.2, 1)'
        });
        
        animation.onfinish = () => confetti.remove();
    }
}

// Event listeners
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        velocity = lift;
        if (!gameStarted) {
            startGame();
        }
    }
});

document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', () => {
    currentLevel = 0;
    score = 0;
    initGame();
    gameOver = false;
    document.getElementById('restartBtn').style.display = 'none';
    gameLoop();
});

function startGame() {
    gameStarted = true;
    gameOver = false;
    document.getElementById('startBtn').style.display = 'none';
    levelIndicator.style.display = 'block';
    initGame();
    backgroundMusic.play().catch(e => console.log("Audio blocked:", e));
    gameLoop();
}

// Initialize
initGame();