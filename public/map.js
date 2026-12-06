// The Office Imposter floor plan: rooms joined by hallways, plus job stations, air-con ducts and
// the all-hands bell. Shared by the host's engine, every player's renderer and the Node tests.
// The walkable area is the union of the room and corridor rectangles; walls are drawn around it.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OfficeMap = factory();
})(typeof self !== 'undefined' ? self : this, () => {
  const WIDTH = 2400;
  const HEIGHT = 1460;
  const WALL = 10; // wall thickness inside each rectangle's edge

  // [id, label, x0, y0, x1, y1, floor colour]
  const ROOMS = [
    ['reception', 'Reception', 100, 100, 500, 440, '#5d6a78'],
    ['kitchen', 'Kitchen', 600, 80, 960, 400, '#6b6a5e'],
    ['boardroom', 'Boardroom', 1060, 80, 1560, 520, '#6a5a4c'],
    ['ceo', 'Corner Office', 1680, 100, 2020, 400, '#5b5468'],
    ['printRoom', 'Print Room', 2100, 140, 2360, 460, '#5a6260'],
    ['it', 'IT', 60, 580, 360, 900, '#4c5a66'],
    ['openPlan', 'Open Plan', 480, 580, 1380, 940, '#566275'],
    ['hr', 'HR', 1500, 620, 1780, 900, '#64596a'],
    ['breakRoom', 'Break Room', 1900, 580, 2320, 900, '#5e6852'],
    ['serverRoom', 'Server Room', 60, 1020, 380, 1340, '#46505e'],
    ['mailRoom', 'Mail Room', 500, 1060, 820, 1340, '#665f52'],
    ['archives', 'Archives', 940, 1020, 1340, 1380, '#5c5a50'],
    ['wellness', 'Wellness Room', 1460, 1060, 1760, 1360, '#4f6660'],
    ['storeroom', 'Storeroom', 1880, 1040, 2300, 1340, '#5f5a56'],
  ].map(([id, label, x0, y0, x1, y1, floor]) => ({ id, label, x0, y0, x1, y1, floor }));

  // Hallways overlap the rooms they join, so the walkable area is continuous.
  const CORRIDORS = [
    [460, 200, 640, 310], // Reception - Kitchen
    [920, 180, 1100, 290], // Kitchen - Boardroom
    [1520, 180, 1720, 290], // Boardroom - Corner Office
    [1980, 220, 2140, 330], // Corner Office - Print Room
    [160, 400, 270, 620], // Reception - IT
    [160, 860, 270, 1060], // IT - Server Room
    [320, 700, 520, 810], // IT - Open Plan
    [1180, 480, 1290, 620], // Boardroom - Open Plan
    [1340, 700, 1540, 810], // Open Plan - HR
    [1740, 700, 1940, 810], // HR - Break Room
    [2180, 420, 2290, 620], // Print Room - Break Room
    [340, 1150, 540, 1260], // Server Room - Mail Room
    [780, 1150, 980, 1260], // Mail Room - Archives
    [1080, 900, 1190, 1060], // Open Plan - Archives
    [1300, 1150, 1500, 1260], // Archives - Wellness Room
    [1720, 1150, 1920, 1260], // Wellness Room - Storeroom
    [2040, 860, 2150, 1080], // Break Room - Storeroom
  ].map(([x0, y0, x1, y1]) => ({ x0, y0, x1, y1 }));

  const AREAS = [...ROOMS, ...CORRIDORS];

  // Office jobs. type picks the mini-game: wires (patch cables), swipe (clock in), download
  // (send/back up/print), shields (close pop-ups / swat flies) or hold (press and hold).
  const STATIONS = [
    ['itWires', 'Patch the Network', 'wires', 'it', 300, 640],
    ['openWires', 'Untangle Cables', 'wires', 'openPlan', 540, 880],
    ['hrPhones', 'Fix the Phone Lines', 'wires', 'hr', 1720, 680],
    ['clockIn', 'Clock In', 'swipe', 'reception', 440, 160],
    ['ceoReport', 'Send the Report', 'download', 'ceo', 1960, 160],
    ['archBackup', 'Back Up Files', 'download', 'archives', 1280, 1080],
    ['printSlides', 'Print the Slides', 'download', 'printRoom', 2300, 200],
    ['openPopups', 'Close Pop-ups', 'shields', 'openPlan', 1320, 640],
    ['kitchenFlies', 'Swat Flies', 'shields', 'kitchen', 900, 140],
    ['coffee', 'Refill the Coffee', 'hold', 'kitchen', 660, 340],
    ['plants', 'Water the Plants', 'hold', 'reception', 160, 380],
    ['shred', 'Shred Files', 'hold', 'mailRoom', 560, 1280],
    ['printer', 'Fix the Printer', 'hold', 'printRoom', 2160, 400],
    ['wifi', 'Reboot the Wi-Fi', 'hold', 'breakRoom', 2260, 840],
    ['bins', 'Empty the Bins', 'hold', 'storeroom', 2240, 1280],
    ['cooler', 'Refill the Water Cooler', 'hold', 'wellness', 1700, 1300],
  ].map(([id, label, type, room, x, y]) => ({ id, label, type, room, x, y }));

  // The all-hands bell sits on the Boardroom table.
  const MEETING_BUTTON = { x: 1310, y: 300 };
  const FUSE_BOX = { x: 100, y: 860, room: 'it' };
  const SERVER_PANEL = { x: 110, y: 1290, room: 'serverRoom' };

  // Air-con ducts in the same group are joined: the Imposter crawls along the group in order.
  const DUCTS = [
    ['recDuct', 'A', 460, 400],
    ['itDuct', 'A', 100, 620],
    ['serverDuct', 'A', 340, 1300],
    ['kitchenDuct', 'B', 640, 130],
    ['openDuct', 'B', 740, 900],
    ['mailDuct', 'B', 780, 1300],
    ['boardDuct', 'C', 1520, 480],
    ['hrDuct', 'C', 1540, 860],
    ['archDuct', 'C', 990, 1340],
    ['ceoDuct', 'D', 1720, 360],
    ['breakDuct', 'D', 1950, 860],
    ['storeDuct', 'D', 1930, 1300],
  ].map(([id, group, x, y]) => ({ id, group, x, y }));

  // Everyone starts in a ring around the Boardroom table.
  const SPAWNS = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 15) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.round(MEETING_BUTTON.x + Math.cos(a) * 170), y: Math.round(MEETING_BUTTON.y + Math.sin(a) * 150) };
  });

  const inside = (a, x, y) => x >= a.x0 + WALL && x <= a.x1 - WALL && y >= a.y0 + WALL && y <= a.y1 - WALL;
  const pointWalkable = (x, y) => AREAS.some((a) => inside(a, x, y));

  // Can a workmate (feet at x, y, radius r) stand here?
  function isWalkable(x, y, r = 12) {
    return pointWalkable(x, y) && pointWalkable(x - r, y) && pointWalkable(x + r, y)
      && pointWalkable(x, y - r * 0.5) && pointWalkable(x, y + r * 0.5);
  }

  function roomAt(x, y) {
    const room = ROOMS.find((r) => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1);
    return room ? room.label : 'Hallway';
  }

  // ---------- Paths for NPCs (grid search over the walkable area) ----------

  const CELL = 20;
  const COLS = Math.ceil(WIDTH / CELL);
  const ROWS = Math.ceil(HEIGHT / CELL);
  let grid = null;
  function navGrid() {
    if (grid) return grid;
    grid = new Uint8Array(COLS * ROWS);
    for (let cy = 0; cy < ROWS; cy++) {
      for (let cx = 0; cx < COLS; cx++) {
        if (isWalkable(cx * CELL + CELL / 2, cy * CELL + CELL / 2, 14)) grid[cy * COLS + cx] = 1;
      }
    }
    return grid;
  }

  function nearestOpenCell(x, y) {
    const g = navGrid();
    const cx0 = Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL)));
    const cy0 = Math.max(0, Math.min(ROWS - 1, Math.floor(y / CELL)));
    for (let r = 0; r < 12; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const cx = cx0 + dx;
          const cy = cy0 + dy;
          if (cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS && g[cy * COLS + cx]) return cy * COLS + cx;
        }
      }
    }
    return -1;
  }

  // Waypoints (cell centres) from one point to another, or null if there's no way through.
  function findPath(from, to) {
    const g = navGrid();
    const start = nearestOpenCell(from.x, from.y);
    const goal = nearestOpenCell(to.x, to.y);
    if (start < 0 || goal < 0) return null;
    const prev = new Int32Array(COLS * ROWS).fill(-1);
    prev[start] = start;
    const queue = [start];
    for (let qi = 0; qi < queue.length; qi++) {
      const c = queue[qi];
      if (c === goal) break;
      const cx = c % COLS;
      const cy = (c - cx) / COLS;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const n = ny * COLS + nx;
        if (!g[n] || prev[n] !== -1) continue;
        prev[n] = c;
        queue.push(n);
      }
    }
    if (prev[goal] === -1) return null;
    const cells = [];
    for (let c = goal; c !== start; c = prev[c]) cells.push(c);
    cells.reverse();
    // Keep only the corners, so NPCs walk in straight lines.
    const points = [];
    let lastDir = null;
    cells.forEach((c, i) => {
      const next = cells[i + 1];
      const dir = next === undefined ? null : next - c;
      if (dir !== lastDir || next === undefined) points.push({ x: (c % COLS) * CELL + CELL / 2, y: Math.floor(c / COLS) * CELL + CELL / 2 });
      lastDir = dir;
    });
    points.push({ x: to.x, y: to.y });
    return points;
  }

  return {
    WIDTH, HEIGHT, WALL, ROOMS, CORRIDORS, AREAS, STATIONS, MEETING_BUTTON, FUSE_BOX, SERVER_PANEL,
    DUCTS, SPAWNS, isWalkable, roomAt, findPath, CELL,
  };
});
