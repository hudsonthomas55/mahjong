export function measurePositions(positions) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = 0;
  for (const pos of positions) {
    if (pos.x < minX) minX = pos.x;
    if (pos.y < minY) minY = pos.y;
    if (pos.x > maxX) maxX = pos.x;
    if (pos.y > maxY) maxY = pos.y;
    if (pos.z > maxZ) maxZ = pos.z;
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    maxZ,
    tilesWide: (maxX - minX + 2) / 2,
    tilesHigh: (maxY - minY + 2) / 2,
  };
}

/** Fit the board to the table. Higher layers shift up so each stack shows an edge. */
export function fitBoard(positions, availW, availH) {
  const bounds = measurePositions(positions);
  const pad = 4;
  const shadow = 6;
  const roomW = Math.max(80, availW);
  const roomH = Math.max(80, availH);

  const liftFor = (tileW, tileH) => ({
    liftX: tileW * 0.055,
    liftY: tileH * 0.072,
  });

  let tileW = (roomW - pad * 2 - shadow) / bounds.tilesWide;
  let tileH = tileW * 1.34;
  let lift = liftFor(tileW, tileH);
  const heightFor = (nextH, nextLift) => pad * 2 + bounds.maxZ * nextLift + shadow + bounds.tilesHigh * nextH;
  if (heightFor(tileH, lift.liftY) > roomH) {
    tileH = (roomH - pad * 2 - shadow) / (bounds.tilesHigh + bounds.maxZ * 0.072);
    tileW = tileH / 1.34;
    lift = liftFor(tileW, tileH);
  }

  tileW = Math.min(tileW, 108);
  tileH = tileW * 1.34;
  lift = liftFor(tileW, tileH);
  if (heightFor(tileH, lift.liftY) > roomH || pad * 2 + bounds.maxZ * lift.liftX + shadow + bounds.tilesWide * tileW > roomW) {
    const boardW = pad * 2 + bounds.maxZ * lift.liftX + shadow + bounds.tilesWide * tileW;
    const boardH = heightFor(tileH, lift.liftY);
    const scale = Math.min(roomW / boardW, roomH / boardH, 1);
    tileW *= scale;
    tileH *= scale;
    lift = liftFor(tileW, tileH);
  }

  const boardW = pad * 2 + bounds.maxZ * lift.liftX + shadow + bounds.tilesWide * tileW;
  const boardH = heightFor(tileH, lift.liftY);
  return {
    ...bounds,
    pad,
    liftX: lift.liftX,
    liftY: lift.liftY,
    tileW,
    tileH,
    boardW,
    boardH,
  };
}
