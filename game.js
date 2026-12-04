(()=>{'use strict';
const $=id=>document.getElementById(id);
const screens=['titleScreen','gameScreen','archiveScreen','endingScreen'];
const state={scene:'intro',clues:[],flags:{},sound:false,started:false};
const clueData={
tape:{title:'ЗАПИСЬ 01 / ПЛЁНКА',text:'На кассете слышен голос: «Если ты это слышишь, значит, сигнал нашёл тебя раньше, чем ты нашёл его». На наклейке дата стёрта.'},
symbol:{title:'ЗНАК / F',text:'Знак FIZZAROLLIO повторяется на стенах. Под ним процарапано: «Не ищи выход там, где есть дверь».'},
note:{title:'ЗАПИСКА / 02:13',text:'«Комната помнит тех, кто в ней был. Но она никогда не помнит их лица».'},
frequency:{title:'ЧАСТОТА / 91.7',text:'Среди помех проступает короткая последовательность: 9 — 1 — 7. Она повторяется трижды.'},
archive:{title:'АРХИВ / ВОССТАНОВЛЕНО',text:'Фрагмент файла: «Проект не был создан, чтобы запереть кого-либо. Он должен был сохранить то, что исчезает».'},
mirror:{title:'ОТРАЖЕНИЕ / UNKNOWN',text:'Отражение повторяет движение с задержкой. На секунду кажется, что оно пытается показать направление.'},
voice:{title:'ГОЛОС / СЛЕД',text:'«Ты можешь выключить экран. Но запись уже сохранена». После этого голос больше не повторяется.'},
ending:{title:'ПОСЛЕДНИЙ ФРАГМЕНТ',text:'Последняя часть сигнала совпадает с первой. История замыкается в круг.'}
};
const scenes={
intro:{chapter:'CHAPTER 00 / PROLOGUE',title:'Сигнал',location:'КОМНАТА · 01:17',time:'01:17 AM',visual:'room',caption:'INCOMING SIGNAL',text:'Телефон загорается сам по себе. На экране — аудиофайл без названия.\n\nТы не помнишь, чтобы скачивал его. В свойствах файла указан только один автор: <span class="accent">FIZZAROLLIO</span>.\n\nИз динамика доносится тихий щелчок. Затем — три коротких сигнала.',choices:[['Прослушать запись','listen'],['Удалить файл','deleteFile']]},
hall:{chapter:'CHAPTER 01 / THE EMPTY PLACE',title:'Пустое место',location:'НЕИЗВЕСТНЫЙ КОРИДОР',time:'01:19 AM',visual:'room',caption:'NO EXIT FOUND',text:'Экран гаснет. Когда изображение возвращается, ты уже стоишь в длинном коридоре. Лампы мерцают, хотя здесь нет электричества.\n\nВ конце коридора — дверь с табличкой «АРХИВ». Рядом на полу лежит кассета. В стене виден странный знак.',choices:[['Поднять кассету','tape'],['Осмотреть знак на стене','symbol'],['Открыть дверь в архив','archiveDoor']]},
archive:{chapter:'CHAPTER 02 / RECOVERED DATA',title:'Архив',location:'АРХИВ · СЕКТОР 09',time:'01:23 AM',visual:'archive',caption:'MEMORY CORRUPTED',text:'За дверью — комната с рядами выключенных экранов. Один монитор включён. На нём открыт список файлов, но вместо имён — даты и обрывки фраз.\n\nВ центре комнаты стоит зеркало. Ты замечаешь, что отражение смотрит не туда, куда ты.',choices:[['Прочитать записку у монитора','note'],['Настроить частоту сигнала','frequency'],['Посмотреть в зеркало','mirrorDoor']]},
static:{chapter:'CHAPTER 03 / THE INTERFERENCE',title:'Помехи',location:'СЛУЖЕБНЫЙ УЗЕЛ',time:'01:31 AM',visual:'static',caption:'SIGNAL OVERRIDE',text:'Все экраны включаются одновременно. На каждом — одна и та же фигура, снятая с разных камер. Ни одна камера не находится в этой комнате.\n\nНа центральном экране появляется сообщение: «СИГНАЛ СОБРАН НЕ ПОЛНОСТЬЮ».',choices:[['Восстановить архив','restore'],['Ответить на неизвестный голос','voice'],['Отключить питание','power']]},
final:{chapter:'CHAPTER 04 / THE LAST SIGNAL',title:'Последний сигнал',location:'ИСТОЧНИК · НЕИЗВЕСТНО',time:'01:47 AM',visual:'static',caption:'FINAL TRANSMISSION',text:'Коридор исчезает. Остаётся только тёмный экран и тонкая розовая линия. Она пульсирует в такт трём сигналам из начала истории.\n\nНа экране появляется вопрос: «Ты пришёл узнать, кто отправил запись. Или зачем её отправили?»',choices:[['Сохранить сигнал','saveSignal'],['Отправить сигнал обратно','returnSignal'],['Отключиться','disconnect']]}
};
let audioCtx=null,osc=null;
function show(id){screens.forEach(s=>$(s).classList.toggle('active',s===id));}
function addClue(id){if(!state.clues.includes(id)){state.clues.push(id);$('archiveCount').textContent=state.clues.length;} }
function renderScene(id){state.scene=id;const s=scenes[id];$('chapterLabel').textContent=s.chapter;$('sceneTitle').textContent=s.title;$('sceneLocation').textContent=s.location;$('sceneTime').textContent=s.time;$('sceneCaption').textContent=s.caption;$('sceneVisual').className='scene-visual '+s.visual;$('storyText').innerHTML=s.text;$('choices').innerHTML='';s.choices.forEach(([label,action])=>{const b=document.createElement('button');b.className='choice-btn';b.textContent=label;b.addEventListener('click',()=>act(action));$('choices').appendChild(b);});$('progressText').textContent=state.clues.length+' / 8 ФРАГМЕНТОВ';}
function say(text,choices){$('storyText').innerHTML=text;$('choices').innerHTML='';choices.forEach(([label,action])=>{const b=document.createElement('button');b.className='choice-btn';b.textContent=label;b.addEventListener('click',()=>act(action));$('choices').appendChild(b);});}
function act(a){
switch(a){
case'listen':addClue('tape');say('Ты нажимаешь «play». Сначала — шорох. Затем голос, почти неразличимый: <span class="accent">«Не отвечай, если услышишь собственное имя».</span>\n\nВ конце записи звучит тот же тройной сигнал. Экран вспыхивает.',[['Продолжить','toHall']]);break;
case'deleteFile':say('Ты удерживаешь файл и нажимаешь «удалить». Экран на мгновение становится чёрным.\n\nФайл исчезает. Через секунду появляется снова — теперь с новой строкой: «КОПИЯ СОХРАНЕНА».', [['Продолжить','toHall']]);break;
case'toHall':renderScene('hall');break;
case'tape':addClue('tape');say('Кассета тёплая, будто её только что держали в руках. На корпусе выцарапано: «СЛУШАЙ ВНИМАТЕЛЬНО».', [['Вернуться к коридору','hallAgain']]);break;
case'symbol':addClue('symbol');say('Знак похож на букву F, но линии продолжаются за пределы рисунка. Если смотреть долго, кажется, что он медленно поворачивается.',[['Вернуться к коридору','hallAgain']]);break;
case'hallAgain':renderScene('hall');break;
case'archiveDoor':if(!state.clues.includes('tape')&&!state.clues.includes('symbol')){say('Замок не реагирует. Кажется, здесь нужно сначала осмотреться.',[['Назад','hallAgain']]);}else renderScene('archive');break;
case'note':addClue('note');say('На листе всего две строки: «Не доверяй времени на часах. Оно показывает не то, сколько прошло, а сколько осталось».', [['Назад к монитору','archiveAgain']]);break;
case'frequency':addClue('frequency');say('Ты вращаешь ручку старого приёмника. На частоте 91.7 помехи складываются в голос. Он произносит: «Сектор девять. Первый экран. Седьмая запись».', [['Назад к монитору','archiveAgain']]);break;
case'mirrorDoor':addClue('mirror');$('sceneVisual').classList.add('glitch');say('Ты подходишь ближе. Отражение поднимает руку на секунду раньше тебя. На запотевшем стекле проступает стрелка.',[['Назад к монитору','archiveAgain']]);break;
case'archiveAgain':renderScene('archive');break;
case'restore':addClue('archive');renderScene('static');break;
case'voice':addClue('voice');say('Ты отвечаешь: «Кто здесь?»\n\nГолос звучит прямо из динамиков: «Тот, кто оставил тебе выход». Все экраны показывают одну и ту же дверь.',[['Продолжить','toFinal']]);break;
case'power':say('Ты находишь рубильник. Свет гаснет. Но розовая линия на экране остаётся. Она становится ярче, будто темнота ей помогает.',[['Продолжить','toFinal']]);break;
case'toFinal':renderScene('final');break;
case'saveSignal':addClue('ending');finish('СОХРАНЁННЫЙ СИГНАЛ','Ты сохранил запись. Возможно, теперь она будет ждать следующего слушателя. На экране появляется новый файл без названия.');break;
case'returnSignal':addClue('ending');finish('ОБРАТНЫЙ СИГНАЛ','Ты отправил сигнал обратно. На секунду кажется, что где-то далеко включился экран. Затем наступает тишина.');break;
case'disconnect':finish('СЕАНС ПРЕРВАН','Ты отключился от неизвестного источника. История закончилась — по крайней мере, эта её версия.');break;
}}
function finish(title,text){$('endingTitle').textContent=title;$('endingText').textContent=text;show('endingScreen');stopTone();save();}
function save(){try{localStorage.setItem('fizz-last-signal',JSON.stringify({clues:state.clues,scene:state.scene,flags:state.flags,finished:$('endingScreen').classList.contains('active')}));}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem('fizz-last-signal')||'null')}catch(e){return null}}
function start(){state.clues=[];state.flags={};state.started=true;state.scene='intro';$('archiveCount').textContent='0';show('gameScreen');renderScene('intro');save();}
function resume(){const old=load();if(!old||!old.scene||old.finished){start();return;}state.clues=old.clues||[];state.flags=old.flags||{};$('archiveCount').textContent=state.clues.length;show('gameScreen');renderScene(old.scene);say('Ты возвращаешься к последнему сохранённому моменту. Сигнал всё ещё здесь.',[['Продолжить историю','resumeScene']]);}
function openArchive(){const list=$('archiveList');list.innerHTML='';const entries=state.clues.map(id=>clueData[id]).filter(Boolean);if(!entries.length){list.innerHTML='<div class="archive-empty">Архив пока пуст. Исследуй пространство и собирай фрагменты сигнала.</div>'; }else entries.forEach(c=>{const d=document.createElement('article');d.className='archive-item';const b=document.createElement('b');b.textContent=c.title;const p=document.createElement('p');p.textContent=c.text;d.append(b,p);list.append(d);});show('archiveScreen');}
function tone(){if(!state.sound)return;try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();osc=audioCtx.createOscillator();const gain=audioCtx.createGain();osc.type='sine';osc.frequency.value=55;gain.gain.value=.018;osc.connect(gain);gain.connect(audioCtx.destination);osc.start();}catch(e){}}
function stopTone(){if(osc){try{osc.stop()}catch(e){}osc=null;}}
$('startBtn').addEventListener('click',()=>{start();tone();});$('continueBtn').addEventListener('click',resume);$('restartBtn').addEventListener('click',()=>{if(confirm('Начать историю заново? Текущий прогресс будет сброшен.'))start();});$('journalBtn').addEventListener('click',()=>{openArchive();$('journalContent').textContent=state.clues.length+' фрагментов восстановлено.';});$('backBtn').addEventListener('click',()=>show('gameScreen'));$('againBtn').addEventListener('click',start);$('endingArchiveBtn').addEventListener('click',openArchive);$('soundToggle').addEventListener('click',()=>{state.sound=!state.sound;$('soundToggle').textContent='ЗВУК: '+(state.sound?'ВКЛ':'ВЫКЛ');$('soundToggle').setAttribute('aria-pressed',String(state.sound));if(state.sound)tone();else stopTone();});$('closeJournal').addEventListener('click',()=>$('journalDialog').close());$('journalBtn').addEventListener('contextmenu',e=>{e.preventDefault();$('journalDialog').showModal();});$('journalDialog').addEventListener('click',e=>{if(e.target===$('journalDialog'))$('journalDialog').close();});
$('choices').addEventListener('click',e=>{if(e.target.closest('button'))save();});
$('choices').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.textContent==='Продолжить историю'){const old=load();renderScene(old&&old.scene||'intro');}});
if(load())$('continueBtn').style.display='inline-block';else $('continueBtn').style.display='none';
})();