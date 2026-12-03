# Christmas Dash

A Christmas-themed multiplayer Mario-style racing game where up to 50 players race through classic Mario levels in a 4-race cup format.

## Language

**Cup**:
A fixed sequence of 4 **Races** played in order. A single session always runs exactly one **Cup** from start to finish.
_Avoid_: Tournament, match, session, game

**Race**:
One run of a single **Level** by all **Players** in the **Cup**. A **Race** ends when 50% of **Players** have crossed the **Finish Line**.
_Avoid_: Round, game, level run, stage

**Level**:
One of the 4 Mario maps available as a **Race** track, in fixed order: 1-1 Overworld, 1-1 Underground, 1-2 Overworld, 1-2 Underground. Pipes are sealed — no sub-level warping.
_Avoid_: Map, stage, track, world

**Player**:
A single human participant connected to the **Room** from their own browser tab, controlling one **Racer**.
_Avoid_: User, client, character

**Racer**:
The in-game Christmas elf character controlled by a **Player**. Has a unique color and a **Display Name**.
_Avoid_: Character, sprite, avatar, entity

**Display Name**:
A funny two-word name (adjective + animal/fruit noun) deterministically generated from the **Player**'s connection ID. Visible as a name tag above the **Racer** at all times.
_Avoid_: Username, handle, nickname, tag

**Finish Line**:
The flagpole tile at the end of a **Level**. Crossing it records a **Player**'s finish position for that **Race**.
_Avoid_: Flag, goal, end, exit

**Race End**:
The moment when 50% of **Players** have crossed the **Finish Line**. Remaining **Players** are marked DNF and awarded 1 consolation point.
_Avoid_: Race finish, level complete, game over

**DNF** (Did Not Finish):
Status assigned to a **Player** who has not crossed the **Finish Line** when **Race End** triggers. Awards 1 consolation point.
_Avoid_: Timeout, forfeit, last place

**Cup Points**:
Points accumulated by a **Player** across all **Races** in the **Cup**. Awarded per **Race** by finish position: 1st→10, 2nd→7, 3rd→5, 4th→3, 5th+→1, DNF→1.
_Avoid_: Score, total score, ranking points

**Room**:
A single multiplayer session identified by a shareable URL. Created by the **Host**. All **Players** in a **Room** run the same **Cup** together.
_Avoid_: Lobby, server, session, game room

**Host**:
The **Player** who created the **Room**. The only one who can press the Start button to begin a **Race** after the countdown.
_Avoid_: Admin, owner, server, creator

**Countdown**:
The 3-2-1-GO sequence that plays before every **Race** begins. No **Player** (including the **Host**) can move during the **Countdown**.
_Avoid_: Intro, timer, start sequence
