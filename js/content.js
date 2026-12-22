// Baa-ck to Bed: the words (Wren, Writer). Puns trail off mid-word; night 1 is the first.
// slips[].shown: digits, spaces and dots only; {n}, {n+2}, {n-1} stand for the current count and offsets from it; {d} is its first digit.
// kind is one of BB.TUNE.slipW: repeat, skip, back, trail, stretch.
(function (B) {
  B.TEXT = {
    title: 'Baa-ck to Bed',
    puns: [
      'Goodnight, little shee...',
      'Sweet dreams, ewe slee...',
      'Sleep tight, woolly fri...',
      'Ewe did your baa-st tod...',
      'Time to hit the hayst...',
      'No more baa-d thou...',
      'Fleece be with yo...',
      'Ewe look so slee...',
      'Wool you still be aw...',
      'Lamb-p is going o...',
      'Rest your weary hoo...',
      'Sleep like a la...',
      'The flock says goodni...',
      'Baa-nkets up to your ch...',
      'Ewe are very speci...',
      'Night night, sleepyflee...',
      'Shear bliss awai...',
      'Ram-ember to dre...',
      'See you to-baa-morr...',
      'Pasture bedti...',
      'Dream of green pastu...',
      'Ewe can stop counti...',
      'Lull-a-baa, and goodni...',
      'Snug as a lamb in a bla...',
      'The moon has got ewe cov...',
      'Close your eyes, lambki...',
      'Softly now, fluffba...',
      'It can all wait till mor...',
      'Zzz you tomorr...',
      'I wool miss yo...',
      'Off to dreamland, ewe g...',
      'The fence can rest too...',
      'Ewe counted beauti...',
      'Tuck in your tired tro...',
      'Hush, the flock is asl...',
      'Baa-rely awake, are ew...'
    ],
    duskPuns: [                           // nights that started at sunset (spec 8)
      'The sun has baa-d goodni...',
      'Ewe watched it go dow...',
      'What a wool-d sunse...',
      'Dusk till ewe dreee...',
      'The sky tucked ewe i...',
      'Sun down, lambs dow...',
      'Pink skies, sleepy ey...',
      'The day has wandered of...',
      'Last light on the past...',
      'Ewe outlasted the su...'
    ],
    consts: {                             // constellation names, by id, in the order found
      sheep: 'The Woolly Ram',
      nightcap: 'The Nightcap',
      crook: 'The Old Crook',
      moonCap: 'Sleepy Moon',
      fence: 'The Low Fence',
      pillow: 'Soft Pillow',
      lamb: 'Little Lamb',
      bell: 'The Quiet Bell',
      hay: 'The Hay Bale',
      star: 'The Lost Star',
      slipper: 'The Slipper',
      candle: 'The Low Candle'
    },
    farm: {                               // Sleepy Sheep Farm words (spec 11), keyed by core.js ids; badges by achList id, keepsakes and festivals by season
      helpers: {
        lamb: 'Wee Lamb', dog: 'Wool Collie', shearer: 'Shear Genius', wheel: 'Spinning Wheel',
        mill: 'Windmill', barn: 'Wool Barn', loom: 'Cloud Loom', starloom: 'Star Loom'
      },
      upgrades: {
        'lamb:0': 'Milk Bottle', 'lamb:1': 'Tiny Bell', 'lamb:2': 'Spring Legs', 'lamb:3': 'Extra Fluff', 'lamb:4': 'Lamb Legend',
        'dog:0': 'Squeaky Stick', 'dog:1': 'Red Collar', 'dog:2': 'Herding School', 'dog:3': 'Turbo Tail', 'dog:4': 'Top Dog',
        'shearer:0': 'Sharp Snips', 'shearer:1': 'Comfy Stool', 'shearer:2': 'Shear Speed', 'shearer:3': 'Golden Clippers', 'shearer:4': 'Shear Magic',
        'wheel:0': 'Oiled Wheel', 'wheel:1': 'Fine Thread', 'wheel:2': 'Double Spindle', 'wheel:3': 'Silk Touch', 'wheel:4': 'Spin Cycle',
        'mill:0': 'Patched Sails', 'mill:1': 'Fair Breeze', 'mill:2': 'Big Blades', 'mill:3': 'Gale Gears', 'mill:4': 'Whirl-wool',
        'barn:0': 'Fresh Hay', 'barn:1': 'Tall Shelves', 'barn:2': 'Cosy Loft', 'barn:3': 'Barn Raising', 'barn:4': 'Baa-nk Vault',
        'loom:0': 'Fluffy Shuttle', 'loom:1': 'Sky Thread', 'loom:2': 'Rain Catcher', 'loom:3': 'Silver Lining', 'loom:4': 'Cloud Nine',
        'starloom:0': 'Moon Spool', 'starloom:1': 'Comet Thread', 'starloom:2': 'Star Stitch', 'starloom:3': 'Nova Weave', 'starloom:4': 'Milky Way',
        'tap:0': 'Soft Hands', 'tap:1': 'Fluff Gloves', 'tap:2': 'Wool Whisperer', 'tap:3': 'Velvet Touch', 'tap:4': 'Golden Fingers'
      },
      prizes: {
        stone: 'Stone Wall', hilltop: 'Hilltop', hedge: 'Hedge', pond: 'Pond',
        log: 'Log Fence', moongate: 'Moon Gate'
      },
      seasons: {
        spring: 'Lamb Spring', summer: 'Sunny Fleece', autumn: 'Wool Harvest', winter: 'Snug Winter'
      },
      keepsakes: {
        spring: 'Flower Crown', summer: 'Sun Hat', autumn: 'Acorn Cap', winter: 'Bobble Hat'
      },
      festivals: {
        spring: 'Lambing Time', summer: 'Fleece Fair', autumn: 'Big Harvest', winter: 'Snow Day'
      },
      quests: {
        own: 'Grow the flock', milestone: 'Level up helper', taps: 'Tap tap', combo: 'Combo chain',
        crits: 'Super fluffs', gold: 'Catch gold', flies: 'Catch fireflies', upgrades: 'Upgrade time',
        earn: 'Gather wool', rate: 'Faster wool', sack: 'Morning sack', basket: 'Daily basket'
      },
      badges: {
        total0: 'First Fleece', total1: 'Wool Gatherer', total2: 'Heaps of Wool', total3: 'Wool Tycoon', total4: 'Fleece Fortune',
        total5: 'Mount Fluff', total6: 'Woolly Universe', lamb0: 'Hello, Lamb', lamb1: 'Lamb Gang', lamb2: 'Lamb Parade',
        lamb3: 'Lambpalooza', lamb4: 'Lambs Galore', dog0: 'Good Dog', dog1: 'Pack Pals', dog2: 'Herd Heroes',
        dog3: 'Dog Days', dog4: 'Paws Aplenty', shearer0: 'First Snip', shearer1: 'Snip Squad', shearer2: 'Shear Joy',
        shearer3: 'Shear Force', shearer4: 'Shear Legend', wheel0: 'First Spin', wheel1: 'Round We Go', wheel2: 'Yarn Spinner',
        wheel3: 'Spin Doctor', wheel4: 'Endless Spin', mill0: 'First Gust', mill1: 'Breezy Bunch', mill2: 'Wind Farm',
        mill3: 'Gale Force', mill4: 'Wool-wind', barn0: 'Barn Door', barn1: 'Full Loft', barn2: 'Barn Storming',
        barn3: 'Barn Village', barn4: 'Barn Empire', loom0: 'First Cloud', loom1: 'Fluffy Sky', loom2: 'Overcast',
        loom3: 'Cloud Kingdom', loom4: 'Head in Clouds', starloom0: 'First Star', starloom1: 'Star Cluster', starloom2: 'Constellation',
        starloom3: 'Galaxy Knit', starloom4: 'Cosmic Comfort', golds0: 'Glint of Gold', golds1: 'Gold Fleece', golds2: 'Gold Rush',
        golds3: 'Midas Flock', seasons0: 'Season Ticket', seasons1: 'Three Seasons In', seasons2: 'Old Hand', seasons3: 'Ten Seasons Wise',
        taps0: 'Pat Pat', taps1: 'Busy Fingers', taps2: 'Tap Shepherd', taps3: 'Tireless Tapper', flies0: 'Little Glow',
        flies1: 'Jar of Light', flies2: 'Glow Keeper', flies3: 'Firefly Friend'
      },
      night: ['Wish on wool', 'Shooting star!', 'Fireflies blink', 'Sheepy snoozes', 'Moonlit munching', 'Hush, little flock'],
      day: ['Gold sheep ahoy!', 'Butterfly fluff', 'Lambs go boing', 'Birds say baa', 'Sunny grazing', 'Fresh green grass']
    },
    slips: [                              // numbers only (spec 1: the only words are the title and the goodnight line)
      {kind: 'skip', shown: '{n+2}'},
      {kind: 'repeat', shown: '{n} {n}'},
      {kind: 'trail', shown: '17...'},
      {kind: 'back', shown: '{n-3}'},
      {kind: 'stretch', shown: '{n}...{n}'},
      {kind: 'skip', shown: '{n+10}'},
      {kind: 'trail', shown: '{d}...'},
      {kind: 'repeat', shown: '{n}. {n}.'},
      {kind: 'trail', shown: '100...'},
      {kind: 'skip', shown: '{n+11}'},
      {kind: 'back', shown: '1..'},
      {kind: 'stretch', shown: '{d}{d}{d}...'},
      {kind: 'trail', shown: '20...'},
      {kind: 'skip', shown: '{n}.. {n+2}'},
      {kind: 'back', shown: '{n} {n-1}'},
      {kind: 'repeat', shown: '{n}... {n}'},
      {kind: 'trail', shown: '{d}{d}...'},
      {kind: 'stretch', shown: '99 9'},
      {kind: 'skip', shown: '{n+7}'},
      {kind: 'trail', shown: '{n}..'},
      {kind: 'skip', shown: '{n+5}'},
      {kind: 'back', shown: '{n-7}'},
      {kind: 'repeat', shown: '{n} {n} {n}'},
      {kind: 'stretch', shown: '{n}. . .'},
      {kind: 'back', shown: '{n-1}.. {n-2}'},
      {kind: 'skip', shown: '{n+1}.. {n+4}'},
      {kind: 'trail', shown: '40...'},
      {kind: 'stretch', shown: '{d} {d} {d}..'},
      {kind: 'back', shown: '3.. 2..'},
      {kind: 'repeat', shown: '{n}.. {n}..'}
    ]
  };
})(window.BB);
