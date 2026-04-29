import responseData from '../../response.json';
const CT_WEAPON_SLOTS = [
  'Knife', 'Gloves',
  'USP-S', 'P2000', 'P250', 'Five-SeveN', 'Desert Eagle', 'Dual Berettas', 'R8 Revolver',
  'MP9', 'MP7', 'MP5-SD', 'UMP-45', 'P90', 'PP-Bizon',
  'Nova', 'XM1014', 'MAG-7', 'Negev', 'M249',
  'FAMAS', 'M4A4', 'M4A1-S', 'AWP', 'AUG', 'SSG 08', 'SCAR-20'
];

const T_WEAPON_SLOTS = [
  'Knife', 'Gloves',
  'Glock-18', 'Dual Berettas', 'P250', 'Tec-9', 'Desert Eagle', 'R8 Revolver',
  'MAC-10', 'MP9', 'MP7', 'MP5-SD', 'UMP-45', 'P90', 'PP-Bizon',
  'Nova', 'XM1014', 'Sawed-Off', 'M249', 'Negev',
  'Galil AR', 'AK-47', 'SG 553', 'SSG 08', 'AWP', 'G3SG1'
];

function detectColor(skinName) {
  const lower = skinName.toLowerCase();
  
  //common filter words for multicolor/rainbow generator
  if (/fade|doppler|gamma|marble|case hardened|slaughter|tiger tooth/.test(lower)) {
    return 'multicolor';
  }
  
  //common skin filter words to match colors
  if (/\b(pink|rose|magenta|neon|hot pink|ddpat.*pink|pink.*ddpat)\b/.test(lower)) return 'pink';
  if (/\b(red|crimson|ruby|bloodsport|redline|asiimov|vulcan|cyrex)\b/.test(lower)) return 'red';
  if (/\b(blue|sapphire|cobalt|aqua|ocean|water|navy)\b/.test(lower)) return 'blue';
  if (/\b(green|emerald|nuclear|forest|jungle|wasteland|lime)\b/.test(lower)) return 'green';
  if (/\b(purple|violet|ultraviolet|amethyst|orchid|pandora|imperial)\b/.test(lower)) return 'purple';
  if (/\b(gold|golden|amber|brass|bronze|yellow)\b/.test(lower)) return 'gold';
  if (/\b(black|graphite|onyx|night|dark)\b/.test(lower)) return 'black';
  if (/\b(white|whiteout|silver|ivory|snow|light)\b/.test(lower)) return 'white';
  
  return 'all';
}


function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function processAPIData() {
  return responseData.items
    .filter(item => item.type === 'skin')
    .map(item => {
      const fullName = item.market_hash_name;
      const pipeIndex = fullName.indexOf('|');
      const parenIndex = fullName.indexOf('(');
      
      let weaponName = '';
      let skinName = '';
      let wear = '';
      
      //parse weapon info; name, wear
      if (pipeIndex > -1) {
        weaponName = fullName.substring(0, pipeIndex).trim();
        if (parenIndex > -1) {
          skinName = fullName.substring(pipeIndex + 1, parenIndex).trim();
          wear = fullName.substring(parenIndex + 1, fullName.length - 1).trim();
        } else {
          skinName = fullName.substring(pipeIndex + 1).trim();
        }
      } else {
        weaponName = fullName;
      }
      const price = item.prices?.[0]?.price || 0;
      const imageUrl = item.icon_url
        ? `https://community.cloudflare.steamstatic.com/economy/image/${item.icon_url}`
        : '';

      return {
        name: fullName,
        weaponName,
        skinName,
        wear,
        price,
        image: imageUrl,
        color: detectColor(skinName)
      };
    })
    .filter(skin => {
      if (skin.weaponName.startsWith('★')) return true;

      const weaponList = [...CT_WEAPON_SLOTS, ...T_WEAPON_SLOTS];
      return weaponList.some(weapon => skin.weaponName.includes(weapon));
    });
}

function findRandomSkinForWeapon(filteredSkins, allSkins, weaponName) {
  let skins;
  
  if (weaponName === 'Knife') {
    skins = filteredSkins.filter(s =>
      s.weaponName.startsWith('★') && !s.weaponName.includes('Gloves') && !s.weaponName.includes('Wraps')
    );
    if (skins.length === 0) {
      skins = allSkins.filter(s =>
        s.weaponName.startsWith('★') && !s.weaponName.includes('Gloves') && !s.weaponName.includes('Wraps')
      );
    }
  }
  else if (weaponName === 'Gloves') {
    skins = filteredSkins.filter(s =>
      s.weaponName.includes('Gloves') || s.weaponName.includes('Wraps')
    );
    if (skins.length === 0) {
      skins = allSkins.filter(s =>
        s.weaponName.includes('Gloves') || s.weaponName.includes('Wraps')
      );
    }
  }
  else {
    skins = filteredSkins.filter(s => s.weaponName.includes(weaponName));
    if (skins.length === 0) {
      skins = allSkins.filter(s => s.weaponName.includes(weaponName));
    }
  }
  
  if (skins.length > 0) {
    const shuffled = shuffleArray(skins);
    return shuffled[0];
  }
  
  return null;
}

export async function fetchDefaultSkins(side = 'CT') {
  try {
    const allSkins = processAPIData();
    const weaponSlots = side === 'CT' ? CT_WEAPON_SLOTS : T_WEAPON_SLOTS;
    const loadout = [];
    
    for (const weaponName of weaponSlots) {
      const skin = findRandomSkinForWeapon(allSkins, allSkins, weaponName);
      if (skin) loadout.push(skin);
    }
    
    return loadout;
  } catch (error) {
    console.error('Default skin loading error:', error);
    return [];
  }
}

export async function fetchSkins({ color = 'all' }) {
  const allSkins = processAPIData();
  
  return allSkins.filter(skin => {
    if (color !== 'all' && skin.color !== color) return false;
    return true;
  });
}

export async function generateLoadout({ side = 'CT', color = 'all' }) {
  const weaponSlots = side === 'CT' ? CT_WEAPON_SLOTS : T_WEAPON_SLOTS;
  const loadout = [];
  
  const colorFilteredSkins = await fetchSkins({ color });
  const allSkins = await fetchSkins({ color: 'all' });
  
  for (const weaponName of weaponSlots) {
    const skin = findRandomSkinForWeapon(colorFilteredSkins, allSkins, weaponName);
    if (skin) loadout.push(skin);
  }
  
  return loadout;
}

export async function generateBothSidesLoadout({ color = 'all' }) {
  const [ctLoadout, tLoadout] = await Promise.all([
    generateLoadout({ side: 'CT', color }),
    generateLoadout({ side: 'T', color })
  ]);
  
  return { CT: ctLoadout, T: tLoadout };
}

export function calculateTotalPrice(skins) {
  return skins.reduce((total, skin) => total + (skin.price || 0), 0);
}

export const COLOR_OPTIONS = [
  { value: 'all', label: 'All Colors' },
  { value: 'red', label: 'Red' },
  { value: 'blue', label: 'Blue' },
  { value: 'green', label: 'Green' },
  { value: 'purple', label: 'Purple' },
  { value: 'gold', label: 'Gold' },
  { value: 'pink', label: 'Pink' },
  { value: 'black', label: 'Black' },
  { value: 'white', label: 'White' },
  { value: 'multicolor', label: 'Multicolor' }
];

export default {
  fetchDefaultSkins,
  fetchSkins,
  generateLoadout,
  generateBothSidesLoadout,
  calculateTotalPrice,
  COLOR_OPTIONS
};
