const intervalInput = document.getElementById('interval');
const enabledCheckbox = document.getElementById('enabled');
const consumedText = document.getElementById('consumed');

const btn250 = document.getElementById('drink250');
const btn500 = document.getElementById('drink500');

chrome.storage.sync.get(
  ['interval', 'enabled', 'consumed'],
  (res) => {
    intervalInput.value = res.interval;
    enabledCheckbox.checked = res.enabled;
    consumedText.innerText = res.consumed;
  }
);

intervalInput.addEventListener('change', () => {
  chrome.storage.sync.set({
    interval: Number(intervalInput.value)
  });
});

enabledCheckbox.addEventListener('change', () => {
  chrome.storage.sync.set({
    enabled: enabledCheckbox.checked
  });
});

function addWater(amount) {
  chrome.storage.sync.get(['consumed'], (res) => {
    const total = res.consumed + amount;
    chrome.storage.sync.set({ consumed: total });
    consumedText.innerText = total;
  });
}

btn250.onclick = () => addWater(250);
btn500.onclick = () => addWater(500);
