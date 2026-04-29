<template>
  <div class="app-container">
    <nav class="app-header">
      <div class="header-content">
        <h1 class="app-title">SkinExplorer</h1>
      </div>
    </nav>

    <div class="main-content">
      <div class="page-header">
        <h2 class="page-title">Loadout Generator</h2>
        
        <div class="team-selector">
          <button
            @click="changeSide('CT')"
            class="team-button"
            :class="{ 'team-button-active': currentSide === 'CT' }"
          >
            Counter-Terrorist
          </button>
          
          <button
            @click="changeSide('T')"
            class="team-button"
            :class="{ 'team-button-active': currentSide === 'T' }"
          >
            Terrorist
          </button>
        </div>
      </div>

      <div class="generator-section">
        <LoadoutGenerator
          :currentSide="currentSide"
          @generate="handleGenerate"
        />
      </div>

      <WeaponGrid
        :side="currentSide"
        :skins="currentLoadout"
        :isLoading="isLoading"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import LoadoutGenerator from './LoadoutGenerator.vue';
import WeaponGrid from './WeaponGrid.vue';
import { fetchDefaultSkins, generateLoadout, generateBothSidesLoadout } from '../services/skinApi.js';

const currentSide = ref('CT');
const ctLoadout = ref([]);
const tLoadout = ref([]);
const isLoading = ref(false);

const currentLoadout = computed(() => {
  return currentSide.value === 'CT' ? ctLoadout.value : tLoadout.value;
});

const changeSide = async (side) => {
  currentSide.value = side;
  
  if (side === 'CT' && ctLoadout.value.length === 0) {
    await loadDefaultSkins('CT');
  } else if (side === 'T' && tLoadout.value.length === 0) {
    await loadDefaultSkins('T');
  }
};

const loadDefaultSkins = async (side) => {
  try {
    isLoading.value = true;
    const defaultSkins = await fetchDefaultSkins(side);
    
    if (side === 'CT') {
      ctLoadout.value = defaultSkins;
    } else {
      tLoadout.value = defaultSkins;
    }
  } catch (error) {
    console.error('Error loading skins:', error);
  } finally {
    isLoading.value = false;
  }
};

const handleGenerate = async (options) => {
  const { color, bothSides, side } = options;

  try {
    isLoading.value = true;

    if (bothSides) {
      const result = await generateBothSidesLoadout({ color });
      ctLoadout.value = result.CT;
      tLoadout.value = result.T;
    } else {
      const result = await generateLoadout({ side, color });
      
      if (side === 'CT') {
        ctLoadout.value = result;
      } else {
        tLoadout.value = result;
      }
      
      currentSide.value = side;
    }
  } catch (error) {
    console.error('Error generating loadout:', error);
    alert('Failed to generate loadout. Please try again.');
  } finally {
    isLoading.value = false;
  }
};

onMounted(async () => {
  await loadDefaultSkins('CT');
});
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  color: white;
}

.app-header {
  background-color: #1f2937;
  border-bottom: 1px solid #374151;
}

.header-content {
  max-width: 80rem;
  margin: 0 auto;
  padding: 1rem 1.5rem;
}

.app-title {
  font-size: 1.25rem;
  font-weight: bold;
}

.app-subtitle {
  font-size: 0.875rem;
  color: #9ca3af;
}

.main-content {
  max-width: 80rem;
  margin: 0 auto;
  padding: 2rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 1.5rem;
  font-weight: bold;
}

.team-selector {
  display: flex;
  gap: 0.5rem;
  background-color: #374151;
  padding: 0.25rem;
  border-radius: 0.5rem;
  border: 1px solid #4b5563;
}

.team-button {
  padding: 0.5rem 1.5rem;
  border-radius: 0.25rem;
  font-weight: bold;
  font-size: 0.875rem;
  transition: all 0.2s;
  color: #9ca3af;
  background: transparent;
  border: none;
  cursor: pointer;
}

.team-button:hover {
  color: white;
  background-color: #374151;
}

.team-button-active {
  background-color: #4b5563;
  color: white;
  border: 1px solid #6b7280;
}

.generator-section {
  margin-bottom: 1.5rem;
}
</style>
