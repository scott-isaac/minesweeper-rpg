import { useState, useEffect } from "react";

const BOARD_WIDTH = 13;
const BOARD_HEIGHT = 10;
const TOTAL_TILES = BOARD_WIDTH * BOARD_HEIGHT;
const CENTER_INDEX = Math.floor((BOARD_HEIGHT / 2)) * BOARD_WIDTH + Math.floor(BOARD_WIDTH / 2);


const levels = [
  { level: 1, hearts: 5, xpToNext: 4 },   // Total XP: 4
  { level: 2, hearts: 5, xpToNext: 5 },   // Total XP: 9 (5.5 -> 5)
  { level: 3, hearts: 6, xpToNext: 7 },   // Total XP: 16
  { level: 4, hearts: 6, xpToNext: 9 },   // Total XP: 25 (6.5 -> 6)
  { level: 5, hearts: 7, xpToNext: 9 },   // Total XP: 34
  { level: 6, hearts: 7, xpToNext: 9 },   // Total XP: 43 (7.5 -> 7)
  { level: 7, hearts: 8, xpToNext: 10 },  // Total XP: 53
  { level: 8, hearts: 8, xpToNext: 12 },  // Total XP: 65 (8.5 -> 8)
  { level: 9, hearts: 9, xpToNext: 12 },  // Total XP: 77
  { level: 10, hearts: 9, xpToNext: 15 }, // Total XP: 92 (9.5 -> 9)
  { level: 11, hearts: 10, xpToNext: 18 },// Total XP: 110
  { level: 12, hearts: 10, xpToNext: 21 },// Total XP: 131 (10.5 -> 10)
  { level: 13, hearts: 11, xpToNext: 21 },// Total XP: 152
  { level: 14, hearts: 11, xpToNext: 25 },// Total XP: 177 (11.5 -> 11)
  { level: 15, hearts: 12, xpToNext: 25 },// Total XP: 202
  { level: 16, hearts: 12, xpToNext: 25 },// Total XP: 227 (12.5 -> 12)
  { level: 17, hearts: 13, xpToNext: 25 },// Total XP: 252
  { level: 18, hearts: 13, xpToNext: 25 },// Total XP: 277 (13.5 -> 13)
  { level: 19, hearts: 14, xpToNext: 25 },// Total XP: 302
  { level: 20, hearts: 14, xpToNext: 25 },// Total XP: 327 (14.5 -> 14)
  { level: 21, hearts: 15, xpToNext: 25 },// Total XP: 352
  { level: 22, hearts: 15, xpToNext: 25 } // Total XP: 365 (15.5 -> 15)
];


const enemies = [
  { name: "Rat", power: 1, xp: 1, quantity: 13, icon: "🐀" },
  { name: "Bat", power: 2, xp: 2, quantity: 12, icon: "🦇" },
  { name: "Skeleton", power: 3, xp: 3, quantity: 10, icon: "💀" },
  { name: "Gargoyle", power: 4, xp: 4, quantity: 8, icon: "🗿" },
  { name: "Green Slime", power: 5, xp: 5, quantity: 8, icon: "🟩" },
  { name: "Minotaur", power: 6, xp: 6, quantity: 5, icon: "🐂" },
  { name: "Demon Knight", power: 7, xp: 7, quantity: 4, icon: "👹" },
  { name: "Purple Slime", power: 8, xp: 8, quantity: 5, icon: "🟪" },
  { name: "Lover", power: 9, xp: 9, quantity: 2, icon: "💘", drop: "Heart" },
  { name: "Mine Wizard", power: 10, xp: 10, quantity: 1, icon: "🧙‍♂️", drop: "Bomb Defuse" },
  { name: "Rat King", power: 5, xp: 5, quantity: 1, icon: "👑", drop: "Rat Reveal" },
  { name: "Alien", power: 5, xp: 5, quantity: 2, icon: "👽" },
  { name: "Slime Wizard", power: 1, xp: 1, quantity: 1, icon: "🧙‍♀️", drop: "Slime Reveal" },
  { name: "Evil Chest", power: 11, xp: 11, quantity: 1, icon: "📦" },
  { name: "Mine", power: 100, xp: 3, quantity: 9, icon: "💣" },
  { name: "Wall", power: 0, xp: 1, quantity: 6, icon: "🧱" },
  { name: "Heart", power: 0, xp: 0, quantity: 4, icon: "❤️" },
  { name: "Dragon Egg", power: 0, xp: 3, quantity: 1, icon: "🥚" },
  { name: "XP Chest", power: 0, xp: 5, quantity: 3, icon: "📦" },
  { name: "Heart Chest", power: 0, xp: 0, quantity: 2, icon: "📦", drop: "Heart" },
  { name: "Gnome", power: 0, xp: 9, quantity: 1, icon: "🐿️" },
  { name: "Orb", power: 0, xp: 0, quantity: 1, icon: "👁️" },
  { name: "Orb Spell", power: 0, xp: 0, quantity: 1, icon: "👁️" },
  //items
  { name: "Crown", power: 0, xp: 0, quantity: 0, icon: "👑" },
  { name: "Rat Reveal", power: 0, xp: 0, quantity: 0, icon: "🐀" },
  { name: "Slime Reveal", power: 0, xp: 0, quantity: 0, icon: "📜" },
  { name: "Bomb Defuse", power: 0, xp: 0, quantity: 0, icon: "⚙️" }
];

function shuffleBoard() {
  // Helper: returns cardinal neighbors for a given position.
  function cardinalNeighbors(pos) {
    const row = Math.floor(pos / BOARD_WIDTH);
    const col = pos % BOARD_WIDTH;
    const neighbors = [];
    if (row > 0) neighbors.push(pos - BOARD_WIDTH);             // Up
    if (row < BOARD_HEIGHT - 1) neighbors.push(pos + BOARD_WIDTH); // Down
    if (col > 0) neighbors.push(pos - 1);                          // Left
    if (col < BOARD_WIDTH - 1) neighbors.push(pos + 1);            // Right
    return neighbors;
  }

  // Define BOARD_HEIGHT.
  const BOARD_HEIGHT = TOTAL_TILES / BOARD_WIDTH; // assuming an even division

  // Initialize the board with "empty" tiles.
  let board = Array.from({ length: TOTAL_TILES }, () => ({
    name: "Empty",
    power: 0,
    state: "hidden"
  }));

  // Place the Dragon at the center (marking it as uncovered).
  board[CENTER_INDEX] = { name: "Dragon", power: 13, state: "uncovered", icon: "🐉", drop: "Crown", xp: 13};

  // Build an array of available positions excluding the center.
  let availablePositions = board
    .map((_, index) => index)
    .filter(index => index !== CENTER_INDEX);
  // Shuffle available positions.
  availablePositions.sort(() => Math.random() - 0.5);

  // Create enemyTiles from enemy definitions.
  let enemyTiles = enemies.flatMap(enemy =>
    Array.from({ length: enemy.quantity }, () => ({ ...enemy, state: "hidden" }))
  );
  // Shuffle enemyTiles.
  enemyTiles.sort(() => Math.random() - 0.5);

  // ---------- Special Placement Rules ----------

  // 1. Dragon Egg Rule:
  // The Dragon Egg must be adjacent to the Dragon (center square)
  // in one of the 8 surrounding squares.
  const dragonEggOffsets = [
    -BOARD_WIDTH - 1, -BOARD_WIDTH, -BOARD_WIDTH + 1,
    -1, 1,
    BOARD_WIDTH - 1, BOARD_WIDTH, BOARD_WIDTH + 1
  ];
  let eggCandidates = dragonEggOffsets
    .map(offset => CENTER_INDEX + offset)
    .filter(
      pos => pos >= 0 && pos < TOTAL_TILES && availablePositions.includes(pos)
    );
  if (eggCandidates.length > 0) {
    const eggPos =
      eggCandidates[Math.floor(Math.random() * eggCandidates.length)];
    const eggIndex = enemyTiles.findIndex(tile => tile.name === "Dragon Egg");
    if (eggIndex !== -1) {
      const eggTile = enemyTiles.splice(eggIndex, 1)[0];
      board[eggPos] = eggTile;
      availablePositions = availablePositions.filter(pos => pos !== eggPos);
    }
  }

  // 2. Orb Rule:
  // The Orb must be at least 2 tiles away from the Dragon (center)
  // and at least 2 tiles away from the edge. It starts uncovered.
  const centerRow = Math.floor(CENTER_INDEX / BOARD_WIDTH);
  const centerCol = CENTER_INDEX % BOARD_WIDTH;
  let orbCandidates = availablePositions.filter(pos => {
    const row = Math.floor(pos / BOARD_WIDTH);
    const col = pos % BOARD_WIDTH;
    // Must be at least 2 tiles away from the top and left edge
    // and 2 tiles away from the bottom and right edge.
    if (row < 2 || row > BOARD_HEIGHT - 3) return false;
    if (col < 2 || col > BOARD_WIDTH - 3) return false;
    // Check Chebyshev distance from the Dragon (center).
    const chebyshev = Math.max(Math.abs(row - centerRow), Math.abs(col - centerCol));
    return chebyshev > 2;
  });
  if (orbCandidates.length > 0) {
    const orbPos = orbCandidates[Math.floor(Math.random() * orbCandidates.length)];
    const orbIndex = enemyTiles.findIndex(tile => tile.name === "Orb");
    if (orbIndex !== -1) {
      const orbTile = enemyTiles.splice(orbIndex, 1)[0];
      orbTile.state = "collectable"; // starts uncovered like the Dragon.
      board[orbPos] = orbTile;
      availablePositions = availablePositions.filter(pos => pos !== orbPos);
    }
  }

  // 3. Mine Wizard Rule:
  // Place the Mine Wizard in one of the four corners.
  const corners = [0, BOARD_WIDTH - 1, TOTAL_TILES - BOARD_WIDTH, TOTAL_TILES - 1];
  corners.sort(() => Math.random() - 0.5);
  let mineWizardPos = corners.find(pos => availablePositions.includes(pos));
  if (mineWizardPos !== undefined) {
    const mwIndex = enemyTiles.findIndex(tile => tile.name === "Mine Wizard");
    if (mwIndex !== -1) {
      const mineWizardTile = enemyTiles.splice(mwIndex, 1)[0];
      board[mineWizardPos] = mineWizardTile;
      availablePositions = availablePositions.filter(pos => pos !== mineWizardPos);
    }
  }

  // 4. Lovers Rule:
  // The two Lovers are placed as a mirrored pair over the center column,
  // and they cannot be in the center column.
  let loverPos1 = null, loverPos2 = null;
  for (let pos of availablePositions) {
    const row = Math.floor(pos / BOARD_WIDTH);
    const col = pos % BOARD_WIDTH;
    if (col === centerCol) continue; // skip center column.
    const mirrorCol = BOARD_WIDTH - 1 - col;
    const mirrorPos = row * BOARD_WIDTH + mirrorCol;
    if (availablePositions.includes(mirrorPos)) {
      loverPos1 = pos;
      loverPos2 = mirrorPos;
      break;
    }
  }
  if (loverPos1 !== null && loverPos2 !== null) {
    const firstLoverIndex = enemyTiles.findIndex(tile => tile.name === "Lover");
    if (firstLoverIndex !== -1) {
      const loverTile1 = enemyTiles.splice(firstLoverIndex, 1)[0];
      const secondLoverIndex = enemyTiles.findIndex(tile => tile.name === "Lover");
      if (secondLoverIndex !== -1) {
        const loverTile2 = enemyTiles.splice(secondLoverIndex, 1)[0];
        board[loverPos1] = loverTile1;
        board[loverPos2] = loverTile2;
        availablePositions = availablePositions.filter(
          pos => pos !== loverPos1 && pos !== loverPos2
        );
      }
    }
  }

  // 5. Slime Wizard Rule:
  // The Slime Wizard must be along the edge (but at least two tiles away from the corners)
  // and is always surrounded by 5 Purple Slimes.
  let slimeWizardCandidates = availablePositions.filter(pos => {
    const row = Math.floor(pos / BOARD_WIDTH);
    const col = pos % BOARD_WIDTH;
    if (row === 0) {
      return col >= 2 && col <= BOARD_WIDTH - 3;
    } else if (row === BOARD_HEIGHT - 1) {
      return col >= 2 && col <= BOARD_WIDTH - 3;
    } else if (col === 0) {
      return row >= 2 && row <= BOARD_HEIGHT - 3;
    } else if (col === BOARD_WIDTH - 1) {
      return row >= 2 && row <= BOARD_HEIGHT - 3;
    }
    return false;
  });
  let validSlimeCandidates = [];
  slimeWizardCandidates.forEach(pos => {
    const row = Math.floor(pos / BOARD_WIDTH);
    const col = pos % BOARD_WIDTH;
    let neighborPositions = [];
    if (row === 0) {
      // Top edge
      neighborPositions = [
        pos - 1,
        pos + 1,
        pos + BOARD_WIDTH - 1,
        pos + BOARD_WIDTH,
        pos + BOARD_WIDTH + 1
      ];
    } else if (row === BOARD_HEIGHT - 1) {
      // Bottom edge
      neighborPositions = [
        pos - 1,
        pos + 1,
        pos - BOARD_WIDTH - 1,
        pos - BOARD_WIDTH,
        pos - BOARD_WIDTH + 1
      ];
    } else if (col === 0) {
      // Left edge
      neighborPositions = [
        pos - BOARD_WIDTH,
        pos + BOARD_WIDTH,
        pos - BOARD_WIDTH + 1,
        pos + 1,
        pos + BOARD_WIDTH + 1
      ];
    } else if (col === BOARD_WIDTH - 1) {
      // Right edge
      neighborPositions = [
        pos - BOARD_WIDTH,
        pos + BOARD_WIDTH,
        pos - BOARD_WIDTH - 1,
        pos - 1,
        pos + BOARD_WIDTH - 1
      ];
    }
    const allNeighborsAvailable = neighborPositions.every(nPos =>
      availablePositions.includes(nPos)
    );
    if (allNeighborsAvailable) {
      validSlimeCandidates.push({ pos, neighborPositions });
    }
  });
  if (validSlimeCandidates.length > 0) {
    const chosenCandidate =
      validSlimeCandidates[Math.floor(Math.random() * validSlimeCandidates.length)];
    const { pos: slimeWizardPos, neighborPositions } = chosenCandidate;
    const swIndex = enemyTiles.findIndex(tile => tile.name === "Slime Wizard");
    if (swIndex !== -1) {
      const slimeWizardTile = enemyTiles.splice(swIndex, 1)[0];
      board[slimeWizardPos] = slimeWizardTile;
      availablePositions = availablePositions.filter(p => p !== slimeWizardPos);
    }
    // Place the 5 Purple Slimes.
    neighborPositions.forEach(nPos => {
      const psIndex = enemyTiles.findIndex(tile => tile.name === "Purple Slime");
      if (psIndex !== -1) {
        const purpleSlimeTile = enemyTiles.splice(psIndex, 1)[0];
        board[nPos] = purpleSlimeTile;
        availablePositions = availablePositions.filter(p => p !== nPos);
      }
    });
  }

  // 6. Wall Placement Rule:
  // All Walls are placed in pairs (3 pairs total, 6 walls).
  // The two walls in a pair must be adjacent (cardinally) and cannot touch any other wall.
  const wallPairsNeeded = 3;
  let placedWallPairs = 0;
  const placedWallPositions = new Set();
  while (placedWallPairs < wallPairsNeeded) {
    let foundPair = false;
    for (let i = 0; i < availablePositions.length; i++) {
      const pos1 = availablePositions[i];
      const row = Math.floor(pos1 / BOARD_WIDTH);
      const col = pos1 % BOARD_WIDTH;
      const candidateNeighbors = [];
      if (row > 0) candidateNeighbors.push(pos1 - BOARD_WIDTH);
      if (row < BOARD_HEIGHT - 1) candidateNeighbors.push(pos1 + BOARD_WIDTH);
      if (col > 0) candidateNeighbors.push(pos1 - 1);
      if (col < BOARD_WIDTH - 1) candidateNeighbors.push(pos1 + 1);
      // Randomize neighbor order.
      candidateNeighbors.sort(() => Math.random() - 0.5);
      for (let pos2 of candidateNeighbors) {
        if (!availablePositions.includes(pos2)) continue;
        const neighbors1 = cardinalNeighbors(pos1).filter(n => n !== pos2);
        const neighbors2 = cardinalNeighbors(pos2).filter(n => n !== pos1);
        const conflict =
          neighbors1.some(n => placedWallPositions.has(n)) ||
          neighbors2.some(n => placedWallPositions.has(n));
        if (conflict) continue;
        // Valid wall pair found.
        availablePositions = availablePositions.filter(
          pos => pos !== pos1 && pos !== pos2
        );
        const wallIndex1 = enemyTiles.findIndex(tile => tile.name === "Wall");
        if (wallIndex1 === -1) break;
        const wallTile1 = enemyTiles.splice(wallIndex1, 1)[0];
        const wallIndex2 = enemyTiles.findIndex(tile => tile.name === "Wall");
        if (wallIndex2 === -1) break;
        const wallTile2 = enemyTiles.splice(wallIndex2, 1)[0];
        board[pos1] = wallTile1;
        board[pos2] = wallTile2;
        placedWallPositions.add(pos1);
        placedWallPositions.add(pos2);
        placedWallPairs++;
        foundPair = true;
        break;
      }
      if (foundPair) break;
    }
    if (!foundPair) break;
  }

  // ---------- Place Remaining Enemies ----------
  enemyTiles.forEach((enemyTile, i) => {
    if (i < availablePositions.length) {
      board[availablePositions[i]] = enemyTile;
    }
  });

  const ratKingIndex = board.findIndex(t => t.name === "Rat King");
  if (ratKingIndex !== -1) {
    const ratKingCol = ratKingIndex % BOARD_WIDTH;

    for (let index = 0; index < board.length; index++) {
      if (board[index] && board[index].name === "Rat") {
        const ratCol = index % BOARD_WIDTH;
        // If the Rat is left of the Rat King, mark it as flipped.
        board[index].flipped = ratCol < ratKingCol;
      }
    }
  }

  for (let i = 0; i < board.length; i++) {


  }

  return board;
}



function calculatePowerSum(board, index) {
  const neighbors = [
    -BOARD_WIDTH - 1, -BOARD_WIDTH, -BOARD_WIDTH + 1,
    -1, 1,
    BOARD_WIDTH - 1, BOARD_WIDTH, BOARD_WIDTH + 1
  ];
  return neighbors.reduce((sum, offset) => {
    const neighborIndex = index + offset;
    if (neighborIndex >= 0 && neighborIndex < TOTAL_TILES && board[neighborIndex] && board[neighborIndex].state !== "collected") {
      return sum + board[neighborIndex].power;
    }
    return sum;
  }, 0);
}

export default function MinesweeperRPG() {
  const [board, setBoard] = useState(shuffleBoard());
  const [levelIndex, setLevelIndex] = useState(0);
  const [xp, setXp] = useState(0);
  const [health, setHealth] = useState(levels[levelIndex].hearts);
  const [gameOver, setGameOver] = useState(false);

  function revealBoard() {
    setBoard(prevBoard => prevBoard.map(tile => (tile && tile.state !== "uncovered") ? { ...tile, state: "uncovered" } : tile));
  }

  function handleClick(index) {
    if (!board[index])
      return;


    switch (board[index].state) {
      case "hidden":
      case "uncovered":
        revealTile(index);
        break;

      case "collectable":
        collectEnemy(index);
        break;
    }
  }

  function revealTile(index) {
    if (health < 0 || gameOver) return;

    if (board[index].name === "Empty") {
      board[index] = {
        ...board[index], // keep the name and power properties intact
        state: "uncovered",
        powerSum: calculatePowerSum(board, index)
      };
      setBoard([...board]);
      return;
    }

    if (board[index].state !== "collectable") {
      if (board[index].power > health) {
        setHealth(0);
        setGameOver(true);
        revealBoard();
        return;
      }

      board[index].state = "collectable";
      setHealth(prev => Math.max(0, prev - board[index].power));
      setBoard([...board]);
    }
  }

  function handleOrb(index) {
    const orbOffSets = [
      -2 * BOARD_WIDTH,
      -BOARD_WIDTH - 1, -BOARD_WIDTH, -BOARD_WIDTH + 1,
      -2, -1, 1, 2,
      BOARD_WIDTH - 1, BOARD_WIDTH, BOARD_WIDTH + 1,
      2 * BOARD_WIDTH
    ];

    orbOffSets.forEach(offset => {
      const revIdx = index + offset
      if (board[revIdx] && board[revIdx].state === "hidden")
        board[revIdx] = {
          ...board[revIdx],
          state: "uncovered",
          powerSum: calculatePowerSum(board, revIdx)
        }
    });
  }

  function collectEnemy(index) {
    // Only process if tile is collectable (or special like Orb)
    if (board[index].state === "collectable" || board[index].name === "Orb") {
      const gainedXp = board[index].xp;
      const currPower = board[index].power;
      setXp(prev => prev + gainedXp);

      // Special action: if it's the Orb, reveal surrounding tiles.
      switch (board[index].name) {
        case "Orb":
          handleOrb(index);
          break;

        case "Heart":
          setHealth(levels[levelIndex].hearts);
          break;

        case "Rat Reveal":
          // Reveal all hidden Rats on the board.
          for (let i = 0; i < board.length; i++) {
            if (board[i] && board[i].name === "Rat" && board[i].state === "hidden") {
              board[i].state = "uncovered";
            }
          }
          break;

        case "Slime Reveal":
          // Reveal all hidden Slimes on the board.
          for (let i = 0; i < board.length; i++) {
            if (board[i] && (board[i].name === "Green Slime" || board[i].name === "Purple Slime") && board[i].state === "hidden") {
              board[i].state = "uncovered";
            }
          }
          break;

        case "Bomb Defuse":
          // Reveal all hidden Rats on the board.
          for (let i = 0; i < board.length; i++) {
            if (board[i] && board[i].name === "Mine") {
              board[i].power = 0;
              recalcNeighbors(i);
            }
          }
          break;
      }

      // Determine what the tile should become after collection.
      // If a drop is specified, convert to that drop item.
      if (board[index].drop) {
        const dropName = board[index].drop;
        // Find the item in the enemies constant with the matching name.
        const dropDef = enemies.find(item => item.name === dropName);
        if (dropDef) {
          board[index] = {
            ...dropDef,
            state: "uncovered",
            power: dropDef.power, // usually 0 for drops like Heart
            powerSum: calculatePowerSum(board, index)
          };
        } else {
          // If no matching drop is found, default to Empty.
          board[index] = {
            ...board[index],
            name: "Empty",
            state: "uncovered",
            power: 0,
            powerSum: calculatePowerSum(board, index)
          };
        }
      } else {
        // No drop defined, convert to an Empty tile.
        board[index] = {
          ...board[index],
          name: "Empty",
          state: "uncovered",
          power: 0,
          powerSum: calculatePowerSum(board, index)
        };
      }

      // If the removed tile had power, update neighboring Empty tiles' powerSum.
      if (currPower > 0) {
        recalcNeighbors(index)
      }

      // Update the board state.
      setBoard([...board]);
    }
  }

  function recalcNeighbors(index) {
    const offsets = [
      -BOARD_WIDTH - 1, -BOARD_WIDTH, -BOARD_WIDTH + 1,
      -1, 1,
      BOARD_WIDTH - 1, BOARD_WIDTH, BOARD_WIDTH + 1
    ];
    offsets.forEach(offset => {
      const neighborIndex = index + offset;
      if (neighborIndex >= 0 && neighborIndex < TOTAL_TILES) {
        if (board[neighborIndex].name === "Empty" && board[neighborIndex].state !== "hidden") {
          board[neighborIndex] = {
            ...board[neighborIndex],
            powerSum: calculatePowerSum(board, neighborIndex)
          };
        }
      }
    });

  }


  function levelUp() {
    const xpReq = levels[levelIndex].xpToNext;
    if (xp >= xpReq && levelIndex < levels.length - 1) {
      const newLevelIndex = levelIndex + 1;
      setLevelIndex(newLevelIndex);
      setHealth(levels[newLevelIndex].hearts);
      setXp(xp - xpReq);
    }
  }

  function resetGame() {
    setBoard(shuffleBoard());
    setLevelIndex(0);
    setXp(0);
    setHealth(levels[0].hearts);
    setGameOver(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100vh", backgroundColor: "#ddd" }}>
      <div style={{ color: "red", fontSize: "20px", marginBottom: "10px" }}>{gameOver ? "Game Over" : "DragonSweeper"}</div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${BOARD_WIDTH}, 40px)`, gap: "2px" }}>
        {board.map((tile, index) => (
          <div
            key={index}
            style={{
              width: "40px",
              height: "40px",
              backgroundColor: tile?.state === "collectable" ? "#FFF9C4" : tile?.state === "uncovered" ? "#bbb" : "#888",
              border: "1px solid #000",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              cursor: "pointer",
              color: "#000",
              fontSize: "16px",
              fontWeight: "bold",
              flexDirection: "column",
            }}
            onClick={() => handleClick(index)}

          >
            {tile && tile.state !== "hidden" ? (
              <>
                {tile?.name === "Empty" ? (
                  <div>{tile.powerSum || null}</div>
                ) : (
                  <>
                    <div style={{ display: "inline-block", transform: tile.flipped ? "scaleX(-1)" : "none" }}>{tile?.icon}</div>
                    {tile?.state === "collectable" ? (
                      tile?.xp > 0 && (
                        <div style={{ fontSize: "12px", fontWeight: "normal" }}>
                          {tile?.xp}
                        </div>
                      )
                    ) : (
                      tile?.power > 0 && (
                        <div style={{ fontSize: "12px", fontWeight: "normal" }}>
                          {tile?.power}
                        </div>
                      )
                    )}
                  </>
                )}
              </>
            ) : null}
          </div>
        ))}
      </div>
      <div style={{ marginTop: "10px" }}>
        <span>{"❤️".repeat(health) + "♡".repeat(levels[levelIndex].hearts - health)}</span>
        <span style={{ marginLeft: "10px" }}>XP: {xp}/{levels[levelIndex].xpToNext} </span>
        <span style={{ marginLeft: "10px" }}>Level: {levels[levelIndex].level}</span>
      </div>
      <button onClick={levelUp} style={{ marginTop: "10px" }} disabled={xp < levels[levelIndex].xpToNext}>Level Up</button>
      <button onClick={resetGame} style={{ marginTop: "10px" }}>Reset Game</button>
    </div>
  );
}
