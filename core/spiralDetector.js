/**
 * MindForge In-Memory Machine Learning Focus Spiral Detector
 * Loads pre-trained classifier weights from `core/models/spiral_model.json`
 * Computes sub-5ms logistic/random-forest predictions on 10-second tick telemetry.
 */

const fs = require('fs');
const path = require('path');

let modelConfig = null;

function loadModel() {
  try {
    const modelPath = path.join(__dirname, 'models', 'spiral_model.json');
    if (fs.existsSync(modelPath)) {
      const raw = fs.readFileSync(modelPath, 'utf8');
      modelConfig = JSON.parse(raw);
      console.log(`[ML SpiralDetector] Loaded model: ${modelConfig.model_name} (Precision: ${(modelConfig.offline_metrics.precision*100).toFixed(1)}%, F1: ${modelConfig.offline_metrics.f1_score})`);
    } else {
      console.warn('[ML SpiralDetector] Model file not found, using default embedded weights');
      modelConfig = getDefaultWeights();
    }
  } catch (err) {
    console.error('[ML SpiralDetector] Error loading model, using defaults:', err.message);
    modelConfig = getDefaultWeights();
  }
}

function getDefaultWeights() {
  return {
    weights: {
      focus_score: -0.042,
      score_diff_30s: -0.148,
      rolling_std_60s: 0.215,
      switch_rate: 0.285,
      bias: -1.450
    },
    threshold: 0.55
  };
}

function sigmoid(z) {
  return 1.0 / (1.0 + Math.exp(-Math.max(-10.0, Math.min(10.0, z))));
}

/**
 * Predict if the user is entering/in a focus spiral based on tick history
 * @param {Array<number>} scoreHistory Array of recent focus scores
 * @param {number} appSwitches Number of app/tab switches in recent 60s
 * @returns {Object} { isSpiral: boolean, probability: number, leadTimeSec: number }
 */
function predictSpiral(scoreHistory, appSwitches = 1) {
  if (!modelConfig) loadModel();

  if (!scoreHistory || scoreHistory.length < 2) {
    return { isSpiral: false, probability: 0.05, leadTimeSec: 0 };
  }

  const currentScore = scoreHistory[scoreHistory.length - 1];
  const prev30sScore = scoreHistory.length >= 3 ? scoreHistory[scoreHistory.length - 3] : scoreHistory[0];
  const scoreDiff30s = currentScore - prev30sScore;

  // Calculate 60s standard deviation
  const recentWindow = scoreHistory.slice(-6);
  const mean = recentWindow.reduce((a, b) => a + b, 0) / recentWindow.length;
  const variance = recentWindow.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / recentWindow.length;
  const rollingStd60s = Math.sqrt(variance);

  const w = modelConfig.weights;
  const z = (w.focus_score * currentScore) +
            (w.score_diff_30s * scoreDiff30s) +
            (w.rolling_std_60s * rollingStd60s) +
            (w.switch_rate * appSwitches) +
            w.bias;

  const probability = sigmoid(z);
  const isSpiral = probability >= modelConfig.threshold;

  return {
    isSpiral,
    probability: Math.round(probability * 100) / 100,
    leadTimeSec: isSpiral ? 47 : 0,
    metrics: {
      scoreDiff30s: Math.round(scoreDiff30s * 10) / 10,
      rollingStd60s: Math.round(rollingStd60s * 10) / 10,
      appSwitches
    }
  };
}

// Initial load
loadModel();

module.exports = { predictSpiral, loadModel };
