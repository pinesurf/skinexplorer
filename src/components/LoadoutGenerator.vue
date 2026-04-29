<template>
  <div class="generator-container">
    <div class="color-selector-panel">
      <label class="panel-label">Select Color:</label>
      <div class="color-buttons-grid">
        <button
          v-for="color in colorOptions"
          :key="color.value"
          @click="selectedColor = color.value"
          class="color-button"
          :class="{ 'color-button-selected': selectedColor === color.value }"
          :style="color.value === 'multicolor'
            ? { borderImage: getColorForButton(color.value) + ' 1', borderImageSlice: 1 }
            : { borderBottomColor: getColorForButton(color.value) }"
        >
          {{ color.label }}
        </button>
      </div>
    </div>

    <div class="action-panel">
      <div class="action-content">
        <div class="checkbox-group">
          <input
            type="checkbox"
            id="both-sides"
            v-model="generateBothSides"
            class="checkbox-input"
          >
          <label class="checkbox-label" for="both-sides">
            Both Teams
          </label>
        </div>

        <button
          @click="handleGenerate"
          :disabled="isGenerating"
          class="generate-button"
          :class="{ 'generate-button-disabled': isGenerating }"
        >
          {{ isGenerating ? 'Generating...' : 'Generate Loadout' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { COLOR_OPTIONS } from '../services/skinApi.js';

const props = defineProps({
  currentSide: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['generate']);

const selectedColor = ref('all');
const generateBothSides = ref(false);
const isGenerating = ref(false);

const colorOptions = COLOR_OPTIONS;

const getColorForButton = (colorValue) => {
  const colorMap = {
    'all': '#6b7280',
    'red': '#dc2626',
    'blue': '#2563eb',
    'green': '#16a34a',
    'purple': '#9333ea',
    'gold': '#eab308',
    'pink': '#ec4899',
    'black': '#000000',
    'white': '#f3f4f6',
    'multicolor': 'linear-gradient(90deg, #dc2626, #eab308, #16a34a, #2563eb, #9333ea)'
  };
  
  return colorMap[colorValue] || colorMap.all;
};

const handleGenerate = async () => {
  isGenerating.value = true;
  
  try {
    emit('generate', {
      color: selectedColor.value,
      bothSides: generateBothSides.value,
      side: props.currentSide
    });
  } finally {
    setTimeout(() => {
      isGenerating.value = false;
    }, 500);
  }
};
</script>

<style scoped>
.generator-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
}

.color-selector-panel {
  background-color: #1f2937;
  border: 1px solid #4b5563;
  border-radius: 0.5rem;
  padding: 1rem;
  width: fit-content;
}

.panel-label {
  font-size: 0.875rem;
  color: #9ca3af;
  margin-bottom: 0.75rem;
  display: block;
  text-align: center;
}

.color-buttons-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
  max-width: 56rem;
}

.color-button {
  padding: 0.5rem 0.75rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
  font-weight: 600;
  transition: all 0.2s;
  border-bottom: 4px solid;
  background-color: #374151;
  color: #d1d5db;
  cursor: pointer;
  border-top: none;
  border-left: none;
  border-right: none;
}

.color-button:hover {
  background-color: #4b5563;
}

.color-button-selected {
  background-color: #4b5563;
  color: white;
}

.action-panel {
  background-color: #1f2937;
  border: 1px solid #4b5563;
  border-radius: 0.5rem;
  padding: 1rem;
  width: fit-content;
}

.action-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.checkbox-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.checkbox-input {
  width: 1rem;
  height: 1rem;
  cursor: pointer;
}

.checkbox-label {
  font-size: 0.875rem;
  color: #9ca3af;
  cursor: pointer;
}

.generate-button {
  padding: 0.75rem 2rem;
  font-size: 0.875rem;
  font-weight: bold;
  border-radius: 0.375rem;
  transition: all 0.2s;
  background-color: #16a34a;
  color: white;
  border: none;
  cursor: pointer;
}

.generate-button:hover {
  background-color: #15803d;
}

.generate-button-disabled {
  background-color: #374151;
  cursor: not-allowed;
  color: #6b7280;
}

.generate-button-disabled:hover {
  background-color: #374151;
}
</style>
