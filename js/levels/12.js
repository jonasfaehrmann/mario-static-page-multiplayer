var onetwo = Mario.onetwo = function() {
  level = new Mario.Level({
    playerPos: [56, 160],
    loader: Mario.onetwo,
    background: "#7974FF",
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

  // Starting floor (cols 0-15) and landing floor at end (cols 168-212)
  level.putFloor(0, 16);
  level.putFloor(168, 212);

  // ── Treetop platforms (each is a 2-tile-tall wall using putWall(x, 13, 2))
  // Platforms are at y=11-12 (top of tree canopy), so height=2 from y=13
  var platforms = [
    // Screen 1 (cols 0-15): short platforms leading to first gap
    [3,5],[7,8],[10,11],[13,15],
    // Screen 2 (cols 16-31)
    [18,20],[22,24],[26,28],[31,31],
    // Screen 3 (cols 32-47)
    [33,35],[37,39],[42,44],[46,48],
    // Screen 4 (cols 48-63)
    [50,52],[55,57],[59,61],[63,63],
    // Screen 5 (cols 64-79)
    [65,67],[70,72],[74,76],[79,79],
    // Screen 6 (cols 80-95)
    [81,83],[86,88],[90,92],[94,95],
    // Screen 7 (cols 96-111)
    [97,100],[103,106],[108,110],[112,113],
    // Screen 8 (cols 112-127)
    [115,117],[120,122],[124,126],[128,129],
    // Screen 9 (cols 128-143)
    [131,133],[136,138],[140,142],[144,145],
    // Screen 10 (cols 144-159)
    [147,149],[152,154],[156,158],[160,161],
    // Run into landing (cols 162-167)
    [162,167]
  ];

  platforms.forEach(function(p) {
    for (var x = p[0]; x <= p[1]; x++) {
      level.putWall(x, 13, 2);
    }
  });

  // Question blocks scattered across platforms
  level.putQBlock(1,  9, new Mario.Bcoin([16, 144]));
  level.putQBlock(16, 9, new Mario.Bcoin([256,144]));
  level.putQBlock(24, 9, new Mario.Mushroom([384,144]));
  level.putQBlock(55, 9, new Mario.Bcoin([880,144]));
  level.putQBlock(86, 9, new Mario.Bcoin([1376,144]));

  // Final staircase before flagpole
  [[182,1],[183,2],[184,3],[185,4],[186,4],[187,3],[188,2],[189,1]].forEach(function(s) {
    level.putWall(s[0], 13, s[1]);
  });

  // Clouds (decorative)
  [[5,3],[20,2],[38,3],[55,2],[72,3],[90,2],[108,3],[126,2],[145,3]].forEach(function(c) {
    level.putThreeCloud(c[0], c[1]);
  });

  // Flagpole
  level.putFlagpole(198);

  // Enemies on platforms
  level.putKoopa(13,  11);
  level.putGoomba(26, 11);
  level.putGoomba(27, 11);
  level.putKoopa(42,  11);
  level.putGoomba(59, 11);
  level.putGoomba(60, 11);
  level.putKoopa(76,  11);
  level.putGoomba(92, 11);
  level.putGoomba(93, 11);
  level.putKoopa(110, 11);
  level.putGoomba(125,11);
  level.putGoomba(126,11);
  level.putKoopa(142, 11);
  level.putGoomba(158,11);

  music.underground.pause();
  music.overworld.currentTime = 0;
  music.overworld.play();
};
