const gameCanvas = document.getElementById('gameCanvas');
gameCanvas.width = 1024;
gameCanvas.height = 768;
const ctx = gameCanvas.getContext('2d');
ctx.imageSmoothingEnabled = true;

// Game Constants
const TILE_SIZE = 32; // 32x32 pixels in game world
const VIEW_WIDTH = 512;
const VIEW_HEIGHT = 384; // 12 visible rows — wider 4:3 aspect with slight zoom-in
// World Y offset for the camera — view shows rows 2..13 instead of 0..11, so the
// player + ground stay on-screen while the top sky rows are cropped.
const CAMERA_Y = 64;
const GRAVITY = 0.45;
const FRICTION = 0.85;

// Game State variables
let gameState = 'START_MENU'; // START_MENU, PLAYING, GAME_OVER, LEVEL_COMPLETE, VICTORY
let currentLevelIndex = 0; // 0, 1, 2, 3
let lives = 3;
let score = 0;
let coins = 0;
let characterType = 'tugce'; // 'tugce' or 'mario'
let cameraX = 0;
let levelWidth = 0;
let inSubArea = false;
let savedMainArea = null;

// Flagpole position cached on level load (set by loadLevel by scanning for 'F' tile).
let flagpoleCol = -1;
let flagpoleBaseRow = -1;

// Inputs
const keys = {};

// Game Entities lists
let player = null;
let levelTiles = [];
let entities = []; // Enemies, Items, Fireballs
let particles = []; // Debris, Float scores
let collectedLetters = {
  'T': false,
  'U': false,
  'Ğ': false,
  'Ç': false,
  'E': false
};

// Level definitions
// Key:
// ' ' = Empty air
// 'g' = Ground grass block
// 'b' = Brick block (destructible if big)
// '?' = Question block (Coin)
// 'm' = Question block (Power-up: Mushroom if small, Flower if big)
// 's' = Question block (Star power)
// '#' = Solid stone block
// 'C' = Castle brick
// 'v' = Lava
// '[' = Pipe Top Left, ']' = Pipe Top Right
// '(' = Pipe Shaft Left, ')' = Pipe Shaft Right
// 'F' = Flagpole
// 'A' = Bowser Axe (Level 4)
// 'e' = Bowser Bridge block
// 'T', 'U', 'G', 'Q', 'E' = Custom Letter Blocks! ('G' is Ğ, 'Q' is Ç)
// '1' = Goomba enemy spawn
// '2' = Koopa enemy spawn

const LEVELS = [
  // ----------------------------------------------------------------------------------
  // LEVEL 1: Grassland (World 1-1) - Introducing Tuğçe's Story
  // ----------------------------------------------------------------------------------
  {
    name: "Cennet Bahçesi",
    bgMusic: "overworld",
    skyColor: "#5c94fc",
    map: [
      "                                                                                                                                                              ",
      "                                                                                                                                                              ",
      "                                                                                                                                                              ",
      "                                                                                                                                                              ",
      "                                                                                                                                                              ",
      "                                                                                                                                                              ",
      "                                                                                                                                                              ",
      "                                                #b#b#                                                                                                         ",
      "                                                                                                                                                              ",
      "          m    ?     T    ?           ?                      []                       []       ?         m         ?                                          ",
      "                                              ##     ##      ()                       ()                                                           F          ",
      "                    1              1       ###   ###   ###   ()        1     1        ()            1               1                              #          ",
      "gggggggggggggggggggggggggggggggggggggggggggggg         ggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg",
      "ggggggggggggggggggggggggggggggggggggggggggggggvvvvvvvvvggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg"
    ],
    subMap: [
      "CCCCCCCCCCCCCCCCCCCCCCCC",
      "C                      C",
      "C                      C",
      "C                      C",
      "C    o  o  o  o  o     C",
      "C    o  o  o  o  o     C",
      "C    o  o  o  o  o     C",
      "C                      C",
      "C    #bbbbbbbbbbbb#    C",
      "C                      C",
      "C  []              []  C",
      "C  ()              ()  C",
      "CCCCCCCCCCCCCCCCCCCCCCCC",
      "CCCCCCCCCCCCCCCCCCCCCCCC"
    ]
  },
  // ----------------------------------------------------------------------------------
  // LEVEL 2: Underworld Cavern (World 1-2) - Low lights, secret rooms
  // ----------------------------------------------------------------------------------
  {
    name: "Gizemli Mağara",
    bgMusic: "underworld",
    skyColor: "#000000",
    map: [
      "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C                                             b b b b                                                                                                         ",
      "C                                                                                                                                                             ",
      "C                                          CCCCCCCCCCCCC                                                                                                      ",
      "C          ?    m     ?   []         U      C   G   C                       ?         m         ?                   []                  F                     ",
      "C                         ()               C         C                                                              ()                  #                     ",
      "C       #     1     2     ()       ###    C  C     C  C      #     1             1         2                        ()  1               #                     ",
      "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC   CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC",
      "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCvvvCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC"
    ]
  },
  // ----------------------------------------------------------------------------------
  // LEVEL 3: Sky World (World 1-3) - Cloud hopping, high-velocity gameplay
  // ----------------------------------------------------------------------------------
  {
    name: "Gökyüzü Krallığı",
    bgMusic: "overworld",
    skyColor: "#a2c1f9",
    map: [
      "                                                                                                                                                                ",
      "                                                                                                                                                                ",
      "                                                                                                                                                                ",
      "                                                                                                                                                                ",
      "                bbbbb           bbbbb                                                                                                                           ",
      "                                                                                                                                                                ",
      "                                                                                                                                                                ",
      "                ttt                ttt                                                                                                                          ",
      "                                          bb bb                                                                                                                 ",
      "          tst   ttttt     tmt   ttttt       Q                   t t                ?           m           ?            t t                      F              ",
      "         tt tt           tt tt                                 tt tt                                                   tt tt                     #              ",
      "     1  ttt ttt       1 ttt ttt ###     1       ###         1 ttt ttt           1                          1          ttt ttt                    #              ",
      "ggggggggggggggggg   ggggggggggggg   ggggggggggggg   gggggggggggggggggggg   ggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg  ",
      "gggggggggggggggggvvvgggggggggggggvvvgggggggggggggvvvggggggggggggggggggggvvvggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg  "
    ]
  },
  // ----------------------------------------------------------------------------------
  // LEVEL 4: Bowser's Castle (World 1-4) - Boss Fight at the End!
  // ----------------------------------------------------------------------------------
  {
    name: "Bowser'ın Şatosu",
    bgMusic: "castle",
    skyColor: "#1d0f28",
    map: [
      "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C                                                                                                                                                            C",
      "C          ?    m     ?                      # E # #            ?         m         ?                                                             A           ",
      "C                                                                                                                                                            C",
      "C       1     1      1     1                                1     1     1     1     1     1          1  1       1  1               B             e            ",
      "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC   CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC",
      "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCvvvvCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC"
    ]
  }
];

// Helper: Check if touch screen device
function isTouchDevice() {
  return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
}

// ----------------------------------------------------
// ENTITY CLASSES
// ----------------------------------------------------

class Player {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.width = 26;
    this.height = 30; // Small state height — fits under 1-tile gaps
    
    this.type = type; // 'tugce' or 'mario'
    this.powerState = 'small'; // 'small', 'big', 'fire'
    this.direction = 'right'; // 'right', 'left'
    
    // Timers
    this.invincibilityTimer = 0; // Flashing after getting hit
    this.starPowerTimer = 0; // Star power invincibility & attack
    this.shootCooldown = 0;
    
    this.grounded = false;
    this.dead = false;
    this.animFrame = 0;
    this.animTimer = 0;
    this.dyingTimer = 0;
    
    // Victory sequence flags
    this.slidingFlag = false;
    this.victoryWalking = false;
    // Highest tile-row the player touched while airborne in the flagpole column.
    // Used to award SMB-style "height bonus" when the slide starts. Reset on landing.
    this.flagpolePeakRow = null;

    // Pipe warping state variables
    this.pipeWarping = false;
    this.pipeWarpDir = null; // 'down' or 'up'
    this.pipeWarpTimer = 0;
    this.pipeWarpCallback = null;
  }

  update() {
    if (this.dead) {
      this.dyingTimer++;
      if (this.dyingTimer > 30) {
        this.vy += 0.35; // Fall down
        this.y += this.vy;
      }
      
      // Respawn logic if fell off screen
      if (this.y > VIEW_HEIGHT + 100) {
        respawnPlayer();
      }
      return;
    }

    // Handle Pipe Warping Animation
    if (this.pipeWarping) {
      this.pipeWarpTimer++;
      this.vx = 0;
      this.vy = 0;
      
      const warpSpeed = this.height / 64;
      if (this.pipeWarpDir === 'down') {
        this.y += warpSpeed; // slowly sink into pipe
      } else if (this.pipeWarpDir === 'up') {
        this.y -= warpSpeed; // slowly rise out of pipe
      }
      
      if (this.pipeWarpTimer >= 64) {
        this.pipeWarping = false;
        if (this.pipeWarpCallback) {
          const cb = this.pipeWarpCallback;
          this.pipeWarpCallback = null;
          cb();
        }
      }
      return;
    }

    // Tick down timers
    if (this.invincibilityTimer > 0) this.invincibilityTimer--;
    if (this.starPowerTimer > 0) {
      this.starPowerTimer--;
      if (this.starPowerTimer === 0) {
        // Return track back to level theme
        RetroAudio.startBgm(LEVELS[currentLevelIndex].bgMusic);
      }
    }
    if (this.shootCooldown > 0) this.shootCooldown--;



    // Handle Victory Sequence Animations
    if (this.slidingFlag) {
      this.vy = 2; // slow slide
      this.y += this.vy;
      // Check if reached bottom of flag
      const tileY = Math.floor((this.y + this.height) / TILE_SIZE);
      if (tileY >= 11) {
        this.slidingFlag = false;
        this.victoryWalking = true;
        RetroAudio.playSFX('stage_clear');
      }
      return;
    }

    if (this.victoryWalking) {
      this.vx = 1.8;
      this.x += this.vx;
      
      // Resolve simple collision with ground only
      this.vy += GRAVITY;
      this.y += this.vy;
      this.handleSimpleGroundCollision();
      
      // Auto move right until offscreen, then trigger level complete
      const endThreshold = (levelWidth * TILE_SIZE) - 32;
      if (this.x >= endThreshold || this.x > cameraX + VIEW_WIDTH) {
        this.victoryWalking = false;
        this.vx = 0;
        triggerLevelComplete();
      }
      return;
    }

    // --- Collect floating coin tiles ---
    const startX = Math.floor(this.x / TILE_SIZE);
    const endX = Math.floor((this.x + this.width) / TILE_SIZE);
    const startY = Math.floor(this.y / TILE_SIZE);
    const endY = Math.floor((this.y + this.height) / TILE_SIZE);
    for (let r = startY; r <= endY; r++) {
      for (let c = startX; c <= endX; c++) {
        if (r >= 0 && r < 14 && c >= 0 && c < levelWidth) {
          if (levelTiles[r] && levelTiles[r][c] === 'o') {
            levelTiles[r][c] = ' ';
            RetroAudio.playSFX('coin');
            addCoin();
          }
        }
      }
    }

    // --- Check Warp Pipe entrance ---
    if ((input.down || keys['KeyS'] || keys['ArrowDown'] || keys['Down']) && this.grounded && !this.pipeWarping) {
      const px = Math.floor((this.x + this.width / 2) / TILE_SIZE);
      const py = Math.floor((this.y + this.height + 2) / TILE_SIZE); // tile just below feet
      const tileBelow = getTileAt(px, py);
      
      if (tileBelow === '[' || tileBelow === ']') {
        if (currentLevelIndex === 0) { // Secret Room only in Level 1
          if (!inSubArea && (px === 61 || px === 62)) {
            this.startPipeWarp('down', () => {
              enterSubArea();
            });
          } else if (inSubArea && (px === 20 || px === 21)) {
            this.startPipeWarp('down', () => {
              exitSubArea();
            });
          }
        }
      }
    }

    // --- Core Inputs and Physics ---
    // Horizontal Movement
    let acc = 0;
    if (input.right) {
      acc = 0.45;
      this.direction = 'right';
    } else if (input.left) {
      acc = -0.45;
      this.direction = 'left';
    }

    // Running Speed modifier (Shift key / Button Shoot)
    const isRunning = input.shoot;
    const maxSpeed = isRunning ? 5.5 : 3.8;

    this.vx += acc;
    this.vx *= FRICTION;
    if (Math.abs(this.vx) < 0.1) this.vx = 0;

    // Clamp speed
    if (this.vx > maxSpeed) this.vx = maxSpeed;
    if (this.vx < -maxSpeed) this.vx = -maxSpeed;

    // Jumping
    if (input.up && this.grounded) {
      this.vy = -12.5; // initial jump velocity (increased to comfortably reach 4-tile-high question blocks)
      this.grounded = false;
      RetroAudio.playSFX('jump');
    }
    
    // Variable jump height: release jump button to stop upward acceleration
    if (this.vy < -3 && !input.up) {
      this.vy = -3;
    }

    // Gravity
    this.vy += GRAVITY;
    if (this.vy > 10.0) this.vy = 10.0; // clamp fall speed

    // Apply movement (vertical first, then horizontal to avoid corner stickiness)
    this.y += this.vy;
    this.handleVerticalCollisions();
    
    this.x += this.vx;
    this.handleHorizontalCollisions();

    // Track flagpole height-bonus peak — store the highest row the player's
    // center reached while airborne in the flagpole column. Reset on landing.
    if (flagpoleCol >= 0 && !this.slidingFlag && !this.victoryWalking) {
      if (this.grounded) {
        this.flagpolePeakRow = null;
      } else {
        const centerCol = Math.floor((this.x + this.width / 2) / TILE_SIZE);
        if (centerCol === flagpoleCol) {
          const centerRow = Math.floor((this.y + this.height / 2) / TILE_SIZE);
          if (centerRow <= flagpoleBaseRow) {
            if (this.flagpolePeakRow === null || centerRow < this.flagpolePeakRow) {
              this.flagpolePeakRow = centerRow;
            }
          }
        }
      }
    }

    // Check bottom pit fall
    if (this.y > VIEW_HEIGHT) {
      if (currentLevelIndex === 2) {
        // Sky level pits: respawn but lose life
        this.takeDamage(true);
      } else {
        // Normal level pits: instant death
        this.die();
      }
    }

    // Camera follow logic (cannot scroll backward)
    const midScreen = cameraX + VIEW_WIDTH / 2;
    if (this.x > midScreen) {
      cameraX = Math.min(this.x - VIEW_WIDTH / 2, levelWidth * TILE_SIZE - VIEW_WIDTH);
    }
    
    // Left boundary lock
    if (this.x < cameraX) {
      this.x = cameraX;
      this.vx = 0;
    }

    // Animation state ticker
    if (this.vx !== 0 && this.grounded) {
      this.animTimer++;
      if (this.animTimer > (isRunning ? 4 : 7)) {
        this.animFrame = (this.animFrame + 1) % 3; // 3 frames loop
        this.animTimer = 0;
      }
    } else {
      this.animFrame = 0;
    }

    // Shooting fireballs
    if (input.shoot && this.powerState === 'fire' && this.shootCooldown === 0) {
      this.shootFireball();
    }
  }

  shootFireball() {
    this.shootCooldown = 15; // 1/4 second cooldown
    RetroAudio.playSFX('fireball');
    
    // Spawns fireball matching character types: heartball for Tuğçe!
    const isTugce = (this.type === 'tugce');
    const fX = this.direction === 'right' ? this.x + this.width : this.x - 12;
    const fY = this.y + this.height / 3;
    const fVx = this.direction === 'right' ? 6.5 : -6.5;
    
    entities.push(new Fireball(fX, fY, fVx, isTugce));
  }

  startPipeWarp(dir, callback) {
    this.pipeWarping = true;
    this.pipeWarpDir = dir;
    this.pipeWarpTimer = 0;
    this.pipeWarpCallback = callback;
    
    // Find the pipe top Y coordinate dynamically
    const px = Math.floor((this.x + this.width / 2) / TILE_SIZE);
    let py = Math.floor((this.y + this.height - 4) / TILE_SIZE);
    
    let foundPipe = false;
    for (let dy = -2; dy <= 2; dy++) {
      const tile = getTileAt(px, py + dy);
      if (tile === '[' || tile === ']') {
        this.warpPipeY = (py + dy) * TILE_SIZE;
        foundPipe = true;
        break;
      }
    }
    if (!foundPipe) {
      this.warpPipeY = 10 * TILE_SIZE; // fallback
    }

    RetroAudio.playSFX('pipe');
  }

  takeDamage(forceDie = false) {
    if (this.dead) return;
    
    if (this.starPowerTimer > 0) return; // Invincible!

    if (forceDie) {
      this.die();
      return;
    }

    if (this.invincibilityTimer > 0) return; // Flash immunity

    if (this.powerState === 'fire') {
      this.powerState = 'big';
      this.width = 24;
      this.height = 46;
      this.invincibilityTimer = 60; // 1 second flash
      RetroAudio.playSFX('powerdown');
    } else if (this.powerState === 'big') {
      this.powerState = 'small';
      this.width = 26;
      this.height = 30;
      this.y += 16; // Adjust position down so player doesn't clip (size diff 46 - 30 = 16)
      this.invincibilityTimer = 60;
      RetroAudio.playSFX('powerdown');
    } else {
      this.die();
    }
  }

  grow() {
    if (this.powerState === 'small') {
      this.powerState = 'big';
      this.width = 24;
      this.height = 46;
      this.y -= 16; // Shift up to avoid ground overlap (size diff 46 - 30 = 16)
      RetroAudio.playSFX('powerup');
      spawnScoreParticle(this.x, this.y - 10, "+BÜYÜDÜ!");
    } else if (this.powerState === 'big') {
      this.powerState = 'fire';
      RetroAudio.playSFX('powerup');
      spawnScoreParticle(this.x, this.y - 10, "+ATEŞ GÜCÜ!");
    }
  }

  starPower() {
    this.starPowerTimer = 480; // 8 seconds of absolute power
    RetroAudio.playSFX('powerup');
    RetroAudio.startBgm('love'); // Custom romantic remix!
    spawnScoreParticle(this.x, this.y - 10, "SÜPER GÜÇ!");
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    this.vx = 0;
    this.vy = -7.5; // Jump up on death
    this.dyingTimer = 0;
    
    RetroAudio.playSFX('die');
    
    lives--;
    updateStatsHUD();

    if (lives < 0) {
      setTimeout(() => {
        setGameState('GAME_OVER');
      }, 2000);
    }
  }

  handleHorizontalCollisions() {
    const tileStartX = Math.floor(this.x / TILE_SIZE);
    const tileEndX = Math.floor((this.x + this.width) / TILE_SIZE);
    const startY = Math.floor((this.y + 4) / TILE_SIZE);
    const endY = Math.floor((this.y + this.height - 4) / TILE_SIZE);

    for (let tx = tileStartX; tx <= tileEndX; tx++) {
      for (let ty = startY; ty <= endY; ty++) {
        const tile = getTileAt(tx, ty);
        // Clouds ('t') are platform-type: walked on from above but never block
        // horizontal movement, so the player can pass through them sideways.
        if (tile && tile !== 't' && isTileSolid(tile)) {
          if (this.vx > 0) {
            this.x = tx * TILE_SIZE - this.width - 0.1;
            this.vx = 0;
          } else if (this.vx < 0) {
            this.x = (tx + 1) * TILE_SIZE + 0.1;
            this.vx = 0;
          }
          return;
        }
      }
    }
  }

  // Vertical tile collision resolution
  handleVerticalCollisions() {
    this.grounded = false;

    // 4px horizontal inset prevents sticking to walls
    const startX = Math.floor((this.x + 4) / TILE_SIZE);
    const endX = Math.floor((this.x + this.width - 4) / TILE_SIZE);

    if (this.vy >= 0) {
      // Falling down: check row below feet
      const ty = Math.floor((this.y + this.height) / TILE_SIZE);
      for (let tx = startX; tx <= endX; tx++) {
        const tile = getTileAt(tx, ty);
        if (tile && isTileSolid(tile)) {
          this.y = ty * TILE_SIZE - this.height;
          this.vy = 0;
          this.grounded = true;
          break;
        }
      }
    } else {
      // Jumping up: check row above head. Clouds ('t') are platform-type tiles
      // — player passes through them when jumping up, but lands on top when
      // descending (classic Mario cloud behavior). Skip them on upward checks.
      const ty = Math.floor(this.y / TILE_SIZE);
      for (let tx = startX; tx <= endX; tx++) {
        const tile = getTileAt(tx, ty);
        if (tile && tile !== 't' && isTileSolid(tile)) {
          this.y = (ty + 1) * TILE_SIZE;
          this.vy = 0;
          this.handleBlockBump(tx, ty);
          break;
        }
      }
    }
  }

  // Resolves simple gravity collisions when automatically walking at level end
  handleSimpleGroundCollision() {
    const tileX = Math.floor((this.x + this.width / 2) / TILE_SIZE);
    const tileY = Math.floor((this.y + this.height) / TILE_SIZE);
    const tile = getTileAt(tileX, tileY);
    if (tile && isTileSolid(tile)) {
      this.y = tileY * TILE_SIZE - this.height;
      this.vy = 0;
      this.grounded = true;
    }
  }

  // Logic when player bumps block from below
  handleBlockBump(tx, ty) {
    const tile = getTileAt(tx, ty);
    
    // Flag pole trigger should not block head bumps
    if (tile === 'F') return;

    RetroAudio.playSFX('hit');

    // 1. Question Block logic
    if (tile === '?' || tile === 'm' || tile === 's' || ['T', 'U', 'G', 'Q', 'E'].includes(tile)) {
      // Change to empty Question Block
      setTileAt(tx, ty, 'e_q'); // empty question block state
      
      // Spawn items
      if (tile === '?') {
        // Spawns a coin flying up
        spawnItem(tx, ty, 'coin');
      } else if (tile === 'm') {
        // Power-up depends on player state: if small, Mushroom. If big, Flower.
        const itemType = (this.powerState === 'small') ? 'mushroom' : 'flower';
        spawnItem(tx, ty, itemType);
      } else if (tile === 's') {
        spawnItem(tx, ty, 'star');
      } else {
        // It's a custom letter! T, U, Ğ (represented as G), Ç (represented as Q), E
        let characterLetter = tile;
        if (characterLetter === 'G') characterLetter = 'Ğ';
        if (characterLetter === 'Q') characterLetter = 'Ç';
        spawnItem(tx, ty, `letter_${characterLetter}`);
      }
    }
    
    // 2. Destructible Bricks logic — bricks contain a single coin
    if (tile === 'b') {
      if (this.powerState !== 'small') {
        // Big player shatters the brick (coin lost in the rubble — classic Mario)
        setTileAt(tx, ty, ' ');
        RetroAudio.playSFX('stomp');
        spawnBrickDebris(tx * TILE_SIZE, ty * TILE_SIZE);
      } else {
        // Small player bumps the brick and pops out the hidden coin
        spawnItem(tx, ty, 'coin');
        setTileAt(tx, ty, 'e_q');
        bounceBlock(tx, ty);
      }
    }
  }

  draw() {
    ctx.save();
    
    // Clip when pipe warping (dynamically calculated pipe top edge)
    if (this.pipeWarping && this.warpPipeY !== undefined) {
      ctx.beginPath();
      ctx.rect(0, 0, VIEW_WIDTH, this.warpPipeY);
      ctx.clip();
    }
    
    // Flip sprite horizontally if moving left
    let flip = this.direction === 'left';
    
    // Flicker during invincibility states
    if (this.invincibilityTimer > 0 && Math.floor(this.invincibilityTimer / 4) % 2 === 0) {
      ctx.restore();
      return;
    }

    // Star power wild flashing color overlays
    if (this.starPowerTimer > 0 && Math.floor(this.starPowerTimer / 3) % 2 === 0) {
      ctx.filter = `hue-rotate(${Math.floor(Math.random() * 360)}deg) saturate(2)`;
    }

    // Determine correct sprite tag
    let spriteName = '';
    
    if (this.dead) {
      spriteName = `${this.type}_dead`;
    } else {
      const statePrefix = (this.powerState === 'small') ? 'small' : 'big';
      const animType = (this.grounded === false) ? 'jump' : (this.vx !== 0 ? `walk${this.animFrame === 2 ? '2' : '1'}` : 'stand');
      spriteName = `${this.type}_${statePrefix}_${animType}`;
    }

    const sprite = Assets.sprites[spriteName];
    if (sprite) {
      const drawX = Math.floor(this.x - cameraX);
      const drawY = Math.floor(this.y);
      
      if (flip) {
        ctx.translate(drawX + this.width / 2, drawY + this.height / 2);
        ctx.scale(-1, 1);
        ctx.drawImage(sprite, -this.width / 2, -this.height / 2, this.width, this.height);
      } else {
        ctx.drawImage(sprite, drawX, drawY, this.width, this.height);
      }
    } else {
      // Fallback color box
      ctx.fillStyle = this.type === 'tugce' ? 'pink' : 'red';
      ctx.fillRect(Math.floor(this.x - cameraX), Math.floor(this.y), this.width, this.height);
    }
    
    ctx.restore();
  }
}

// ----------------------------------------------------
// ENEMY CLASSES
// ----------------------------------------------------

class Enemy {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type; // 'goomba', 'koopa', 'shell', 'bowser'
    this.vx = -1.0;
    this.vy = 0;
    this.width = (type === 'bowser') ? 64 : 32;
    this.height = (type === 'bowser') ? 64 : 32;
    this.dead = false;
    this.deadTimer = 0;
    
    // Animation frames
    this.animFrame = 0;
    this.animTimer = 0;
    
    // Specific states for Koopa/Shell
    this.shellSpeed = 8.5;
    this.isKickedShell = false;
    
    // Bowser stats
    this.bowserHp = 10;
    this.jumpTimer = 120;
    this.shootTimer = 180;
    this.grounded = false;
  }

  update() {
    if (this.dead) {
      if (this.type === 'goomba') {
        this.deadTimer++;
        if (this.deadTimer > 40) {
          // Remove from active list
          const index = entities.indexOf(this);
          if (index > -1) entities.splice(index, 1);
        }
      }
      return;
    }

    // Apply Gravity
    this.vy += GRAVITY;
    this.y += this.vy;
    this.handleVerticalCollisions();

    // Cliff/Gap Edge detection: turn around if about to walk off a ledge
    if (this.grounded && this.type !== 'bowser' && this.type !== 'shell') {
      const nextX = this.vx > 0 ? this.x + this.width + 4 : this.x - 4;
      const checkTx = Math.floor(nextX / TILE_SIZE);
      const checkTy = Math.floor((this.y + this.height + 4) / TILE_SIZE);
      const bodyTy = Math.floor((this.y + this.height - 4) / TILE_SIZE);

      const tileBelowNext = getTileAt(checkTx, checkTy);
      const tileInFront = getTileAt(checkTx, bodyTy);

      // Only turn around due to a cliff if there is no solid wall directly in front
      if (!tileInFront || !isTileSolid(tileInFront)) {
        if (!tileBelowNext || !isTileSolid(tileBelowNext)) {
          this.vx = -this.vx;
        }
      }
    }

    // Horizontal Movement
    this.x += this.vx;
    this.handleHorizontalCollisions();

    // Bowser Boss AI
    if (this.type === 'bowser') {
      this.updateBowserAI();
      return;
    }

    // Animation frame ticker
    this.animTimer++;
    if (this.animTimer > 12) {
      this.animFrame = (this.animFrame + 1) % 2;
      this.animTimer = 0;
    }

    // Enemy deletion if fell into pits
    if (this.y > VIEW_HEIGHT + 50) {
      const index = entities.indexOf(this);
      if (index > -1) entities.splice(index, 1);
    }
  }

  updateBowserAI() {
    // Face player
    if (player) {
      if (player.x < this.x) {
        this.vx = -0.5; // Walk slowly left
      } else {
        this.vx = 0.5; // Walk slowly right
      }
    }

    // Jump occasionally
    this.jumpTimer--;
    if (this.jumpTimer <= 0) {
      this.vy = -6.5;
      this.jumpTimer = 140 + Math.random() * 80;
    }

    // Breathe fire waves
    this.shootTimer--;
    if (this.shootTimer <= 0) {
      RetroAudio.playSFX('boss_roar');
      // Spawn fire breath entity moving left
      entities.push(new BowserFire(this.x - 16, this.y + 16, -4.5));
      this.shootTimer = 120 + Math.random() * 60;
    }

    // Animation loop
    this.animTimer++;
    if (this.animTimer > 10) {
      this.animFrame = (this.animFrame + 1) % 2;
      this.animTimer = 0;
    }
  }

  handleHorizontalCollisions() {
    const tileStartX = Math.floor(this.x / TILE_SIZE);
    const tileEndX = Math.floor((this.x + this.width) / TILE_SIZE);
    const startY = Math.floor((this.y + 4) / TILE_SIZE);
    const endY = Math.floor((this.y + this.height - 4) / TILE_SIZE);

    for (let tx = tileStartX; tx <= tileEndX; tx++) {
      for (let ty = startY; ty <= endY; ty++) {
        const tile = getTileAt(tx, ty);
        if (tile && isTileSolid(tile)) {
          if (this.vx > 0) {
            this.x = tx * TILE_SIZE - this.width - 0.1;
            this.vx = -this.vx; // Reverse path
          } else if (this.vx < 0) {
            this.x = (tx + 1) * TILE_SIZE + 0.1;
            this.vx = -this.vx; // Reverse path
          }
          return;
        }
      }
    }
  }

  handleVerticalCollisions() {
    this.grounded = false;

    // 4px horizontal inset prevents sticking to walls
    const startX = Math.floor((this.x + 4) / TILE_SIZE);
    const endX = Math.floor((this.x + this.width - 4) / TILE_SIZE);

    if (this.vy >= 0) {
      // Falling down: check row below feet
      const ty = Math.floor((this.y + this.height) / TILE_SIZE);
      for (let tx = startX; tx <= endX; tx++) {
        const tile = getTileAt(tx, ty);
        if (tile && isTileSolid(tile)) {
          this.y = ty * TILE_SIZE - this.height;
          this.vy = 0;
          this.grounded = true;
          break;
        }
      }
    } else {
      // Jumping up: check row above head
      const ty = Math.floor(this.y / TILE_SIZE);
      for (let tx = startX; tx <= endX; tx++) {
        const tile = getTileAt(tx, ty);
        if (tile && isTileSolid(tile)) {
          this.y = (ty + 1) * TILE_SIZE;
          this.vy = 0;
          break;
        }
      }
    }
  }

  stomp() {
    if (this.type === 'goomba') {
      this.dead = true;
      this.vx = 0;
      this.vy = 0;
      this.deadTimer = 0;
      RetroAudio.playSFX('stomp');
      spawnScoreParticle(this.x, this.y - 10, "100");
      addScore(100);
    } else if (this.type === 'koopa') {
      // Transform into inert shell
      this.type = 'shell';
      this.vx = 0;
      this.width = 30;
      this.height = 20; // smaller bounding box
      this.y += 10;
      RetroAudio.playSFX('stomp');
      spawnScoreParticle(this.x, this.y - 10, "200");
      addScore(200);
    } else if (this.type === 'shell') {
      // Kick the shell!
      if (this.vx === 0) {
        this.vx = player.x < this.x ? this.shellSpeed : -this.shellSpeed;
        this.isKickedShell = true;
        RetroAudio.playSFX('coin');
      } else {
        // Stop sliding
        this.vx = 0;
        this.isKickedShell = false;
      }
    }
  }

  hitByFireball() {
    if (this.type === 'bowser') {
      this.bowserHp--;
      RetroAudio.playSFX('boss_roar');
      // Star/fire flicker effect
      spawnScoreParticle(this.x + 16, this.y - 10, `-1 HP`);
      
      if (this.bowserHp <= 0) {
        this.dead = true;
        // Explode
        const bridgeX = 99; // bridge coordinate in Castle Level
        triggerBridgeCollapse();
      }
      return;
    }

    // Normal enemies die instantly
    this.dead = true;
    this.vy = -6; // flip upside down and fall offscreen
    this.vx = Math.random() > 0.5 ? 2.5 : -2.5;
    
    RetroAudio.playSFX('stomp');
    spawnScoreParticle(this.x, this.y - 10, "100");
    addScore(100);
    
    // Remove entity after a delay
    setTimeout(() => {
      const idx = entities.indexOf(this);
      if (idx > -1) entities.splice(idx, 1);
    }, 1500);
  }

  draw() {
    let spriteName = '';
    if (this.type === 'goomba') {
      spriteName = this.dead ? 'enemy_goomba_flat' : `enemy_goomba${this.animFrame + 1}`;
    } else if (this.type === 'koopa') {
      spriteName = `enemy_koopa${this.animFrame + 1}`;
    } else if (this.type === 'shell') {
      spriteName = 'enemy_koopa_shell';
    } else if (this.type === 'bowser') {
      spriteName = this.shootTimer < 30 ? 'enemy_bowser2' : 'enemy_bowser1';
    }

    const sprite = Assets.sprites[spriteName];
    if (sprite) {
      // Flip sprite to match direction
      ctx.save();
      const flip = this.vx > 0;
      const drawX = Math.floor(this.x - cameraX);
      const drawY = Math.floor(this.y);
      
      // Bowser draw is larger
      const w = this.type === 'bowser' ? 64 : this.width;
      const h = this.type === 'bowser' ? 64 : this.height;
      
      if (flip) {
        ctx.translate(drawX + w / 2, drawY + h / 2);
        ctx.scale(-1, 1);
        ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
      } else {
        ctx.drawImage(sprite, drawX, drawY, w, h);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = this.type === 'bowser' ? 'green' : 'brown';
      ctx.fillRect(Math.floor(this.x - cameraX), Math.floor(this.y), this.width, this.height);
    }
  }
}

// ----------------------------------------------------
// ITEM CLASSES
// ----------------------------------------------------

class Item {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type; // 'mushroom', 'flower', 'star', 'coin_jump', 'letter_X'
    this.width = 32;
    this.height = 32;
    
    // Spawn animation rising up
    this.vy = -3.5;
    this.vx = 0;
    this.rising = true;
    this.riseTargetY = y - 32;
    
    // Star bounce physics
    this.bounciness = -6.0;
    this.waveTimer = 0; // for Hearts floating sine waves
  }

  update() {
    if (this.rising) {
      this.y += this.vy;
      if (this.y <= this.riseTargetY) {
        this.rising = false;
        this.vy = 0;
        
        // Normal horizontal velocity once fully spawned
        if (this.type === 'mushroom') {
          this.vx = 2.0;
        } else if (this.type === 'star') {
          this.vx = 2.5;
        } else if (this.type === 'coin_jump') {
          // Instant collect coins
          addCoin();
          const idx = entities.indexOf(this);
          if (idx > -1) entities.splice(idx, 1);
        }
      }
      return;
    }

    // Static flower doesn't move
    if (this.type === 'flower' || this.type.startsWith('letter_')) {
      // Just hover gently
      this.y += Math.sin(Date.now() / 200) * 0.2;
      return;
    }

    // Apply gravity
    this.vy += GRAVITY;
    this.y += this.vy;
    this.handleVerticalCollisions();

    this.x += this.vx;
    this.handleHorizontalCollisions();

    // Check bottom boundary deletion
    if (this.y > VIEW_HEIGHT + 32) {
      const idx = entities.indexOf(this);
      if (idx > -1) entities.splice(idx, 1);
    }
  }

  handleVerticalCollisions() {
    const tileStartX = Math.floor((this.x + 0.1) / TILE_SIZE);
    const tileEndX = Math.floor((this.x + this.width - 0.1) / TILE_SIZE);
    const tileStartY = Math.floor(this.y / TILE_SIZE);
    const tileEndY = Math.floor((this.y + this.height) / TILE_SIZE);

    for (let tx = tileStartX; tx <= tileEndX; tx++) {
      for (let ty = tileStartY; ty <= tileEndY; ty++) {
        const tile = getTileAt(tx, ty);
        if (tile && isTileSolid(tile)) {
          if (this.vy >= 0) {
            this.y = ty * TILE_SIZE - this.height;
            
            // Star bounces back up
            if (this.type === 'star') {
              this.vy = this.bounciness;
            } else {
              this.vy = 0;
            }
          }
        }
      }
    }
  }

  handleHorizontalCollisions() {
    const tileStartX = Math.floor(this.x / TILE_SIZE);
    const tileEndX = Math.floor((this.x + this.width) / TILE_SIZE);
    const tileStartY = Math.floor((this.y + 0.1) / TILE_SIZE);
    const tileEndY = Math.floor((this.y + this.height - 0.1) / TILE_SIZE);

    for (let tx = tileStartX; tx <= tileEndX; tx++) {
      for (let ty = tileStartY; ty <= tileEndY; ty++) {
        const tile = getTileAt(tx, ty);
        if (tile && isTileSolid(tile)) {
          if (this.vx > 0) {
            this.x = tx * TILE_SIZE - this.width - 0.1;
            this.vx = -this.vx;
          } else if (this.vx < 0) {
            this.x = (tx + 1) * TILE_SIZE + 0.1;
            this.vx = -this.vx;
          }
        }
      }
    }
  }

  collect() {
    // Remove self from screen
    const index = entities.indexOf(this);
    if (index > -1) entities.splice(index, 1);

    if (this.type === 'mushroom') {
      player.grow();
      addScore(1000);
    } else if (this.type === 'flower') {
      player.grow();
      addScore(1000);
    } else if (this.type === 'star') {
      player.starPower();
      addScore(1000);
    } else if (this.type.startsWith('letter_')) {
      const letter = this.type.split('_')[1]; // T, U, Ğ, Ç, E
      collectedLetters[letter] = true;
      RetroAudio.playSFX('stage_clear');
      
      // Floating score message
      spawnScoreParticle(this.x, this.y - 12, `HARF [${letter}] KURTARILDI!`);
      addScore(2000);
      updateStatsHUD();
    }
  }

  draw() {
    let spriteName = '';
    if (this.type === 'mushroom') spriteName = 'item_mushroom';
    else if (this.type === 'flower') spriteName = 'item_flower';
    else if (this.type === 'star') spriteName = 'item_star';
    else if (this.type === 'coin_jump') spriteName = `item_coin${Math.floor(Date.now() / 80) % 4 + 1}`;
    else if (this.type.startsWith('letter_')) {
      const char = this.type.split('_')[1];
      // Convert standard letters to match Assets mapping
      let spriteChar = char;
      if (char === 'Ğ') spriteChar = 'G';
      if (char === 'Ç') spriteChar = 'C';
      spriteName = `letter_${spriteChar}`;
    }

    const sprite = Assets.sprites[spriteName];
    if (sprite) {
      ctx.drawImage(sprite, Math.floor(this.x - cameraX), Math.floor(this.y), this.width, this.height);
    } else {
      ctx.fillStyle = 'orange';
      ctx.fillRect(Math.floor(this.x - cameraX), Math.floor(this.y), this.width, this.height);
    }
  }
}

// ----------------------------------------------------
// PROJECTILE CLASSES
// ----------------------------------------------------

class Fireball {
  constructor(x, y, vx, isTugce) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = 2.0; // horizontal hop bounce
    this.width = 12;
    this.height = 12;
    this.isTugce = isTugce; // If true, shoots heartballs!
  }

  update() {
    this.vy += GRAVITY;
    this.y += this.vy;
    
    // Resolve vertical collisions
    const tileStartX = Math.floor(this.x / TILE_SIZE);
    const tileEndX = Math.floor((this.x + this.width) / TILE_SIZE);
    const tileStartY = Math.floor(this.y / TILE_SIZE);
    const tileEndY = Math.floor((this.y + this.height) / TILE_SIZE);

    for (let tx = tileStartX; tx <= tileEndX; tx++) {
      for (let ty = tileStartY; ty <= tileEndY; ty++) {
        const tile = getTileAt(tx, ty);
        if (tile && isTileSolid(tile)) {
          if (this.vy > 0) {
            this.y = ty * TILE_SIZE - this.height;
            this.vy = -4.5; // Bounce up!
          } else {
            // Hit ceiling: destroy fireball
            this.destroy();
            return;
          }
        }
      }
    }

    this.x += this.vx;
    
    // Resolve horizontal collisions
    for (let tx = tileStartX; tx <= tileEndX; tx++) {
      for (let ty = tileStartY; ty <= tileEndY; ty++) {
        const tile = getTileAt(tx, ty);
        if (tile && isTileSolid(tile)) {
          this.destroy();
          return;
        }
      }
    }

    // Check hit enemies
    for (let ent of entities) {
      if (ent instanceof Enemy && !ent.dead) {
        // Simple bounding box intersect
        if (this.x < ent.x + ent.width &&
            this.x + this.width > ent.x &&
            this.y < ent.y + ent.height &&
            this.y + this.height > ent.y) {
          
          ent.hitByFireball();
          this.destroy();
          return;
        }
      }
    }

    // Screen bound deletion
    if (this.x < cameraX || this.x > cameraX + VIEW_WIDTH || this.y > VIEW_HEIGHT) {
      this.destroy();
    }
  }

  destroy() {
    const idx = entities.indexOf(this);
    if (idx > -1) entities.splice(idx, 1);
  }

  draw() {
    const spriteName = this.isTugce ? 'weapon_heartball' : 'weapon_fireball';
    const sprite = Assets.sprites[spriteName];
    if (sprite) {
      ctx.drawImage(sprite, Math.floor(this.x - cameraX), Math.floor(this.y), this.width, this.height);
    } else {
      ctx.fillStyle = 'red';
      ctx.fillRect(Math.floor(this.x - cameraX), Math.floor(this.y), this.width, this.height);
    }
  }
}

class BowserFire {
  constructor(x, y, vx) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.width = 32;
    this.height = 16;
  }

  update() {
    this.x += this.vx;
    
    // Delete if offscreen
    if (this.x < cameraX - 50) {
      const idx = entities.indexOf(this);
      if (idx > -1) entities.splice(idx, 1);
      return;
    }

    // Check hit player
    if (player && !player.dead && player.starPowerTimer === 0) {
      if (this.x < player.x + player.width &&
          this.x + this.width > player.x &&
          this.y < player.y + player.height &&
          this.y + this.height > player.y) {
        player.takeDamage();
      }
    }
  }

  draw() {
    const sprite = Assets.sprites['weapon_bossfire'];
    if (sprite) {
      ctx.drawImage(sprite, Math.floor(this.x - cameraX), Math.floor(this.y), this.width, this.height);
    } else {
      ctx.fillStyle = 'orange';
      ctx.fillRect(Math.floor(this.x - cameraX), Math.floor(this.y), this.width, this.height);
    }
  }
}

// ----------------------------------------------------
// TILE AND WORLD MATRIX HELPERS
// ----------------------------------------------------

function getTileAt(tx, ty) {
  if (tx < 0 || tx >= levelWidth || ty < 0 || ty >= 14) return null;
  return levelTiles[ty][tx];
}

function setTileAt(tx, ty, tileChar) {
  if (tx < 0 || tx >= levelWidth || ty < 0 || ty >= 14) return;
  levelTiles[ty][tx] = tileChar;
}

function isTileSolid(tile) {
  return [
    'g', 'b', '#', 'C', '[', ']', '(', ')', 'e_q', 'e', 'tile_solid',
    '?', 'm', 's', 'T', 'U', 'Ğ', 'Ç', 'E', 'G', 'Q', 't'
  ].includes(tile);
}

// ----------------------------------------------------
// WORLD ACTIONS, BUMPS & COLLAPSE
// ----------------------------------------------------

function spawnItem(tx, ty, type) {
  const spawnX = tx * TILE_SIZE;
  const spawnY = ty * TILE_SIZE;
  
  if (type === 'coin') {
    // Synthesize Coin FX, show coin bounce particle, increment HUD
    RetroAudio.playSFX('coin');
    addCoin();
    entities.push(new Item(spawnX, spawnY, 'coin_jump'));
  } else {
    // Spawns items rising from block (Mushroom, Flower, Star, or Letters)
    entities.push(new Item(spawnX, spawnY, type));
  }
}

function bounceBlock(tx, ty) {
  // Simple visual offset bounce simulation using floating particles
  spawnScoreParticle(tx * TILE_SIZE + 8, ty * TILE_SIZE - 4, "^");
}

function spawnBrickDebris(x, y) {
  // Spawn 4 tiny pixel pieces shooting off
  particles.push({ x: x, y: y, vx: -2.5, vy: -5, life: 30 });
  particles.push({ x: x + 16, y: y, vx: 2.5, vy: -5, life: 30 });
  particles.push({ x: x, y: y + 16, vx: -1.5, vy: -3, life: 30 });
  particles.push({ x: x + 16, y: y + 16, vx: 1.5, vy: -3, life: 30 });
}

function spawnScoreParticle(x, y, text) {
  particles.push({
    x: x,
    y: y,
    text: text,
    vy: -1.5,
    life: 50
  });
}

// Level 4 Special: Bowser bridge collapsing sequence when axe is collected
function triggerBridgeCollapse() {
  let col = 95; // starting col of bridge
  const endCol = 104; // ending col of bridge
  RetroAudio.playSFX('flag');

  const collapseStep = () => {
    if (col <= endCol) {
      // Remove bridge blocks ('e')
      for (let r = 0; r < 14; r++) {
        if (getTileAt(col, r) === 'e') {
          setTileAt(col, r, ' ');
          spawnBrickDebris(col * TILE_SIZE, r * TILE_SIZE);
        }
      }
      col++;
      setTimeout(collapseStep, 100);
    } else {
      // Bowser falls down to lava
      for (let ent of entities) {
        if (ent.type === 'bowser') {
          ent.dead = true;
          ent.vy = 5; // Sink straight down
        }
      }
      
      // Open Castle Gate Transition
      setTimeout(() => {
        setGameState('VICTORY');
      }, 1500);
    }
  };
  collapseStep();
}

// ----------------------------------------------------
// GAME STATE MANAGEMENT
// ----------------------------------------------------

function setGameState(state) {
  gameState = state;
  
  // Hide all overlay screens
  document.getElementById('startScreen').classList.remove('active');
  document.getElementById('gameOverScreen').classList.remove('active');
  document.getElementById('victoryScreen').classList.remove('active');

  if (state === 'START_MENU') {
    document.getElementById('startScreen').classList.add('active');
  } else if (state === 'PLAYING') {
    // Init audio on play gesture
    RetroAudio.init();
    loadLevel(currentLevelIndex);
    gameCanvas.focus();
    if (document.activeElement) {
      document.activeElement.blur();
    }
  } else if (state === 'GAME_OVER') {
    document.getElementById('gameOverScreen').classList.add('active');
    
    // Set collected score HUD
    let listHTML = '';
    Object.keys(collectedLetters).forEach(char => {
      listHTML += `<span class="letter-box" style="background:${collectedLetters[char] ? '#ff0055':'#444'}">${char}</span>`;
    });
    document.getElementById('gameOverLetters').innerHTML = listHTML;
  } else if (state === 'VICTORY') {
    document.getElementById('victoryScreen').classList.add('active');
    RetroAudio.startBgm('love'); // Sweet victory melody loops
    
    // Inject custom interactive falling pixel hearts on victory page!
    triggerVictoryConfetti();
  }
}

function loadLevel(index) {
  currentLevelIndex = index;
  const levelData = LEVELS[index];
  inSubArea = false;
  savedMainArea = null;
  
  // Reset lists
  entities = [];
  particles = [];
  cameraX = 0;
  
  // Parse Tilemap grid
  levelWidth = levelData.map[0].length;
  levelTiles = [];
  for (let r = 0; r < 14; r++) {
    levelTiles[r] = [];
    const mapRow = levelData.map[r];
    for (let c = 0; c < levelWidth; c++) {
      const tileChar = mapRow[c];
      
      // Spawn items/entities programmatically instead of placing them static
      if (tileChar === '1') {
        entities.push(new Enemy(c * TILE_SIZE, r * TILE_SIZE, 'goomba'));
        levelTiles[r][c] = ' ';
      } else if (tileChar === '2') {
        entities.push(new Enemy(c * TILE_SIZE, r * TILE_SIZE, 'koopa'));
        levelTiles[r][c] = ' ';
      } else if (tileChar === 'B') {
        entities.push(new Enemy(c * TILE_SIZE, (r - 1) * TILE_SIZE, 'bowser'));
        levelTiles[r][c] = ' ';
      } else {
        levelTiles[r][c] = tileChar;
      }
    }
  }

  // Locate the flagpole so we can detect column touches at any height.
  flagpoleCol = -1;
  flagpoleBaseRow = -1;
  for (let r = 0; r < 14; r++) {
    for (let c = 0; c < levelWidth; c++) {
      if (levelTiles[r][c] === 'F') {
        flagpoleCol = c;
        flagpoleBaseRow = r;
      }
    }
  }

  // Create player
  const playerY = 11 * TILE_SIZE; // On ground level
  player = new Player(64, playerY, characterType);
  
  // Start level music
  RetroAudio.startBgm(levelData.bgMusic);
  
  updateStatsHUD();
}

function enterSubArea() {
  if (inSubArea) return;
  
  // Save current main area state
  savedMainArea = {
    levelTiles: JSON.parse(JSON.stringify(levelTiles)),
    entities: entities, // Save references to active entities
    cameraX: cameraX,
    levelWidth: levelWidth
  };
  
  inSubArea = true;
  
  // Load subMap of current level
  const levelData = LEVELS[currentLevelIndex];
  const subMap = levelData.subMap;
  if (!subMap) return;
  
  levelWidth = subMap[0].length;
  levelTiles = [];
  entities = [];
  particles = [];
  cameraX = 0;
  
  for (let r = 0; r < 14; r++) {
    levelTiles[r] = [];
    const mapRow = subMap[r];
    for (let c = 0; c < levelWidth; c++) {
      levelTiles[r][c] = mapRow[c];
    }
  }
  
  // Place player inside the entry pipe (col 2-3) and make them emerge up!
  const px = 2;
  let py = 10;
  for (let r = 0; r < 14; r++) {
    const tile = subMap[r][px];
    if (tile === '[' || tile === ']') {
      py = r;
      break;
    }
  }
  player.x = px * TILE_SIZE + 4;
  player.y = py * TILE_SIZE;
  player.vx = 0;
  player.vy = 0;
  player.startPipeWarp('up', () => {
    // Done emerging!
  });
  
  // Switch music to underworld theme!
  RetroAudio.startBgm('underworld');
}

function exitSubArea() {
  if (!inSubArea || !savedMainArea) return;
  
  // Restore main area state
  levelTiles = savedMainArea.levelTiles;
  entities = savedMainArea.entities;
  cameraX = savedMainArea.cameraX;
  levelWidth = savedMainArea.levelWidth;
  
  inSubArea = false;
  savedMainArea = null;
  
  // Place player at the exit pipe in the main area (col 86-87 in Level 1) and make them emerge up!
  const px = 86;
  let py = 9;
  for (let r = 0; r < 14; r++) {
    const tile = levelTiles[r][px];
    if (tile === '[' || tile === ']') {
      py = r;
      break;
    }
  }
  player.x = px * TILE_SIZE + 4;
  player.y = py * TILE_SIZE;
  player.vx = 0;
  player.vy = 0;
  player.startPipeWarp('up', () => {
    // Done emerging!
  });
  
  // Restore main area music
  RetroAudio.startBgm(LEVELS[currentLevelIndex].bgMusic);
}

function respawnPlayer() {
  if (lives < 0) return;
  loadLevel(currentLevelIndex);
}

function triggerLevelComplete() {
  // Move to next level
  if (currentLevelIndex < LEVELS.length - 1) {
    currentLevelIndex++;
    loadLevel(currentLevelIndex);
  } else {
    // Reached final castle victory!
    setGameState('VICTORY');
  }
}

// ----------------------------------------------------
// UI HUD COUNTERS
// ----------------------------------------------------

function addCoin() {
  coins++;
  if (coins >= 100) {
    coins = 0;
    lives++;
  }
  addScore(200);
  updateStatsHUD();
}

function addScore(amount) {
  score += amount;
  updateStatsHUD();
}

function updateStatsHUD() {
  // Update browser document details or keep hud updated
}

function triggerVictoryConfetti() {
  const container = document.querySelector('.confetti-container');
  container.innerHTML = '';
  
  const emojis = ['⭐', '✨', '🎂', '🎉', '🎁'];
  
  // Spawn 60 tiny pulsating pixel party emojis falling down
  for (let i = 0; i < 60; i++) {
    const heart = document.createElement('div');
    heart.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    heart.style.position = 'absolute';
    heart.style.left = Math.random() * 100 + '%';
    heart.style.top = -20 - Math.random() * 80 + 'px';
    heart.style.fontSize = 10 + Math.random() * 20 + 'px';
    heart.style.opacity = 0.5 + Math.random() * 0.5;
    
    // Add CSS Animation details dynamically
    const duration = 2.5 + Math.random() * 4.0;
    const delay = Math.random() * 5.0;
    heart.style.animation = `fallDown ${duration}s linear ${delay}s infinite`;
    container.appendChild(heart);
  }
  
  // Inject keyframe animation dynamically if it doesn't exist
  if (!document.getElementById('confettiStyle')) {
    const style = document.createElement('style');
    style.id = 'confettiStyle';
    style.innerHTML = `
      @keyframes fallDown {
        0% { transform: translateY(0) rotate(0deg); opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 0.8; }
        100% { transform: translateY(500px) rotate(360deg); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

// ----------------------------------------------------
// CANVAS GRAPHICS GAME LOOP RENDERER
// ----------------------------------------------------

function gameLoop() {
  updateGame();
  drawGame();
  requestAnimationFrame(gameLoop);
}

function updateGame() {
  if (gameState !== 'PLAYING') return;

  // Update Player
  if (player) player.update();

  // Update Entities
  for (let i = entities.length - 1; i >= 0; i--) {
    const ent = entities[i];
    ent.update();
    
    // Check contact collisions with player
    if (player && !player.dead && !ent.dead) {
      // Simple bounding box intersection
      if (player.x < ent.x + ent.width &&
          player.x + player.width > ent.x &&
          player.y < ent.y + ent.height &&
          player.y + player.height > ent.y) {
        
        if (ent instanceof Item) {
          ent.collect();
        } else if (ent instanceof Enemy) {
          // Boss Axe collection ends level 4 instantly
          if (ent.type === 'bowser' && ent.dead) {
            // Already dead, ignore
          } else {
            // Check if jumping on enemy head
            const isJumpingDown = player.vy > 0 && (player.y + player.height - player.vy <= ent.y + 12);
            if (isJumpingDown && ent.type !== 'bowser') {
              // Stomp enemy!
              player.vy = -5.8; // small bounce
              ent.stomp();
            } else {
              // Star power invincibility kills enemy on touch
              if (player.starPowerTimer > 0) {
                ent.hitByFireball();
              } else {
                player.takeDamage();
              }
            }
          }
        }
      }
    }
  }

  // Update Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life--;
    if (p.life <= 0) {
      particles.splice(i, 1);
    } else {
      if (p.text) {
        p.y += p.vy; // float up text
      } else {
        // Brick debris gravity arcs
        p.vy += 0.3;
        p.x += p.vx;
        p.y += p.vy;
      }
    }
  }

  // Check Flagpole or Boss Axe interactions
  if (player && !player.dead && !player.slidingFlag && !player.victoryWalking) {
    // Flagpole grab — fire when the player has touched the pole column in the
    // air AND begun descending (or already at the base row). Score & coin
    // reward scale with how high they grabbed (classic SMB height bonus).
    if (player.flagpolePeakRow !== null && flagpoleCol >= 0) {
      const peakRow = player.flagpolePeakRow;
      const triggerNow = player.vy >= 0 || peakRow <= 1;
      if (triggerNow) {
        // tier = 0 (touched only at base) up to flagpoleBaseRow-1 (top of pole)
        const tier = Math.max(0, flagpoleBaseRow - peakRow);
        const score = 500 * (tier + 1);
        const coinReward = 1 + tier;

        player.slidingFlag = true;
        player.vx = 0;
        player.vy = 1;
        player.x = flagpoleCol * TILE_SIZE + 4; // snap to pole
        addScore(score);
        for (let i = 0; i < coinReward; i++) addCoin();
        RetroAudio.playSFX('flag');
        spawnScoreParticle(player.x, player.y - 10, '+' + score);
        spawnScoreParticle(player.x, player.y - 26, '+' + coinReward + ' altın');
        player.flagpolePeakRow = null;
      }
    }

    // Boss axe (Level 4)
    const playerTileX = Math.floor((player.x + player.width / 2) / TILE_SIZE);
    const playerTileY = Math.floor((player.y + player.height / 2) / TILE_SIZE);
    const centerTile = getTileAt(playerTileX, playerTileY);
    if (centerTile === 'A') {
      setTileAt(playerTileX, playerTileY, ' ');
      triggerBridgeCollapse();
    }
  }
}

function setImageSmoothing(enabled) {
  ctx.imageSmoothingEnabled = enabled;
  ctx.mozImageSmoothingEnabled = enabled;
  ctx.webkitImageSmoothingEnabled = enabled;
  ctx.msImageSmoothingEnabled = enabled;
}

function drawGame() {
  ctx.save();
  ctx.scale(2, 2);
  // Apply Y camera offset so the world is shown shifted up; this lets us hide
  // the topmost rows (mostly empty sky) while keeping player & ground in view.
  ctx.translate(0, -CAMERA_Y);

  // Total visible vertical span (world coords) after the camera Y offset.
  const skyH = VIEW_HEIGHT + CAMERA_Y;
  // Clear with vertical gradient sky background (or black for sub-areas)
  if (inSubArea) {
    setImageSmoothing(false);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, VIEW_WIDTH, skyH);
  } else {
    setImageSmoothing(true); // Smooth sky gradients
    const skyGrad = ctx.createLinearGradient(0, 0, 0, skyH);
    if (currentLevelIndex === 0) {
      // Level 0: Grassland (Day Blue)
      skyGrad.addColorStop(0, '#1976d2');
      skyGrad.addColorStop(0.5, '#64b5f6');
      skyGrad.addColorStop(1, '#bbdefb');
    } else if (currentLevelIndex === 1) {
      // Level 1: Cavern (Twilight Indigo)
      skyGrad.addColorStop(0, '#0a0518');
      skyGrad.addColorStop(0.5, '#120924');
      skyGrad.addColorStop(1, '#22123b');
    } else if (currentLevelIndex === 2) {
      // Level 2: Sky (Sunset Horizon)
      skyGrad.addColorStop(0, '#ff5722');
      skyGrad.addColorStop(0.3, '#ff9800');
      skyGrad.addColorStop(0.7, '#ffc107');
      skyGrad.addColorStop(1, '#ffe082');
    } else if (currentLevelIndex === 3) {
      // Level 3: Castle (Fiery Volcano Glow)
      skyGrad.addColorStop(0, '#110502');
      skyGrad.addColorStop(0.5, '#3e1105');
      skyGrad.addColorStop(1, '#bf360c');
    } else {
      skyGrad.addColorStop(0, LEVELS[currentLevelIndex].skyColor || '#5c94fc');
      skyGrad.addColorStop(1, '#ffffff');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, VIEW_WIDTH, skyH);
  }

  if (gameState !== 'PLAYING') {
    ctx.restore();
    return;
  }

  // Render beautiful parallax background elements for outdoor levels
  const skyColor = LEVELS[currentLevelIndex].skyColor;
  const isOutdoor = (skyColor !== '#000000' && skyColor !== '#1d0f28');
  if (!inSubArea && isOutdoor) {
    setImageSmoothing(true); // Toggled to true for backgrounds
    // 1. Far Background Clouds (Parallax Factor: 0.1)
    const cloudParallaxX = cameraX * 0.1;
    const cloudSpacing = 240;
    const startCloudIdx = Math.floor((cloudParallaxX - 256) / cloudSpacing);
    const endCloudIdx = Math.floor((cloudParallaxX + VIEW_WIDTH + 256) / cloudSpacing);
    for (let i = startCloudIdx; i <= endCloudIdx; i++) {
      const x = i * cloudSpacing - cloudParallaxX;
      const y = 20 + (i % 3) * 15;
      const sprite = Assets.sprites['bg_cloud_large'];
      if (sprite) {
        ctx.drawImage(sprite, Math.floor(x), Math.floor(y), 256, 96);
      }
    }

    // 2. Distant Mountains (Parallax Factor: 0.3)
    const mountainParallaxX = cameraX * 0.3;
    const mountainSpacing = 180;
    const startMountainIdx = Math.floor((mountainParallaxX - 192) / mountainSpacing);
    const endMountainIdx = Math.floor((mountainParallaxX + VIEW_WIDTH + 192) / mountainSpacing);
    for (let i = startMountainIdx; i <= endMountainIdx; i++) {
      const x = i * mountainSpacing - mountainParallaxX;
      const y = 12 * TILE_SIZE - 96;
      const sprite = Assets.sprites['bg_mountain'];
      if (sprite) {
        ctx.drawImage(sprite, Math.floor(x), Math.floor(y), 192, 96);
      }
    }

    // 3. Near Background Bushes (Parallax Factor: 0.5)
    const bushParallaxX = cameraX * 0.5;
    const bushSpacing = 140;
    const startBushIdx = Math.floor((bushParallaxX - 128) / bushSpacing);
    const endBushIdx = Math.floor((bushParallaxX + VIEW_WIDTH + 128) / bushSpacing);
    for (let i = startBushIdx; i <= endBushIdx; i++) {
      const x = i * bushSpacing - bushParallaxX;
      const y = 12 * TILE_SIZE - 64;
      const sprite = Assets.sprites['bg_bush'];
      if (sprite) {
        ctx.drawImage(sprite, Math.floor(x), Math.floor(y), 128, 64);
      }
    }
  }

  // 1. Draw Tilemap grid (Crisp pixels)
  setImageSmoothing(false); // Toggled to false for Tilemap grid
  const startCol = Math.floor(cameraX / TILE_SIZE);
  const endCol = startCol + 17; // 16 tiles wide + 1 buffer
  
  for (let r = 0; r < 14; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const tile = getTileAt(c, r);
      if (tile && tile !== ' ') {
        drawTile(c, r, tile);
      }
    }
  }

  // 2. Draw Entities
  setImageSmoothing(true); // Toggled to true for entities
  for (let ent of entities) {
    ent.draw();
  }

  // 3. Draw Player
  if (player) player.draw();

  // 4. Draw Particles (Crisp pixels)
  setImageSmoothing(false); // Toggled to false for particles
  for (let p of particles) {
    const px = Math.floor(p.x - cameraX);
    const py = Math.floor(p.y);
    if (p.text) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '8px "Press Start 2P"';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 4;
      ctx.fillText(p.text, px, py);
      ctx.shadowBlur = 0; // reset
    } else {
      // Small brown brick debris chunks
      ctx.fillStyle = '#a84400';
      ctx.fillRect(px, py, 6, 6);
    }
  }

  // Undo the camera Y translate so the HUD sits at the actual top-left of the
  // canvas regardless of the world view offset.
  ctx.translate(0, CAMERA_Y);

  // 5. Draw HUD overlays directly on Canvas
  drawHUD();

  ctx.restore();
}

function drawTile(col, row, tileType) {
  let spriteName = '';
  
  if (tileType === 'g') {
    const tileAbove = getTileAt(col, row - 1);
    spriteName = (tileAbove === 'g') ? 'tile_dirt' : 'tile_ground';
  }
  else if (tileType === 'b') spriteName = 'tile_brick';
  else if (tileType === '?') spriteName = `tile_q_active${Math.floor(Date.now() / 250) % 2 + 1}`;
  else if (tileType === 'm' || tileType === 's' || ['T', 'U', 'G', 'Q', 'E'].includes(tileType)) {
    // Hidden powerup/letter blocks look like classic question blocks!
    spriteName = `tile_q_active${Math.floor(Date.now() / 250) % 2 + 1}`;
  }
  else if (tileType === 'e_q') spriteName = 'tile_q_empty';
  else if (tileType === '#') spriteName = 'tile_solid';
  else if (tileType === '[') spriteName = 'tile_pipe_tl';
  else if (tileType === ']') spriteName = 'tile_pipe_tr';
  else if (tileType === '(') spriteName = 'tile_pipe_sl';
  else if (tileType === ')') spriteName = 'tile_pipe_sr';
  else if (tileType === 'C') spriteName = 'tile_castle';
  else if (tileType === 'e') spriteName = 'tile_solid'; // bridge looks solid
  else if (tileType === 'v') spriteName = `tile_lava${Math.floor(Date.now() / 300) % 2 + 1}`;
  else if (tileType === 't') spriteName = 'tile_cloud';
  else if (tileType === 'F') {
    // Flagpole is a special composite — render a tall pole + nearby victory castle.
    // Drawn directly here (skipping the default 32x32 sprite path).
    const drawX = Math.floor(col * TILE_SIZE - cameraX);
    const drawY = Math.floor(row * TILE_SIZE);

    // Victory castle: drawn BEHIND the flagpole, anchored 2 tiles to the right,
    // with its base resting on the ground row (2 tiles below the F tile).
    const castle = Assets.sprites['deco_victory_castle'];
    if (castle) {
      const cw = 5 * TILE_SIZE;   // 160px wide
      const ch = Math.round(cw * (240 / 288)); // preserve aspect ratio
      const cdx = drawX + TILE_SIZE * 2;
      const cdy = drawY + TILE_SIZE * 2 - ch; // base aligns with ground top
      ctx.drawImage(castle, cdx, cdy, cw, ch);
    }

    // Tall flagpole: anchored at the F tile, extends 9 tiles upward.
    const tall = Assets.sprites['deco_flagpole_tall'];
    if (tall) {
      const tw = 3 * TILE_SIZE;   // 96px wide so flag has room
      const th = 10 * TILE_SIZE;  // 320px tall
      const dx = drawX + TILE_SIZE / 2 - tw / 2;
      const dy = drawY + TILE_SIZE - th; // pole bottom sits at F tile bottom
      ctx.drawImage(tall, dx, dy, tw, th);
    }

    // Decorative stone base block directly below the flagpole — visual only,
    // no collision (kept out of the level data so the player can walk through
    // the column freely to trigger the flag at any height).
    const baseSprite = Assets.sprites['tile_solid'];
    if (baseSprite) {
      ctx.drawImage(baseSprite, drawX, drawY + TILE_SIZE, TILE_SIZE, TILE_SIZE);
      // Light 3D shadow under it for depth
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(drawX + TILE_SIZE, drawY + TILE_SIZE + 4, 3, TILE_SIZE - 4);
    }
    return; // skip default tile draw — composite is fully rendered above
  }
  else if (tileType === 'A') spriteName = 'weapon_axe';
  else if (tileType === 'o') spriteName = `item_coin${Math.floor(Date.now() / 150) % 4 + 1}`;
  
  const sprite = Assets.sprites[spriteName];
  const drawX = Math.floor(col * TILE_SIZE - cameraX);
  const drawY = Math.floor(row * TILE_SIZE);
  
  if (sprite) {
    ctx.drawImage(sprite, drawX, drawY, TILE_SIZE, TILE_SIZE);
    
    // Render 3D Depth Shadows for solid platform blocks
    const solid3DTiles = ['g', 'b', '?', 'm', 's', 'T', 'U', 'G', 'Q', 'E', 'e_q', '#', 'C', '[', ']', '(', ')', 't'];
    if (solid3DTiles.includes(tileType)) {
      const rightTile = getTileAt(col + 1, row);
      const bottomTile = getTileAt(col, row + 1);
      
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'; // Translucent dark 3D bevel/shadow
      
      // Draw right shadow face if adjacent tile is not solid
      if (!rightTile || !solid3DTiles.includes(rightTile)) {
        ctx.fillRect(drawX + TILE_SIZE, drawY + 4, 3, TILE_SIZE - 4);
      }
      // Draw bottom shadow face if adjacent tile is not solid
      if (!bottomTile || !solid3DTiles.includes(bottomTile)) {
        ctx.fillRect(drawX + 4, drawY + TILE_SIZE, TILE_SIZE - 4, 3);
      }
      // Draw corner joiner shadow
      if ((!rightTile || !solid3DTiles.includes(rightTile)) && (!bottomTile || !solid3DTiles.includes(bottomTile))) {
        ctx.fillRect(drawX + TILE_SIZE, drawY + TILE_SIZE, 3, 3);
      }
    }
  } else {
    // Fallback block colors if sprite not generated
    ctx.fillStyle = tileType === 'g' ? 'green' : 'grey';
    ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
  }
}

function drawHUD() {
  ctx.fillStyle = '#ffffff';
  ctx.font = '8px "Press Start 2P"';
  
  const charName = characterType === 'tugce' ? 'TUĞÇE' : 'MARIO';
  
  // Row 1 Text Headers
  ctx.fillText(charName, 24, 24);
  ctx.fillText("WORLD", 220, 24);
  ctx.fillText("SCORE", 380, 24);

  // Row 2 HUD Values
  ctx.fillText(`x${coins.toString().padStart(2, '0')}`, 44, 38);
  ctx.fillText(`1-${currentLevelIndex + 1}`, 234, 38);
  ctx.fillText(score.toString().padStart(6, '0'), 380, 38);
  
  // Little spinning gold coin HUD icon
  const coinSprite = Assets.sprites[`item_coin${Math.floor(Date.now() / 150) % 4 + 1}`];
  if (coinSprite) {
    ctx.drawImage(coinSprite, 24, 28, 14, 14);
  }

  // Heart/Lives Icon
  ctx.fillText(`❤️x${lives}`, 120, 38);

  // Top letter collection panel spelling T U Ğ Ç E
  ctx.fillText("HARFLER:", 24, 60);
  const chars = ['T', 'U', 'Ğ', 'Ç', 'E'];
  chars.forEach((char, idx) => {
    const found = collectedLetters[char];
    ctx.fillStyle = found ? '#ff0055' : '#555555';
    ctx.fillText(char, 110 + idx * 16, 60);
  });
}

// ----------------------------------------------------
// CONTROLS & BROWSER INTERACTION BINDINGS
// ----------------------------------------------------

const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  shoot: false
};

function handleKeyDown(e) {
  let handled = false;
  
  // Left: ArrowLeft (37) or Left or 'a'/'A'
  if (e.key === 'ArrowLeft' || e.key === 'Left' || e.keyCode === 37 || e.key === 'a' || e.key === 'A') {
    input.left = true;
    handled = true;
  }
  // Right: ArrowRight (39) or Right or 'd'/'D'
  if (e.key === 'ArrowRight' || e.key === 'Right' || e.keyCode === 39 || e.key === 'd' || e.key === 'D') {
    input.right = true;
    handled = true;
  }
  // Up/Jump: ArrowUp (38) or Up or 'w'/'W' or Space (32)
  if (e.key === 'ArrowUp' || e.key === 'Up' || e.keyCode === 38 || e.key === 'w' || e.key === 'W' || e.key === ' ' || e.keyCode === 32) {
    input.up = true;
    handled = true;
  }
  // Down: ArrowDown (40) or Down or 's'/'S'
  if (e.key === 'ArrowDown' || e.key === 'Down' || e.keyCode === 40 || e.key === 's' || e.key === 'S') {
    input.down = true;
    handled = true;
  }
  // Run/Shoot: Shift (16) or 'z'/'Z' or 'x'/'X'
  if (e.key === 'Shift' || e.keyCode === 16 || e.key === 'z' || e.key === 'Z' || e.key === 'x' || e.key === 'X') {
    input.shoot = true;
    handled = true;
  }

  // Handle start shortcuts on Enter
  if (gameState === 'START_MENU' && (e.key === 'Enter' || e.keyCode === 13)) {
    setGameState('PLAYING');
    handled = true;
  }
  
  // Prevent default browser scrolling on arrow keys and space
  if (handled && ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Up', 'Down', 'Left', 'Right'].includes(e.key) || [32, 37, 38, 39, 40].includes(e.keyCode))) {
    e.preventDefault();
  }
}

function handleKeyUp(e) {
  if (e.key === 'ArrowLeft' || e.key === 'Left' || e.keyCode === 37 || e.key === 'a' || e.key === 'A') {
    input.left = false;
  }
  if (e.key === 'ArrowRight' || e.key === 'Right' || e.keyCode === 39 || e.key === 'd' || e.key === 'D') {
    input.right = false;
  }
  if (e.key === 'ArrowUp' || e.key === 'Up' || e.keyCode === 38 || e.key === 'w' || e.key === 'W' || e.key === ' ' || e.keyCode === 32) {
    input.up = false;
  }
  if (e.key === 'ArrowDown' || e.key === 'Down' || e.keyCode === 40 || e.key === 's' || e.key === 'S') {
    input.down = false;
  }
  if (e.key === 'Shift' || e.keyCode === 16 || e.key === 'z' || e.key === 'Z' || e.key === 'x' || e.key === 'X') {
    input.shoot = false;
  }
}

window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', handleKeyUp);

// Focus canvas on click to capture keys
gameCanvas.addEventListener('click', () => {
  gameCanvas.focus();
});

// Helper to blur active element (removes focus from buttons to prevent keyboard capturing issues)
function blurActive() {
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }
  gameCanvas.focus();
}

// Character selector button handlers
document.getElementById('selectTugce').addEventListener('click', (e) => {
  characterType = 'tugce';
  document.getElementById('selectTugce').classList.add('active');
  document.getElementById('selectMario').classList.remove('active');
  blurActive();
});

document.getElementById('selectMario').addEventListener('click', (e) => {
  characterType = 'mario';
  document.getElementById('selectMario').classList.add('active');
  document.getElementById('selectTugce').classList.remove('active');
  blurActive();
});

// Action triggers
document.getElementById('startButton').addEventListener('click', (e) => {
  blurActive();
  setGameState('PLAYING');
});

document.getElementById('restartButton').addEventListener('click', (e) => {
  blurActive();
  lives = 3;
  score = 0;
  coins = 0;
  collectedLetters = { 'T': false, 'U': false, 'Ğ': false, 'Ç': false, 'E': false };
  currentLevelIndex = 0;
  setGameState('PLAYING');
});

document.getElementById('playAgainButton').addEventListener('click', (e) => {
  blurActive();
  // Infinite bonus play: start at Level 1, preserve stats
  lives = 99;
  currentLevelIndex = 0;
  setGameState('PLAYING');
});

// Fullscreen Toggle
document.getElementById('fullscreenButton').addEventListener('click', (e) => {
  blurActive();
  const container = document.querySelector('.screen-container');
  if (!document.fullscreenElement) {
    container.requestFullscreen().catch(err => {
      console.log(`Error enabling full-screen: ${err.message}`);
    });
  } else {
    document.exitFullscreen();
  }
});

// ----------------------------------------------------
// MOBILE TOUCH VIRTUAL BUTTON BINDINGS
// ----------------------------------------------------
const touchButtons = [
  { id: 'btnLeft', key: 'left' },
  { id: 'btnRight', key: 'right' },
  { id: 'btnUp', key: 'up' },
  { id: 'btnShoot', key: 'shoot' },
  { id: 'btnJump', key: 'up' }
];

touchButtons.forEach(btn => {
  const element = document.getElementById(btn.id);
  if (element) {
    // Bind touchstart
    element.addEventListener('touchstart', (e) => {
      e.preventDefault();
      input[btn.key] = true;
    });
    
    // Bind touchend
    element.addEventListener('touchend', (e) => {
      e.preventDefault();
      input[btn.key] = false;
    });
    
    // Fallback mouse clicks for testing on responsive viewport browsers
    element.addEventListener('mousedown', (e) => {
      e.preventDefault();
      input[btn.key] = true;
    });
    element.addEventListener('mouseup', (e) => {
      e.preventDefault();
      input[btn.key] = false;
    });
    // Prevent focus outline on click
    element.addEventListener('click', (e) => {
      e.preventDefault();
      blurActive();
    });
  }
});

// Run Game Initial Setup
setGameState('START_MENU');
requestAnimationFrame(gameLoop);

// 3D Cabinet Tilt removed as requested

