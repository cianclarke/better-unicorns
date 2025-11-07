import { UnicornRenderer2 } from './core/UnicornRenderer2';

// Initialize the second unicorn implementation
const canvas = document.querySelector<HTMLCanvasElement>('#app canvas');

if (!canvas) {
  throw new Error('Canvas element not found');
}

const renderer = new UnicornRenderer2(canvas);
renderer.start();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  renderer.dispose();
});

// Add toggle button to switch between implementations
const toggleButton = document.createElement('button');
toggleButton.textContent = 'Switch to Implementation #1';
toggleButton.style.position = 'fixed';
toggleButton.style.top = '20px';
toggleButton.style.right = '20px';
toggleButton.style.padding = '10px 20px';
toggleButton.style.backgroundColor = '#ff69b4';
toggleButton.style.color = 'white';
toggleButton.style.border = 'none';
toggleButton.style.borderRadius = '5px';
toggleButton.style.cursor = 'pointer';
toggleButton.style.fontFamily = 'Arial, sans-serif';
toggleButton.style.fontSize = '14px';
toggleButton.style.zIndex = '1000';

toggleButton.addEventListener('click', () => {
  window.location.href = '/';
});

document.body.appendChild(toggleButton);
