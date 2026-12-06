require('dotenv').config();
module.exports = {
  port: +process.env.PORT || 8085,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  anthropicKey: process.env.ANTHROPIC_API_KEY || '',
  anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
  googleKey: process.env.GOOGLE_API_KEY || '',
  openaiKey: process.env.OPENAI_API_KEY || '',
  passPercent: +process.env.PASS_PERCENT || 70,
  videoDueHours: +process.env.VIDEO_DUE_HOURS || 24,
  whatsapp: process.env.WHATSAPP_COMMUNITY_URL || '',
  expertPhone: process.env.EXPERT_PHONE || '',
  languages: [
    { code: 'en', name: 'English', native: 'English', bcp: 'en-IN' },
    { code: 'ta', name: 'Tamil', native: 'தமிழ்', bcp: 'ta-IN' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी', bcp: 'hi-IN' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు', bcp: 'te-IN' },
    { code: 'ml', name: 'Malayalam', native: 'മലയാളം', bcp: 'ml-IN' },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', bcp: 'kn-IN' },
    { code: 'mr', name: 'Marathi', native: 'मराठी', bcp: 'mr-IN' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা', bcp: 'bn-IN' },
    { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', bcp: 'gu-IN' },
    { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', bcp: 'pa-IN' }
  ]
};
