// The six crops of Sunpetal Garden.
// Each crop is its own little bet: cheap and fast, or slow and precious, and
// every one of them has a favourite season where it grows a full day faster.
// A crop planted outside its favourite season still grows, just at half pace,
// so the choice is always "plant now, or wait for the season that loves it".

export const CROPS = [
  {
    id: 'pea', name: 'Pea Sprout', short: 'Pea',
    cost: 4, sell: 9, growDays: 2, unlockLevel: 1,
    seasons: ['Spring', 'Summer'],
    blurb: 'Quick and cheerful. Two days from seed to pod.',
    leaf: '#4c9a3f', fruit: '#7ed957', accent: '#a8e063',
  },
  {
    id: 'carrot', name: 'Star Carrot', short: 'Carrot',
    cost: 6, sell: 14, growDays: 3, unlockLevel: 1,
    seasons: ['Spring', 'Summer', 'Autumn', 'Winter'],
    blurb: 'Grows in any season. Slow, steady, always welcome.',
    leaf: '#3f8f3a', fruit: '#ff8c42', accent: '#ffd166',
  },
  {
    id: 'sunpetal', name: 'Sunpetal', short: 'Sunpetal',
    cost: 8, sell: 20, growDays: 3, unlockLevel: 2,
    seasons: ['Summer'],
    blurb: 'The garden signature. In Summer it doubles its harvest.',
    leaf: '#3d8b37', fruit: '#ffd23f', accent: '#ff9f1c',
  },
  {
    id: 'moonberry', name: 'Moonberry', short: 'Moonberry',
    cost: 10, sell: 26, growDays: 4, unlockLevel: 3,
    seasons: ['Autumn'],
    blurb: 'Purple berries that glow at dusk. Autumn is its time.',
    leaf: '#5a7d3c', fruit: '#8e44ad', accent: '#c39bd3',
  },
  {
    id: 'pumpkin', name: 'Golden Pumpkin', short: 'Pumpkin',
    cost: 14, sell: 38, growDays: 5, unlockLevel: 3,
    seasons: ['Autumn'],
    blurb: 'Five slow days, then the biggest payday in the garden.',
    leaf: '#4a7c2f', fruit: '#f4841e', accent: '#ffc300',
  },
  {
    id: 'turnip', name: 'Frost Turnip', short: 'Turnip',
    cost: 7, sell: 16, growDays: 3, unlockLevel: 4,
    seasons: ['Winter'],
    blurb: 'Loves the cold. The only crop that hurries in Winter.',
    leaf: '#4e9b47', fruit: '#f1e6f5', accent: '#9b59b6',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function isFavoured(crop, seasonName) {
  return crop.seasons.includes(seasonName);
}

// A crop's harvest: Sunpetals double in Summer, everything else gives one.
export function harvestYield(crop, seasonName) {
  if (crop.id === 'sunpetal' && seasonName === 'Summer') return 2;
  return 1;
}

export function stageName(progress, growDays) {
  if (progress <= 0) return 'Seed';
  if (progress < growDays * 0.34) return 'Sprout';
  if (progress < growDays * 0.72) return 'Growing';
  if (progress < growDays) return 'Almost ripe';
  return 'Ready!';
}
