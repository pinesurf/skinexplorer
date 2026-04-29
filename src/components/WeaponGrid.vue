<template>
  <div>
    <div class="loadout-header">
      <h2 class="loadout-title">
        <span :class="side === 'CT' ? 'team-ct' : 'team-t'">
          {{ side === 'CT' ? 'Counter-Terrorist' : 'Terrorist' }}
        </span>
        <span class="loadout-subtitle"> Loadout</span>
      </h2>
      
      <div v-if="totalPrice > 0" class="price-display">
        <div class="price-label">Total Value</div>
        <div class="price-amount">${{ totalPrice.toFixed(2) }}</div>
      </div>
    </div>

    <div v-if="!isLoading" class="weapons-grid">
      <div v-for="(category, key) in categorizedSkins" :key="key" v-show="category.length > 0" class="weapon-category">
        <h3 class="category-title">{{ getCategoryTitle(key) }}</h3>
        <div class="category-items">
          <div
            v-for="skin in category"
            :key="skin.name"
            class="weapon-card"
          >
            <div class="weapon-image-container">
              <img
                :src="skin.image"
                :alt="skin.name"
                class="weapon-image"
              />
              <div class="wear-badge">
                {{ getWearAbbreviation(skin.wear) }}
              </div>
            </div>
            <div class="weapon-info">
              <div class="skin-name" :title="skin.skinName">
                {{ skin.skinName }}
              </div>
              <div class="weapon-details">
                <span class="skin-price">
                  ${{ skin.price.toFixed(2) }}
                </span>
                <span class="weapon-name">
                  {{ skin.weaponName }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { calculateTotalPrice } from '../services/skinApi.js';

const props = defineProps({
  skins: {
    type: Array,
    default: () => []
  },
  side: {
    type: String,
    required: true,
    validator: (value) => ['CT', 'T'].includes(value)
  },
  isLoading: {
    type: Boolean,
    default: false
  }
});

const totalPrice = computed(() => calculateTotalPrice(props.skins));

const categorizedSkins = computed(() => {
  const categories = {
    extras: [],
    pistols: [],
    smgs: [],
    heavy: [],
    rifles: []
  };

  props.skins.forEach(skin => {
    const weaponName = skin.weaponName.toLowerCase();
    
    if (weaponName.includes('★') || weaponName.includes('gloves') || weaponName.includes('wraps')) {
      categories.extras.push(skin);
    }
    else if (weaponName.includes('glock') || weaponName.includes('usp') || weaponName.includes('p2000') ||
             weaponName.includes('p250') || weaponName.includes('five-seven') || weaponName.includes('tec-9') ||
             weaponName.includes('desert eagle') || weaponName.includes('dual berettas') || weaponName.includes('cz75') ||
             weaponName.includes('r8 revolver')) {
      categories.pistols.push(skin);
    }
    else if (weaponName.includes('mp9') || weaponName.includes('mp7') || weaponName.includes('mp5') ||
             weaponName.includes('ump-45') || weaponName.includes('p90') || weaponName.includes('mac-10') ||
             weaponName.includes('pp-bizon')) {
      categories.smgs.push(skin);
    }
    else if (weaponName.includes('nova') || weaponName.includes('xm1014') || weaponName.includes('mag-7') ||
             weaponName.includes('sawed-off') || weaponName.includes('negev') || weaponName.includes('m249')) {
      categories.heavy.push(skin);
    }
    else {
      categories.rifles.push(skin);
    }
  });

  return categories;
});

const getCategoryTitle = (key) => {
  const titles = {
    extras: 'Extras',
    pistols: 'Pistols',
    smgs: 'SMGs',
    heavy: 'Heavy',
    rifles: 'Rifles & Snipers'
  };
  return titles[key] || key;
};

const getWearAbbreviation = (wear) => {
  const wearMap = {
    'Factory New': 'FN',
    'Minimal Wear': 'MW',
    'Field-Tested': 'FT',
    'Well-Worn': 'WW',
    'Battle-Scarred': 'BS'
  };
  return wearMap[wear] || wear;
};
</script>

<style scoped>
.loadout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.loadout-title {
  font-size: 1.25rem;
  font-weight: bold;
}

.team-ct {
  color: #60a5fa;
}

.team-t {
  color: #fb923c;
}

.loadout-subtitle {
  color: #6b7280;
}

.price-display {
  text-align: right;
}

.price-label {
  font-size: 0.75rem;
  color: #6b7280;
}

.price-amount {
  font-size: 1.25rem;
  font-weight: bold;
  color: #4ade80;
}

.weapons-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 1rem;
}

.weapon-category {
  display: flex;
  flex-direction: column;
}

.category-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: #d1d5db;
  text-align: center;
}

.category-items {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.weapon-card {
  background-color: #1f2937;
  border-radius: 0.5rem;
  overflow: hidden;
  transition: background-color 0.2s;
  border: 1px solid #4b5563;
}

.weapon-card:hover {
  background-color: #374151;
}

.weapon-image-container {
  height: 6rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #111827;
  padding: 0.75rem;
  position: relative;
}

.weapon-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.wear-badge {
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  font-size: 0.75rem;
  color: #9ca3af;
  background-color: rgba(0, 0, 0, 0.5);
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
}

.weapon-info {
  padding: 0.5rem;
}

.skin-name {
  font-weight: 500;
  font-size: 0.75rem;
  color: #e5e7eb;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 0.25rem;
}

.weapon-details {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.skin-price {
  font-size: 0.75rem;
  color: white;
  font-weight: bold;
}

.weapon-name {
  font-size: 0.7rem;
  color: #6b7280;
}
</style>
