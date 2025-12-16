const ALARM_NAME = "drink-water";
const DAILY_RESET_ALARM = "daily-reset";

const DEFAULTS = {
  interval: 30, // minutes
  enabled: true,
  dailyGoal: 2000, // ml (2L)
  consumed: 0,
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.set(DEFAULTS);
  createReminderAlarm(DEFAULTS.interval);
  createDailyResetAlarm();
});

chrome.runtime.onStartup.addListener(() => {
  chrome.storage.sync.get(['interval'], (res) => {
    createReminderAlarm(res.interval || DEFAULTS.interval);
    createDailyResetAlarm();
  });
});


chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    handleDrinkReminder();
  }

  if (alarm.name === DAILY_RESET_ALARM) {
    resetDailyConsumption();
  }
});

function handleDrinkReminder() {
  chrome.storage.sync.get(["enabled", "consumed", "dailyGoal"], (res) => {
    if (!res.enabled) return;
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icon-128.png",
      title: "💧 Time to drink water",
      message: `Daily progress: ${res.consumed} / ${res.dailyGoal} ml`,
      priority: 2,
    });
  });
}

function createDailyResetAlarm() {
  const now = new Date();
  const nextMidnight = new Date();
  nextMidnight.setHours(24, 0, 0, 0);

  chrome.alarms.create(DAILY_RESET_ALARM, {
    when: nextMidnight.getTime(),
    periodInMinutes: 1440,
  });
}

function resetDailyConsumption() {
  chrome.storage.sync.set({ consumed: 0 });
}

function createReminderAlarm(minutes) {
  chrome.alarms.clear(ALARM_NAME, () => {
    chrome.alarms.create(ALARM_NAME, {
      periodInMinutes: minutes,
    });
  });
}

chrome.storage.onChanged.addListener((changes) => {
  if (changes.interval) {
    createReminderAlarm(changes.interval.newValue);
  }
});
