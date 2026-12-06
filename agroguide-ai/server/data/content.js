// Section content (topics), initial assessments, schemes, and the two guide videos (signup tour, app tour)
const Q = (id, arr) => arr.map(([q, o, c], i) => ({ id: `${id}-${i + 1}`, q, options: o, correct: c }));

exports.guides = {
  signup: { id: 'guide-signup', title: 'How to Sign Up and Login', slides: [
    { title: 'Step 1: Create account', text: 'Choose your language first. Then fill your name, mobile number, email, place, state, country and a password. Tap Create Account.' },
    { title: 'Step 2: Your personal QR code', text: 'After signing up, the app creates a QR code only for you. Download it or take a screenshot and keep it safe.' },
    { title: 'Step 3: Login with QR', text: 'Next time choose Login with QR, scan your QR code and enter your password. You can also login with your mobile number or email and password.' },
    { title: 'Voice help', text: 'Tap the speaker icon to listen to any page, and the microphone icon to speak instead of typing.' }
  ] },
  tour: { id: 'guide-tour', title: 'Welcome to AgroGuide AI: How to Use the App', slides: [
    { title: 'Welcome', text: 'AgroGuide AI is your smart farming companion. Learn, grow and prosper in your own language.' },
    { title: 'Skill assessment', text: 'First take the two short quizzes under the video: traditional farming and modern farming. You can answer by tapping or by speaking.' },
    { title: 'Your learning path', text: 'Based on your score, the app suggests the right videos for you. After each video take a short quiz. Score well and the next video opens.' },
    { title: 'Learning Hub', text: 'Explore Agriculture, IT in Agriculture and Precautions sections. Tap the speaker icon to hear any section explained.' },
    { title: 'My Farming', text: 'Use the Farm Diary to note your daily work by typing or speaking. See weather, get alerts and AI suggestions.' },
    { title: 'Schemes and Loans', text: 'Find government schemes and loans, learn how to apply and track your application.' },
    { title: 'Help anytime', text: 'The AI chatbot is on every page. Ask by voice or text, or upload a plant photo to find the disease. Join the farmer community and download videos for offline use.' }
  ] }
};

exports.assessments = {
  traditional: { id: 'traditional', title: 'Section 1: Traditional Farming', questions: Q('trad', [
    ['Kharif crops are generally sown with the arrival of:', ['Monsoon rains', 'Winter snow', 'Summer drought', 'Spring frost'], 0],
    ['Which of these is a Rabi crop?', ['Wheat', 'Paddy in monsoon', 'Cotton in June', 'Maize in July'], 0],
    ['A traditional organic manure is:', ['Farmyard manure (cow dung)', 'Plastic waste', 'Diesel', 'Sand'], 0],
    ['The main purpose of crop rotation is to:', ['Maintain soil fertility and break pest cycles', 'Use more water', 'Spend more money', 'Grow only one crop'], 0],
    ['Which crop group fixes nitrogen in the soil?', ['Pulses and groundnut', 'Sugarcane only', 'Chilli only', 'Banana only'], 0],
    ['Paddy is traditionally grown in:', ['Fields with standing water', 'Dry rocky land', 'Snow', 'Sandy desert without water'], 0],
    ['Ploughing the land mainly:', ['Loosens the soil and buries weeds', 'Cools the sun', 'Makes rain', 'Packs soil hard'], 0],
    ['Mulching is useful because it:', ['Conserves soil moisture', 'Creates weeds', 'Dries soil', 'Burns roots'], 0],
    ['Growing two or more crops together in the same field is called:', ['Intercropping', 'Monocropping', 'Fallowing', 'Burning'], 0],
    ['Winnowing is done to:', ['Separate grain from chaff using wind', 'Plant seed', 'Irrigate', 'Spray pesticide'], 0]
  ]) },
  modern: { id: 'modern', title: 'Section 2: Modern Agriculture', questions: Q('mod', [
    ['Agricultural drones are mainly used for:', ['Spraying and crop monitoring', 'Carrying passengers', 'Making milk', 'Cooking'], 0],
    ['A soil moisture sensor measures:', ['Water content in soil', 'Seed price', 'Wind colour', 'Bank interest'], 0],
    ['Drip irrigation supplies water:', ['Drop by drop near the roots', 'By flooding the whole field', 'Only on leaves', 'Only at noon'], 0],
    ['NDVI is an index that indicates:', ['Plant health', 'Soil price', 'Seed brand', 'Rain amount'], 0],
    ['IoT stands for:', ['Internet of Things', 'Indian Office Tool', 'Input of Tractor', 'Irrigation of Tanks'], 0],
    ['A Soil Health Card gives:', ['Nutrient status and fertilizer advice', 'A free tractor', 'A weather map', 'A bus pass'], 0],
    ['GPS in farming is useful for:', ['Exact location and guiding machines', 'Making fertilizer', 'Predicting your age', 'Cooling soil'], 0],
    ['eNAM is:', ['An online platform to sell farm produce', 'A seed variety', 'A pesticide', 'A tractor part'], 0],
    ['For AI disease detection, the best leaf photo is:', ['Clear, close-up and in daylight', 'Blurry and dark', 'Taken from far away', 'Of the sky'], 0],
    ['Precision farming means:', ['Giving the right input at the right place and time using data', 'Farming without any data', 'Using more chemical everywhere', 'Farming only at night'], 0]
  ]) }
};
// rotate answer positions
Object.values(exports.assessments).forEach((a, ai) => a.questions.forEach((q, qi) => {
  const t = q.options[q.correct], r = (ai * 2 + qi * 3 + 1) % 4;
  q.options = q.options.slice(r).concat(q.options.slice(0, r)); q.correct = q.options.indexOf(t);
}));

const T = (id, icon, title, intro, points, video) => ({ id, icon, title, intro, points, video });
exports.sections = {
  agri: { id: 'agri', icon: '🌾', title: 'Agriculture', subtitle: 'Complete farming knowledge',
    intro: 'Everything about everyday farming: soil, crops, seeds, fertilizers, water, pests, harvest and markets.',
    topics: [
      T('weather', '⛅', 'Weather Forecast', 'Weather decides when to sow, irrigate, spray and harvest.', ['Check the 7-day forecast daily in My Farming.', 'Avoid spraying before rain or in strong wind.', 'Harvest in dry weather.', 'IMD gives official warnings; AgroGuide shows rain and heat alerts for your place.'], null),
      T('soil', '🪱', 'Soil Information', 'Soil is the foundation of every crop.', ['Types: red, black, alluvial, laterite and sandy soils each hold water and nutrients differently.', 'Test soil once in 2-3 years and use the Soil Health Card.', 'Add compost, farmyard manure and green manure to build organic matter.', 'Lime for acidic soil, gypsum for sodic soil.'], 'soil-health'),
      T('crops', '🌿', 'Crops', 'Choose crops by season, soil and water.', ['Kharif (June-Oct): paddy, maize, cotton, groundnut, pulses.', 'Rabi (Oct-Mar): wheat, mustard, gram, barley.', 'Zaid (Mar-Jun): watermelon, cucumber, fodder.', 'Intercropping and crop rotation reduce risk and improve soil.'], 'seasonal-planning'),
      T('seeds', '🌱', 'Seeds', 'Good seed is the cheapest input.', ['Use certified seed and read the tag.', 'Do a germination test.', 'Treat seed before sowing.', 'Buy only from authorised dealers and keep the bill.'], 'seed-selection'),
      T('fertilizers', '🧴', 'Fertilizers', 'Feed the crop, not just the soil.', ['N for leaves, P for roots, K for quality.', 'Apply by soil test, in split doses.', 'Mix organic manure with chemical fertilizer.', 'Store safely, away from children.'], 'fertilizers'),
      T('irrigation', '💧', 'Irrigation', 'Right water at the right time.', ['Drip and sprinkler save water.', 'Irrigate in early morning or evening.', 'Give water at critical stages.', 'Use mulching and AWD in paddy.'], 'irrigation'),
      T('pests', '🐛', 'Pest & Diseases', 'Scout, identify, then act.', ['Weekly field scouting.', 'Traps and bio-control first, chemicals last.', 'Photo diagnosis with the AI chatbot.', 'Follow label dose and waiting period.'], 'pest-ipm'),
      T('harvest', '🚜', 'Harvest', 'Timing decides quality.', ['Harvest at maturity in dry weather.', 'Dry grain to 12-14% moisture.', 'Clean and grade.', 'Use clean bags and covered transport.'], 'harvest-market'),
      T('market', '📈', 'Market Prices', 'Know before you sell.', ['Compare nearby mandis.', 'MSP gives a minimum price for notified crops.', 'eNAM (enam.gov.in) allows online selling.', 'Join an FPO to sell in bulk.'], 'harvest-market'),
      T('schemes', '🏛️', 'Government Schemes', 'Benefits and loans for farmers.', ['PM-KISAN income support.', 'Kisan Credit Card for crop loans.', 'PMFBY crop insurance.', 'Open the Loans & Schemes page for steps to apply.'], null)
    ] },
  it: { id: 'it', icon: '💻', title: 'IT in Agriculture', subtitle: 'Smart, efficient and precise farming',
    intro: 'Technology that saves time, water and money: drones, AI, sensors, automation, robotics and satellites.',
    topics: [
      { ...T('drones', '🚁', 'Drones', 'Agricultural drones help farmers in crop monitoring, spraying, mapping, planting and many more tasks with accuracy and efficiency.', ['Spray one acre in about 10 minutes.', 'Image-based crop health maps (NDVI).', 'Follow Drone Rules 2021 and use a trained pilot.', 'Hire through Custom Hiring Centres or Drone Didi SHGs.'], 'drones'), benefits: ['Saves time and labour', 'Reduces cost', 'Precise spraying', 'Improves yield', 'Real-time monitoring'] },
      T('ai', '🧠', 'Artificial Intelligence', 'AI turns data into simple advice.', ['Plant disease detection from a leaf photo.', 'Voice chatbot in your language.', 'Yield and price forecasts.', 'Confirm big decisions with an expert.'], 'ai-agri'),
      T('iot', '📡', 'IoT Sensors', 'Sensors send field data to your phone.', ['Soil moisture, pH and weather sensors.', 'Alerts when soil is dry.', 'Solar powered and low maintenance.', 'Calibrate regularly.'], 'iot-sensors'),
      T('automation', '⚙️', 'Automation', 'Let machines do repeated work.', ['Timer and sensor based irrigation.', 'Mobile pump starter.', 'Solar pumps under PM-KUSUM.', 'Greenhouse climate control.'], 'automation'),
      T('robotics', '🦾', 'Robotics & Machinery', 'Machines reduce drudgery.', ['Rotavator, transplanter, combine harvester.', 'Weeding and harvesting robots.', 'GPS auto-steer tractors.', 'Rent from Custom Hiring Centres, use SMAM subsidy.'], 'machinery-robots'),
      T('satellite', '🛰️', 'Satellite Monitoring', 'See crop health from space.', ['NDVI maps for large areas.', 'Drought and flood detection.', 'IMD weather forecasts.', 'Used for PMFBY insurance assessment.'], 'satellite')
    ] },
  prec: { id: 'prec', icon: '🛡️', title: 'Precautions', subtitle: 'Stay prepared, stay protected',
    intro: 'Safe practices for every stage of the season: planning, cultivation, harvest, storage and disasters.',
    topics: [
      T('seasonal', '📅', 'Seasonal Crop Management', 'Plan with the season.', ['Know Kharif, Rabi and Zaid.', 'Check IMD forecast.', 'Estimate costs and arrange inputs early.', 'Take crop insurance before the last date.'], 'seasonal-planning'),
      T('before', '🌱', 'Before Cultivation', 'Prepare the field and tools.', ['Deep summer ploughing.', 'Soil test and seed treatment.', 'Repair pumps and sprayers.', 'Buy inputs with a bill.'], 'before-cultivation'),
      T('during', '🌾', 'During Cultivation', 'Care for the crop.', ['Control weeds in the first 30-45 days.', 'Scout weekly.', 'Safe spraying with protective gear.', 'Maintain a farm diary.'], 'during-cultivation'),
      T('harvestp', '🌽', 'Harvest Precautions', 'Protect the harvest.', ['Harvest in dry weather.', 'Dry to safe moisture.', 'Separate damaged produce.', 'Use covered transport.'], 'post-harvest'),
      T('postharvest', '🏚️', 'Post-Harvest Management', 'Store without loss.', ['Clean, dry godown.', 'Pallets and hermetic bags.', 'Check rodents and insects.', 'Label bags.'], 'post-harvest'),
      T('seedstorage', '🫙', 'Seed Storage', 'Keep seed viable.', ['Dry seed well.', 'Airtight, labelled containers.', 'Neem leaves or dry ash.', 'Test germination before sowing.'], 'seed-storage'),
      T('disaster', '⛈️', 'Disaster Preparedness', 'Be ready for flood, drought and heat.', ['Follow IMD warnings.', 'Report crop loss within 72 hours under PMFBY.', 'Kisan Call Centre 1800 180 1551; emergency 112.', 'Keep documents waterproof.'], 'disaster-safety'),
      T('safety', '🦺', 'Farm Safety', 'Work safely.', ['Protective gear for spraying.', 'Lock chemicals away from children.', 'Guard machine parts.', 'Snakebite: go to hospital immediately.'], 'disaster-safety')
    ] }
};

exports.schemes = [
  { id: 'pm-kisan', icon: '💰', type: 'scheme', name: 'PM-KISAN', tag: 'Income support', portal: 'https://pmkisan.gov.in',
    summary: 'Income support of Rs 6,000 per year to eligible farmer families, paid in three instalments of Rs 2,000 directly to the bank account.',
    eligibility: ['Farmer family owning cultivable land', 'Aadhaar linked bank account', 'Not an income tax payer or institutional landholder'],
    documents: ['Aadhaar card', 'Land record (patta / khata)', 'Bank passbook', 'Mobile number linked to Aadhaar'],
    steps: ['Open pmkisan.gov.in and click Farmers Corner, then New Farmer Registration', 'Enter Aadhaar number, mobile and state', 'Fill land and bank details and submit', 'Complete eKYC using OTP or at the nearest Common Service Centre', 'Check status using Know Your Status'] },
  { id: 'kcc', icon: '💳', type: 'loan', name: 'Kisan Credit Card (KCC)', tag: 'Crop loan', portal: 'https://www.myscheme.gov.in/schemes/kcc',
    summary: 'Short-term credit for seed, fertilizer and other farm needs at concessional interest, with interest subvention for timely repayment. Limits and rates are set by RBI and banks, so confirm the current terms with your bank.',
    eligibility: ['Farmers, tenant farmers, sharecroppers and self help groups', 'Also available for animal husbandry and fisheries'],
    documents: ['Application form from the bank', 'Aadhaar and PAN', 'Land records or tenancy proof', 'Passport size photographs', 'Bank account details'],
    steps: ['Visit your nearest bank branch or cooperative bank', 'Ask for the KCC application form (or apply on the bank website)', 'Submit documents and land details', 'Bank verifies and sanctions the credit limit', 'Receive the card and use it for inputs; repay on time to get interest benefit'] },
  { id: 'pmfby', icon: '☔', type: 'scheme', name: 'PM Fasal Bima Yojana (PMFBY)', tag: 'Crop insurance', portal: 'https://pmfby.gov.in',
    summary: 'Crop insurance against loss from flood, drought, pests and other natural causes. Farmers pay a low premium: 2 percent for Kharif, 1.5 percent for Rabi and 5 percent for commercial and horticultural crops.',
    eligibility: ['All farmers growing notified crops in notified areas', 'Loanee farmers are covered through their bank'],
    documents: ['Aadhaar', 'Land record or sowing certificate', 'Bank passbook', 'Mobile number'],
    steps: ['Enrol before the cut-off date through your bank, CSC or pmfby.gov.in', 'Pay the farmer share of premium', 'If crop is damaged report within 72 hours using the Crop Insurance app, 14447 helpline or the nearest bank/agriculture office', 'Surveyors assess loss and claim is paid to the bank account'] },
  { id: 'soil-card', icon: '🧪', type: 'scheme', name: 'Soil Health Card', tag: 'Free soil testing', portal: 'https://soilhealth.dac.gov.in',
    summary: 'Free soil testing and a card showing nutrient status with crop-wise fertilizer recommendation.',
    eligibility: ['Any farmer'], documents: ['Aadhaar or farmer ID', 'Land survey number'],
    steps: ['Visit soilhealth.dac.gov.in or your block agriculture office', 'Register and give your land details', 'Soil sample is collected from your field', 'Download or collect your Soil Health Card'] },
  { id: 'kusum', icon: '☀️', type: 'scheme', name: 'PM-KUSUM Solar Pumps', tag: 'Subsidy', portal: 'https://pmkusum.mnre.gov.in',
    summary: 'Subsidy for standalone solar pumps and solarisation of existing grid pumps so farmers cut diesel and electricity costs.',
    eligibility: ['Individual farmers, groups, FPOs, water user associations'], documents: ['Aadhaar', 'Land record', 'Bank passbook', 'Electricity connection details if applicable'],
    steps: ['Check the state nodal agency on pmkusum.mnre.gov.in', 'Apply on the state portal', 'Pay farmer share after approval', 'Vendor installs the pump'] },
  { id: 'agri-infra', icon: '🏗️', type: 'loan', name: 'Agriculture Infrastructure Fund', tag: 'Loan', portal: 'https://agriinfra.dac.gov.in',
    summary: 'Medium to long term loans up to Rs 2 crore with interest subvention for storage, cold chain, processing and other post-harvest infrastructure.',
    eligibility: ['Farmers, FPOs, SHGs, agri-entrepreneurs'], documents: ['Aadhaar and PAN', 'Project report', 'Land documents', 'Bank details'],
    steps: ['Register on agriinfra.dac.gov.in', 'Prepare a simple project report', 'Apply to a participating bank', 'Loan sanctioned with interest subvention'] },
  { id: 'pmksy', icon: '🚿', type: 'scheme', name: 'PMKSY - Per Drop More Crop', tag: 'Micro irrigation subsidy', portal: 'https://pmksy.gov.in',
    summary: 'Subsidy for drip and sprinkler irrigation to save water and raise yield.',
    eligibility: ['Farmers with own or leased land with water source'], documents: ['Aadhaar', 'Land record', 'Bank passbook', 'Quotation from approved supplier'],
    steps: ['Contact the district horticulture or agriculture office, or the state micro-irrigation portal', 'Apply with land details', 'Get approval and install through an approved vendor', 'Subsidy is credited as per state norms'] },
  { id: 'enam', icon: '🛒', type: 'scheme', name: 'eNAM Online Market', tag: 'Sell online', portal: 'https://enam.gov.in',
    summary: 'Online trading platform linking mandis across India so farmers can get better price transparency.',
    eligibility: ['Any farmer with produce in a connected mandi'], documents: ['Aadhaar', 'Bank passbook', 'Mobile number'],
    steps: ['Register as a farmer on enam.gov.in or at your eNAM mandi', 'Bring produce for assaying and lot creation', 'Online bidding takes place', 'Payment goes directly to your bank account'] }
];
exports.experts = [
  { name: 'Dr. Meena Rajan', email: 'expert1@agroguide.in', speciality: 'Soil, crops and nutrition', languages: ['en', 'ta'] },
  { name: 'Mr. Suresh Patil', email: 'expert2@agroguide.in', speciality: 'Drones, IoT and smart farming', languages: ['en', 'hi', 'mr'] }
];
