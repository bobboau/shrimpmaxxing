// Who talks to you, and what about. Each exchange: [their line, good reply, fine reply, bad reply].
// `hey` is what they call out while walking over, `bye` is how they leave once they are done with you.
export const BOAT = {
  name: 'The Boat Owner', hey: ['Got a minute? It\'s about the boat.', 'You\'ll want to hear this. Boat news.'], bye: ['Anyway. It\'s probably nothing.', 'I should call the marina.'],
  lines: [
    ['So. We got the boat.', 'You must be thrilled.', 'What kind of boat?', 'I\'m eating.'],
    ['My wife says I talk about the boat too much.', 'I could hear about it all night.', 'Do you?', 'She\'s right.'],
    ['It takes on a little water. They all do.', 'That sounds like character.', 'How little?', 'Boats shouldn\'t do that.'],
    ['We named it Quarterly Growth.', 'That\'s wonderful.', 'Is it growing?', 'Why?'],
    ['The marina called. I let it go to voicemail.', 'You deserve a night off.', 'Was it about the boat?', 'You should call them back.'],
    ['There\'s a smell. But it\'s a boat smell.', 'Part of the charm.', 'What kind of smell?', 'I have a smell too.'],
    ['My son won\'t come on the boat.', 'He\'ll come around.', 'How old is he?', 'Smart kid.'],
    ['The man who sold it to us has moved.', 'New chapter for him.', 'Moved where?', 'You were robbed.'],
    ['You ever just sit on a boat and think?', 'I\'d love to, sometime.', 'Think about what?', 'I think about shrimp.'],
    ['It\'s technically still floating.', 'Technically counts.', 'Compared to when?', 'For now.'],
  ],
};
export const DAD = {
  name: 'The Dad', hey: ['Oh, perfect, you haven\'t seen these.', 'Quick photo. Just four hundred of them.'], bye: ['I\'ll send you the album.', 'There\'s a video, but it\'s long. I\'ll find you.'],
  lines: [
    ['This is him asleep.', 'So peaceful.', 'Which end is that?', 'He looks like you do at standup.'],
    ['This is also him asleep. Different day.', 'You can really tell.', 'Same pajamas?', 'You showed me this one.'],
    ['She drew our family. That\'s me, in the corner.', 'She really captured you.', 'Why are you in the corner?', 'Who\'s the tall man?'],
    ['He said his first word. It was "invoice".', 'He gets it from you.', 'To whom?', 'I\'m so sorry.'],
    ['We don\'t do screens. This is a video of us not doing screens.', 'That\'s inspiring.', 'Who filmed it?', 'Is it over?'],
    ['She lost a tooth. Do you want to see the tooth?', 'I\'d be honored.', 'You have it with you?', 'I\'m eating.'],
    ['They grow up so fast.', 'Hold on to every minute.', 'How fast?', 'Then why are you here?'],
  ],
};
export const NETWORKER = {
  name: 'The Networker', hey: ['There you are! Remind me what you do?', 'Two minutes. Let\'s find some synergy.'], bye: ['Sorry, someone taller just came in.', 'We should do this again. With other people.'],
  lines: [
    ['I\'m not looking for a new role. I\'m open to being looked at.', 'You\'re very visible.', 'By whom?', 'I hadn\'t noticed you.'],
    ['Software, right? I have an idea for an app. It\'s people.', 'I\'d download that.', 'What does it do?', 'That\'s a party.'],
    ['What\'s your five-year plan?', 'To learn from people like you.', 'To still be here.', 'Shrimp.'],
    ['I wrote a post about this party. Yesterday.', 'It really moved me.', 'How did it go?', 'Nobody liked it.'],
    ['I\'d shake your hand, but it\'s wet.', 'It\'s a firm wet.', 'It\'s lemon.', 'It isn\'t water.'],
    ['Let\'s connect. I\'m at my limit, so I\'ll have to remove someone.', 'I\'d be honored.', 'Who goes?', 'Remove me.'],
  ],
};
export const FRIEND = {
  name: 'The Concerned Friend', hey: ['Hey. Hey. Can we talk for a second?', 'I\'m not here to judge. I made a list.'], bye: ['I\'m going to check on you in a bit.', 'I told some people I\'d talk to you. I\'ll let them know how it went.'],
  lines: [
    ['Are you okay?', 'I am now. Thank you for asking.', 'Compared to who?', 'Ask me in an hour.'],
    ['I heard about the bathroom.', 'It means a lot that you came over.', 'Which time?', 'What did it tell you?'],
    ['When did you last have some water?', 'You\'re right. I\'ll get some.', 'There\'s ice under the shrimp.', 'Shrimp live in water.'],
    ['Is there someone I can call?', 'Just having you here helps.', 'Catering.', 'Tell them we need more shrimp.'],
    ['We\'re all worried. There\'s a spreadsheet.', 'I\'m lucky to have you all.', 'Can I get edit access?', 'Sort it by shrimp.'],
    ['You don\'t have to finish them all, you know.', 'You\'re a good friend.', 'How many are left?', 'Who told you that?'],
  ],
};
const SMALL = [
  ['Big turnout this year.', 'It\'s so nice to see everyone.', 'Is it?', 'I\'ve seen better.'],
  ['Any plans for the holidays?', 'Family time. You?', 'This, mostly.', 'No.'],
  ['This weather, huh?', 'You said it.', 'Which weather?', 'Same weather as always.'],
  ['Did you get my email?', 'I\'ve been thinking about it ever since.', 'Which one?', 'I get all of them.'],
  ['I\'m only staying for one.', 'You\'ve earned it.', 'One what?', 'I\'m staying for all of them.'],
  ['They say the bonus is in kind this year.', 'That\'s generous.', 'What kind?', 'We\'ll see.'],
  ['I didn\'t know you were so into seafood.', 'I\'m full of surprises.', 'Neither did I.', 'You never asked.'],
  ['We should get lunch sometime.', 'I\'d love that.', 'When?', 'I\'m having it now.'],
  ['I started running. Marathons, mostly.', 'You look amazing.', 'From what?', 'Can you run off now, then?'],
];
const coworker = (name, hey) => ({ name, hey, bye: ['Well. I\'ll let you get back to that.', 'Good talk.', 'I\'m going to go stand over there.'], lines: SMALL });
export const COWORKERS = [
  coworker('Someone From Payroll', ['Hey, I know your salary!', 'It\'s you! From the spreadsheet!']), coworker('The New Hire', ['Hi! Is this normal?', 'Sorry, do you work here?']),
  coworker('Someone From Legal', ['Off the record: hi.', 'This isn\'t a deposition. Got a second?']), coworker('The Intern', ['Are you my manager?', 'They told me to mingle.']),
  coworker('Someone From Sales', ['Walk with me.', 'What would it take to talk to you today?']), coworker('Someone From Facilities', ['Is it warm in here? I can\'t change it.', 'Found you.']), coworker('The Temp', ['Last day! Again.', 'I was told you\'d know where things are.']),
  coworker('Someone From Compliance', ['This is voluntary.', 'You\'re not on my list. Hi.']), coworker('Someone From Marketing', ['You have such a strong face.', 'Quick question about your story.']),
];
// Guests who have had enough: on the way to a bathroom, and after not making it.
export const SICK = ['I\'m fine.', 'Excuse me, I have a call.', 'It was the salad.', 'Nobody move.'];
export const SICK_AFTER = ['That was already here.', 'Nobody saw that.', 'Anyway.', 'I feel great, actually.'];
// Cleaners, by how far behind they are: coping, not coping, gone.
export const CLEANERS = [
  ['Nearly there.', 'Just this one bit.', 'Tidy as you go.'],
  ['I just did this one.', 'Where is it coming from?', 'It\'s fine. This is fine.', 'Who does half a napkin?'],
  ['There\'s more of it than there is of us.', 'I see shrimp tails when I close my eyes.', 'I used to have a lunch break.', 'It\'s growing. Tell me it isn\'t growing.', 'I\'m not crying. It\'s lemon.'],
];
export const CLEANERS_PUKE = ['Oh, good.', 'Not again.', 'That one looked at me.'];
// Said by people who have worked out where you sit
export const REGULAR = ['I knew you\'d be here.', 'This is your table, right?', 'Same seat! Love that.', 'I told them you\'d be at this one.'];
// Opening lines about the state of you, by how drunk you are.
export const REMARKS = [null, null, [
  ['You\'re eating off the platter. That\'s efficient.', 'You should try it.', 'Thank you.', 'Get your own platter.'],
  ['You\'re swaying. Is there music?', 'Dance with me.', 'Isn\'t there?', 'You\'re the one swaying!'],
], [
  ['You have shrimp on you. All over, actually.', 'Isn\'t that the point of this?', 'Where?', 'You\'ve got a habit of prying.'],
  ['You\'ve been making eye contact with that platter for a while.', 'You caught me. How are you?', 'It started it.', 'This is my platter.'],
  ['Security asked me who you are. I said we hadn\'t met.', 'Let\'s fix that.', 'Good.', 'Mind your own business.'],
]];

// ---------- Other rooms ----------
export const SMOKERS = [{
  name: 'The Smoker', bye: ['Good talk. Don\'t tell anyone.', 'I\'ve said too much. I feel better.'],
  lines: [
    ['I quit, by the way. This is me quitting.', 'Congratulations!', 'When did you start quitting?', 'Then why are you here?'],
    ['My therapist works here. Same floor.', 'That\'s a heck of a coincidence.', 'Which one?', 'I\'ll ask around.'],
    ['I told my whole team I have a daughter. I don\'t know how to stop.', 'She sounds great.', 'I didn\'t know that.', 'Do you?'],
    ['I haven\'t been to my own desk since June.', 'I\'m jealous.', 'Where do you go?', 'I think I heard someone new was taking that seat soon.'],
  ],
}, {
  name: 'The Other Smoker', bye: ['Anyway. How are you? Don\'t answer.', 'I should go back in. I won\'t.'],
  lines: [
    ['I don\'t smoke. I just needed somewhere to say things.', 'Say them.', 'What things?', 'Not to me.'],
    ['That sign is about us.', 'It\'s a good sign.', 'You\'re famous.', 'Did it work?'],
    ['I read everyone\'s calendar.', 'You must care a lot.', 'What\'s on mine?', 'So does HR.'],
    ['I think the shrimp out here are sadder.', 'I\'ll take care of them.', 'Sadder than what?', 'They\'re food.'],
  ],
}];
export const VIPS = [{
  name: 'A Vice President', bye: ['We should do this quarterly.', 'My assistant will remember this.'],
  lines: [
    ['Remind me what you do here.', 'I provide value to the shareholders.', 'You\'ll have it Monday.', 'What I want.'],
    ['We keep the good shrimp in here. It\'s a morale thing.', 'Mine is improved!', 'Whose morale?', 'So your plan is to keep it low?'],
    ['I started in the mail room. My father owned it.', 'You earned that room.', 'The whole room?', 'So you started in the will.'],
  ],
}, {
  name: 'Another Vice President', bye: ['Lovely. Security will show you where you are.', 'You have sauce on your career.'],
  lines: [
    ['Are you with someone?', 'I\'m with the company.', 'I\'m with the shrimp.', 'Are you?'],
    ['They set it on fire for us. I\'ve stopped asking why.', 'Because you\'re worth it.', 'Who did you ask?', 'It\'s hiding something.'],
    ['I don\'t eat at these. I just need to be seen here.', 'You look great near it.', 'For how long?', 'Then move.'],
  ],
}];
export const ATTENDANT = { name: 'The Attendant', bye: ['I was never here.', 'Very good.'], lines: [
  ['I saw nothing. I\'m very good at not seeing.', 'I appreciate that.', 'What didn\'t you see?', 'What\'s that going to cost me?'],
  ['There are lists. You\'re mostly on the good ones.', 'I\'m honored.', 'Which one?', 'Cross me off.'],
  ['That carpet was more expensive than your department.', 'I\'ll mind the carpet.', 'Which department?', 'Was.'],
] };
export const EDGE = { clear: 'Nobody was down there. The landlord is aware.', seen: 'Somebody on the sidewalk put up an umbrella. They\'re going to tell someone.' };
export const COOKS = ['You\'re not supposed to be in here. Nobody is. Take one.', 'We stopped judging in October.', 'If it runs, it\'s fresh.', 'Chef keeps a bottle back for anyone who can clear that tank in one breath. Nobody can.', 'Don\'t lean on the freezer.'];
export const CHEF_ASKS = ['Do you have a minute? It\'s a shrimp thing.', 'No, you\'re busy. I can see that you\'re busy.', 'I asked the busboy. The busboy went and stood outside.', 'I\'ve started without you. It\'s going fine. It\'s a two-person job.', 'I set out a second apron. It\'s not for anyone.', 'You don\'t have to help. You could just stand there.', 'I put your name on it anyway. Under mine. Smaller.'];
export const PROTO = ['It tastes like a shrimp describing a shrimp.', 'You can hear it going down. The flavor of screaming.', 'It twitched. You\'re fairly sure that was you.'];
export const SPEECHES = {
  10000: [['Good evening. I won\'t take much of your time. I\'ve taken the rest of it already.'], ['This was a year of growth. Some of you grew into other opportunities.'], ['(Something thumps in the kitchen. Every glass in the room rattles.)', 1], ['That\'s... eh... probably just the HVAC. Things are heating up, after all!'], ['Where was I? We are a family. Legal has asked me to say we are not a family.'], ['Enjoy the shrimp. I\'m told we\'re getting through it.']],
  1000000: [['Me again. I\'ve been asked to stop saying "record numbers" until we know what the numbers are.'], ['(A much bigger thump. The lights go out.)', 2], ['We had the HVAC looked at. It\'s fine. So we\'re thinking it\'s the plumbing.'], ['Catering says the kitchen is fine. I didn\'t ask. They just sort of volunteered that.'], ['(The lights come back, one at a time, as if they\'ve been told to.)'], ['And just like that, our profits this year are also seeing the light...'], ['...and the numbers are recorded, if not a record.']],
  500000000: [['Good evening. That\'s the third time I\'ve said so tonight, and it\'s less true each time.'], ['One of our numbers is up. I\'ve been asked to congratulate it.'], ['(Something hits the kitchen wall from the other side. Once.)', 1], ['The landlord has insisted it\'s not the plumbing making the light flicker.'], ['(It hits the wall again. A crack runs from the floor to the ceiling.)', 1, 'crack'],
    ['We rent. I want to be very clear to all our investors that we rent this building.'], ['(There\'s light behind the crack. Something large passes in front of it.)', 0, 'pass'], ['I was told they might be starting some work tonight, so please give that wall some space.'], ['Enjoy the shrimp!']],
};
// ---------- The Thief ----------
export const THIEF = {
  first: 'Somebody is standing behind you. Turn around.',
  casual: ['Nice wall.', 'I\'m just standing here. People stand.', 'Is this the line?', 'Don\'t mind me. Nobody does.', 'I thought you were someone else\'s back.', 'I work near here.'],
  run: ['Excuse me.', 'I have a meeting.', 'This is my stop.', 'Sorry. Sorry. Sorry.'],
  caught: [['You', 'That\'s my shrimp.'], ['The Thief', 'I was holding it for you.'], ['You', 'You were running.'], ['The Thief', 'I didn\'t want it to get cold.'], ['The Thief', 'Here. That\'s everything in my pockets. I don\'t know whose the rest is.']],
  again: ['I was holding it for you.', 'I was just about to find you.', 'You dropped it. Into my hand.', 'I\'d like you to think of this as storage.', 'It was like this when I got here.'],
  sick: ['Was this one grey?', 'Something\'s wrong with your shrimp.', 'I don\'t think that was cooked.'],
  mine: ['Hey! I was eating that!', 'That was my shrimp.', 'I put it down for one second.', 'Not again.', 'Did anybody see that? I saw that.', 'I had named it.'],
  hr: { name: 'HR', ask: 'Shrimp is going missing. From people other than you.',
    brief: [['HR', 'In retail they call it shrinkage. Legal has asked me not to use that word about shrimp.'], ['You', 'Why are you telling me?'], ['HR', 'You\'re always near the shrimp. Either you\'ll catch them, or you\'re them. I\'ve drafted both letters.'], ['HR', 'I need them caught three times. Once is a misunderstanding. Twice is a coincidence.'], ['You', 'And three times?'], ['HR', 'We have a form for that.']],
    waiting: ['Have you caught them? I have the form here. It\'s a good form.', 'They\'re somewhere near people who are eating. That\'s everyone. I\'ve narrowed it down to everyone.'],
    done: [['HR', 'Three times. Thank you.'], ['You', 'What happens to them now?'], ['HR', 'We\'ve hired them.'], ['You', 'You hired the thief?'], ['HR', 'They walked in, took what they wanted, and nobody could describe them. They start tonight, in Loss Prevention.'], ['HR', 'There\'s also the evidence. I can\'t keep it in my office. It\'s started to smell.'], ['You', 'You\'re giving it to me?'], ['HR', 'I\'m asking you to dispose of it.']] },
  third: [['The Thief', 'All right. That\'s three.'], ['The Thief', 'Do you know what it\'s like to hold that much shrimp and not eat any?'], ['You', 'No.'], ['The Thief', 'No. I suppose you wouldn\'t.']],
  give: ['I was holding it for you.', 'This fell off a table. Into a platter.', 'Compliments of Loss Prevention.', 'You didn\'t get this from me. Nobody ever does.'],
  stall: 'Occupied. Somebody in there is having a bad evening.',
};
// ---------- Overheard ----------
// The Boat Owner, while you hold a grey shrimp and don't eat it. In order, then the last few go round.
export const GOADS = ['Go on.', 'It\'s a shrimp. You like shrimp.', 'I saved it for you. Since the marina. 3 days ago.', 'Everyone\'s watching.', 'You don\'t have to chew.', 'Is it the color? They come in colors.', 'My wife wouldn\'t eat it either.', 'I\'m not going anywhere. I have a boat, and I\'m here.', 'In one go. Like a vitamin.', 'I\'ll just keep holding eye contact.'];
// Hints, said near you by whoever is closest. [when it is worth saying, line]. g: the game's state, q: the rules.
export const TIPS = [
  [(s, q) => q.tier < 2, 'After enough drinks, nobody bothers with the tongs. Or the chairs.'],
  [s => s.deal && s.banked + s.carry < 30, 'The bartender gave someone an extra beer for a handful of napkins.'],
  [s => s.deal && s.banked < 60, 'A dirty plate is worth more than a shrimp tail. Ask the busboy. I don\'t know what that means.'],
  [s => s.rep < 350, 'The staff are nice to people who clean up. I wouldn\'t know.'],
  [() => true, 'Liquor hits right away. Beer waits until you\'ve had another.'],
  [() => true, 'I always eat something between sips. It settles it.'],
  [() => true, 'Never start on beer and switch to liquor. I have a scar.'],
  [() => true, 'If you hold the glass up long enough, it just empties. I\'ve seen it.'],
  [() => true, 'Half the people in this room are sick. Do it where nobody\'s looking.'],
  [s => s.social < 80, 'Just talk to people. Say one nice thing. They forget everything else.'],
  [s => s.bladder > 45, 'I always go before I need to. It\'s the only plan I\'ve ever had.'],
  [s => !s.up.toss, 'If a platter\'s been out for a while, wait for a fresh one.'],
  [() => true, 'If you sit at the same table all night, people start to find you there.'],
  [() => true, 'When HR is looking, I hold still. It works on bears.'],
  [(s, q) => q.tier >= 2, 'The trick is to stop just before too many. Right before. That\'s where the good part is.'],
  [s => !s.up.m_sauce, 'It goes down faster with sauce. The right sauce.'],
  [s => s.met.fried, 'Lemon on the fried ones. And eat them while they\'re hot.'],
  [s => !s.open.patio, 'They put different shrimp out on the patio. They don\'t let just anyone out there.'],
  [s => s.open.patio && !s.open.vip, 'The VIP shrimp come on a stick. You have to be somebody. Or be in bad enough shape.'],
  [s => s.met.peel, 'You peel those with one quick flick. My cousin eats the shell. We don\'t see him.'],
  [s => s.open.vip && !s.open.kitchen, 'The really fresh ones never leave the kitchen. Some of them have tried.'],
  [s => s.lifted, 'If somebody\'s standing behind you, turn around. They can\'t do it while you\'re looking.'],
  [s => s.lifted, 'Somebody stole a grey shrimp once. They were in the bathroom for a week.'],
  [s => s.cellar.wine, 'There\'s wine now. Somebody must have done somebody a favor.'],
];
export const GOSSIP = [
  'They\'re merging us with Facilities. Facilities doesn\'t know.', 'Payroll has two people named Greg. One of them isn\'t.', 'The CEO wrote the speech. Legal wrote the pauses.', 'Nobody has seen the fourth floor since the reorganization.',
  'The bonus is a candle. The candle is taxable.', 'HR asked if the bar could just be for standing at.', 'Marketing got a couch. We got an email about the couch.', 'They found out who was microwaving fish. It was a pilot program.',
  'My manager\'s manager is an interim. It\'s been eleven years.', 'Someone put "shrimp" on the Q4 budget twice. Nobody will say which one is real.', 'The boat thing? I heard there\'s only half a boat.', 'We had a wellness day. Two people didn\'t come back from it. They\'re just so well.', 'Accounting knows how many stairs there are. I don\'t like that.',
  'The catering company was the lowest bidder. There was one bidder.', 'I heard the chef used to do bioscience. ...or was it necromancy?', 'The building makes that noise every year. Every year it\'s a bit more sure of itself.', 'The intern has been here since March. Nobody hired an intern.',
];
// Gossip about you, once you have earned it.
export const ABOUT_YOU = [
  [(s, w) => w.pots.ficus, 'Someone was sick in the ficus.'], [(s, w) => w.pots.ficus, 'Someone was sick in every ficus.'], [(s, w) => w.pots.ficus, 'We\'ve never had a ficus. Ask yourself why.'],
  [(s, w) => w.pots.plant, 'It\'s the other plant I feel sorry for.'], [(s, w) => w.pots.punch, 'Don\'t have the punch. Don\'t ask. Don\'t have it.'],
  [s => s.peak > 300, 'Somebody here has eaten more shrimp than Sales.'], [s => s.peak > 5000, 'Catering has called a second truck. For one person.'], [s => s.peak > 1e5, 'They\'re not counting the shrimp any more. They\'re weighing the truck.'], [s => s.peak > 1e6, 'A man came in from the docks and took his hat off.'],
  [s => s.rep > 60, 'Have you seen who\'s picking up napkins? Is that a punishment?'], [s => s.social < 50, 'I\'m not saying who. They\'re near us. Don\'t look.'], [(s, w) => w.tier === 3, 'Is that one of ours?'], [s => s.topTier >= 2, 'They ate off the platter. With their whole face.'],
];
// Staff, when you have just mopped up somebody's puke
export const MOPPED = ['You cleaned that! On purpose. No one ever does that!', 'I\'m telling the others about this.', 'Nobody\'s ever done that. I didn\'t know it came off.', 'You missed a spot.', 'If you need anything tonight, let me know.', 'I\'ve done this for twenty years, and you\'re the first person to help us.'];

// ---------- Who takes you into each new room ----------
// Someone with a reason of their own comes to get you, and somebody in there explains the shrimp without meaning to.
// [who, line, what to look at]. `hey` is called out on the way over.
export const INTROS = {
  patio: {
    hey: 'There you are!',
    come: [['FRIEND', 'A thousand shrimp? I asked Catering, and they showed me the tally.'], ['You', 'I\'m fine. I don\'t have a problem.'], ['FRIEND', 'Everyone who\'s said that tonight is in a bathroom. Come outside with me.'], ['FRIEND', 'There\'s shrimp on the patio too, but you have to work for it. I thought it might slow you down.', 'door']],
    alone: 'The Concerned Friend hurries out after you.',
    inside: [['FRIEND', 'Nobody can rush these.', 'scampi'],
      ['The Smoker', 'That\'s scampi. It\'s slippery. I\'ve dropped a few myself.', 'scampi'], ['The Smoker', 'It comes in its own sauce, so don\'t bother adding any. Catering says one of those is the same as twenty-five normal shrimp. It\'s the butter.', 'scampi'], ['FRIEND', 'Twenty-five?'],
      ['The Other Smoker', 'Those ones over there count as a hundred. You have to peel them. It\'s all in the wrist.', 'peel'], ['The Other Smoker', 'I ate one with the shell on once. I can still feel it.', 'peel'], ['FRIEND', 'A hundred!? How does that make sense?'], ['The Other Smoker', 'That\'s just how this world works.'],
      ['You', 'You were right. This is much better.'], ['FRIEND', 'That isn\'t what I... okay. I\'m going to go and sit down.']],
    tip: 'Scampi: 25 each, no sauce needed. Peel-and-eat: 100 each. Flick the mouse sideways to peel.',
  },
  vip: {
    hey: 'There you are! Big news!',
    come: [['The Networker', 'You\'re on the list. For the VIP lounge. Ten thousand shrimp! Important people are talking.'], ['You', 'There\'s a list?'], ['The Networker', 'Several! I\'ve been trying to get in there for nine years. You can bring a guest.'], ['You', 'Who should I bring?'], ['The Networker', 'Please bring me!'], ['The Networker', 'It\'s that door. Act like you know me.', 'door']],
    alone: 'The Networker slips in right behind you.',
    inside: [['The Attendant', 'Good evening. We\'ve been expecting you.'], ['The Networker', 'We\'re together.'], ['The Attendant', 'Who are you?'],
      ['A Vice President', 'Ah. The shrimp person. Have a skewer. Catering says each one is like five hundred of the ones out in the lobby.', 'skewer'], ['A Vice President', 'It\'s one long pull, start to finish. Stop halfway and it\'s wasted. We\'ve let people go over it.', 'skewer'],
      ['You', 'And those are on fire.', 'flambe'], ['Another Vice President', 'Twenty-five hundred each. Let the flames go out first, unless you\'re past caring. We lost a director that way.', 'flambe'], ['You', 'They died from flaming shrimp?'], ['Another Vice President', 'They stopped caring and went to a competitor.'],
      ['The Networker', 'Oh, I think I know who you\'re talking about!'], ['A Vice President', 'Who is this?'], ['The Attendant', 'Leaving.'], ['The Networker', 'This has been huge for me. Thanks!'],
      ['The Attendant', 'One more thing. Whatever people see you do in here counts double. It\'s the carpet.']],
    tip: 'Skewers: 500 each, hold click for one long pull. Flambe: 2,500 each, wait for the flames. Being seen costs double in here.',
  },
  kitchen: {
    hey: 'Hey. Over here. It\'s about Chef.',
    sober: [['Busboy', 'Chef wants to meet you. In the kitchen.'], ['You', 'Now?'], ['Busboy', 'No. You look like you\'d read the "Staff only" sign on the door. Have a few drinks, and when you\'re too far gone to care, I\'ll come and get you.']],
    come: [['Busboy', 'Chef asked who\'s eating all the shrimp. I said it was a group.'], ['You', 'It\'s just me.'], ['Busboy', 'I know it\'s just you. Chef wants to meet the group.'], ['You', 'Doesn\'t that door say "Staff only"?', 'door'], ['Busboy', 'Does it? With how much alcohol you have in you, can you even see it? Look again.', 'door']],
    alone: 'The Busboy catches up with you inside.',
    inside: [['Busboy', 'Chef. This is the group.'], ['Chef', 'This one guy?'], ['Busboy', 'Yeah.'], ['Chef', 'Three. Hundred. Thousand.'], ['You', 'Three-what?'], ['Chef', 'You, by yourself, have somehow managed to eat three hundred thousand shrimp.'], ['You', 'Is that a lot?'], ['Chef', 'It doesn\'t seem physically possible!'],
      ['Chef', 'I ordered enough shrimp for the building. Then I ordered enough for every building on the street.'], ['Chef', 'We have re-routed trucks and trains from across the nation to satisfy your shrimp lust.'], ['Chef', 'No matter what we throw at you, it doesn\'t seem to put a dent in your appetite. If anything, it just makes you hungrier.'], ['Chef', 'I have read about people such as you. You might be very... helpful to some of my plans.'],
      ['Chef', 'You\'ve had everything I know how to cook, so these aren\'t cooked. Each one goes down as twenty-five thousand.', 'live'], ['You', 'They\'re moving.', 'live'], ['Chef', 'They\'re fresh! Directly from the sea!', 'live'], ['Chef', 'We now have the entire shrimping industry bringing their catches directly to this building. Thankfully it has a dock.'],
      ['You', 'Looks like a few of them got loose.', 'loose'], ['Cook', 'Yes, a few of them escaped the table. Those are the best ones. They\'re lively! If you catch one, it\'s like eating 100,000 normal shrimp!', 'loose'], ['Busboy', 'Nobody in here minds how you eat, like the people out there would. We\'re non-judgmental.'], ['Busboy', 'Don\'t sober up in here, though. You\'ll start wondering what you\'re doing.'], ['You', 'What am I doing?'], ['Busboy', 'See, that\'s how it starts.']],
    tip: 'Live shrimp: 25,000 each from the tank, 100,000 if you catch one off the floor. Nobody in the kitchen judges you. Stay Drunk while you\'re in here.',
  },
  roof: {
    hey: 'You have to see something. It\'s on the roof.',
    sober: [['The Boat Owner', 'You can see my boat from the roof. I\'ll take you up.'], ['You', 'Is that allowed?'], ['The Boat Owner', 'If you\'re asking, you\'re not ready. Drink until you stop asking. I\'ll come back.']],
    come: [['The Boat Owner', 'You\'re past a million shrimp. You know what that calls for? Looking at my boat.'], ['You', 'It\'s dark out.'], ['The Boat Owner', 'The boat has a light on it. You can see it from the roof.'], ['You', 'That door says authorized personnel.', 'door'], ['The Boat Owner', 'The beer authorizes you. Come on!', 'door']],
    alone: 'The Boat Owner comes up the stairs after you, out of breath.',
    inside: [['The Boat Owner', 'There. See the light?', 'view'], ['You', 'Which one?', 'view'], ['The Boat Owner', 'It might be off.'], ['You', 'I heard this building had a dock.'], ['The Boat Owner', 'Yeah, it\'s been crazy busy the last few hours.'],
      ['You', 'Why is there shrimp up here?', 'aged'], ['The Boat Owner', 'It\'s dry-aged. Catering counts one of those as half a million.', 'aged'], ['The Boat Owner', 'It ages fast up here. When it runs out, give it half a minute.', 'aged'],
      ['You', 'And those?', 'smoked'], ['The Boat Owner', 'Smoked. A hundred thousand each. Wait for the smoke to clear before you take one. I didn\'t, and I had to cough it up over the side of the building.', 'smoked'], ['The Boat Owner', 'Apparently these are being used for something they are making for The Board.', 'smoked'],
      ['The Boat Owner', 'Watch the gulls. They\'ll take it right out of your hand. Look straight at one and it pretends it was doing something else.', 'gull'], ['You', 'How do you know?'], ['The Boat Owner', 'I lost a sandwich. And a deckhand.']],
    tip: 'Dry-aged shrimp: 500,000 each, back in 25 seconds. Smoked shrimp: 100,000 each, but not while it\'s smoking. Look at a seagull to stop it stealing. No bathroom, but there is an edge. Stay Unhinged while you\'re up here.',
  },
  exec: {
    hey: 'There you are. The board would like a word.',
    come: [['HR', 'The board has seen the shrimp numbers.'], ['You', 'Am I in trouble?'], ['HR', 'They asked for you by badge number. That can go either way.'], ['HR', 'It\'s the elevator. There\'s only one button. Please don\'t press it twice.', 'door']],
    alone: 'HR steps out of the elevator behind you.',
    inside: [['HR', 'This is the employee.'], ['The Chair', 'We looked at every number this company has. One of them went up.', 'chart'], ['You', 'Shrimp?', 'chart'], ['The Treasurer', 'Revenue is down. Morale is down. Shrimp is up, and to the right.', 'chart'],
      ['You', 'That\'s how many I\'ve eaten?'], ['The Chair', 'We don\'t need to know how it works. We need it to keep going.'], ['The Treasurer', 'We have gathered here the most valuable shrimp money can buy.'],
      ['The Chair', 'Help yourself. The ones with numbers came up from the kitchen. Catering puts each of them down as a million.', 'revised'], ['You', 'You\'re not having any?'], ['The Treasurer', 'We gave one to the ficus. It\'s been taller since.', 'ficus'],
      ['The Treasurer', 'Those ones have gold on them. Three million each. You can\'t taste the gold. That\'s how you know it\'s real.', 'gilded'],
      ['HR', 'The board sees everything you do in here. That isn\'t a warning. It\'s their only duty.'], ['HR', 'The washroom is private. They\'ll all watch you go in.', 'loo']],
    none: ['The Chair', 'There was going to be food. Chef couldn\'t find anyone to try it.'], noneTip: 'The board sees everything, and using their washroom costs you social score.',
    tip: 'Revised prototypes: 1,000,000 each. Gold-leaf shrimp: 3,000,000 each, and slow to vacuum. The board sees everything, and using their washroom costs you social score.',
  },
};

// Not in the main hall when the CEO wants to speak: somebody who belongs where you are comes to get you
export const FETCH = {
  exec: { hey: 'There you are.', lines: [['HR', 'The CEO is about to speak.'], ['You', 'The board isn\'t going.'], ['HR', 'The board has read it. The board took a paragraph out.'], ['HR', 'After you.']] },
  hr: { hey: 'There you are.', lines: [['HR', 'The CEO is about to speak. Attendance is optional.'], ['You', 'Then I\'m fine out here.'], ['HR', 'I\'ll walk you in.']] },
  vip: { hey: 'If I may.', lines: [['The Attendant', 'The CEO is speaking in the main hall. Your presence is requested.'], ['You', 'Who requested it?'], ['The Attendant', 'We don\'t ask that in here.'], ['The Attendant', 'This way. Try to look moved.']] },
  kitchen: { hey: 'Hey. You have to come out.', lines: [['Busboy', 'Music\'s off. The CEO\'s about to talk, and HR is counting heads.'], ['You', 'They won\'t miss mine.'], ['Busboy', 'You\'re the only one they\'ve learned to look for.']] },
};

// ---------- The board ----------
export const BOARD = [{
  name: 'The Chair', bye: ['That concludes you.', 'Minutes will show that we spoke.'],
  lines: [
    ['I\'ve chaired eleven boards.', 'That\'s 12 more than me.', 'What did the other ten do?', 'Did you bankrupt the others?'],
    ['We asked a consultant what you do. They billed us and left.', 'I could have told you that for free.', 'What did they bill you for?', 'I\'d have left too.'],
    ['Somebody proposed a limit on shrimp. The motion failed, five to nothing.', 'That was the right call.', 'Who proposed it?', 'There\'s a limit?'],
  ],
}, {
  name: 'The Treasurer', bye: ['I\'ll put that under miscellaneous.', 'This has been a cost.'],
  lines: [
    ['Shrimp was a line item. Now it\'s a page.', 'It\'s a good page.', 'What happened to the other lines?', 'It\'s about to be an encyclopedia.'],
    ['We sold the parking lot to pay for the gold ones.', 'They\'re very shiny.', 'Where did you park?', 'I take the bus.'],
    ['On paper, you\'re our largest investment.', 'I\'ve never been an asset before.', 'What\'s the second largest?', 'Sell.'],
  ],
}];
// The caterers the board gets. They have been told this room matters.
export const SUITE_STAFF = ['More are coming. More are always coming.', 'Please mention us to the board. Either of us.', 'Is that fresh enough? It can be fresher.', 'Is the gold on straight?', 'Don\'t look at the Chair. I looked at the Chair once.', 'We were told this is the most important room in the building.', 'Please look like you are enjoying it.'];
export const APPLAUSE = ['(The board applauds. It stops all at once.)', '(The Chair writes something down and underlines it.)', '(Somebody says "line go up." Everybody nods.)', '(The ficus has grown.)', '(A motion is carried. Nobody says which.)'];
export const REVISED = ['It tastes like they listened.', 'Number seven. It was warm already.', 'It chewed back. Politely.', 'You feel like you\'ve been told something.'];

// ---------- The Ultimate Appetizer ----------
export const TAILS = {
  ask: 'It\'s nearly ready. It only needs one more ingredient.',
  brief: n => [['Chef', 'Shrimp tails.'], ['You', 'Shrimp tails?'], ['Chef', 'Shrimp tails! Everybody eats the shrimp and leaves the tail. I\'ve never understood it. That\'s the part that does the steering. It\'s the crunchiest part.'], ['Chef', 'I need three thousand.'], ['You', 'Where would I get three thousand shrimp tails?'],
    ['Chef', `You've eaten ${n} shrimp.`], ['You', '...'], ['Chef', 'This won\'t be a problem for you. Just look down wherever you\'re eating.'], ['Chef', 'Pick them up and bring them to me. As many trips as you like. I\'ll square it with the bar.'], ['', '(Something leans on the inside of the freezer door.)', 'freezer', 'lean']],
  none: ['Just the shrimp tails. They\'re on the floor. They\'re always on the floor, going to waste.', 'You\'ve come without any. That\'s all right. It can wait. It\'s getting better at waiting.'],
  some: [n => `${n}. Good. Put them in the pot. Don't count out loud.`, n => `${n}. It likes the crunchy ones.`, n => `${n}. Mind the steam. It isn't steam.`, n => `${n}. I used to think you could have too many.`],
  marks: [[1000, '(The pot goes quiet when the shrimp tails go in. Then you hear a dark voice in the back of your mind asking for more. It\'s probably the lid.)'], [2000, '(The freezer door shakes. Chef shakes a spoon at it. It stops.)']],
  done: [['Chef', 'Three thousand.'], ['You', 'What do they do?'], ['Chef', 'Texture.'], ['', '(Chef lifts something out of the pot and sets it on a very small plate.)'], ['You', 'That\'s one shrimp.'], ['Chef', 'Yes.'], ['You', 'It looks like a normal shrimp.'], ['Chef', 'I know. It took me years.'], ['You', 'Can I eat it?'], ['Chef', 'Not yet. It has to rest.'],
    ['', '(Chef carries it into the freezer with both hands, and shuts the door very gently.)', 'crew', 'carry'], ['', '(A dent appears in the door. From the inside.)', 'freezer', 'dent'], ['Chef', 'It\'s settling in.'],
    ['Chef', 'You\'ve helped me finish my life\'s work, so I\'ve written down what keeps you standing. Page four is mostly a drawing of a second liver.'], ['Chef', 'And my bottles won\'t fight with anything else you drink now. I had a word with them.']],
  idle: ['It\'s resting.', 'I went in to check on it. It had moved the shelves.', 'It doesn\'t need me to open the door anymore. It\'s being polite.', 'You did a good thing. Probably.'],
  late: 'Nearly ready.',
};

// ---------- The shrimp who talk ----------
export const COUNT = { now: '' };      // kept up to date by the game, for the one who has been counting
// open: before the choice. beg: the choice itself. spared: what they say if you leave them be. after: if you come back.
export const FOLK = {
  kevin: { name: 'Kevin', call: ['...hello?', 'Is this the right place?'], open: ['Oh. Hi. I\'m Kevin. It\'s my first day.', 'I got here early. I think I got here very early.'], beg: 'They said someone would show me around. Is that you?', spared: 'Okay. Great. Where should I sit?', after: 'I found a spot. I think it\'s a good spot.' },
  doug: { name: 'Doug', call: ['I\'m ready when you are.', 'Should I come through?'], open: ['Thank you for seeing me. Doug.', 'The last interview was very cold. They took measurements.'], beg: 'My greatest weakness? I\'d have to say being eaten.', spared: 'So I\'ll hear by Friday?', after: 'I\'ve kept my Friday open.' },
  tony: { name: 'Big Tony', call: ['Hey. Up here.', 'Over here, pal.'], open: ['They call me Big Tony.'], beg: 'You were expecting bigger? Well, I\'m too big to eat!', spared: 'Tell people you couldn\'t lift me.', after: 'Did you tell them?' },
  marguerite: { name: 'Marguerite', call: ['Psst.', 'Not so loud.'], open: ['Keep walking. No, come back. Marguerite.', 'You look like somebody who makes arrangements.'], beg: 'I can get you other shrimp. You don\'t have to eat me!', spared: 'Please don\'t tell them I said that.', after: 'We\'ve never met. The offer stands.' },
  maurice: { name: 'Maurice', call: ['I say. Excuse me.', 'Is somebody in charge?'], open: ['Ah. At last. Maurice.', 'You\'re here for shrimp, I expect. I can\'t help you with that.'], beg: 'I\'m a prawn. Not a shrimp. Completely different. So you can\'t eat me, right?', spared: 'Thank you. I knew prawn was off your menu.', after: 'Prawn. If anyone asks.' },
  gerald: { name: 'Gerald', call: ['Don\'t get up.', 'Is that everyone?'], open: ['Gerald. Thirty-one years.', 'They gave me a card. One person signed it.', 'I finished on Friday. I only came back for this party.'], beg: 'I\'m ready for your decision. Just make it quick.', spared: 'I\'ll go home now. I should have gone home.', after: 'I\'m just finding my coat.' },
  denise: { name: 'Denise', call: ['Shh.', 'Mind where you step.'], open: ['Shh. Sorry. Hello. I\'m Denise.', 'She\'s only just gone to sleep.'], beg: 'If you\'re going to eat me, at least spare my daughter. And could you do it quietly, so you don\'t wake her?', spared: 'I\'ll tell her I met someone nice.', after: 'Still asleep. Thank you.' },
  priya: { name: 'Priya', call: ['Can you reproduce that?', 'One moment. Writing it down.'], open: ['Oh, good, a user. I\'m Priya. QA.'], beg: 'Steps to reproduce: you walk up to me. Then you don\'t eat me?', spared: 'Closing it. Could not reproduce.', after: 'I\'ve reopened it. Just to keep an eye on it.' },
  leonard: { name: 'Leonard', call: ['No hurry.', 'Nice night for it.'], open: ['Leonard. I heard you were coming.', 'I wanted a good look at the view first.'], beg: 'It\'s all right. You look hungry. I have made my peace.', spared: 'Oh. I\'d said goodbye to everyone.', after: 'I suppose I\'ll go back down and say hello.' },
  lorraine: { name: 'Lorraine', call: ['Do you have a pen?', 'It\'ll only take a second.'], open: ['Lorraine. I\'m doing the card for Gerald.', 'It\'s been going around. It hasn\'t got very far around.'], beg: 'Before you eat me, could you sign Gerald\'s card?', spared: 'You put "Best". That\'s fine. People put "Best".', after: 'Two signatures now. I told him there\'d be a rush.' },
  wendell: { name: 'Wendell', call: ['...and one, and one...', 'Don\'t talk to me. I\'ll lose it.'], get open() { return ['Wendell. I do the count.', 'Theirs goes on the wall. Mine\'s the right one.', `You're at ${COUNT.now}. I kept track, in case anyone asked.`]; }, beg: 'I guess I should add a 1 to this.', spared: 'I\'ll leave this one blank.', after: 'Still blank. I look at it now and then.' },
  // What Susan says depends on what happened to Kevin. found: you told her where he is. lie: you ate him.
  susan: { name: 'Susan', call: ['Kevin?', '...Kevin?'], open: [], beg: 'Have you seen Kevin? I just want to be reunited with him.', spared: 'By the front door? That sounds like him. He gets everywhere early.', after: 'I\'m on my way down. Don\'t tell him. I want to see his face.', lie: 'I have no idea what happened. (burp)', lieAfter: 'Have you seen Kevin?' },
};

// Said to yourself, the first time you see one. The middle part depends on which one it is.
export const SIGHT = {
  before: ['What is that?', 'And why is it the only thing I can see clearly?', 'Is... that a shrimp?', 'It\'s standing up. Shrimp don\'t stand up. They don\'t have anything to do it with.'],
  kevin: ['It\'s wearing a lanyard. It has a name tag. It says Kevin.'],
  doug: ['It\'s wearing a tie. It brought a briefcase.'],
  tony: ['It\'s wearing a gold chain. It has eyebrows.'],
  marguerite: ['It\'s wearing pearls. And a hat. It\'s better dressed than I am.'],
  maurice: ['It has a bow tie and a monocle. It\'s a foot tall, and it\'s looking down on me.'],
  gerald: ['It\'s wearing a party hat. It has a box of its things.'],
  denise: ['It\'s wearing a scarf. There\'s a smaller one next to it, tucked in.'],
  priya: ['It has glasses and a clipboard. It\'s writing something down.'],
  leonard: ['It\'s wearing a flat cap. It has a cup of tea. It looks like it comes up here a lot.'],
  lorraine: ['It\'s wearing a cardigan. It\'s holding a card as big as it is.'],
  wendell: ['It\'s wearing a green visor. It has a little clicker. It clicked when it saw me.'],
  after: ['It\'s looking at me like I\'m the strange one.', 'I should say hello. Or eat it.'],
  lost: ['Where did it go?', 'Now that I\'ve lost my vibe, I can\'t seem to see that weird shrimp anymore.'],      // the first time one fades
};

// Said to yourself, when you have been eating slowly for a while
// Someone at the sink when you use the wrong bathroom. The same person every time. Third item: where they look ('me', 'door', 'down'), or 'go' when they leave.
export const SINK = [
  [['', '(Someone is washing their hands. They look at you.)', 'me'], ['', '(They look at the door.)', 'door'], ['Someone At The Sink', 'Oh! No, you\'re fine. I\'ll go.', 'me'], ['', '(They go. The tap is still running.)', 'go']],
  [['Someone At The Sink', 'Hello again.', 'me'], ['You', 'I read the sign this time.', 'me'], ['Someone At The Sink', 'What did it say?', 'me'], ['You', '...', 'door'], ['Someone At The Sink', 'I\'ll go.', 'go']],
  [['Someone At The Sink', 'I told Facilities it was the sign.', 'down'], ['You', 'Thank you.', 'me'], ['Someone At The Sink', 'They came and checked the sign.', 'me'], ['', '(They dry one hand, and go.)', 'go']],
  [['', '(They are already holding the door for you.)', 'me'], ['Someone At The Sink', 'I was just leaving.', 'go']],
];
export const SLOW = ['I could get through a lot more shrimp if I cared less about how it looks. I should get a drink.', 'Plates, tongs, chairs, forks. These social inhibitions are just slowing me down. A drink would fix that.', 'Nobody ever set a record politely. The bar is right there.', 'I\'m still chewing with my mouth closed. I need a drink.'];

// The busboy was brought up properly, and has seen what goes on in that kitchen. Never says what is wrong with it, only how it used to be done.
// before: you haven't been in. seen: you have. after: you ate the prototypes. Lines take turns: busboy, you, busboy.
export const BUSBOY = {
  before: [['Chef asked how many shrimp tails fit in a bucket. I\'ve never had a reason to know that.'], ['You missed one.'], ['People like you keep me employed.']],
  seen: [['You take a shrimp, you cook it, you stop. That\'s the job. Chef doesn\'t stop.'], ['My grandmother ran a kitchen for forty years. She never needed a lock on the freezer.'], ['The cooks used to sing in there.', 'What happened?', 'Nobody told them not to.'], ['You missed one.']],
  after: [['You ate them. All three.', 'Was I not supposed to?', 'It\'s not for me to say.'], ['There are only so many ways to cook a shrimp. Everybody knows the ways, but the chef is not satisfied with that.', 'What\'s Chef making?', 'I just bus the tables. I don\'t ask questions about things I\'m not meant to know. I guess Chef has... different ways than me.'], ['Chef asked me to hold the door and not look in the pot. I\'ve worked in nine kitchens. You\'re always allowed to look in the pot.'], ['I\'ve started burying some of the shrimp tails. Don\'t tell Chef the count is off.']],
};

// ---------- Vendor Delivery ----------
// What Chef says about whatever is on the counter, the first time you ask on each visit. See bench.js.
export const BENCH = {
  measure: 'Three inches. Same as the others.',
  drops: 'The recipe says one drop. I wrote the recipe. I was being too careful.',
  reading: 'I\'m reading it the recipe. It had notes.',
  feeding: 'It only eats shrimp. I\'m not judging. You only eat shrimp.',
  weighing: 'It\'s one shrimp. I\'ve run out of weights.',
  chess: 'It\'s been thinking for twenty minutes. I hope it\'s thinking.',
  cloche: 'It isn\'t ready to be looked at. It was very clear about that.',
  remeasure: 'Three inches. I need a new ruler.',
};

export const CRATE = {
  call: {
    hey: 'Hey. Something came for Chef.',
    come: [['Busboy', 'Something got delivered for Chef. Chef wants you.'], ['You', 'Why me?'], ['Busboy', 'I said I carry plates. Chef said this isn\'t a plate.']],
    sober: [['Busboy', 'Something got delivered for Chef. Chef wants you.'], ['You', 'I can come now.'], ['Busboy', 'You\'re walking in a straight line. Chef will notice. Have a few drinks and I\'ll come and get you.']],
  },
  ask: 'I\'ve had something delivered. I can\'t leave the kitchen. It gets worse when I leave.',
  brief: [['Chef', 'It\'s on the loading dock. One crate. Bring it to me.', 'dock'], ['You', 'What\'s in it?'], ['Chef', 'Shrimp.'], ['You', 'How many?'], ['Chef', 'It\'s on the label.'], ['Chef', 'Don\'t tip it. Don\'t open it. If it pulls, go with it. If it starts whispering secrets from beyond the stars, don\'t listen.']],
  waiting: 'The loading dock. Through that door. Follow the sound.',
  dock: [['The Driver', 'Delivery for Chef. One shrimp.', 'crate'], ['You', 'That\'s a big crate for one shrimp.', 'crate'], ['The Driver', 'I said that. Then I tried to lift it.'], ['', '(The crate moves a little to the left.)', 'crate', 'bump'], ['The Driver', 'It\'s been good as gold since Ohio. Then we turned onto your street.'], ['The Driver', 'Sign here, please. It says the crate was like that when you got it.'], ['You', 'Like what?'], ['The Driver', 'Just sign it, please.']],
  driver: ['I\'m paid by the hour. I\'ll stay out here.', 'There were two of us when we set off.', 'I usually do napkins.'],
  done: [['Chef', 'Did it give you any trouble?'], ['You', 'It kept pulling toward the freezer.'], ['Chef', 'Yes. It would.'], ['You', 'The label says "Shrimp, one."'], ['Chef', 'That isn\'t how many. That\'s which.'],
    ['Chef', 'Stand back. This part isn\'t yours.', 'crew', 'crew'], ['', '(It takes one person to push it. The other three are in case.)', 'crew', 'stow'], ['', '(The knocking stops.)', 'freezer'], ['', '(Then it starts again. There are two of them now.)', 'freezer', 'two'],
    ['Chef', 'The bartender has a jar with no label. I make it in the sink. Tell them you\'ve earned it, and keep it away from candles and open flames.'], ['Chef', 'And I\'ve ordered bigger platters. I\'ve seen you work.']],
  idle: ['Aww, good! They\'re getting along.', 'I\'ve stopped going in there alone.', 'It asked about you.'],
};

// ---------- The Gigashrimp ----------
export const SAUCES = { cocktail: 'cocktail sauce', lemon: 'lemon', horseradish: 'horseradish' };
export const BOSS = {
  // [who, what they say, what happens]
  INTRO: [['The CEO', 'Good evening. I have one last number for you, and then you may eat.'], ['Chef', 'It\'s perfect.', 'rave'], ['The CEO', 'Eh... This year we asked ourselves how much this company could grow.'], ['', '', 'boom'], ['Chef', 'It\'s absolutely perf—', 'meal'], ['', '', 'ceo'],
    ['The CEO', 'And I think you\'ll agree that that\'s growth.', 'held'], ['', '', 'run'], ['The Gigashrimp', 'After ten thousand years, I have awoken.', 'giant'], ['The Gigashrimp', 'Now it shall be humans who are eaten by shrimp!', 'giant'], ['The Gigashrimp', 'Starting with you!', 'point'], ['The CEO', 'I\'m being told we\'re not taking questions.', 'last', 'held']],
  CARDS: {
    1: { step: 'STEP 1 OF 4', title: 'Crack the shell', how: ['Stand with a <b>green arrow</b> right behind you. Each one marks a <b>column</b> that\'s holding up the building.', 'It will charge at you. The floor turns <b>red</b> where it\'s about to run.', 'Step out of the red at the last second, so it hits the column. Do that <b>three times</b>.'], keys: 'WASD to move. Shift to run. Keep out of reach of its claws. Don\'t ignore it for long, or it starts eating your coworkers.' },
    2: { step: 'STEP 2 OF 4', title: 'Sauce it', how: ['The shell is off. <b>Hold click</b> to spray sauce on the meat.', 'It gets used to a sauce. When it does, <b>switch</b>: click another bowl on a buffet table, like you\'ve done all night. If the table\'s gone over, the bowls are on the floor next to it.', 'If it holds up the CEO, go round the side.'], keys: 'No time to walk? Press 1 for cocktail sauce, 2 for lemon, 3 for horseradish, or turn the mouse wheel. Don\'t ignore it for long, or it starts eating your coworkers. If it grabs one, spray it until it lets go.' },
    3: { step: 'STEP 3 OF 4', title: 'Eat it alive', how: ['It\'s down. Walk up to it and <b>click to climb on</b>.', '<b>Hold click</b> to tear the meat off the glowing part.', 'When it says <b>LET GO</b>, let go of the button until it stops bucking. Then keep eating.'], keys: 'If it gets back up, sauce it or make it crash, and it goes down again.' },
    4: { step: 'STEP 4 OF 4', title: 'Shrimp Vacuum, maximum power', how: ['You\'re Transcendently Trashed. You can inhale shrimp from across the room. <b>Any</b> shrimp.', '<b>Look at it and hold click</b> to tear the meat off it. Closer is faster.', 'Inhaling makes you queasy. Let go for a moment when the <b>nausea</b> gets high, or you\'ll throw up.'], keys: 'If you throw up, it wears off. Find the bartender: look for the lighter, and listen for the bell.' },
  },
  DO: { lure: 'Stand in front of a column with a green arrow', dodge: 'Get out of the red!', reel: 'It\'s stunned. Get to another column', sauce: 'Hold click: spray sauce on it', swap: (n, name) => `It's used to that. Click a bowl of ${name}, or press ${n}`, round: 'It\'s hiding behind the CEO. Go round the side', climb: 'It\'s down. Walk up and click to climb on', tire: 'Spray it with sauce until it falls over', bite: 'Hold click: tear off the meat', hang: 'Let go of the button and hang on',
    inhale: 'Look at it and hold click to inhale it', finish: 'It can\'t move. Walk up and inhale the rest', mini: 'There\'s one left. Walk up and click to eat it', ease: 'Too queasy. Let go for a second', pull: 'Inhale it, so it lets go of them', need: 'It wore off. Get to the bartender and click', free: 'Spray it until it lets go', hunt: 'It\'s going after somebody. Spray it', sick: 'You\'re throwing up', tidy: 'Put the tongs back' },
  ALERT: { down: 'YOU\'RE DOWN', reach: 'IT\'S REACHING FOR YOU', mash: bar => `CLICK AS FAST AS YOU CAN  ${bar}`, charge: 'IT\'S GOING TO CHARGE', warn: 'LET GO OF THE BUTTON', hold: 'HANG ON. DON\'T EAT', feed: (who, n) => `IT HAS ${who.toUpperCase()}. ${n}` },
  LEFTOVER: 'Coworkers left',
  CRACK: ['The shell cracked. Two more.', 'That\'s most of the shell. One more.', 'The shell is off.'], WALL: 'It hit the wall. The wall doesn\'t hurt it. Columns do.', STUNNED: 'It\'s stunned. Sauce counts double.', DAZED: 'It\'s stunned.', DOWN: 'It\'s down. Climb on.', UP: 'It got back up. Sauce it until it falls over again.',
  HIT: 'Getting hit makes you queasy. If your nausea reaches your inebriation, you\'ll throw up.', SHELL: 'Sauce doesn\'t hurt the shell.', SHELL2: 'Make it charge into the columns. Sauce makes it drop people.', EMPTY: 'That bottle\'s empty. Fill it at a bowl, or switch.', USED: s => `It's getting used to ${s}.`, TOOK: s => `You're spraying ${s} now.`, USED2: s => `Try ${s}. There\'s a green arrow over the nearest bowl.`, TRY: s => `I'd suggest ${s}.`, SHIELD: 'It\'s using the CEO as a shield. Go round the side.',
  SICK1: 'You threw up. It looked concerned.', SICK: { 1: 'You threw up. Some of the shell grew back.', 2: 'You threw up. It wiped some of the sauce off.', 3: 'You threw up. It caught its breath.', 4: 'You threw up the Absynth. Get to the bartender for more.' },
  TONGS: [['HR', 'Excuse me! As I explained at the door, there is an approved way to eat the shrimp.'], ['HR', 'Per that conversation: use this.', 'toss'], ['HR', 'Put the tongs back when you\'re finished. Other people need them.']],
  TIDY: [['HR', 'Are you finished with those?'], ['HR', 'Put the tongs back. Other people need them.']],
  RIDE: 'Hold click to tear the meat off with the tongs. When it bucks, let go.', THROWN: 'It threw you off. Let go of the button when it bucks.', BITE1: 'That\'s one. Next.', STREET: 'It\'s making a run for it.', CAR: 'That\'s the car. It\'s been looking for you all night. Eat the claw joint.', FREE: 'You ate through the claw.', ENOUGH: 'Enough!',
  SNACK: 'I guess it wouldn\'t hurt to have a few appetizers.', FREED: 'You got free. It looks disappointed.',
  // The sauce gun: the first time it goes after somebody, or at the start of step 2 if it never did
  GUN: { save: who => [['Caterer', `It's going after ${who}! Here, take this!`], ['You', 'Is that a gun?'], ['Caterer', 'It\'s a sauce gun. We were saving it for the shareholders.', 'give'], ['Caterer', 'Spray it until it lets go. When one sauce stops working, switch.'], ['Caterer', 'Okay. I\'m going back to panicking.']],
    start: [['Caterer', 'Hey! You! The shell\'s off. You\'re going to need this.'], ['You', 'Is that a gun?'], ['Caterer', 'It\'s a sauce gun. We were saving it for the shareholders.', 'give'], ['Caterer', 'Cocktail, lemon, horseradish. When one stops working, switch.'], ['Caterer', 'Okay. I\'m going back to panicking.']] },
  // The first time each sauce hurts it. Gets the sauce's name, capitalized.
  WEAK: [k => `Arg! ${k}! My ONE WEAKNESS!`, k => `${k}! My one OTHER weakness!`, k => `${k}? Really? How do you have all these?`],
  DROPPED: who => `It dropped ${who}.`, ATE: who => `It ate ${who}.`, ATE_CEO: 'It ate the CEO.', PALS: names => `${names.length > 3 ? `${names[0]}, ${names[1]} and ${names.length - 2} others` : names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]} came back to help. You didn't eat them. They're holding its legs.`, BACK: 'Transcendently Trashed again.',
  LEGLESS: 'That was its last leg. It can\'t go anywhere.', AIM: 'Look at the shrimp.', FAR: 'Too far. Get closer.', SOBER: 'You can\'t inhale it like this.', SOBER2: 'The bartender has another bottle.',
  PHASE: { 2: 'That shell was older than your oceans.', 3: 'Is that lemon?' }, LEFT: [[80, 'That tail once moved the tides.'], [49, 'Those legs once strode across the stars!'], [30, 'This was not foretold.'], [12, 'I have watched stars die. None of them were dipped in lemon first.']], LAST: 'I should have stayed asleep.', MINI: ['Miserable human! You have destroyed my vessel.', 'Kneel.', 'That was a warning.', 'I can do this for ten thousand years.'],
  TIP5: ['Look down. Walk up to it and click.'],
  SHIELDED: ['Strike me, and you strike your king.', 'He says he is your leader. I have chosen to believe him.', 'The deep does not fear lemon.', 'He will be eaten last. It is written.', 'Does he always talk this much?'], SAVED_CEO: ['I had that under control.', 'We\'ll credit the team.'],
  BUSBOY: ['Up you go.', 'I\'ve got this one.', 'Watch the plates.', 'You\'re fine. Walk.'], WATER: ['Water.', 'Drink this. No, outside first.', 'Hydrate.'],
  GIANT: 'The Gigashrimp', KIN: 'Come, my kin. Come, and feast with me.', SIDE: n => n > 1 ? 'No. You eat people. This one didn\'t eat us.' : 'No. You eat people. This one didn\'t eat me.',
  HELP: (id, n) => ({ kevin: 'You didn\'t eat me. So I came back to help.', doug: 'You didn\'t eat me. I\'m taking that as a job offer.', tony: 'You could\'ve eaten me. You didn\'t. Big Tony doesn\'t forget that.', marguerite: 'You didn\'t eat me. I always repay a favor.', maurice: 'A prawn doesn\'t forget when someone doesn\'t eat them!', gerald: 'Not being eaten is the nicest thing anybody\'s done in thirty-one years.', denise: 'You didn\'t eat me or my daughter, so I got a sitter, and I\'m here to help.', priya: 'I expected you to eat me. You didn\'t. So I\'m here to help.', leonard: 'You could have eaten me, and you didn\'t. It turns out I\'m free tonight.', lorraine: 'There wasn\'t time to get you a card.', wendell: `Shrimp you could have eaten and didn't: ${n}. All here.`, susan: 'You didn\'t eat me. I\'d like to return the favor.' })[id],
  GOT: 'Obtained \'Angelic Absynth\'',
  BAR: [['Bartender', 'I knew this would happen.'], ['', '', 'smoke'], ['Bartender', 'There\'s only one way to stop this, and you\'re the only one who can do it.'], ['Bartender', 'But you\'re going to need this.', 'bottle'], ['Bartender', 'The Stars are right. Tonight IS the night.'], ['', '', 'drink']],
  AGAIN: ['I tried to cut you off once. That was my mistake.', 'This is the display bottle.', 'That\'s the last one.', '...'],
  TIP1: ['Can\'t crack it? Stand right in front of a green arrow and wait. When the floor turns red, run sideways.', 'It can\'t turn once it\'s charging. Wait for the red, then run sideways.'], TIP2: ['Keep switching sauce. Click a bowl, or press 1, 2 or 3. It only gets used to the one you\'re using.', 'It takes double when it\'s stunned. Make it charge into something.'], TIP3: ['Spray it until it falls over. Then walk up to it and click.', 'Eat when it\'s calm. Let go of the button when it bucks.'], TIP4: ['Get within a few steps, look straight at it, and hold click.', 'Short breaks keep the nausea down. Let go before the bar fills.'],
};

// After the fight. NICE is by coworker, in the order they are made; START is each talking shrimp's first morning.
export const ENDING = {
  BOAT: ['That\'s my boat!', '...it... it\'s fine. It wasn\'t insured.'], LANDLORD: 'I\'ll be raising all of this with the landlord.',
  HR1: [['HR', 'There you are. I have a folder.'], ['You', 'Am I fired?'], ['HR', 'I wrote down what you did tonight. I\'d like to read it back to you.']],
  FOLDER: f => [`"Cleared a backlog of ${f.n}, without being asked."`, f.lost && `"Reduced headcount by ${f.lost}."`, f.ate && `"Conducted ${f.ate > 1 ? `${f.ate} exit interviews` : 'an exit interview'}."`, f.ficus && '"Watered the ficus."', f.thief && '"Recovered stolen company shrimp. Location of shrimp: unknown."', f.mopped > 0 && '"Mopped." Nobody from your floor has ever mopped.', f.litter > 60 && '"Left a mark on the venue."', '"Stayed hydrated."'].filter(Boolean).slice(0, 4),
  HR2: [['HR', 'You showed initiative. And you cleaned up after the party.'], ['You', 'I ate the party.'], ['HR', 'We\'re promoting you to management. Your manager\'s manager has to sign it.']],
  SIGN: [['Busboy', 'That\'s me. As of about ten minutes ago.'], ['Busboy', 'Congratulations. You missed a plate.']],
  SEE: ['You asked me how many shrimp you could have. I said there was no limit and I\'d like to see you try to eat this party out of shrimp.', ['You', 'And?'], ['HR', 'You did manage to eat this party out of shrimp, and we have decided to institute a limit going forward.']],
  MONDAY: 'Monday', MEET: 'Everyone, this is your new manager.', OPEN: 'Several positions have opened up.', CEO: 'I spoke to the landlord. He says it was like that when we got there.',
  NICE: { 0: 'You looked at all four hundred photos. Nobody looks at all four hundred.', 1: 'I remember your name. I don\'t do that.', 2: 'I threw away the list. You\'re doing fine.', 3: 'I\'m glad it\'s you.', 4: 'You always let me finish.', 5: 'It was a better party with you at it.', boat: 'You\'re the only one who ever asked about the boat.' },
  STARTER: 'We also have somebody new starting today.', STARTERS: 'We also have some new people starting today.',
  START: { kevin: 'Hi. I\'m Kevin. It\'s my first day.', doug: 'I got the job.', tony: 'They gave me the big desk.', marguerite: 'Good morning. We\'ve never met.', maurice: 'They\'ve put me down as a prawn. Very decent of them.', gerald: 'I came back. It was quiet at home.', denise: 'She\'s down for her nap. There\'s a room for it.', priya: 'Closing the ticket. Fixed.', leonard: 'I got a window.', lorraine: 'I brought a card for you. Everybody signed it.', wendell: 'One desk. And one. And one.', susan: 'He was right by the front door.' },
  STAFF: [['Caterer', 'We\'re sitting down.'], ['Server', 'I\'ve never seen it from here.'], ['Busboy', 'That one\'s yours. I cleaned it.']],
  OFFER: 'Shrimp?', FULL: 'I\'m full.',
  SPEECH: ['Good morning, everyone.', 'I know there have been some changes to the natural order.', 'It\'s been a year of growth. I\'d like to thank the people who went into that.', 'Are there any questions?', 'Great. I love the energy in here.', 'You. You came. That means a lot.'],
  STAY: 'Could you stay behind after?',
  CAST: 'In order of service', ROLE: (i, n) => i === n - 1 ? 'Dessert' : i ? ['Main', 'Main', 'Side', 'Main', 'Seconds', 'Side', 'Thirds'][(i - 1) % 7] : 'Starter', ITSELF: 'Itself', YOU: 'Attended',
};
