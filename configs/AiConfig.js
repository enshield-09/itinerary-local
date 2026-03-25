/**
 * AI Provider Configuration
 * 
 * Set USE_LOCAL_MODEL=true to use your locally trained ML model instead of the Gemini API.
 * When using local model, ensure the inference server is running (see server/README.md).
 */

// Use local ML model (true) or Gemini API (false)
// Set EXPO_PUBLIC_USE_LOCAL_MODEL=true to use your locally trained model.
export const USE_LOCAL_MODEL = process.env.EXPO_PUBLIC_USE_LOCAL_MODEL === 'true';

// Local inference server URL (5050 avoids macOS AirPlay using port 5000)
// - Web/Simulator: http://localhost:5050
// - Android Emulator: http://10.0.2.2:5050
// - Physical device: http://YOUR_COMPUTER_IP:5050
export const LOCAL_AI_URL = process.env.EXPO_PUBLIC_LOCAL_AI_URL || 'http://localhost:5050';
