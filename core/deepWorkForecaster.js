/**
 * MindForge Predictive Deep-Work Window Forecaster
 * Reads pre-trained hourly regression profiles from `core/models/forecaster_model.json`
 * Outputs ranked recommended deep-work slots for today and tomorrow.
 */

const fs = require('fs');
const path = require('path');

let forecasterConfig = null;

function loadForecasterModel() {
  try {
    const modelPath = path.join(__dirname, 'models', 'forecaster_model.json');
    if (fs.existsSync(modelPath)) {
      const raw = fs.readFileSync(modelPath, 'utf8');
      forecasterConfig = JSON.parse(raw);
      console.log(`[ML Forecaster] Loaded model: ${forecasterConfig.model_name} (MAE: ${forecasterConfig.offline_metrics.mae_score_points} pts)`);
    } else {
      console.warn('[ML Forecaster] Forecaster model file not found');
    }
  } catch (err) {
    console.error('[ML Forecaster] Error loading forecaster model:', err.message);
  }
}

/**
 * Get deep work predictions for a specific day of week (0-6)
 * @param {number} dayOfWeek 0 = Sunday, 1 = Monday ... 6 = Saturday
 * @returns {Array<Object>} List of hourly predictions sorted by score
 */
function predictDeepWorkWindows(dayOfWeek = null) {
  if (!forecasterConfig) loadForecasterModel();

  if (dayOfWeek === null) {
    dayOfWeek = new Date().getDay();
  }

  const profiles = forecasterConfig?.hourly_profiles?.[String(dayOfWeek)] || {};
  const predictions = [];

  for (let hour = 8; hour <= 21; hour++) {
    const slot = profiles[String(hour)];
    const focusScore = slot?.predicted_focus_score || 75;
    const minutes = slot?.predicted_deep_work_minutes || 45;
    const confidence = slot?.confidence || 0.85;

    predictions.push({
      hour,
      timeLabel: `${hour}:00 - ${hour + 1}:00`,
      predictedFocusScore: focusScore,
      predictedDeepWorkMinutes: minutes,
      confidence,
      recommendationTier: focusScore >= 78 ? 'HIGH' : focusScore >= 65 ? 'MODERATE' : 'LOW'
    });
  }

  // Sort by predicted focus score descending
  predictions.sort((a, b) => b.predictedFocusScore - a.predictedFocusScore);

  const topWindows = predictions.slice(0, 3).map((win, idx) => ({
    rank: idx + 1,
    timeSlot: win.timeLabel,
    predictedScore: win.predictedFocusScore,
    expectedDeepWorkMins: win.predictedDeepWorkMinutes,
    confidencePct: Math.round(win.confidence * 100),
    badge: win.recommendationTier
  }));

  return {
    dayOfWeek,
    topWindows,
    allHourlyPredictions: predictions
  };
}

loadForecasterModel();

module.exports = { predictDeepWorkWindows, loadForecasterModel };
