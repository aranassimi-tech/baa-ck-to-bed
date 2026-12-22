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
      'I wool miss yo...'
    ],
    duskPuns: [                           // nights that started at sunset (spec 8)
      'The sun has baa-d goodni...',
      'Ewe watched it go dow...',
      'What a wool-d sunse...',
      'Dusk till ewe dreee...',
      'The sky tucked ewe i...',
      'Sun down, lambs dow...'
    ],
    consts: {                             // constellation names, by id, in the order found
      sheep: 'The Woolly Ram',
      nightcap: 'The Nightcap',
      crook: 'The Old Crook',
      moonCap: 'Sleepy Moon',
      fence: 'The Low Fence',
      pillow: 'Soft Pillow'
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
      {kind: 'trail', shown: '{n}..'}
    ]
  };
})(window.BB);
