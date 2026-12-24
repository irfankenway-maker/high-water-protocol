// Everything that is said, with who says it. tools/voices.py records each line; the key is also the name of the recording.
// Speakers: ops (the woman on the radio), mei, dev, rask, voss, the five commanders of the city war, the Ferryman, the raiders r1 and r2, and the soldiers s1 to s3.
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
  'lantern.0': ['ops', 'Lantern Street. The old quarter flooded first, and the tide raiders moved in.'],
  'lantern.1': ['ops', 'The night market is theirs. They hide under the water, so watch the road.'],
  'lantern.2': ['ops', 'They open the flood gates and drown the street whenever they like. Shut both.'],
  'lantern.3': ['ops', 'Three years of medicine, upstairs in the medicine hall. Our people are packing. Hold the roof.'],
  'lantern.4': ['ops', 'Somebody big is walking up the road with an anchor on his back. They call him the Ferryman.'],
  'lantern.won': ['ops', 'Lantern Street has light, medicine and dry floors. Good work, agent.'],
  gate1: ['ops', 'One gate shut. Find the other.'], surge: ['ops', 'Water’s coming in. Get up, off the road.'], chains: ['ops', 'Those chains stop everything. He stands under the big signs to throw. That’s when you shoot one down.'],
  'ferry.in': ['ferry', 'Everybody pays to cross. You too.'], 'ferry.trick': ['ferry', 'Come here.'], 'ferry.call': ['ferry', 'Up, all of you. Out of the water!'], 'ferry.die': ['ferry', 'The tide always comes back.'],
  'base.mei.5': ['mei', 'Lantern Street is lit every night now. You can see it from the roof.'], 'base.dev.4': ['dev', 'The medicine you got out filled two rooms. Two rooms.'],
  pumped: ['ops', 'The water is going down. One man left to stop.'], relay: ['ops', 'One relay dark. Find the other.'], gen1: ['ops', 'One generator gone. His shield is weaker. Find the second.'], gen0: ['ops', 'Shield is down. Hit him now.'], again: ['ops', 'You’re still with us. Take a breath, then go again.'], low: ['ops', 'Your armour is gone. Get behind something.'],
  // the city war: what has to be done, and how it ended
  'war.clear.0': ['ops', 'They hold it and they feel safe. Use that. First shot is yours.'], 'war.clear.1': ['ops', 'Small garrison, no alarm yet. Pick your wall before you start.'], 'war.clear.2': ['ops', 'Empty that place. After that we light it.'],
  'war.stores.0': ['ops', 'Three piles of ammunition, all of it Corvane’s. Set a charge on each.'], 'war.stores.1': ['ops', 'Burn their stores and they fight with what is in their pockets.'], 'war.store': ['ops', 'That was loud. Next one.'],
  'war.hold.0': ['ops', 'Light the beacon. While it stands, people know who holds this street.'], 'war.hold.1': ['ops', 'Stay in the ring until it burns by itself. They will come.'],
  'war.guard.0': ['ops', 'Our people are inside. Keep Corvane off that beacon.'], 'war.guard.1': ['ops', 'Here they come. If the light goes out, we lose the place.'], 'war.guard.2': ['ops', 'More of them. Hold the ring.'],
  'war.boss.0': ['ops', 'That’s the commander. Take him, and the rest go home.'], 'war.boss.1': ['ops', 'There he is. Read how he fights, then answer it.'],
  'war.night': ['ops', 'It’s dark out there. Good. They see less than you do.'], 'war.stand': ['ops', 'This is everything they have left. Hold this and the estate is ours.'], 'war.bare': ['ops', 'His drones are gone. Now.'],
  'war.lit.0': ['ops', 'I can see it from here. Beautiful.'], 'war.lit.1': ['ops', 'Beacon is lit. Windows are opening all along the block.'],
  'war.won.0': ['ops', 'That place is ours. Come home, there is tea.'], 'war.won.1': ['ops', 'One more light on the water. Well done.'], 'war.won.held.0': ['ops', 'They are pulling back. The light is still on.'], 'war.won.held.1': ['ops', 'You held it. Nobody had to leave tonight.'], 'war.won.boss.0': ['ops', 'Commander down. They will argue over who replaces him.'], 'war.won.boss.1': ['ops', 'He is finished. That buys us days.'],
  // the five kinds of commander
  'wall.in': ['wall', 'Nothing you carry goes through this.'], 'wall.call': ['wall', 'Close up! Behind me!'], 'wall.trick': ['wall', 'Look. As good as new.'], 'wall.die': ['wall', 'It was holding. It was holding.'],
  'mortar.in': ['mortar', 'I have measured every wall on this street.'], 'mortar.shell': ['mortar', 'Shells, on that wall. Now.'], 'mortar.call': ['mortar', 'Keep them still for me!'], 'mortar.die': ['mortar', 'Bad sums. Bad sums.'],
  'keeper.in': ['keeper', 'My machines have watched you all morning.'], 'keeper.trick': ['keeper', 'Up. All of you, up.'], 'keeper.call': ['keeper', 'Somebody cover the launch!'], 'keeper.die': ['keeper', 'Let them land. Let them rest.'],
  'hawk.in': ['hawk', 'I only need you to look out once.'], 'hawk.call': ['hawk', 'They found me. Get between us!'], 'hawk.die': ['hawk', 'Good shot.'],
  'blade.in': ['blade', 'You like walls. I like the other side of them.'], 'blade.call': ['blade', 'With me, both sides!'], 'blade.die': ['blade', 'Too slow. For once, too slow.'],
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
  sea: { seen: ['Somebody on the road!', 'There, by the stalls!'], flank: ['Go round them!', 'Through the shops, go!'], move: ['Get closer!', 'Moving, moving!'], pinned: ['I can’t get out!', 'They have me stuck here!'], hurt: ['They got me!', 'I’m bleeding here!'], nade: ['Catch this!'], down: ['Another one down!', 'They got one of ours!'] },
  foe: { seen: ['Contact! Over there!', 'Intruder! Weapons free!'], flank: ['Going around the side!', 'Keep them busy, I’ll flank!'], move: ['Changing position!', 'Moving up!'], pinned: ['I’m pinned down!', 'Taking heavy fire!'], hurt: ['I’m hit!', 'Need cover, I’m hit!'], shield: ['Shield’s gone!'], nade: ['Grenade out!'], down: ['Man down!', 'We lost one!'] },
};
