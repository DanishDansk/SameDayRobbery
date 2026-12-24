import { EGYPT } from './egypt.js';
import { MORE } from './more.js';
import { MAPS, SHAPES } from './maps.js';
// A heist on its own map gets its floors from that map.
export const LEVELS = [...EGYPT, ...MORE].map((l) => (l.map ? { ...l, floors: SHAPES[MAPS[l.place][l.map].shape] } : l)), PLACE_LIST = ['egypt', 'babylon', 'mohenjo', 'rome', 'crete', 'olympia', 'petra', 'maya', 'inca', 'china', 'majapahit', 'mali', 'norse', 'japan', 'everywhere'];
export const STORY = {
  egypt: ['“You’re late,” says <b>Auntie Monday</b>, who buys anything shiny. “You’ve got one time machine, and it only goes back to this morning. So rob the same place twice. Three times. I’m not picky.”', '“They’re still building the pyramid. Nobody’s counting the gold yet.”'],
  babylon: ['“Gardens,” says Auntie Monday. “Water everywhere. Dig above a flowerpot and a vine grows, so there’s your ladder.”', '“The <b>Gardener</b> won’t fall in your holes. She fills them in, bless her. Slowly.”'],
  mohenjo: ['“Very tidy city,” says Auntie Monday. “Nobody fills in holes, so whatever you dig stays dug. All day. For all of you.”', '“The <b>Brick Inspector</b> can’t bear a missing brick. Leave one out on his floor and off he goes.”'],
  rome: ['“Big show today,” says Auntie Monday. “Marble floors, so you can only dig the sand. Trapdoors go off on a timer.”', '“Oh, and there’s a <b>lion</b>. He’s quicker than you. He isn’t smarter than you. Probably.”'],
  crete: ['“This one’s a maze,” says Auntie Monday. “Cracked walls everywhere. Dig sideways and you’re through.”', '“Watch the <b>Bull Leaper</b>. She jumps over holes for a living.”'],
  olympia: ['“Games day,” says Auntie Monday. “Hurdles all over the place, and a runner who thinks he owns the floor. Jump both.”', '“The <b>Judge</b> has no sense of humour. Don’t try.”'],
  petra: ['“City cut out of a cliff,” says Auntie Monday. “Dig a hole in rock and it’s there for good.”', '“The <b>Caravan Master</b> won’t arrest you. He’ll charge you. Honestly, that’s worse.”'],
  maya: ['“The wells are all joined up under the jungle,” says Auntie Monday. “Go down one, come up another.”', '“The <b>Stargazer</b> only ever watches the last you. Use that.”'],
  inca: ['“Lovely views,” says Auntie Monday. “Awful bridges. The planks drop out behind you.”', '“The <b>Relay Runner</b> is quick, but he’s always out of breath. And don’t argue with the llamas.”'],
  china: ['“Festival night on the Great Wall,” says Auntie Monday. “Everyone’s looking at the lanterns.”', '“Except the <b>Signal Keeper</b>. If he spots you, they all hurry up.”'],
  majapahit: ['“Royal banquet,” says Auntie Monday. “They throw the gold plates in the pool afterwards, just to show off. Imagine.”', '“The <b>Banquet Captain</b> counts heads. One of you is a waiter. Two of you is a problem.”'],
  mali: ['“Mansa Musa’s in town,” says Auntie Monday. “Richest man there ever was. He won’t miss a suitcase.”', '“The <b>Royal Accountant</b> will, though. He counts everything.”'],
  norse: ['“Bring a coat,” says Auntie Monday. “And stay off the ground floor when the tide comes in.”', '“The <b>Skald</b> will write a song about you. It won’t be a nice one.”'],
  japan: ['“Last stop,” says Auntie Monday. “Paper walls, golden fish on the roof, very polite staff.”', '“And a <b>Ninja</b>. He dresses up as you. The real you always has a clock.”'],
  everywhere: ['“Bad news,” says Auntie Monday. “Somebody stole your time machine.”', '“Good news. I know who. Pink hat, no manners, alarm clock on his back.”', '“It was you, dear. Go and get it back.”'],
  end: ['Six of you walked in. One of you walked out with the time machine, stolen from yourself, on the same day you lost it.', 'Auntie Monday paid you for everything, then sold it all back to the people you took it from. Same day, too.'],
};
