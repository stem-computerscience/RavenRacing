/* Brushstroke Brawl: game data (artists, facts, story, stages) */
'use strict';

const ROSTER = [
  {
    id: 'vangogh', name: 'Vincent van Gogh', short: 'Van Gogh', style: 'Post-Impressionism',
    col: '#2f5fb3', pants: '#2b3550', skin: '#f1c9a0',
    special: 'Starry Swirl', sup: 'The Starry Night', speed: 4.3, cd: 50,
    paints: ['#f4d03f', '#2a5caa', '#5b8fd6', '#eef2ff'],
    about: 'Throws spinning star swirls that wobble through the air.',
    quote: 'Your colors are flat! Let me show you how the night sky really moves.',
    facts: [
      'He painted The Starry Night in 1889 while staying at a hospital in Saint-Rémy, France.',
      'He made about 2,100 artworks, including around 860 oil paintings, almost all in his last ten years.',
      'Only one sale of his paintings during his life is well documented: The Red Vineyard.',
      'More than 600 of his letters to his brother Theo survive, full of sketches and ideas.',
      'He painted a series of sunflower pictures to decorate his Yellow House in Arles for his friend Paul Gauguin.'
    ],
    intro: 'The stars over Arles have gone gray. Vincent grabs his brushes and sets out to find who is stealing the color from the world.',
    ending: 'With the Shadow defeated, color pours back into the night sky. Vincent paints it swirling brighter than ever, and this time the whole world wants to see it.'
  },
  {
    id: 'picasso', name: 'Pablo Picasso', short: 'Picasso', style: 'Cubism',
    col: '#f2efe6', pants: '#3b3b46', skin: '#e8b98c',
    special: 'Cubist Shards', sup: 'Cubist Collapse', speed: 4.4, cd: 55,
    paints: ['#c4a574', '#2f3e4e', '#a0522d', '#d9c7a0'],
    about: 'Fires three sharp angled shards in a spread.',
    quote: 'I see you from every angle at once. There is nowhere to hide!',
    facts: [
      'He and Georges Braque invented Cubism, showing objects from several angles at once.',
      'During his Blue Period, from about 1901 to 1904, he painted almost everything in shades of blue.',
      'His painting Guernica, made in 1937 as a protest against war, is nearly 8 meters wide.',
      'He made tens of thousands of artworks, including paintings, sculptures, prints and ceramics.',
      'His full baptismal name is more than a dozen names long, honoring saints and relatives.'
    ],
    intro: 'Pablo looks at the gray world from every angle and sees one thing: somebody is up to no good. Time to break this mystery into pieces.',
    ending: 'Pablo snaps the Shadow into a hundred colorful cubes and rebuilds them into his greatest masterpiece yet. The world has never looked so interesting.'
  },
  {
    id: 'kahlo', name: 'Frida Kahlo', short: 'Frida', style: 'Mexican folk art and Surrealism',
    col: '#c8283c', pants: '#2f8f5a', skin: '#d9a27a',
    special: 'Vine Wall', sup: 'Self-Portrait Garden', speed: 4.1, cd: 80,
    paints: ['#d8283c', '#f0a030', '#2f9a5a', '#e85a9a'],
    about: 'Grows a wall of vines and flowers that blocks shots and shoves rivals.',
    quote: 'I paint my own reality, and in my reality, I win.',
    facts: [
      '55 of her paintings are self-portraits, often surrounded by flowers, monkeys and parrots.',
      'She began painting at 18 while recovering from a bus accident, using a special easel so she could paint in bed.',
      'She lived in La Casa Azul, the Blue House in Mexico City, which is now the Frida Kahlo Museum.',
      'She kept pets like spider monkeys, parrots and a little deer named Granizo.',
      'In 1939 the Louvre bought her painting The Frame, the first work by a 20th-century Mexican artist it ever acquired.'
    ],
    intro: 'The flowers in the Blue House garden have lost their color. Frida ties a fresh ribbon in her hair and marches out to bring them back.',
    ending: 'Frida\'s garden explodes back into bloom. Monkeys cheer, parrots sing, and she paints a brand new self-portrait: the champion of color.'
  },
  {
    id: 'monet', name: 'Claude Monet', short: 'Monet', style: 'Impressionism',
    col: '#8fb0cf', pants: '#5a6270', skin: '#f0c8a8',
    special: 'Lily Ripple', sup: 'Water Lilies', speed: 4.0, cd: 60,
    paints: ['#e8a3c0', '#7fbfa0', '#9ab8e0', '#f4f0e0'],
    about: 'Sends a lily pad ripple along the floor and heals a little.',
    quote: 'Light changes every minute. So will your luck.',
    facts: [
      'His painting Impression, Sunrise gave the whole Impressionist movement its name.',
      'He painted about 250 pictures of the water lilies in his garden pond at Giverny.',
      'He built a Japanese-style green footbridge over his lily pond and painted it many times.',
      'He painted haystacks and Rouen Cathedral again and again to show how light changes through the day.',
      'Cataracts in his eyes later in life changed the way he saw colors, and his paintings grew redder and bolder.'
    ],
    intro: 'Claude wakes up at Giverny to find his pond as gray as a rainy morning. Not even the light looks right. He sets off to catch the culprit.',
    ending: 'Sunlight dances across the pond again. Claude sets up his easel by the bridge and paints the same view a hundred more times, just because he can.'
  },
  {
    id: 'pollock', name: 'Jackson Pollock', short: 'Pollock', style: 'Abstract Expressionism',
    col: '#3c5d8a', pants: '#2c3e66', skin: '#efc19a',
    special: 'Drip Splatter', sup: 'Action Painting', speed: 4.8, cd: 55,
    paints: ['#1a1a1a', '#f2f2f2', '#c9a14a', '#5a9cb0', '#c0392b'],
    about: 'Flings sticky paint blobs that slow rivals down.',
    quote: 'Rules? I paint on the floor. I fight the same way.',
    facts: [
      'He was born in 1912 in Cody, Wyoming.',
      'He laid huge canvases on the floor and dripped paint onto them with sticks, hardened brushes and even basters.',
      'He often used ordinary house paint, not just artists\' oil paint.',
      'In 1949 Life magazine asked, "Is he the greatest living painter in the United States?"',
      'His barn studio in Springs, New York still has his paint drips all over the floor.'
    ],
    intro: 'Jackson steps into his barn and every drip on the floor has turned gray. That is not abstract. That is a crime.',
    ending: 'Jackson flings the last drop of color back into the world. It lands everywhere at once, which is exactly how he likes it.'
  },
  {
    id: 'dali', name: 'Salvador Dalí', short: 'Dalí', style: 'Surrealism',
    col: '#6a2c70', pants: '#22202a', skin: '#e6b48c',
    special: 'Melting Clock', sup: 'Persistence of Memory', speed: 3.9, cd: 65,
    paints: ['#e0b040', '#3a6fb0', '#a8763e', '#f0d9a0'],
    about: 'Drops a melting clock on the rival that slows down their time.',
    quote: 'Your time is melting away. Tick... tock...',
    facts: [
      'His 1931 painting The Persistence of Memory, with its melting watches, is only about 24 by 33 centimeters.',
      'He said his famous upturned mustache was inspired by the painter Diego Velázquez.',
      'He designed the logo for Chupa Chups lollipops in 1969.',
      'He built his own Theatre-Museum in his hometown of Figueres, Spain.',
      'He once gave a lecture in London wearing a deep-sea diving suit.'
    ],
    intro: 'Salvador dreams that every clock in the world has frozen and lost its color. He wakes up, twirls his mustache, and finds that the dream was real.',
    ending: 'The clocks melt back into gold and every color returns, slightly stranger than before. Salvador declares it an improvement.'
  }
];

/* Blank spaces for future unlockable artists */
const LOCKED = [
  { id: 'locked1', locked: true, hint: 'Coming soon' },
  { id: 'locked2', locked: true, hint: 'Coming soon' },
  { id: 'locked3', locked: true, hint: 'Coming soon' }
];
const GRID = [...ROSTER, ...LOCKED];

const STORY_PROLOGUE = 'Someone is draining the color out of the world\'s greatest paintings. Every artist blames the others. Only one can find the real thief.';
const STORY_BOSS_QUOTE = 'I am the Shadow of the Gray Critic. Color is noisy. Color is messy. The world should be gray... forever.';

const STAGES = [
  { id: 'louvre', name: 'The Louvre', place: 'Paris, France', kind: 'museum' },
  { id: 'moma', name: 'Museum of Modern Art', place: 'New York, USA', kind: 'museum' },
  { id: 'vgm', name: 'Van Gogh Museum', place: 'Amsterdam, Netherlands', kind: 'museum' },
  { id: 'prado', name: 'The Prado', place: 'Madrid, Spain', kind: 'museum' },
  { id: 'cafe', name: 'Café Terrace at Night', place: 'Arles, France', kind: 'painting' },
  { id: 'giverny', name: 'Monet\'s Garden', place: 'Giverny, France', kind: 'painting' },
  { id: 'casa', name: 'La Casa Azul', place: 'Mexico City, Mexico', kind: 'painting' },
  { id: 'lligat', name: 'Port Lligat', place: 'Cadaqués, Spain', kind: 'painting' },
  { id: 'barn', name: 'Pollock\'s Barn Studio', place: 'Springs, New York', kind: 'painting' }
];
