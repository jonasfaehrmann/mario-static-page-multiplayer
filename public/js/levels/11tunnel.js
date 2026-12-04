var oneonetunnel = Mario.oneonetunnel = function() {
  level = new Mario.Level({
    playerPos: [56, 192],
    loader: Mario.oneonetunnel,
    background: "#000000",
    scrolling: true,
    exit: 198,
    floorSprite:  new Mario.Sprite('sprites/tiles.png', [0,32],[16,16],0),
    wallSprite:   new Mario.Sprite('sprites/tiles.png', [32,32],[16,16],0),
    brickSprite:  new Mario.Sprite('sprites/tiles.png', [16,0],[16,16],0),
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

  // Floor segments (gaps at 80-82, 120-121, 124-125, 138-144, 153-159)
  [[0,80],[83,120],[122,124],[126,138],[145,153],[160,212]].forEach(function(s) {
    level.putFloor(s[0], s[1]);
  });

  // Left wall column
  for (var i = 2; i <= 12; i++) level.putBrick(0, i, null);

  // Ceiling rows
  for (var x = 6;   x <= 137; x++) level.putBrick(x, 2, null);
  for (var x = 161; x <= 200; x++) level.putBrick(x, 2, null);

  // Question blocks (row 9)
  level.putQBlock(10, 9, new Mario.Mushroom([160,144]));
  level.putQBlock(11, 9, new Mario.Bcoin([176,144]));
  level.putQBlock(12, 9, new Mario.Bcoin([192,144]));
  level.putQBlock(13, 9, new Mario.Bcoin([208,144]));
  level.putQBlock(14, 9, new Mario.Bcoin([224,144]));

  // Staircase up then down (cols 17-33)
  [[17,1],[19,2],[21,3],[23,4],[25,4],[27,3],[31,3],[33,2]].forEach(function(s) {
    level.putWall(s[0], 13, s[1]);
  });

  // Brick with coin col 29 y=8
  level.putBrick(29, 8, new Mario.Bcoin([464,128]));

  // Brick formation cols 39-46
  [[39,9],[39,8],[39,7],[40,9],[41,9],[41,8],[41,7],[42,7],[43,7],
   [44,9],[44,8],[44,7],[45,9],[46,9],[46,8]].forEach(function(b) {
    level.putBrick(b[0], b[1], null);
  });
  level.putBrick(46, 7, new Mario.Star([736,112]));

  // Coins in the gap areas
  [[40,8],[41,5],[42,5],[43,5],[44,5],[45,8],
   [58,8],[59,8],[60,8],[61,8],
   [68,8],[84,5],[85,5],[86,5],[87,5],[88,5],[89,5]].forEach(function(c) {
    level.putCoin(c[0], c[1]);
  });

  // Brick towers cols 52-55
  for (var r = 5; r <= 9; r++) { level.putBrick(52,r,null); level.putBrick(53,r,null); }
  level.putBrick(54,3,null); level.putBrick(54,4,null);
  level.putBrick(55,3,null); level.putBrick(55,4,null);
  for (var r = 9; r <= 11; r++) { level.putBrick(54,r,null); level.putBrick(55,r,null); }

  // Brick towers cols 58-63
  for (var r = 3; r <= 4; r++) {
    for (var c = 58; c <= 62; c++) level.putBrick(c,r,null);
  }
  for (var r = 5; r <= 9; r++) { level.putBrick(62,r,null); level.putBrick(63,r,null); }
  for (var r = 3; r <= 8; r++) { level.putBrick(63,r,null); }
  for (var c = 58; c <= 62; c++) level.putBrick(c,9,null);

  // Brick tower cols 66-69
  for (var r = 3; r <= 4; r++) {
    for (var c = 66; c <= 69; c++) level.putBrick(c,r,null);
  }
  for (var r = 5; r <= 9; r++) { level.putBrick(67,r,null); level.putBrick(69,r,null); }
  level.putBrick(68,9,null);
  level.putBrick(69, 8, new Mario.Mushroom([1104,128]));

  // Brick towers cols 72-73
  for (var r = 5; r <= 9; r++) { level.putBrick(72,r,null); level.putBrick(73,r,null); }

  // Brick row cols 76-79
  for (var r = 3; r <= 4; r++) {
    for (var c = 76; c <= 79; c++) level.putBrick(c,r,null);
  }
  for (var c = 76; c <= 79; c++) level.putBrick(c,9,null);

  // Brick shelf cols 84-89 rows 7-8
  for (var r = 7; r <= 8; r++) {
    for (var c = 84; c <= 89; c++) level.putBrick(c,r,null);
  }

  // Pipe at col 103
  level.putPipe(103, 10, 3);

  // Pipes at 109 and 115
  level.putPipe(109, 13, 4);
  level.putPipe(115, 13, 2);

  // Staircase cols 133-137
  [[133,1],[134,2],[135,3],[136,4],[137,4]].forEach(function(s) {
    level.putWall(s[0], 13, s[1]);
  });

  // Brick blocks cols 122-123 rows 10-12
  for (var r = 10; r <= 12; r++) {
    level.putBrick(122,r,null); level.putBrick(123,r,null);
  }

  // Brick shelf cols 145-150 row 8
  for (var c = 145; c <= 150; c++) level.putBrick(c,8,null);

  // Brick platform cols 160-176 rows 10-12
  for (var c = 160; c <= 176; c++) {
    for (var r = 10; r <= 12; r++) level.putBrick(c,r,null);
  }
  // Brick wall cols 170-176 rows 2-9
  for (var c = 170; c <= 176; c++) {
    for (var r = 2; r <= 9; r++) level.putBrick(c,r,null);
  }

  // Pipe at col 168
  level.putPipe(168, 10, 7);

  // Flagpole
  level.putFlagpole(198);

  // Enemies
  level.putGoomba(15, 12);
  level.putGoomba(16, 12);
  level.putGoomba(29, 12);
  level.putKoopa(46, 11);
  level.putKoopa(47, 11);
  level.putKoopa(60, 11);
  level.putGoomba(68, 12);
  level.putGoomba(74, 12);
  level.putGoomba(78, 6);
  level.putGoomba(80, 6);
  level.putGoomba(96, 6);
  level.putGoomba(98, 6);
  level.putGoomba(100, 6);

  music.overworld.pause();
  music.underground.currentTime = 0;
  music.underground.play();
};
