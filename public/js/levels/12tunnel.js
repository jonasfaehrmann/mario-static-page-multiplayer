var onetwotunnel = Mario.onetwotunnel = function() {
  level = new Mario.Level({
    playerPos: [56, 192],
    loader: Mario.onetwotunnel,
    background: "#5C94FC",
    scrolling: true,
    exit: 198,
    floorSprite:  new Mario.Sprite('sprites/tiles.png',[0,0],[16,16],0),
    cloudSprite:  new Mario.Sprite('sprites/tiles.png',[0,320],[48,32],0),
    wallSprite:   new Mario.Sprite('sprites/tiles.png',[0,16],[16,16],0),
    brickSprite:  new Mario.Sprite('sprites/tiles.png',[16,0],[16,16],0),
    brickBounceSprite: new Mario.Sprite('sprites/tiles.png',[32,0],[16,16],0),
    rubbleSprite: function() { return new Mario.Sprite('sprites/items.png',[64,0],[8,8],3,[0,1]); },
    ublockSprite: new Mario.Sprite('sprites/tiles.png',[48,0],[16,16],0),
    superShroomSprite: new Mario.Sprite('sprites/items.png',[0,0],[16,16],0),
    fireFlowerSprite:  new Mario.Sprite('sprites/items.png',[0,32],[16,16],20,[0,1,2,3]),
    starSprite:        new Mario.Sprite('sprites/items.png',[0,48],[16,16],20,[0,1,2,3]),
    pipeLEndSprite: new Mario.Sprite('sprites/tiles.png',[0,128],[16,16],0),
    pipeREndSprite: new Mario.Sprite('sprites/tiles.png',[16,128],[16,16],0),
    pipeLMidSprite: new Mario.Sprite('sprites/tiles.png',[0,144],[16,16],0),
    pipeRMidSprite: new Mario.Sprite('sprites/tiles.png',[16,144],[16,16],0),
    pipeUpMid:  new Mario.Sprite('sprites/tiles.png',[0,144],[32,16],0),
    pipeSideMid:new Mario.Sprite('sprites/tiles.png',[48,128],[16,32],0),
    pipeLeft:   new Mario.Sprite('sprites/tiles.png',[32,128],[16,32],0),
    pipeTop:    new Mario.Sprite('sprites/tiles.png',[0,128],[32,16],0),
    qblockSprite: new Mario.Sprite('sprites/tiles.png',[384,0],[16,16],8,[0,0,0,0,1,2,1]),
    bcoinSprite: function() { return new Mario.Sprite('sprites/items.png',[0,112],[16,16],20,[0,1,2,3]); },
    coinSprite:  function() { return new Mario.Sprite('sprites/items.png',[0,96],[16,16],6,[0,0,0,0,1,2,1]); },
    cloudSprites: [
      new Mario.Sprite('sprites/tiles.png',[0,320],[16,32],0),
      new Mario.Sprite('sprites/tiles.png',[16,320],[16,32],0),
      new Mario.Sprite('sprites/tiles.png',[32,320],[16,32],0)
    ],
    hillSprites: [
      new Mario.Sprite('sprites/tiles.png',[128,128],[16,16],0),
      new Mario.Sprite('sprites/tiles.png',[144,128],[16,16],0),
      new Mario.Sprite('sprites/tiles.png',[160,128],[16,16],0),
      new Mario.Sprite('sprites/tiles.png',[128,144],[16,16],0),
      new Mario.Sprite('sprites/tiles.png',[144,144],[16,16],0),
      new Mario.Sprite('sprites/tiles.png',[160,144],[16,16],0)
    ],
    bushSprite: new Mario.Sprite('sprites/tiles.png',[176,144],[48,16],0),
    bushSprites: [
      new Mario.Sprite('sprites/tiles.png',[176,144],[16,16],0),
      new Mario.Sprite('sprites/tiles.png',[192,144],[16,16],0),
      new Mario.Sprite('sprites/tiles.png',[208,144],[16,16],0)
    ],
    goombaSprite: function() { return new Mario.Sprite('sprites/enemy.png',[0,16],[16,16],3,[0,1]); },
    koopaSprite:  function() { return new Mario.Sprite('sprites/enemy.png',[96,0],[16,32],2,[0,1]); },
    flagPoleSprites: [
      new Mario.Sprite('sprites/tiles.png',[256,128],[16,16],0),
      new Mario.Sprite('sprites/tiles.png',[256,144],[16,16],0),
      new Mario.Sprite('sprites/items.png',[128,32],[16,16],0)
    ]
  });

  player.pos[0] = level.playerPos[0];
  player.pos[1] = level.playerPos[1];
  vX = 0;

  // SMB1 2-1 Overworld — exact recreation
  // Floor with 5 two-tile gaps: after col 16, 36, 55, 66, 78
  [[0,16],[18,36],[38,55],[57,66],[68,78],[80,212]].forEach(function(s) {
    level.putFloor(s[0], s[1]);
  });

  // Q-blocks row 9 and row 5
  level.putQBlock(24, 9, new Mario.Bcoin([384,144]));
  level.putQBlock(55, 9, new Mario.Mushroom([880,144]));
  level.putQBlock(57, 5, new Mario.Bcoin([912,80]));
  level.putQBlock(76, 9, new Mario.Bcoin([1216,144]));
  level.putQBlock(77, 5, new Mario.Bcoin([1232,80]));
  level.putQBlock(78, 9, new Mario.Bcoin([1248,144]));

  // Bricks row 9 around Q-block at 24
  level.putBrick(22, 9, null);
  level.putBrick(23, 9, null);
  level.putBrick(25, 9, null);

  // Brick at row 5 near col 55 and 57
  level.putBrick(55, 5, null);

  // Bricks row 9 near col 92-94
  level.putBrick(92, 9, null);
  level.putBrick(93, 9, null);
  level.putBrick(94, 9, null);

  // Pipes (height from ground = top of pipe above floor row 13)
  // putPipe(x, groundRow, height) — ground row is 13
  level.putPipe(28, 13, 2);
  level.putPipe(38, 13, 3);
  level.putPipe(60, 13, 2);
  level.putPipe(80, 13, 3);
  level.putPipe(86, 13, 4);
  level.putPipe(98, 13, 2);

  // Ascending staircase cols 160-163 (heights 1,2,3,4)
  [[160,1],[161,2],[162,3],[163,4]].forEach(function(s) {
    level.putWall(s[0], 13, s[1]);
  });

  // Double staircase cols 168-177: up 1-4, down 4-1
  [[168,1],[169,2],[170,3],[171,4],[174,4],[175,3],[176,2],[177,1]].forEach(function(s) {
    level.putWall(s[0], 13, s[1]);
  });

  // Final staircase cols 182-190 (ascending 1-8 then back down)
  [[182,1],[183,2],[184,3],[185,4],[186,5],[187,6],[188,7],[189,8],
   [191,8],[192,7],[193,6],[194,5],[195,4],[196,3],[197,2],[198,1]].forEach(function(s) {
    level.putWall(s[0], 13, s[1]);
  });

  // Clouds (decorative)
  [[6,4],[10,5],[21,3],[35,4],[46,5],[65,3],[90,4],[110,5],[140,3]].forEach(function(c) {
    level.putThreeCloud(c[0], c[1]);
  });

  // Hills and bushes
  level.putBigHill(0, 13);
  level.putSmallHill(5, 13);
  level.putBigHill(32, 13);
  level.putSmallHill(40, 13);
  level.putBigHill(64, 13);
  level.putBush(1, 13);
  level.putTwoBush(16, 13);
  level.putBush(49, 13);
  level.putTwoBush(72, 13);

  // Flagpole
  level.putFlagpole(198);

  // Enemies
  level.putGoomba(16, 12);
  level.putGoomba(22, 12);
  level.putKoopa(26, 11);
  level.putGoomba(42, 12);
  level.putGoomba(43, 12);
  level.putKoopa(58, 11);
  level.putGoomba(68, 12);
  level.putGoomba(74, 12);
  level.putGoomba(81, 12);
  level.putKoopa(90, 11);
  level.putGoomba(100, 12);
  level.putGoomba(101, 12);
  level.putKoopa(130, 11);
  level.putGoomba(148, 12);

  music.underground.pause();
  music.overworld.currentTime = 0;
  music.overworld.play();
};
