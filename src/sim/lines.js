// Everything that is said, with who says it. tools/voices.py records each line; the key is also the name of the recording.
// Speakers: ops (the woman on the radio), mei, dev, rask, voss, and the soldiers s1 to s3.
export const VOICE = {
  // Ops, at the start of each part
  'block.0': ['ops', 'Start that pump and the whole estate drains. Corvane keeps it off.'],
  'block.1': ['ops', 'Hawker centre next. There is a marksman on the corridor above it.'],
  'block.2': ['ops', 'Pump room is in the void deck, under block two one seven. Go.'],
  'block.3': ['ops', 'It’s running. They will come for it from the stairs and by boat.'],
  'block.4': ['ops', 'That’s Rask, their captain. Heavy armour. His power pack is behind him.'],
  'block.won': ['ops', 'Pump is holding, and Rask is down. People will sleep dry tonight. Good work.'],
  'stack.0': ['ops', 'Every order Corvane gives goes through that mast. Take it away from them.'],
  'stack.1': ['ops', 'Two relays keep the mast alive. Switch off both, then go up.'],
  'stack.2': ['ops', 'Mast is blind. Get to the roof and set your charges at its foot.'],
  'stack.3': ['ops', 'Charges are counting. They know what you’re doing. Keep them off the mast.'],
  'stack.4': ['ops', 'Mast is down. Major Voss is coming for you himself. Two generators feed his shield.'],
  'stack.won': ['ops', 'Every Corvane channel just went silent. That was you. Come home.'],
  pumped: ['ops', 'The water is going down. One man left to stop.'], relay: ['ops', 'One relay dark. Find the other.'], gen1: ['ops', 'One generator gone. His shield is weaker. Find the second.'], gen0: ['ops', 'Shield is down. Hit him now.'], again: ['ops', 'You’re still with us. Take a breath, then go again.'], low: ['ops', 'Your armour is gone. Get behind something.'],
  // at the command post
  'base.mei.0': ['mei', 'You look tired. Sit down for once.'], 'base.mei.1': ['mei', 'The map is up. Pick a place and I’ll be there.'], 'base.mei.2': ['mei', 'Block two one seven has lights again. Children were playing in the corridor.'], 'base.mei.3': ['mei', 'I used to take this line to work. Every morning, seven fifteen.'],
  'base.mei.4': ['mei', 'Their radios are still quiet. That mast was a good morning’s work.'],
  'base.dev.0': ['dev', 'I cleaned your rifle. You’re welcome.'], 'base.dev.1': ['dev', 'Carry two gadgets, not one. Mix them. Surprise them.'], 'base.dev.2': ['dev', 'Range is open. Head shots still count double in my book.'], 'base.dev.3': ['dev', 'The pumps upstairs hold about a metre. After that, we swim.'],
  // captains
  'rask.in': ['rask', 'You turned on my pump. I will turn it off with your body.'], 'rask.call': ['rask', 'Breachers, on me!'], 'rask.die': ['rask', 'The water comes back. It always does.'],
  'voss.in': ['voss', 'Do you know how many people that mast kept in order?'], 'voss.shell': ['voss', 'Mortars, on that wall.'], 'voss.call': ['voss', 'All drones, to me. Now!'], 'voss.die': ['voss', 'Somebody has to be in charge.'],
};
// Short calls, a few ways each. key.n is the recording.
export const CALLS = {
  mei: { ok: ['On it.', 'Copy that.', 'Moving.'], flank: ['Going around the side.'], move: ['Changing position.'], heal: ['Patching you up. Stay close.', 'Armour coming back.'], save: ['Hold on. I’m coming to you.', 'Stay with me, almost there.'], up: ['You’re good. Go.', 'Back on your feet.'], down: ['I’m down. Need a hand here.'], hurt: ['I’m hit, pulling back.'], pinned: ['They have me pinned.'], drone: ['Drones above us!', 'Drone. I see it.'], shells: ['Mortars! Move!'], kill: ['Got him.', 'One less.'] },
  dev: { ok: ['Understood.', 'Doing it now.', 'Copy.'], flank: ['I’ll take the side.', 'Going around.'], move: ['New wall, moving.'], turret: ['Turret’s up.', 'Sentry down, covering.'], save: ['Cover me, I’ll get them up.', 'Hang on, on my way.'], up: ['Up you get.', 'There. Back to work.'], down: ['I’m down!'], hurt: ['Taking hits here.'], pinned: ['Can’t move, too much fire.'], drone: ['Drones incoming!', 'Watch the sky!'], shells: ['Get out of there, shells coming!'], kill: ['He’s down.', 'That’s one.'] },
  foe: { seen: ['Contact! Over there!', 'Intruder! Weapons free!'], flank: ['Going around the side!', 'Keep them busy, I’ll flank!'], move: ['Changing position!', 'Moving up!'], pinned: ['I’m pinned down!', 'Taking heavy fire!'], hurt: ['I’m hit!', 'Need cover, I’m hit!'], shield: ['Shield’s gone!'], nade: ['Grenade out!'], down: ['Man down!', 'We lost one!'] },
};
