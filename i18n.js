/* Languages: English (default) and Russian.
   T(text, vars) translates an English string. Game state keeps English messages, and each player
   translates them when shown, so an online table can mix languages.
   Russian output can hold {k:a|b}: tok() shows b when seat k is the viewer ("вы"), otherwise a. */
(()=>{
const KEY='gh-lang',LANGS=['en','ru'];
let L='';try{L=localStorage.getItem(KEY)||''}catch(e){}
if(!LANGS.includes(L))L=/^(ru|be|uk|kk|ky|uz|tg)\b/i.test(navigator.language||'')?'ru':'en';
document.documentElement.lang=L;

const pl=(n,one,few,many)=>{n=Math.abs(+n)%100;const d=n%10;return n>10&&n<20?many:d===1?one:d>1&&d<5?few:many};
const V=(k,a,b)=>`{${k}:${a}|${b}}`;
const cards=n=>pl(n,'карту','карты','карт');

const RU={
// hub
'Game Night':'Игровой вечер','Game':'Игровой','Night':'вечер','Language':'Язык',
'Pick a game. Play against the computer, or create a game and send the code to friends.':'Выберите игру. Играйте с компьютером или создайте игру и отправьте код друзьям.',
'Online games link players through public relay servers, so anyone with the code can join.':'Онлайн-игры соединяют игроков через публичные серверы-ретрансляторы, поэтому присоединиться может любой, у кого есть код.',
'Match colours and numbers; six rule sets from Classic to No Mercy.':'Подбирайте цвета и числа; шесть наборов правил — от «Классики» до «Без пощады».',
"The classic Russian card game: attack, defend, and don't be the fool.":'Классическая карточная игра: атакуйте, отбивайтесь и не останьтесь в дураках.',
'The full game, including castling, en passant and promotion.':'Полные правила: рокировка, взятие на проходе и превращение пешки.',
'Russian draughts with flying kings and chain captures.':'Русские шашки: дальнобойные дамки и взятие цепочкой.',
'Roll the die, race your four tokens home, knock others back to base.':'Бросайте кубик, ведите четыре фишки домой и сбивайте чужие обратно на базу.',
'Three in a row. Quick to learn; the hard computer never loses.':'Три в ряд. Учится за минуту, а сложный компьютер никогда не проигрывает.',
'Drop discs and line up four before your opponent does.':'Бросайте фишки и соберите четыре в ряд раньше соперника.',
'Find and sink the enemy fleet before they sink yours.':'Найдите и потопите вражеский флот раньше, чем он потопит ваш.',
'2–4 players · online':'2–4 игрока · онлайн','2 players · online':'2 игрока · онлайн','{m} · or vs computer':'{m} · или с компьютером',
'Loading…':'Загрузка…',
'Take a seat':'Присаживайтесь к столу','Select game':'Выберите игру','Filter games':'Фильтр игр',
'All':'Все','Cards':'Карточные','Board':'Настольные','Quick':'Быстрые','Wins {n}':'Побед: {n}','Could not load the game. Please refresh the page.':'Не удалось загрузить игру. Обновите страницу.',
// game names and sides
'Durak':'Дурак','Chess':'Шахматы','Checkers':'Шашки','Ludo':'Лудо','Tic-tac-toe':'Крестики-нолики','Connect Four':'Четыре в ряд','Battleship':'Морской бой',
'X (first)':'X (ходят первыми)','O (second)':'O (ходят вторыми)','Red (first)':'Красные (первые)',
// navigation
'All games':'Все игры','Back':'Назад','More':'Ещё','Cancel':'Отмена','OK':'ОК','Change settings':'Изменить настройки','Continue playing':'Продолжить игру',
'Copy':'Копировать','Copied!':'Скопировано!','Share':'Поделиться',
'Vs computer':'С компьютером','Play right now':'Играть прямо сейчас','Invite a friend':'Пригласить друга','Create an online game':'Создать онлайн-игру',
'Join a friend':'Войти к другу','Enter their code':'Ввести код друга','How do you want to play?':'Как будете играть?',
'Leave this game?':'Выйти из игры?','Leave the room?':'Покинуть комнату?','Leave':'Выйти','Leave game':'Выйти из игры','Leave room':'Покинуть комнату','Keep playing':'Продолжить',
'Start a new game?':'Начать новую игру?','The current game will be lost.':'Текущая партия будет потеряна.',
'The game ends for everyone in the room.':'Игра закончится для всех в комнате.','Your progress in this game will be lost.':'Прогресс в этой партии будет потерян.',
'View the board':'Посмотреть на поле','Your record: {t}':'Ваш счёт: {t}','New to {g}? Read the rules':'Впервые играете в «{g}»? Прочитайте правила',
'Join my {g} game on Game Night. Code: {c}.':'Присоединяйтесь к моей игре «{g}» в «Игровом вечере». Код: {c}.',
'Rules':'Правила','Yellow (second)':'Жёлтые (вторые)',
'White (first)':'Белые (первые)','Black (second)':'Чёрные (вторые)',
// shell
'← All games':'← Все игры','Menu':'Меню','New game':'Новая игра','Computer':'Компьютер','Play right now against the computer.':'Играйте прямо сейчас против компьютера.',
'Difficulty':'Сложность','Easy':'Легко','Normal':'Средне','Hard':'Сложно','Opponents':'Соперники','1 opponent':'1 соперник','2 opponents':'2 соперника','3 opponents':'3 соперника',
'You play':'Вы играете за','Random':'Случайно','Start game':'Начать игру','Friends online':'Друзья онлайн',
'Create a game and send the 4-letter code to a friend.':'Создайте игру и отправьте другу код из 4 букв.',
'Create a game and send the 4-letter code to up to {n} friends.':'Создайте игру и отправьте код из 4 букв — играть могут до {n} друзей.',
'Create a game and send the 4-letter code to up to 3 friends.':'Создайте игру и отправьте код из 4 букв — играть могут до 3 друзей.',
'Your name':'Ваше имя','e.g. Ali':'например, Али','Create game':'Создать игру','Got a code?':'Есть код?','CODE':'КОД','Join game':'Войти в игру',
'Game code':'Код игры','How to play':'Как играть','Play again':'Сыграть ещё','Close':'Закрыть',
'You':'Вы','Player':'Игрок','Someone':'Кто-то','Host':'Хост','Friend':'Друг',
'Draw.':'Ничья.','Draw':'Ничья','You won!':'Вы победили!','You lost.':'Вы проиграли.','{n} won.':'{n} побеждает.','You win!':'Победа!','You lose':'Поражение','{n} wins':'Победа: {n}',
'Wins {w} · losses {l}':'Побед {w} · поражений {l}',' · draws {d}':' · ничьих {d}',
' Waiting for the host to start the next round.':' Ждём, когда хост начнёт следующий раунд.',
"Online play isn't available in this browser.":'Онлайн-игра недоступна в этом браузере.',
' (you)':' (вы)',' · host':' · хост','Game in progress.':'Игра идёт.','Ready when you are.':'Можно начинать.',
'Only 1 friend can play; the first to join gets the seat.':'Играть может только 1 друг: место получит первый.',
'Only {n} friends can play; the first to join get the seats.':'Играть могут только {n} друга: места получат первые.',
'Send this code to your friend. Waiting for them to join…':'Отправьте этот код другу. Ждём подключения…',
'Waiting for the host…':'Ждём хоста…','Waiting for the host to start the game.':'Ждём, когда хост начнёт игру.','Connecting…':'Подключение…',
'No game found with that code. Make sure your friend created a {g} game and keeps the page open.':'Игра с таким кодом не найдена. Убедитесь, что друг создал игру «{g}» и не закрывает страницу.',
"Couldn't reach the game servers. Try switching between Wi-Fi and mobile data.":'Не удалось связаться с игровыми серверами. Попробуйте переключиться между Wi-Fi и мобильным интернетом.',
"Couldn't connect. Please try again.":'Не удалось подключиться. Попробуйте ещё раз.',
'Enter the 4-letter code from your friend.':'Введите код из 4 букв, который прислал друг.',
// tic-tac-toe
'Players take turns placing X and O. X always goes first.':'Игроки по очереди ставят X и O. X всегда ходит первым.',
'Get three in a row across, down or diagonally to win.':'Соберите три в ряд по горизонтали, вертикали или диагонали.',
'If the board fills up with no line, it is a draw.':'Если поле заполнено, а линии нет, — ничья.',
'Three in a row!':'Три в ряд!','Nobody got three in a row.':'Никто не собрал три в ряд.','Square {n}':'Клетка {n}',
// connect four
'Take turns dropping discs into a column. Red goes first.':'По очереди бросайте фишки в столбцы. Красные ходят первыми.',
'Discs fall to the lowest free space.':'Фишка падает на самое нижнее свободное место.',
'Connect four of your discs in a row, column or diagonal to win. A full board is a draw.':'Соберите четыре свои фишки в ряд, столбец или по диагонали. Заполненное поле — ничья.',
'Four in a row!':'Четыре в ряд!','The board is full.':'Поле заполнено.','Your turn: tap a column.':'Ваш ход: нажмите на столбец.','Column {n}':'Столбец {n}',
// durak
'A 36-card deck (6 to Ace). The bottom card sets the trump suit, and everyone holds 6 cards.':'Колода из 36 карт (от шестёрки до туза). Нижняя карта колоды задаёт козырь, у каждого по 6 карт.',
'The attacker plays a card. The defender must beat it with a higher card of the same suit or with any trump, or take every card on the table.':'Атакующий ходит картой. Защищающийся бьёт её старшей картой той же масти или любым козырем — или забирает все карты со стола.',
"After a beat, the attacker (then the other players) can throw in more cards whose rank is already on the table, up to 6 or the defender's hand size.":'После отбоя атакующий (затем остальные) может подкинуть карты того же достоинства, что уже лежат на столе, — не больше 6 и не больше, чем карт у защищающегося.',
'If every attack is beaten, the cards are discarded and the defender attacks next. If the defender takes, they skip their attack.':'Если всё отбито, карты уходят в отбой, и следующим ходит защищавшийся. Если он забрал карты, то пропускает свой ход.',
'Players refill to 6 from the deck. Run out of cards once the deck is empty and you are safe. The last player holding cards is the durak (the fool) and loses.':'Игроки добирают карты из колоды до 6. Кто остался без карт, когда колода пуста, выходит из игры. Последний, у кого остались карты, — дурак и проигрывает.',
'Everyone ran out of cards at the same time.':'У всех карты закончились одновременно.',
'Beat the card, or take.':'Побейте карту или возьмите.','Throw in a matching card, or tap Done.':'Подкиньте карту того же достоинства или нажмите «Бито».','Your attack: play any card.':'Ваш ход: сыграйте любую карту.',
'Safe':'Без карт','Defending':'Отбивается','Attacking':'Атакует','Deck {n}':'Колода: {n}','Deck empty':'Колода пуста','Table is empty':'Стол пуст',
'Trump:':'Козырь:','discarded {n}':'в отбое {n}','Your hand':'Ваши карты','Take the cards':'Взять карты','Done':'Бито','Pass':'Пас',
// chess
'Standard chess rules: castling, en passant and pawn promotion are all included.':'Стандартные правила: рокировка, взятие на проходе и превращение пешки.',
'Tap a piece to see where it can move, then tap the square.':'Нажмите на фигуру, чтобы увидеть её ходы, затем нажмите на поле.',
'Checkmate wins. Stalemate, 50 moves without a capture or pawn move, threefold repetition and too little material are draws.':'Мат — победа. Пат, 50 ходов без взятий и ходов пешками, троекратное повторение и недостаток фигур — ничья.',
'Checkmate!':'Мат!','Stalemate: no legal moves.':'Пат: ходов нет.','50 moves without a capture or pawn move.':'50 ходов без взятий и ходов пешками.',
'Not enough pieces left to checkmate.':'Не хватает фигур, чтобы поставить мат.','The same position came up three times.':'Позиция повторилась три раза.',
'Your move.':'Ваш ход.','Your move. You are in check!':'Ваш ход. Вам шах!','Promote pawn to…':'Превратить пешку в…',
'Queen':'Ферзь','Rook':'Ладья','Bishop':'Слон','Knight':'Конь',
'pawn':'пешка','knight':'конь','bishop':'слон','rook':'ладья','queen':'ферзь','king':'король','white':'белые','black':'чёрные',
// checkers
'Russian draughts on the dark squares. White moves first.':'Русские шашки на тёмных полях. Белые ходят первыми.',
'Men move one square diagonally forward. Kings fly any distance along a diagonal.':'Простые шашки ходят на одно поле по диагонали вперёд. Дамки ходят на любое расстояние по диагонали.',
'Captures are mandatory, can go backwards, and chain: keep jumping while you can. A man that reaches the far row becomes a king, even in the middle of a capture.':'Бить обязательно, в том числе назад и цепочкой: бейте, пока есть кого. Шашка, дошедшая до последнего ряда, становится дамкой — даже посреди взятия.',
'You win when your opponent has no pieces or no legal moves. 40 moves in a row with only kings and no captures is a draw.':'Вы побеждаете, когда у соперника не осталось шашек или ходов. 40 ходов подряд только дамками без взятий — ничья.',
'40 moves without a capture.':'40 ходов без взятий.','No legal moves left.':'Ходов не осталось.','All pieces captured.':'Все шашки побиты.',
'Your turn: you must capture.':'Ваш ход: бить обязательно.','Your turn.':'Ваш ход.','king§draughts':'дамка',
// ludo
'Each player has 4 tokens in their base. Roll a 6 to bring a token out onto your start square.':'У каждого игрока 4 фишки на базе. Выбросите 6, чтобы вывести фишку на стартовое поле.',
'Move one token by the number you roll. Go once around the board, then up your coloured home column. You need the exact number to finish.':'Ходите одной фишкой на выпавшее число. Пройдите круг по полю, затем поднимитесь по своей цветной дорожке. Для финиша нужно точное число.',
"Land on an opponent's token to send it back to base, unless it is on a start or star square.":'Встаньте на фишку соперника, чтобы отправить её на базу, — если она не на стартовом поле и не на поле со звездой.',
'Rolling a 6, capturing, or bringing a token home gives you another roll.':'Шестёрка, взятие или фишка, дошедшая до дома, дают ещё один бросок.',
'First to bring all 4 tokens home wins.':'Побеждает тот, кто первым приведёт домой все 4 фишки.',
'Tap a glowing token to move it.':'Нажмите на подсвеченную фишку, чтобы сходить.','Your turn: roll the die.':'Ваш ход: бросьте кубик.',
'Ludo board':'Поле лудо','Roll the die':'Бросить кубик','Die showing {n}':'На кубике {n}','Die':'Кубик',
// battleship
'Each fleet has 1 four-deck ship, 2 three-deck ships, 3 two-deck ships and 4 single ships. Ships never touch, even at the corners.':'В каждом флоте 1 четырёхпалубный, 2 трёхпалубных, 3 двухпалубных и 4 однопалубных корабля. Корабли не касаются друг друга даже углами.',
'Before the battle, shuffle your fleet until you like it, then tap Ready.':'Перед боем перемешивайте флот, пока расстановка не понравится, затем нажмите «Готов».',
'Take turns firing at the enemy grid. A hit lets you fire again. When a ship sinks, the squares around it are marked as empty.':'По очереди стреляйте по полю противника. После попадания стреляете ещё раз. Когда корабль потоплен, клетки вокруг него отмечаются пустыми.',
'Sink the whole enemy fleet to win.':'Потопите весь флот противника, чтобы победить.',
'Shuffle your fleet, then tap Ready.':'Перемешайте флот и нажмите «Готов».','Waiting for the other player to get ready…':'Ждём, когда соперник будет готов…',
'Your turn: fire at the enemy grid.':'Ваш ход: стреляйте по полю противника.','Your fleet · {n} left':'Ваш флот · осталось {n}','Enemy waters · {n} left':'Воды противника · осталось {n}',
'Shuffle fleet':'Перемешать флот','Ready':'Готов','hit':'попадание','miss':'мимо','your ship':'ваш корабль',
// color clash
'Choose a game':'Выберите игру','Got a code from a friend?':'Есть код от друга?','Code':'Код','← Back':'← Назад','Who are you playing with?':'С кем играете?',
'Play right now against computer players.':'Играйте прямо сейчас против компьютерных соперников.','Draw a card':'Взять карту','DRAW':'ВЗЯТЬ',
'Draw§card':'Взять','Play':'Сыграть','Play pair':'Сыграть пару','Play card':'Сыграть карту','Take {n}':'Взять {n}','Pick a colour':'Выберите цвет',
'Classic':'Классика','Flip':'Флип','No Mercy':'Без пощады','Pairs':'Пары','All Wild':'Все дикие','Flex':'Флекс',
'The standard 108-card rules.':'Стандартные правила, 108 карт.','First games and family play':'первых партий и семейной игры',
'Match the top card by colour, number or symbol. Wild cards go on anything.':'Кладите карту того же цвета, числа или символа, что и верхняя. Дикие карты можно класть на что угодно.',
'Skip, Reverse and +2 hit the next player. Wild +4 lets you pick a colour and the next player draws 4.':'«Пропуск», «Разворот» и +2 действуют на следующего игрока. Дикая +4 позволяет выбрать цвет, а следующий игрок берёт 4 карты.',
"Can't play? Draw one card. If it fits, you may play it.":'Нечем ходить? Возьмите одну карту. Если она подходит, её можно сыграть.',
'Two-sided cards: a light side and a much harsher dark side.':'Двусторонние карты: светлая сторона и куда более жёсткая тёмная.','When the classic feels too easy':'тех, кому классика кажется слишком простой',
'Every card has a light side and a dark side. Play a Flip card (⇅) and every card on the table and in every hand turns over.':'У каждой карты есть светлая и тёмная сторона. Сыграйте карту «Флип» (⇅) — и все карты на столе и в руках переворачиваются.',
'Light side: +1, Skip, Reverse, Wild and Wild +2.':'Светлая сторона: +1, «Пропуск», «Разворот», Дикая и Дикая +2.',
'Dark side: +5, Skip everyone (you go again), Reverse, Wild, and Wild draw colour: the next player draws until they get the colour you pick.':'Тёмная сторона: +5, «Пропуск всех» (вы ходите снова), «Разворот», Дикая и Дикая «Тяни цвет»: следующий игрок тянет карты, пока не попадётся выбранный вами цвет.',
'A brutal deck with +6 and +10, stacking draws, and anyone on 25+ cards is out.':'Жестокая колода с +6 и +10: штрафы складываются, а у кого 25+ карт — выбывает.','Loud, competitive groups':'шумных компаний, любящих соревноваться',
'Draw cards stack: answer +2, +4, +6 or +10 with one of equal or higher value, or take the whole pile.':'Штрафные карты складываются: ответьте на +2, +4, +6 или +10 картой такого же или большего значения — или заберите всю сумму.',
'No card to play? Keep drawing until you find one.':'Нечем ходить? Тяните карты, пока не найдёте подходящую.',
'7 swaps your hand with a player you pick. 0 passes every hand along the direction of play.':'7 меняет ваши карты на карты выбранного игрока. 0 передаёт все руки по направлению игры.',
'Discard all throws away every card of its colour from your hand. Skip everyone gives you another turn. Colour roulette makes the next player draw until they hit your colour.':'«Сброс всех» сбрасывает из руки все карты её цвета. «Пропуск всех» даёт вам ещё один ход. «Цветная рулетка» заставляет следующего игрока тянуть карты, пока не попадётся ваш цвет.',
'Anyone holding 25 or more cards is knocked out. Empty your hand, or be the last one standing, to win.':'Игрок, у которого 25 или больше карт, выбывает. Избавьтесь от всех карт или останьтесь последним, чтобы победить.',
'Match the number, or drop two cards that add up to it.':'Совпадите числом или выложите две карты, дающие его в сумме.','Tactics and mental maths':'тактики и устного счёта',
'Two target cards sit in the middle, each showing a number from 1 to 10.':'В центре лежат две карты-цели, на каждой число от 1 до 10.',
'On your turn, match one target: play one card with its number, or two cards that add up to it. # cards count as any number.':'В свой ход закройте одну цель: сыграйте карту с её числом или две карты, дающие его в сумме. Карта # считается любым числом.',
"Tap cards to select them, then tap Play. If your cards also match that target's colour, the next player draws 1.":'Нажмите на карты, чтобы выбрать их, затем «Сыграть». Если ваши карты ещё и совпадают с целью по цвету, следующий игрок берёт 1 карту.',
"The target you matched is replaced. Can't play? Draw one, then play or pass.":'Закрытая цель заменяется новой. Нечем ходить? Возьмите карту, затем сыграйте или пасуйте.',
'No numbers at all: every card is wild with its own action.':'Никаких чисел: каждая карта — дикая и со своим действием.','Fast, chaotic rounds':'быстрых и хаотичных раундов',
'Every card is wild, so you can always play. Only the actions matter.':'Все карты дикие, поэтому ход есть всегда. Важны только действия.',
'Skip, Skip two, Reverse, +2 and +4 hit the next players.':'«Пропуск», «Пропуск двух», «Разворот», +2 и +4 действуют на следующих игроков.',
'Targeted +2 hits anyone you pick. Swap hands trades your hand with any player.':'«Прицельная +2» бьёт по любому выбранному игроку. «Обмен руками» меняет ваши карты на карты любого игрока.',
'Cards hide a second ability that you unlock with ⚡ Power.':'У карт есть скрытая способность, которую открывает ⚡ Сила.','More tactical choices':'тех, кто любит тактический выбор',
'Classic rules, but many number cards carry a ⚡ ability: +2, Skip, Reverse or Everyone draws 1.':'Классические правила, но у многих числовых карт есть способность ⚡: +2, «Пропуск», «Разворот» или «Все берут по 1».',
'You start with 2 ⚡ Power. Spend one when you play a ⚡ card to trigger its ability.':'В начале у вас 2 ⚡ Силы. Потратьте одну, играя карту с ⚡, чтобы включить её способность.',
'Playing a Wild earns you another ⚡.':'Сыгранная Дикая карта даёт ещё одну ⚡.',
'When a player is down to one card, everyone sees a <b>Last card!</b> alert. First to empty their hand wins.':'Когда у игрока остаётся одна карта, все видят сигнал <b>Последняя карта!</b> Побеждает тот, кто первым избавится от карт.',
'Best for {b}':'Подходит для {b}','Best for: {b}':'Подходит для {b}',
'Next player draws 2':'Следующий берёт 2','Skip the next player':'Пропуск следующего игрока','Reverse direction':'Смена направления','Everyone else draws 1':'Все остальные берут по 1',
'Skip':'Пропуск','Reverse':'Разворот','Wild +4':'Дикая +4','Wild +6':'Дикая +6','Wild +10':'Дикая +10','Wild +2':'Дикая +2','Wild reverse +4':'Дикий разворот +4',
'Wild':'Дикая','Skip everyone':'Пропуск всех','Wild draw colour':'Дикая «Тяни цвет»','Discard all':'Сброс всех','Colour roulette':'Цветная рулетка',
'Skip two':'Пропуск двух','Targeted +2':'Прицельная +2','Swap hands':'Обмен руками','Wild number':'Дикое число',
'ALL':'ВСЕ','COLOUR':'ЦВЕТ','ROULETTE':'РУЛЕТКА','TWO':'ДВА','SWAP':'ОБМЕН','TARGET':'ЦЕЛЬ','REVERSE':'РАЗВОРОТ','FLIP':'ФЛИП','PASS':'ПЕРЕДАЙ',
'Knocked out':'Выбывание','away':'не в сети','Last card!':'Последняя карта!','{n}: Last card!':'{n}: последняя карта!',
'Targets: {t}':'Цели: {t}',' and ':' и ',' or ':' или ','Discard pile: {c} (top)':'Сброс: {c} (сверху)',
'↻ Clockwise':'↻ По часовой','↺ Counter-clockwise':'↺ Против часовой','targets {t}':'цели {t}','anything goes':'можно всё','colour: {c}':'цвет: {c}',
' · stack +{n}':' · штраф +{n}',' · deck {n}':' · колода {n}','Game over.':'Игра окончена.','Game over':'Игра окончена',
'You are watching. You can join the next round.':'Вы наблюдаете. Присоединиться можно в следующем раунде.',
'You were knocked out. Watch the rest of the round.':'Вы выбыли. Досмотрите раунд до конца.',
'Stack a draw card of +{m} or more, or take {n}.':'Ответьте штрафной картой +{m} или больше — или возьмите {n}.',
'Make {t}: play one card or two that add up to it.':'Наберите {t}: сыграйте одну карту или две, дающие это число в сумме.',
'You drew a playable card. Play it or pass.':'Вы взяли подходящую карту. Сыграйте её или пасуйте.',
"{n}'s turn…":'Ходит {n}…','Spectating':'Наблюдение','Your hand · {n}':'Ваши карты · {n}','Wins: you {a} · others {b}':'Победы: вы {a} · другие {b}',
'The next player must match it.':'Следующий игрок должен ходить в этот цвет.','Who draws 2?':'Кто берёт 2?','Swap hands with…':'Обменяться картами с…','Pick a player.':'Выберите игрока.',
'You score {n} points from the cards left in other hands.':v=>`Вы получаете ${v.n} ${pl(v.n,'очко','очка','очков')} за карты, оставшиеся у других.`,
'They score {n} points from the cards left in other hands.':v=>`Победитель получает ${v.n} ${pl(v.n,'очко','очка','очков')} за карты, оставшиеся у других.`,
'Use ⚡ Power?':'Использовать ⚡ Силу?','{fx}. You have {n} ⚡.':'{fx}. У вас {n} ⚡.','Use ⚡':'Использовать ⚡','Save it':'Сохранить',
"Online play isn't available in this view. Everyone needs to be signed in to Claude and open this page from a link that's been shared with them.":'Онлайн-игра недоступна в этом окне. Все игроки должны войти в Claude и открыть страницу по отправленной им ссылке.',
'No game found with that code. Make sure your friend has created the game and keeps the page open, then try again.':'Игра с таким кодом не найдена. Убедитесь, что друг создал игру и не закрывает страницу, и попробуйте снова.',
"Couldn't reach the game servers. Your network may be blocking them; try switching between Wi-Fi and mobile data.":'Не удалось связаться с игровыми серверами. Возможно, их блокирует ваша сеть — попробуйте переключиться между Wi-Fi и мобильным интернетом.',
'Connection lost. Go back to the menu and join again.':'Связь потеряна. Вернитесь в меню и подключитесь снова.',
'Up to 3 friends can play; the first three who joined play.':'Играть могут до 3 друзей — играют первые трое.',
'Send this code to your friends. Waiting for them to join…':'Отправьте этот код друзьям. Ждём подключения…',
// dots and boxes
'Dots and Boxes':'Точки и квадраты','Draw lines, close boxes and claim the most squares.':'Проводите линии, замыкайте клетки и соберите больше всех квадратов.',
'Board size':'Размер поля','Match':'Матч','Single game':'Одна партия','Best of 3':'До 2 побед','Best of 5':'До 3 побед','Expert':'Эксперт',
'Next round':'Следующий раунд','Your turn: draw a line.':'Ваш ход: проведите линию.','Line {n}':'Линия {n}','Rounds won: {n}':'Выиграно раундов: {n}',
'Round over. Start the next one when you are ready.':'Раунд окончен. Начните следующий, когда будете готовы.',
'Players take turns drawing one line between two neighbouring dots.':'Игроки по очереди проводят одну линию между двумя соседними точками.',
'Draw the fourth side of a box to claim it, then draw again.':'Проведите четвёртую сторону клетки, чтобы забрать её, и ходите ещё раз.',
'When every box is claimed, the player with the most boxes wins the round.':'Когда все клетки заняты, раунд выигрывает тот, у кого их больше всех.',
'In a best-of-3 match the first to win 2 rounds wins; in best of 5, the first to win 3.':'В матче до 2 побед побеждает тот, кто первым выиграет 2 раунда; в матче до 3 побед — 3 раунда.',
'Tip: avoid drawing the third side of a box. That hands it to the next player.':'Совет: не проводите третью сторону клетки — так вы отдадите её следующему игроку.',
// doubles
'Doubles':'Дубли','Slide the tiles, merge equal numbers and race friends on the same board.':'Сдвигайте плитки, объединяйте одинаковые числа и соревнуйтесь с друзьями на одинаковом поле.',
'1–4 players · online':'1–4 игрока · онлайн','Just me':'Только я','Mode':'Режим','Daily game':'Игра дня','Free play':'Свободная игра','Goal tile':'Цель',
'Score':'Очки','Best':'Рекорд','Top tile':'Макс. плитка','Undo':'Отменить','Swipe on the board or use the arrow keys.':'Проводите пальцем по полю или нажимайте стрелки.',
'Board. Use the arrow keys to slide the tiles.':'Поле. Сдвигайте плитки стрелками.',
'Best on {n}×{n}: {b}':'Рекорд на поле {n}×{n}: {b}','No {n}×{n} games yet.':'Игр на поле {n}×{n} ещё не было.',
'Streak {s} · today’s best {b} · new daily in {h}h {m}m':'Серия {s} · лучший счёт сегодня {b} · новая игра дня через {h} ч {m} мин',
'4×4 to 2048, no undo, same tiles for everyone today.':'Поле 4×4, цель 2048, без отмены; сегодня у всех одинаковые плитки.',
'You reached {g}!':'Вы собрали {g}!','No moves left':'Ходов больше нет','Score {s} · top tile {t}.':'Очки: {s} · макс. плитка: {t}.',
'@{w} reached {g} first.':'Первым плитку {g} собирает @{w}.','Every board is stuck. Best score: {s}.':'Ходов больше нет ни у кого. Лучший счёт: {s}.',
'Race to {g}!':'Гонка до {g}!','No moves left. Waiting for the others…':'Ходов больше нет. Ждём остальных…',
'Race to {g}! Everyone has the same tiles.':'Гонка до {g}! У всех одинаковые плитки.','You reached {g}! Keep going for a higher score.':'Вы собрали {g}! Продолжайте, чтобы набрать больше очков.',
'Daily game · reach {g}':'Игра дня · соберите {g}','Merge the tiles and reach {g}.':'Объединяйте плитки и соберите {g}.',
'Out of moves · {s}':'Нет ходов · {s}','{s} pts · top {t}':'{s} очк. · макс. {t}',
'Swipe on the board, or use the arrow keys or WASD, to slide every tile as far as it goes.':'Проведите пальцем по полю или нажмите стрелку (или WASD): все плитки сдвинутся до упора.',
'Two tiles with the same number merge into one with double the value, and you score that value.':'Две плитки с одинаковым числом сливаются в одну с удвоенным значением, и оно добавляется к очкам.',
'After every move a new 2 (sometimes a 4) appears in an empty cell.':'После каждого хода на пустой клетке появляется 2 (иногда 4).',
'Reach the goal tile to win. On your own you can keep going for a higher score; the game ends when no move is left.':'Соберите плитку-цель, чтобы победить. В одиночной игре можно продолжать ради очков; игра кончается, когда ходов не остаётся.',
'Daily game: everyone gets the same tiles today. Free play: pick the board size and goal, and undo your last moves.':'Игра дня: сегодня у всех одинаковые плитки. Свободная игра: выберите размер поля и цель, ходы можно отменять.',
'Race: everyone gets the same tiles. The first to reach the goal tile wins; if every board gets stuck, the highest score wins.':'Гонка: у всех одинаковые плитки. Побеждает тот, кто первым соберёт цель; если ходов нет ни у кого — тот, у кого больше очков.',
// memory
'Memory':'Мемори','Flip two cards at a time and find every pair. Solo against the clock or with friends.':'Открывайте по две карты и найдите все пары. Одному на время или с друзьями.',
'12 cards':'12 карт','16 cards':'16 карт','24 cards':'24 карты','Moves':'Ходы','Time':'Время','Pairs':'Пары','matched':'пара найдена','Card {n}, face down':'Карта {n}, рубашкой вверх',
'Best with {n} cards: {m} moves · {t}':'Рекорд на {n} картах: ходов {m} · {t}',
'No best with {n} cards yet. Find every pair in as few moves as you can.':'Рекорда на {n} картах пока нет. Найдите все пары за как можно меньше ходов.',
'All pairs found!':'Все пары найдены!','{m} moves · {t}.':'Ходов: {m} · {t}.','Pairs: {p}.':'Пары: {p}.',
'Now flip a second card.':'Теперь откройте вторую карту.','Your turn: flip two cards.':'Ваш ход: откройте две карты.','Flip two cards and find the pairs.':'Открывайте по две карты и ищите пары.',
'All cards start face down. On your turn, flip two cards.':'Все карты лежат рубашкой вверх. В свой ход откройте две карты.',
'If they match, you keep the pair and go again. If not, they turn back over and the next player goes.':'Если они совпали, пара ваша и вы ходите снова. Если нет, карты переворачиваются обратно и ходит следующий игрок.',
'Remember where you saw each picture.':'Запоминайте, где вы видели каждую картинку.',
'On your own: find every pair in as few moves and as little time as you can.':'Одному: найдите все пары за минимум ходов и времени.',
'With others: when every pair is found, the player with the most pairs wins.':'С другими: когда все пары найдены, побеждает тот, у кого их больше.',
// speed math
'Speed Math':'Быстрый счёт','Solve quick sums against the clock, or race friends on the same questions.':'Решайте примеры на время или соревнуйтесь с друзьями на одинаковых вопросах.',
'Sums':'Примеры','Easy · + −':'Легко · + −','Medium · + − ×':'Средне · + − ×','Hard · + − × ÷':'Сложно · + − × ÷','Questions':'Вопросов','Clock':'Время','2 min':'2 мин','Off':'Без времени',
'Best with these settings: {b}':'Рекорд с этими настройками: {b}','No best score with these settings yet.':'С этими настройками рекорда пока нет.',
'Q {i}/{n}':'Вопрос {i}/{n}','Score {s}':'Очки: {s}','Get ready':'Приготовьтесь','Round over':'Раунд окончен',"Time's up!":'Время вышло!','All done!':'Готово!','Finished!':'Готово!',
'{s} pts · {i}/{n}':'{s} очк. · {i}/{n}','Score {s} · {ok} of {n} right.':'Очки: {s} · верно {ok} из {n}.','Scores: {s}.':'Очки: {s}.','Rounds won: {s}.':'Выиграно раундов: {s}.',
'All done! Waiting for the others…':'Готово! Ждём остальных…','Race! Everyone gets the same questions.':'Гонка! У всех одинаковые вопросы.','Pick the right answer as fast as you can.':'Выбирайте правильный ответ как можно быстрее.',
'A sum appears with four answers. Tap the right one, or press 1–4.':'Появляется пример и четыре ответа. Нажмите на правильный или клавишу 1–4.',
'Each question gets one answer. A right answer scores 100, plus 10 for every right answer in a row before it (up to 50 extra).':'На каждый вопрос — один ответ. Верный ответ даёт 100 очков и ещё по 10 за каждый верный ответ подряд перед ним (до 50).',
'A wrong answer scores nothing and ends your streak. The right answer is shown so you can learn it.':'Неверный ответ не приносит очков и обрывает серию. Правильный ответ показывается, чтобы его запомнить.',
'The round ends when you have answered every question or the clock runs out.':'Раунд заканчивается, когда вы ответили на все вопросы или вышло время.',
'Race: everyone gets the same questions at the same time. The highest score wins the round.':'Гонка: все получают одинаковые вопросы одновременно. Раунд выигрывает тот, у кого больше очков.',
// ink trick
'Ink Trick':'Цвет или слово','A colour name in the wrong ink: tap the ink, not the word. Time attack or race friends.':'Название цвета написано другим цветом: нажимайте на цвет, а не на слово. На время или наперегонки с друзьями.',
'Red':'Красный','Blue':'Синий','Green':'Зелёный','Yellow':'Жёлтый','Purple':'Фиолетовый','Orange':'Оранжевый',
'Points to win':'Очков для победы','Buttons':'Кнопки','In colour':'Цветные','Words only':'Только слова',
'Best for {d}s: {b}':'Рекорд за {d} с: {b}','No best for {d}s yet.':'Рекорда за {d} с пока нет.','First to {g}':'До {g} очков','Word {n}':'Слово {n}',
'Race over':'Гонка окончена','{n} got it!':'{n} — верно!','Nobody got it.':'Никто не угадал.','Right':'Верно','Wrong':'Ошибки','Best streak':'Лучшая серия',
'Score {s} · {ok} right, {bad} wrong · best streak {t}.':'Очки: {s} · верно {ok}, ошибок {bad} · лучшая серия {t}.','Points: {s}.':'Очки: {s}.',
'Wrong colour. Wait for the next word.':'Не тот цвет. Ждите следующее слово.','Tap the ink colour first to win the word.':'Первым нажмите цвет чернил, чтобы забрать слово.',
'Tap the colour of the ink, not the word.':'Нажимайте на цвет букв, а не на слово.',
'A colour name appears, written in a different colour of ink.':'Появляется название цвета, написанное другим цветом.',
'Tap the colour of the ink, not the word. You can also press 1–4.':'Нажмите на цвет букв, а не на написанное слово. Можно нажимать клавиши 1–4.',
'Time attack: every right tap scores 10 times your multiplier. Three right in a row raise the multiplier, up to ×5; a wrong tap resets it.':'На время: каждый верный ответ даёт 10 очков, умноженные на множитель. Три верных подряд повышают множитель (до ×5), ошибка сбрасывает его.',
'Race: the first right tap wins the word and a point. A wrong tap locks you out until the next word. The first to the target wins.':'Гонка: кто первым нажмёт верный цвет, получает очко. После ошибки вы пропускаете это слово. Побеждает тот, кто первым наберёт нужное число очков.',
'“Words only” shows the colour names on plain buttons, so you have to read them too.':'«Только слова» — на кнопках только названия цветов, их тоже придётся читать.',
// red light, green light
'Red Light, Green Light':'Красный свет, зелёный свет','Run on green, freeze on red. Reach the finish before time runs out, alone or racing friends.':'Бегите на зелёный, замирайте на красный. Доберитесь до финиша, пока не вышло время, — одни или наперегонки с друзьями.',
'Your best run on {l}: {t}':'Ваш лучший забег ({l}): {t}','No finished run on {l} yet.':'Законченных забегов ({l}) пока нет.',
'Caught moving! Back to the start.':'Попались! Назад на старт.','Stop':'Стоп','Go!':'Вперёд!','Careful…':'Внимание…','Freeze!':'Замри!',
'Finished in {t}':'Финиш за {t}','Back to the start…':'Назад на старт…','Hold to run':'Держите, чтобы бежать','or hold Space':'или зажмите пробел',
'FINISH':'ФИНИШ','START':'СТАРТ','You made it!':'Вы добежали!','Time {t} · caught {c} times.':'Время {t} · поймали {c} раз.','Out of time':'Время вышло',
'You got {p}% of the way.':'Вы пробежали {p}% пути.','@{w} crossed the line first, in {t}.':'Первым финишировал @{w}, за {t}.',
'Nobody finished. Furthest: {p}%.':'Никто не добежал. Дальше всех: {p}%.','Nobody finished.':'Никто не добежал.',
'You finished! Waiting for the others…':'Вы на финише! Ждём остальных…','You finished!':'Вы на финише!',
'Race to the finish. Freeze when the light turns red.':'Бегите к финишу. Замирайте, когда загорается красный.','Run on green. Freeze on red.':'Бегите на зелёный, замирайте на красный.',
'Hold the button (or Space) to run towards the finish. Let go to stop.':'Удерживайте кнопку (или пробел), чтобы бежать к финишу. Отпустите, чтобы остановиться.',
'Green means go. Yellow means the light is about to turn: get ready to stop.':'Зелёный — бегите. Жёлтый — свет вот-вот сменится, приготовьтесь остановиться.',
'If you are still moving once the light is red, you are caught and go back to the start.':'Если вы ещё бежите, когда горит красный, вас ловят и возвращают на старт.',
'Reach the finish before the time runs out. Harder levels give less warning and less time.':'Доберитесь до финиша, пока не вышло время. На сложных уровнях меньше предупреждения и меньше времени.',
'Race: everyone gets the same lights. The first across the finish line wins.':'Гонка: у всех одинаковые сигналы. Побеждает тот, кто первым пересечёт финиш.',
// air hockey
'Air Hockey':'Аэрохоккей','Slide your mallet, bounce the puck off the rails and score in your rival’s goal.':'Двигайте биту, отбивайте шайбу от бортов и забивайте в ворота соперника.',
'First to':'До','Goal!':'Гол!','Goal for {n}':'Гол: {n}','Final score {a}–{b}.':'Итоговый счёт {a}–{b}.','Air hockey table':'Стол для аэрохоккея',
'First to {g}. Defend your goal at the bottom.':'Игра до {g}. Защищайте свои ворота внизу.','Drag your mallet. Arrow keys or WASD work too.':'Двигайте биту пальцем или мышью. Можно стрелками или WASD.',
'Drag your mallet with a finger or the mouse. The arrow keys or WASD work too.':'Двигайте биту пальцем или мышью. Можно также стрелками или клавишами WASD.',
'Hit the puck into your rival’s goal at the far end. You can’t cross the centre line.':'Забейте шайбу в ворота соперника на другом конце. Заходить за центральную линию нельзя.',
'After a goal, the puck goes to the player who let it in.':'После гола шайба достаётся тому, кто пропустил.',
'The first to the target score wins.':'Побеждает тот, кто первым наберёт нужный счёт.',
// pool
'Pool':'Бильярд','Eight-ball for two: pot your group, then sink the 8. Against the computer or a friend.':'«Восьмёрка» на двоих: забейте свою группу, затем восьмой шар. С компьютером или с другом.',
'Pool table':'Бильярдный стол','Power':'Сила','Shoot':'Удар','Shot in progress…':'Удар…','Last shot…':'Последний удар…',
'Place the cue ball behind the line, aim, then shoot.':'Поставьте биток за линию, прицельтесь и бейте.','Ball in hand: drag the cue ball anywhere, aim, then shoot.':'Шар с руки: перетащите биток куда угодно, прицельтесь и бейте.',
'Drag on the table to aim, set the power, then shoot.':'Ведите по столу, чтобы прицелиться, выберите силу и бейте.',
'Your break.':'Ваш разбой.','Your shot: the table is open.':'Ваш удар: стол открыт.','Your shot: pot the 8.':'Ваш удар: забейте восьмой.','Your shot: solids.':'Ваш удар: сплошные.','Your shot: stripes.':'Ваш удар: полосатые.',
'solids':'сплошные','stripes':'полосатые',
'Eight-ball for two. Drag on the table to aim, set the power, and tap Shoot (or press Space).':'«Восьмёрка» на двоих. Ведите по столу, чтобы прицелиться, выберите силу и нажмите «Удар» (или пробел).',
'The first player to pot a ball after the break takes that group: solids (1–7) or stripes (9–15).':'Кто первым после разбоя забьёт шар, получает его группу: сплошные (1–7) или полосатые (9–15).',
'Pot one of your balls to shoot again. Clear your group, then pot the 8 to win.':'Забили свой шар — бьёте снова. Забейте всю свою группу, затем восьмой шар, чтобы победить.',
'Fouls: the cue ball goes in, nothing is hit, or the first ball hit is not yours. After a foul the other player gets the cue ball in hand and can place it anywhere.':'Фолы: биток упал в лузу, ни один шар не задет или первым задет чужой шар. После фола соперник получает шар с руки и ставит биток куда угодно.',
'Potting the 8 before your group is clear, or together with a foul, loses the game. The 8 potted on the break goes back on the spot.':'Восьмой, забитый раньше своей группы или вместе с фолом, — поражение. Восьмой, забитый на разбое, возвращается на точку.',
// chat
'Chat':'Чат','Close chat':'Закрыть чат','Message':'Сообщение','Send':'Отправить','Quick replies':'Быстрые ответы',
'Chat ({n} new)':'Чат (новых: {n})','No messages yet. Say hi!':'Сообщений пока нет. Поздоровайтесь!',
'{n} joined':'{n} заходит в комнату','{n} left':'{n} выходит из комнаты','Only you here':'В комнате только вы','{n} in the room':'В комнате: {n}',
'red':'красный','yellow':'жёлтый','green':'зелёный','blue':'синий','pink':'розовый','teal':'бирюзовый','orange':'оранжевый','purple':'фиолетовый','any':'любой',
};

const PIECE={pawn:'пешка',knight:'конь',bishop:'слон',rook:'ладья',queen:'ферзь',king:'король'};
const PIECE_ACC={pawn:'пешку',knight:'коня',bishop:'слона',rook:'ладью',queen:'ферзя',king:'короля'};
const LUDO={Red:'красные',Green:'зелёные',Yellow:'жёлтые',Blue:'синие'};
/* Patterns for messages built from parts. Order matters: longer forms come first. */
const PAT=[
 [/^@(\d) found a pair and goes again\.$/,(_,p)=>`@${p} ${V(p,'находит','находите')} пару и ${V(p,'ходит','ходите')} ещё раз.`],
 // pool
 [/^Foul by @(\d): the cue ball went in\.$/,(_,p)=>`Фол: у @${p} биток упал в лузу.`],
 [/^Foul by @(\d): no ball was hit\.$/,(_,p)=>`Фол: @${p} не ${V(p,'задел','задели')} ни одного шара.`],
 [/^Foul by @(\d): wrong ball hit first\.$/,(_,p)=>`Фол: @${p} первым ${V(p,'задел','задели')} чужой шар.`],
 [/^@(\d) takes solids\.$/,(_,p)=>`@${p} ${V(p,'играет','играете')} сплошными.`],
 [/^@(\d) takes stripes\.$/,(_,p)=>`@${p} ${V(p,'играет','играете')} полосатыми.`],
 [/^@(\d) potted a ball and goes again\.$/,(_,p)=>`@${p} ${V(p,'забивает','забиваете')} шар и ${V(p,'бьёт','бьёте')} снова.`],
 [/^@(\d) potted (\d+) balls and goes again\.$/,(_,p,k)=>`@${p} ${V(p,'забивает','забиваете')} ${k} ${pl(k,'шар','шара','шаров')} и ${V(p,'бьёт','бьёте')} снова.`],
 [/^@(\d) potted the 8\. Game over!$/,(_,p)=>`@${p} ${V(p,'забивает','забиваете')} восьмой. Игра окончена!`],
 [/^@(\d) potted the 8 with the cue ball\. Game over\.$/,(_,p)=>`@${p} ${V(p,'забивает','забиваете')} восьмой вместе с битком. Игра окончена.`],
 [/^@(\d) potted the 8 too early\. Game over\.$/,(_,p)=>`@${p} ${V(p,'забивает','забиваете')} восьмой слишком рано. Игра окончена.`],
 // dots and boxes
 [/^Round over\. Waiting for @0 to start the next round\.$/,'Раунд окончен. Ждём, пока @0 начнёт следующий.'],
 [/^@(\d) closed a box and goes again\.$/,(_,p)=>`@${p} ${V(p,'закрывает','закрываете')} клетку и ${V(p,'ходит','ходите')} ещё раз.`],
 [/^@(\d) closed 2 boxes and goes again\.$/,(_,p)=>`@${p} ${V(p,'закрывает','закрываете')} две клетки и ${V(p,'ходит','ходите')} ещё раз.`],
 [/^@(\d) won round (\d+)\.$/,(_,p,r)=>`@${p} ${V(p,'выигрывает','выигрываете')} раунд ${r}.`],
 [/^Round (\d+) is a tie\.$/,(_,r)=>`Раунд ${r}: ничья.`],
 [/^Round (\d+)\. @(\d) starts\.$/,(_,r,p)=>`Раунд ${r}. @${p} ${V(p,'начинает','начинаете')}.`],
 [/^Boxes: (.+)\.$/,'Клетки: $1.'],
 [/^Rounds won: (.+)\.$/,'Выиграно раундов: $1.'],
 // shared
 [/^(\d+) cards?$/,(_,n)=>`${n} ${pl(n,'карта','карты','карт')}`],
 [/@(\d) took (\d+) cards?\./g,(_,p,n)=>`@${p} ${V(p,'берёт','берёте')} ${n} ${cards(n)}.`],
 [/^@(\d) is thinking…$/,(_,p)=>`@${p} думает…`],
 // tic-tac-toe
 [/^Your turn: place ([XO])\.$/,(_,x)=>`Ваш ход: поставьте ${x}.`],
 [/^@(\d)'s turn \(([XO])\)…$/,(_,p,x)=>`Ходит @${p} (${x})…`],
 // durak
 [/Beaten off! (\d+) cards go to the discard pile\./,(_,n)=>`Бито! ${n} ${pl(n,'карта уходит','карты уходят','карт уходят')} в отбой.`],
 [/@(\d) is out of cards and safe\./g,(_,p)=>`@${p} без карт и ${V(p,'выходит','выходите')} из игры.`],
 [/@(\d) has the lowest trump and attacks first\./,(_,p)=>`${V(p,'Первым ходит @'+p,'Вы ходите первым')} (младший козырь).`],
 [/@(\d) threw in (\S+)\./,(_,p,c)=>`@${p} ${V(p,'подкидывает','подкидываете')} ${c}.`],
 [/@(\d) attacks with (\S+)\./,(_,p,c)=>`@${p} ${V(p,'ходит','ходите')} ${c}.`],
 [/@(\d) is done\./,(_,p)=>`@${p}: «Бито».`],
 [/@(\d) passes\./,(_,p)=>`@${p} ${V(p,'пасует','пасуете')}.`],
 [/@(\d) beat (\S+) with (\S+)\./,(_,p,a,d)=>`@${p} ${V(p,'бьёт','бьёте')} ${a} картой ${d}.`],
 [/@(\d) is the durak!/,(_,p)=>`@${p} — дурак!`],
 [/^@(\d) is defending…$/,(_,p)=>`@${p} отбивается…`],
 [/^@(\d) is deciding whether to throw in…$/,(_,p)=>`@${p} решает, подкидывать ли…`],
 [/^@(\d) is attacking…$/,(_,p)=>`@${p} атакует…`],
 // chess
 [/@(\d): (pawn|knight|bishop|rook|queen|king) ([a-h]\d)→([a-h]\d)(?: takes (\w+))?( \(castled\))?(?:, promoted to (\w+))?(\. Check!|\.)/,
   (_,p,pc,f,t,cap,cas,pro,end)=>`@${p}: ${PIECE[pc]} ${f}→${t}`+(cap?` бьёт ${PIECE_ACC[cap]||cap}`:'')+(cas?' (рокировка)':'')+(pro?`, превращение в ${PIECE_ACC[pro]||pro}`:'')+(end.length>1?'. Шах!':'.')],
 // checkers
 [/@(\d) captured (\d+) pieces?\./,(_,p,n)=>`@${p} ${V(p,'бьёт','бьёте')} ${n} ${pl(n,'шашку','шашки','шашек')}.`],
 // ludo
 [/@(\d) rolled (\d) and can't move\./,(_,p,d)=>`@${p}: выпало ${d}, ходов нет.`],
 [/@(\d) rolled (\d)\./,(_,p,d)=>`@${p}: выпало ${d}.`],
 [/@(\d) (?:brought a token out|moved (\d))( and sent (\d+) tokens? home!| and reached home!|\.)/,
   (_,p,d,tail,n)=>`@${p} `+(d?`${V(p,'ходит','ходите')} на ${d}`:`${V(p,'выводит','выводите')} фишку`)+
   (n?` и ${V(p,'отправляет','отправляете')} на базу ${n} ${pl(n,'фишку','фишки','фишек')}!`:tail===' and reached home!'?` и ${V(p,'доводит','доводите')} фишку до дома!`:'.')],
 [/ Roll again\./,' Ещё бросок.'],
 [/@(\d) brought all 4 tokens home\./,(_,p)=>`@${p} ${V(p,'приводит','приводите')} домой все 4 фишки.`],
 [/^@(\d) \((Red|Green|Yellow|Blue)\) is playing…$/,(_,p,c)=>`Ходит @${p} (${LUDO[c]})…`],
 // battleship
 [/Battle stations! @(\d) fires first\./,(_,p)=>`К бою! Первый выстрел — ${V(p,'@'+p,'ваш')}.`],
 [/@(\d) is ready\./,(_,p)=>`@${p}: флот готов.`],
 [/@(\d) fired at ([A-J]\d+): miss\./,(_,p,s)=>`@${p}: выстрел по ${s} — мимо.`],
 [/@(\d) sank a (\d)-deck ship!/,(_,p,n)=>`@${p}: ${n}-палубный корабль потоплен!`],
 [/@(\d) hit a ship at ([A-J]\d+)!/,(_,p,s)=>`@${p}: попадание в ${s}!`],
 [/ Fire again\./,' Ещё выстрел.'],
 [/@(\d) sank the whole fleet\./,(_,p)=>`@${p} ${V(p,'топит','топите')} весь флот.`],
 [/^@(\d) is aiming…$/,(_,p)=>`@${p} целится…`],
 // color clash (cards travel as ⟨code⟩ and colours as ⟪c⟫; the page turns them into words)
 [/@(\d) went first\./,(_,p)=>V(p,`Первым ходит @${p}.`,'Вы ходите первым.')],
 [/@(\d) hit 25 cards and is knocked out!/g,(_,p)=>`@${p} ${V(p,'набирает','набираете')} 25 карт и ${V(p,'выбывает','выбываете')}!`],
 [/@(\d) drew (\d+) cards?( and passed)?\./,(_,p,n,ps)=>`@${p} ${V(p,'тянет','тянете')} ${n} ${cards(n)}`+(ps?` и ${V(p,'пасует','пасуете')}.`:'.')],
 [/@(\d) couldn't draw and passed\./,(_,p)=>`@${p}: колода пуста, пас.`],
 [/@(\d) drew a card( and passed)?\./,(_,p,ps)=>`@${p} ${V(p,'тянет','тянете')} карту`+(ps?` и ${V(p,'пасует','пасуете')}.`:'.')],
 [/@(\d) passed\./,(_,p)=>`@${p} ${V(p,'пасует','пасуете')}.`],
 [/ New target: (\d+)\./g,(_,n)=>` Новая цель: ${n}.`],
 [/@(\d) played (⟨[^⟩]+⟩ \+ ⟨[^⟩]+⟩|⟨[^⟩]+⟩) on (\d+)\./,(_,p,c,n)=>`@${p} ${V(p,'кладёт','кладёте')} на ${n}: ${c}.`],
 [/@(\d) played (⟨[^⟩]+⟩)(?: and picked (⟪\w⟫))?\./,(_,p,c,col)=>`@${p} ${V(p,'кладёт','кладёте')}: ${c}`+(col?`, цвет — ${col}.`:'.')],
 [/ Threw away (\d+) more ⟪\w⟫ cards?\./,(_,n)=>` Сброшено ещё ${n} ${pl(n,'карта','карты','карт')} того же цвета.`],
 [/ @(\d) must stack or take (\d+)\./,(_,p,n)=>` ${V(p,'@'+p+' должен','Вы должны')} ответить или взять ${n}.`],
 [/ @(\d) missed a turn\./g,(_,p)=>` @${p} ${V(p,'пропускает','пропускаете')} ход.`],
 [/ The next two players were skipped\./,' Двое следующих игроков пропускают ход.'],
 [/ @(\d) goes again\./,(_,p)=>` @${p} ${V(p,'ходит','ходите')} ещё раз.`],
 [/ Direction flipped\./g,' Направление сменилось.'],
 [/ @(\d) drew (\d+) and missed a turn\./g,(_,p,n)=>` @${p} ${V(p,'тянет','тянете')} ${n} и ${V(p,'пропускает','пропускаете')} ход.`],
 [/ @(\d) drew (\d+) looking for (⟪\w⟫)\./,(_,p,n,c)=>` @${p} ${V(p,'тянет','тянете')} ${n}, пока не выпал ${c}.`],
 [/ Everything flipped to the (dark|light) side!/,(_,s)=>` Всё перевернулось на ${s==='dark'?'тёмную':'светлую'} сторону!`],
 [/ Colour is (⟪\w⟫)\./,(_,c)=>` Цвет: ${c}.`],
 [/ Colour match!/,' Цвет совпал!'],
 [/ @(\d) drew (\d+)\./g,(_,p,n)=>` @${p} ${V(p,'тянет','тянете')} ${n}.`],
 [/ Swapped hands with @(\d)\./,(_,p)=>` Обмен картами с ${V(p,'@'+p,'вами')}.`],
 [/ Every hand moved along\./,' Все передают карты по кругу.'],
 [/ Everyone else drew 1\./,' Все остальные тянут по 1.'],
 [/@(\d) has one card left!/,(_,p)=>`${V(p,'У @'+p,'У вас')} осталась одна карта!`],
];

function T(s,v){
  s=s==null?'':String(s);
  let o=s;
  if(L==='ru'){
    if(Object.prototype.hasOwnProperty.call(RU,s))o=RU[s];
    else for(const [re,r] of PAT)o=o.replace(re,r);
  }
  if(typeof o==='function')o=o(v||{});
  const c=o.indexOf('§');if(c>=0)o=o.slice(0,c);
  if(v)o=o.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m);
  return o;
}
/* Fill in player names: {k:a|b} picks b when seat k is the viewer, then @k becomes the seat's name. */
function tok(s,names,me){
  return String(s||'').replace(/\{(\d):([^|{}]*)\|([^{}]*)\}/g,(_,k,a,b)=>+k===me?b:a).replace(/@(\d)/g,(_,k)=>names[+k]||T('Someone'));
}
/* Translate static markup: data-t (text), data-t-html, data-t-ph (placeholder), data-t-al (aria-label). */
function apply(root=document){
  if(L==='en')return;
  root.querySelectorAll('[data-t]').forEach(el=>{el.textContent=T(el.dataset.t||el.textContent.trim())});
  root.querySelectorAll('[data-t-html]').forEach(el=>{el.innerHTML=T(el.dataset.tHtml||el.innerHTML.trim())});
  root.querySelectorAll('[data-t-ph]').forEach(el=>{el.placeholder=T(el.dataset.tPh||el.placeholder)});
  root.querySelectorAll('[data-t-al]').forEach(el=>{el.setAttribute('aria-label',T(el.dataset.tAl||el.getAttribute('aria-label')))});
}
function set(l){if(!LANGS.includes(l)||l===L)return;try{localStorage.setItem(KEY,l)}catch(e){}location.reload()}
const switcher=()=>`<div class="lang" role="group" aria-label="${T('Language')}">${LANGS.map(l=>`<button type="button" data-lang="${l}" aria-pressed="${l===L}" lang="${l}">${l.toUpperCase()}</button>`).join('')}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lang]');if(b)set(b.dataset.lang)});
const st=document.createElement('style');st.textContent=`
.lang{display:inline-flex;border:2px solid var(--lang-bd,rgba(255,255,255,.25));border-radius:4px;overflow:hidden;flex:none}
.lang button{min-height:40px;min-width:46px;padding:0 10px;border:0;background:transparent;color:inherit;font:800 13px var(--fb,system-ui);cursor:pointer}
.lang button:hover{background:rgba(255,255,255,.12)}
.lang button[aria-pressed=true]{background:var(--lang-on,#fff);color:var(--lang-on-ink,#2a1537)}`;
document.head.appendChild(st);

window.T=T;
window.I18N={lang:L,T,tok,apply,set,switcher,pl};
})();
