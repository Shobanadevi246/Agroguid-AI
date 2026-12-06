// Learning videos. Each video = narrated lesson (slides) + optional real video sources + 10 MCQs.
// To attach a real video per language, fill `sources` e.g. { en: {type:'youtube', id:'XXXX'}, ta: {type:'mp4', url:'/videos/soil_ta.mp4'} }
// If no source exists for the farmer's language, the player runs the narrated lesson in that language (always available).
// Question format: [question, [A,B,C,D], correctIndex]
const V = (id, category, icon, title, summary, slides, qs) => ({
  id, category, icon, title, summary, sources: {},
  slides: slides.map(([t, x]) => ({ title: t, text: x })),
  questions: qs.map(([q, o, c], i) => ({ id: `${id}-q${i + 1}`, q, options: o, correct: c }))
});

const videos = [
// ------------------------------------------------ NORMAL AGRICULTURE
V('soil-health', 'agri', '🌱', 'Soil Health and Soil Testing', 'Know your soil, feed it right and keep it alive.', [
  ['Why soil matters', 'Healthy soil gives strong roots, good water holding and high yield. Soil is a living thing: it has billions of tiny organisms that help plants grow.'],
  ['Soil testing', 'Take soil samples from about 15 cm depth from 8 to 10 spots in the field, mix them, and send about half a kilo to the soil testing lab. Test at least once in two to three years.'],
  ['Soil Health Card', 'The Government Soil Health Card tells you the nutrient status and gives a fertilizer recommendation for your field. It is free for farmers.'],
  ['Improving soil', 'Add compost or farmyard manure, grow green manure crops, rotate with pulses, and use mulch. Lime corrects acidic soil. Avoid using only chemical fertilizer for many years.'],
  ['Remember', 'Test first, then feed. Organic matter is the bank account of the soil.']
], [
  ['What is the best way to know the nutrients in your soil?', ['Soil test in a lab', 'Look at soil colour only', 'Ask a neighbour', 'Guess from last year'], 0],
  ['What does a Soil Health Card give you?', ['Loan amount', 'Nutrient status and fertilizer advice', 'Weather forecast', 'Seed price'], 1],
  ['A soil with pH below 7 is:', ['Alkaline', 'Neutral', 'Acidic', 'Salty'], 2],
  ['Which of these improves soil organic matter?', ['Compost or farmyard manure', 'Burning crop residue', 'Leaving soil bare', 'More urea only'], 0],
  ['Growing pulses in rotation helps because they:', ['Use more water', 'Fix nitrogen in soil', 'Kill earthworms', 'Increase salt'], 1],
  ['For field crops, soil samples are usually taken from about:', ['1 cm depth', '15 cm depth', '2 metre depth', 'Only the surface dust'], 1],
  ['Which material is used to correct acidic soil?', ['Lime', 'Sugar', 'Salt', 'Sand only'], 0],
  ['Mulching helps the soil by:', ['Conserving moisture', 'Increasing weeds', 'Removing nutrients', 'Hardening the soil'], 0],
  ['Using only chemical fertilizer for many years can:', ['Always increase life in soil', 'Harden soil and reduce soil life', 'Make soil sweet', 'Reduce need for water to zero'], 1],
  ['How often should you test your soil at minimum?', ['Never', 'Once in 2 to 3 years', 'Once in 20 years', 'Only after crop failure'], 1]
]),
V('seed-selection', 'agri', '🌾', 'Seed Selection and Treatment', 'Choose the right seed and protect it before sowing.', [
  ['Good seed, good crop', 'Seed quality decides up to a fifth of your yield. Use certified seed of a variety suited to your season, soil and rainfall.'],
  ['Reading the seed tag', 'A certified seed packet shows variety name, lot number, germination percentage and purity. Always take a bill from an authorised dealer.'],
  ['Germination test', 'Put 100 seeds on wet cloth for a few days and count how many sprout. If 90 sprout, germination is 90 percent. Higher is better.'],
  ['Seed treatment', 'Treat seed before sowing to protect from seed-borne diseases. For pulses, Rhizobium culture helps nitrogen fixation.'],
  ['Hybrid seeds', 'Hybrid seed gives high yield but you must buy fresh seed every season. Seed saved from a hybrid crop will not give the same yield.']
], [
  ['Which seed is the best choice for a farmer?', ['Certified seed', 'Unlabelled loose seed', 'Seed from rotten grain', 'Any cheap seed'], 0],
  ['A seed tag shows all EXCEPT:', ['Variety name', 'Germination percentage', 'Lot number', 'Tomorrow\'s rainfall'], 3],
  ['A germination test of 100 seeds with 90 sprouts means germination is:', ['9 percent', '90 percent', '10 percent', '100 percent'], 1],
  ['Why do we treat seed before sowing?', ['To protect from seed-borne diseases', 'To make it heavier', 'To change its variety', 'To stop germination'], 0],
  ['Rhizobium culture is used for:', ['Paddy only', 'Pulse crops to fix nitrogen', 'Killing weeds', 'Cooling the soil'], 1],
  ['Seed saved from a hybrid crop:', ['Gives the same high yield', 'May not give the same yield', 'Is always better', 'Never germinates'], 1],
  ['Choose a variety that suits your:', ['Local climate, soil and season', 'Neighbour\'s mood', 'Shop colour', 'Phone model'], 0],
  ['A very high seed rate causes:', ['Overcrowding and more disease', 'Less competition', 'Automatic high yield', 'No weeds'], 0],
  ['Where should you buy seed?', ['Authorised dealer with a bill', 'Roadside stranger', 'Anywhere without bill', 'Online without details'], 0],
  ['Which seed will give better stand in the field?', ['90 percent germination', '40 percent germination', '10 percent germination', 'Not tested seed'], 0]
]),
V('irrigation', 'agri', '💧', 'Smart Irrigation and Water Saving', 'Give the right water at the right time.', [
  ['Every drop counts', 'Water is the most limited input. Giving water at the right time and in the right quantity raises yield and saves electricity.'],
  ['Methods', 'Flood irrigation wastes water. Sprinklers suit light soils and uneven land. Drip irrigation gives water drop by drop at the root zone and can save a large share of water.'],
  ['Critical stages', 'Crops need water most at critical stages such as flowering and grain filling. Water stress then reduces yield most.'],
  ['Paddy and water', 'In paddy, alternate wetting and drying saves water without cutting yield. Avoid keeping the field flooded all the time.'],
  ['Care of drip system', 'Clean filters regularly, check emitters for blockage and repair leaks. Use mulch to reduce evaporation. Government scheme Per Drop More Crop supports micro irrigation.']
], [
  ['Drip irrigation delivers water:', ['Over the whole field surface', 'Drop by drop near the roots', 'Only to leaves', 'Only at night to the road'], 1],
  ['Best time to irrigate in hot weather:', ['Noon', 'Early morning or evening', 'Never', 'Only at 2 pm'], 1],
  ['Over-irrigation can cause:', ['Waterlogging and root rot', 'Better roots always', 'Less disease', 'More oxygen'], 0],
  ['Alternate wetting and drying is used in:', ['Paddy', 'Only coconut', 'Only tomato', 'Only wheat'], 0],
  ['Fertigation means:', ['Giving fertilizer through irrigation water', 'Selling fertilizer', 'Burning fertilizer', 'Digging a well'], 0],
  ['What reduces evaporation from soil?', ['Mulching', 'Ploughing at noon', 'Bare soil', 'Flooding'], 0],
  ['The scheme slogan "Per Drop More Crop" supports:', ['Micro irrigation', 'Tractor loans only', 'Seed export', 'Road building'], 0],
  ['Water stress hurts yield most at:', ['Critical stages like flowering', 'Harvest day only', 'After sale', 'Never'], 0],
  ['To keep a drip system working you should:', ['Clean filters regularly', 'Never check it', 'Remove all emitters', 'Add sand into pipes'], 0],
  ['Sprinklers are best suited for:', ['Light soils and uneven land', 'Only flooded paddy', 'Only greenhouse roofs', 'Only rocky mountains'], 0]
]),
V('fertilizers', 'agri', '🧪', 'Right Use of Fertilizers and Manure', 'Balanced nutrition for healthy, profitable crops.', [
  ['Nutrients', 'Plants need nitrogen, phosphorus and potassium, called N, P and K, in large amounts. Nitrogen gives green growth, phosphorus helps roots and flowering, potassium improves quality and strength.'],
  ['Apply by soil test', 'Use the Soil Health Card or a soil test to decide the dose. Do not apply more than needed: extra nitrogen attracts pests and makes plants fall.'],
  ['Split doses', 'Apply urea in split doses at the right crop stage instead of all at once, to reduce loss. Neem-coated urea releases nitrogen slowly.'],
  ['Organic sources', 'Farmyard manure, vermicompost and green manure like dhaincha feed the soil and improve structure. Mix organic and chemical sources for the best result.'],
  ['Safe handling', 'Wear gloves and mask, store fertilizer dry and away from children, and wash hands after use.']
], [
  ['NPK stands for:', ['Nitrogen, Phosphorus, Potassium', 'Neem, Paddy, Kisan', 'Nitrate, Pesticide, Kitchen', 'None of these'], 0],
  ['Which nutrient mainly gives green leafy growth?', ['Nitrogen', 'Iron only', 'Salt', 'Sand'], 0],
  ['Phosphorus mainly helps:', ['Root growth and flowering', 'Only leaf colour fade', 'Killing weeds', 'Making soil acidic'], 0],
  ['How should the fertilizer dose be decided?', ['By soil test', 'By guessing', 'By shop advice only', 'Apply maximum always'], 0],
  ['Too much nitrogen can:', ['Attract pests and cause lodging', 'Make crop pest proof', 'Increase salt-free soil', 'Reduce all diseases'], 0],
  ['Why is urea applied in split doses?', ['To reduce loss and match crop need', 'To waste time', 'To make it costly', 'No reason'], 0],
  ['Vermicompost is made with the help of:', ['Earthworms', 'Plastic', 'Petrol', 'Stones'], 0],
  ['Dhaincha (Sesbania) is used as:', ['Green manure', 'Pesticide poison', 'Irrigation pipe', 'Tractor fuel'], 0],
  ['Neem-coated urea:', ['Releases nitrogen slowly', 'Is poisonous to plants', 'Has no nitrogen', 'Is a seed'], 0],
  ['While handling chemical fertilizer you should:', ['Wear gloves and mask', 'Eat while working', 'Let children play nearby', 'Store near food'], 0]
]),
V('pest-ipm', 'agri', '🐛', 'Pest and Disease Management (IPM)', 'Protect the crop with less chemical and lower cost.', [
  ['What is IPM', 'Integrated Pest Management combines field scouting, traps, bio-control and need-based spraying. It reduces cost and protects friendly insects.'],
  ['Scout your field', 'Walk the field every week and look under leaves. Act when pests cross the economic threshold, not at the first insect.'],
  ['Traps and friends', 'Yellow sticky traps catch whiteflies and aphids. Pheromone traps monitor moths. Ladybird beetles and spiders are friends that eat pests.'],
  ['Bio-pesticides', 'Neem-based sprays and Trichoderma are safe options. Remove and destroy badly infected plants.'],
  ['Safe spraying', 'Use only the label dose. Spray in the calm morning or evening and not against the wind. Wear a mask, gloves and full clothing, and obey the waiting period before harvest.']
], [
  ['IPM stands for:', ['Integrated Pest Management', 'Indian Paddy Market', 'Instant Plant Medicine', 'Irrigation Pump Machine'], 0],
  ['What is the first step in pest control?', ['Regular field scouting', 'Spraying every day', 'Ignoring the crop', 'Mixing many chemicals'], 0],
  ['Yellow sticky traps mostly catch:', ['Whiteflies and aphids', 'Cows', 'Birds', 'Earthworms'], 0],
  ['Pheromone traps are used to:', ['Monitor and catch moths', 'Irrigate', 'Fertilize', 'Plough'], 0],
  ['A friendly insect that eats aphids is the:', ['Ladybird beetle', 'Locust', 'Armyworm', 'Termite'], 0],
  ['A neem-based spray is a:', ['Bio-pesticide', 'Chemical fertilizer', 'Seed', 'Machine'], 0],
  ['Pesticide dose should follow:', ['The label instructions', 'Double dose for safety', 'Neighbour\'s guess', 'Random mixing'], 0],
  ['The best time to spray is:', ['Calm morning or evening', 'Hot noon in strong wind', 'During heavy rain', 'At midnight in storm'], 0],
  ['Crop rotation helps pest control because it:', ['Breaks the pest life cycle', 'Feeds the pest', 'Adds pests', 'Stops sunlight'], 0],
  ['Waiting period after the last spray before harvest is called:', ['Pre-harvest interval', 'Market interval', 'Sowing gap', 'Loan period'], 0]
]),
V('harvest-market', 'agri', '🚜', 'Harvest, Grading and Better Prices', 'Harvest on time and sell smartly.', [
  ['Harvest at maturity', 'Harvesting too early or too late reduces quality and price. Follow the maturity signs of your crop and harvest in dry weather.'],
  ['Drying and cleaning', 'Dry grains to about 12 to 14 percent moisture before storage. Clean and grade the produce, because graded produce fetches a better price.'],
  ['Storage and transport', 'Use clean, dry bags and covered transport. Perishable produce like vegetables needs shade and, if possible, cold storage.'],
  ['Selling smartly', 'Compare prices in nearby mandis. Government MSP is the minimum support price for notified crops. The eNAM portal lets you sell online to many markets.'],
  ['Join together', 'Farmer Producer Organisations help you sell in bulk and bargain better. Always keep bills and weighing receipts.']
], [
  ['Harvesting at the right maturity gives:', ['Better quality and price', 'Always less yield', 'No benefit', 'Pest attack'], 0],
  ['Grains are safely stored at about:', ['12 to 14 percent moisture', '30 percent moisture', '50 percent moisture', 'Wet condition'], 0],
  ['Why do we grade produce?', ['Graded produce fetches a better price', 'To waste time', 'To reduce weight', 'No reason'], 0],
  ['MSP means:', ['Minimum Support Price', 'Maximum Seed Price', 'Market Sales Permit', 'Machine Service Plan'], 0],
  ['eNAM is:', ['An online national agriculture market', 'A tractor brand', 'A pesticide', 'A seed variety'], 0],
  ['FPO stands for:', ['Farmer Producer Organisation', 'Fertilizer Price Office', 'Field Planting Order', 'Fruit Packing Oven'], 0],
  ['Vegetables and fruits should be kept:', ['In shade or cold storage', 'In hot sun', 'In rain', 'On the road'], 0],
  ['Before selling you should:', ['Compare prices in nearby markets', 'Sell to the first buyer always', 'Hide your bill', 'Skip weighing'], 0],
  ['You should always keep:', ['Bills and weighing receipts', 'Nothing', 'Only a phone number', 'Only photos of sky'], 0],
  ['Harvest should preferably be done in:', ['Dry weather', 'Heavy rain', 'Flood', 'Storm'], 0]
]),
// ------------------------------------------------ IT IN AGRICULTURE
V('drones', 'it', '🚁', 'Drones in Agriculture', 'Spraying, mapping and monitoring from the sky.', [
  ['What drones do', 'Agricultural drones spray pesticide and nutrients, map fields and monitor crop health. They cover large areas quickly and save water, time and labour.'],
  ['Precise spraying', 'A drone can spray one acre in about ten minutes with a fine mist, reducing chemical exposure to the farmer.'],
  ['Crop health images', 'Drone cameras take images that show plant stress before it is visible to the eye. An index called NDVI shows green, healthy plants versus stressed areas.'],
  ['Rules and safety', 'In India drones must follow the Drone Rules 2021 of DGCA. Use a trained remote pilot, avoid no-fly zones near airports, and do not fly in strong wind or rain.'],
  ['Getting access', 'You can hire drone services from Custom Hiring Centres and Drone Didi self help groups instead of buying one.']
], [
  ['Agricultural drones are mainly used for:', ['Spraying and crop monitoring', 'Carrying people', 'Making milk', 'Digging wells'], 0],
  ['A big benefit of drone spraying is:', ['Saves water, time and labour', 'Uses more labour', 'Needs more water', 'Costs more chemical'], 0],
  ['NDVI shows:', ['Plant health', 'Soil price', 'Bank balance', 'Seed colour'], 0],
  ['Drone flying in India follows:', ['Drone Rules 2021', 'No rules', 'Only village custom', 'School rules'], 0],
  ['You should NOT fly a drone:', ['Near airports or in strong wind', 'In a clear calm field', 'With a trained pilot', 'With proper permission'], 0],
  ['A cheaper way to use a drone is to:', ['Hire drone service', 'Borrow without permission', 'Fly anywhere', 'Skip training'], 0],
  ['Drone images can show crop stress:', ['Before it is visible to eye', 'Only after the plant dies', 'Never', 'Only at night'], 0],
  ['Drone spraying reduces:', ['Farmer exposure to chemicals', 'Sunlight', 'Soil', 'Rain'], 0],
  ['Drone batteries should be:', ['Charged as per the manual', 'Charged in water', 'Never charged', 'Heated on a fire'], 0],
  ['Besides spraying, drones are also used for:', ['Field mapping', 'Cooking', 'Printing', 'Weaving'], 0]
]),
V('ai-agri', 'it', '🤖', 'Artificial Intelligence for Farmers', 'Photo diagnosis, voice advice and smart predictions.', [
  ['What is AI', 'Artificial Intelligence learns from large data to give advice. For farmers it can identify plant disease from a leaf photo, forecast price and yield, and answer questions by voice.'],
  ['Taking a good photo', 'For disease detection take a clear photo of one affected leaf in daylight, close up and in focus. Include a photo of the whole plant too.'],
  ['Voice chatbot', 'You can ask in your own language by speaking or typing. The AI replies in text and audio.'],
  ['Use with care', 'AI advice can be wrong. For big decisions, such as heavy spraying, confirm with your agriculture officer or expert.'],
  ['Protect yourself', 'Never share OTP, bank PIN or passwords with any app or chatbot.']
], [
  ['AI can help farmers by:', ['Identifying disease from a leaf photo', 'Making rain', 'Changing soil into gold', 'Stopping the sun'], 0],
  ['A good photo for disease detection is:', ['Clear, close and in daylight', 'Blurry and dark', 'Far away', 'Of the sky'], 0],
  ['A voice chatbot lets you:', ['Ask by speaking in your language', 'Only type English', 'Only call by phone line', 'Nothing'], 0],
  ['For major decisions based on AI advice you should:', ['Confirm with an agriculture expert', 'Never ask anyone', 'Ignore your field', 'Do the opposite'], 0],
  ['Which should you NEVER share with an app?', ['OTP and bank PIN', 'Crop name', 'Village name', 'Leaf photo'], 0],
  ['AI learns from:', ['Large amounts of data', 'Magic', 'Luck', 'Weather only'], 0],
  ['AI can forecast:', ['Prices and yield', 'Your birthday', 'Lottery', 'Nothing'], 0],
  ['Is AI advice always 100 percent correct?', ['No, it can be wrong', 'Yes, always', 'Only on Sundays', 'Only in English'], 0],
  ['Including a whole-plant photo helps because:', ['It gives more context for diagnosis', 'It confuses AI', 'It is required by law', 'It reduces yield'], 0],
  ['AI can help decide:', ['Irrigation timing', 'Marriage date', 'Bus number', 'Movie'], 0]
]),
V('iot-sensors', 'it', '📡', 'IoT Sensors and Smart Farm Monitoring', 'Let the field talk to your phone.', [
  ['What is IoT', 'IoT means Internet of Things: small devices connected through the network that send data to your phone.'],
  ['Common sensors', 'Soil moisture sensors tell how much water is in the soil. pH sensors measure acidity. A weather station measures rainfall, temperature, humidity and wind.'],
  ['Benefits', 'Sensors help you water only when needed, avoid over-irrigation and get alerts such as SMS when moisture is low.'],
  ['Installation', 'Place the moisture sensor at root depth, protect it from water, rodents and direct damage, and power remote devices with solar panels.'],
  ['Maintenance', 'Calibrate sensors regularly and clean them. Wrong readings give wrong decisions.']
], [
  ['IoT stands for:', ['Internet of Things', 'Indian Office Training', 'Input of Tractor', 'Irrigation of Tanks'], 0],
  ['A soil moisture sensor measures:', ['Water in soil', 'Seed colour', 'Price', 'Wind direction'], 0],
  ['A pH sensor measures:', ['Acidity or alkalinity', 'Rainfall', 'Distance', 'Weight'], 0],
  ['A weather station measures:', ['Rain, temperature, humidity and wind', 'Only bank interest', 'Seed rate', 'Tractor speed'], 0],
  ['Sensors help to:', ['Avoid over-irrigation', 'Waste water', 'Spoil crop', 'Raise price of seed'], 0],
  ['Remote sensors are often powered by:', ['Solar panels', 'Candles', 'Wood fire', 'Wind chimes'], 0],
  ['A moisture sensor should be placed:', ['At root depth', 'On a rooftop', 'In the sky', 'Far from the field'], 0],
  ['Sensors should be:', ['Calibrated and cleaned regularly', 'Never checked', 'Painted black', 'Buried deep forever'], 0],
  ['An alert when soil is dry can come as:', ['SMS or app notification', 'A letter after a month', 'Nothing', 'Fire'], 0],
  ['IoT devices send data through:', ['Wi-Fi, mobile network or LoRa', 'Only cables to the moon', 'Smoke', 'Paper'], 0]
]),
V('automation', 'it', '⚙️', 'Farm Automation and Solar Pumps', 'Automatic irrigation, mobile pump control and solar power.', [
  ['Why automate', 'Automation saves labour, water and electricity and lets you irrigate on time even when you are away.'],
  ['Automatic controllers', 'Timer or sensor based controllers switch pumps and valves on and off. A mobile pump starter lets you start or stop the pump from your phone.'],
  ['Solar pumps', 'Solar pumps cut electricity cost. The PM-KUSUM scheme supports solar pumps for farmers.'],
  ['Greenhouse and seeders', 'Greenhouse automation controls temperature and humidity. Precision seeders place seed at uniform depth and spacing.'],
  ['Stay safe', 'Always keep a manual override, use proper earthing, and service equipment on schedule.']
], [
  ['Farm automation helps to save:', ['Labour, water and electricity', 'Only noise', 'Only paper', 'Nothing'], 0],
  ['A mobile pump starter lets you:', ['Start or stop the pump from phone', 'Drive the tractor to town', 'Buy seed', 'Make rain'], 0],
  ['PM-KUSUM supports:', ['Solar pumps', 'Cinema', 'Cars', 'Mobiles'], 0],
  ['Solar pumps reduce:', ['Electricity cost', 'Crop yield', 'Water table', 'Sunlight'], 0],
  ['Precision seeders place seed:', ['At uniform depth and spacing', 'Randomly on road', 'Only on bunds', 'In water tank'], 0],
  ['Always keep in an automatic system:', ['A manual override', 'No backup', 'Loose wires', 'Wet sockets'], 0],
  ['Greenhouse automation controls:', ['Temperature and humidity', 'Moon phase', 'Bus timing', 'Seed price'], 0],
  ['Electrical safety needs proper:', ['Earthing', 'Wet hands', 'Bare wires', 'Loose plugs'], 0],
  ['An automatic controller switches pumps using:', ['Timer or sensor', 'Luck', 'Rain song', 'Coin toss'], 0],
  ['Regular servicing of equipment:', ['Prevents breakdown', 'Wastes money always', 'Is illegal', 'Is not needed'], 0]
]),
V('machinery-robots', 'it', '🦾', 'Smart Machinery and Farm Robots', 'Modern machines that reduce drudgery and cost.', [
  ['Machines on the farm', 'Rotavators prepare seedbeds, transplanters plant paddy seedlings and combine harvesters cut and thresh grain in one pass.'],
  ['Rent, do not buy', 'Custom Hiring Centres rent machines per hour or acre. Government schemes like SMAM give subsidy on farm machinery.'],
  ['GPS and robots', 'GPS auto-steer tractors reduce overlap and save fuel. Weeding robots reduce herbicide, and harvesting robots pick fruit gently.'],
  ['Operate safely', 'Keep the PTO shaft guarded, never wear loose clothing near moving parts, and let only trained persons operate machines.'],
  ['Maintenance', 'Regular servicing saves fuel and avoids breakdown in the peak season.']
], [
  ['A combine harvester:', ['Cuts and threshes grain', 'Sprays seed', 'Makes rain', 'Sows seed only'], 0],
  ['A rotavator is used to:', ['Prepare the seedbed', 'Harvest rice', 'Store grain', 'Spray water'], 0],
  ['A transplanter plants:', ['Paddy seedlings', 'Cars', 'Stones', 'Bricks'], 0],
  ['A Custom Hiring Centre:', ['Rents farm machines', 'Sells only cloth', 'Builds roads', 'Makes news'], 0],
  ['GPS auto-steer reduces:', ['Overlap and fuel use', 'Crop yield', 'Seed quality', 'Soil pH'], 0],
  ['Weeding robots help reduce:', ['Herbicide use', 'Sunlight', 'Seed', 'Rain'], 0],
  ['Near moving parts you should NOT wear:', ['Loose clothing', 'Tight clothing', 'Safety shoes', 'Helmet'], 0],
  ['The PTO shaft should be:', ['Guarded', 'Left open', 'Wrapped in cloth', 'Hot'], 0],
  ['Who should operate machines?', ['Trained persons', 'Small children', 'Anyone drunk', 'Anyone untrained'], 0],
  ['Regular servicing of machines helps to:', ['Save fuel and avoid breakdown', 'Increase accidents', 'Waste seed', 'Stop harvest'], 0]
]),
V('satellite', 'it', '🛰️', 'Satellite, GPS and Weather Services', 'See your farm from space and plan with forecasts.', [
  ['Eyes in the sky', 'Satellites photograph large areas regularly. They show crop health, drought and flood, and help governments estimate crop area.'],
  ['NDVI', 'A high NDVI value means healthy green vegetation. Low values show stress or bare soil. Clouds can block normal satellite images.'],
  ['GPS and maps', 'GPS gives your exact location. Apps can mark your farm boundary and guide machines. India also has its own system called NavIC.'],
  ['Weather forecasts', 'The India Meteorological Department, IMD, issues official forecasts and warnings. Use them to plan sowing, spraying and harvest.'],
  ['Insurance', 'Crop insurance under PMFBY also uses remote sensing to assess crop loss.']
], [
  ['Satellites help farmers by showing:', ['Crop health over large areas', 'Bank balance', 'Seed price', 'Neighbour\'s plan'], 0],
  ['A high NDVI value means:', ['Healthy green vegetation', 'Bare soil', 'Dead crop', 'Water only'], 0],
  ['GPS stands for:', ['Global Positioning System', 'General Plant Service', 'Grain Price Sheet', 'Green Pump System'], 0],
  ['Official weather forecasts in India come from:', ['IMD', 'A shop', 'A rumour', 'A seed company'], 0],
  ['What can block normal satellite images?', ['Clouds', 'Birds only', 'Crops', 'Roads'], 0],
  ['Satellite data can help detect:', ['Drought and flood', 'Phone balance', 'Salary', 'Fashion'], 0],
  ['India\'s own navigation system is:', ['NavIC', 'NetFlix', 'NanoCar', 'NoteBook'], 0],
  ['Weather forecasts help plan:', ['Sowing, spraying and harvest', 'Only festivals', 'Only travel to cinema', 'Nothing'], 0],
  ['PMFBY uses remote sensing to:', ['Assess crop loss', 'Sell seed', 'Build roads', 'Print notes'], 0],
  ['A farm boundary can be marked using:', ['GPS on a mobile app', 'A dream', 'Radio', 'Newspaper'], 0]
]),
// ------------------------------------------------ PRECAUTIONS
V('seasonal-planning', 'prec', '📅', 'Seasonal Crop Planning', 'Plan the season before the first drop of rain.', [
  ['Know the seasons', 'Kharif crops are sown with the monsoon in June to July. Rabi crops are sown in October to November and harvested in March to April. Zaid is the short summer season.'],
  ['Check forecasts', 'Check the IMD monsoon forecast and water availability before choosing the crop and variety.'],
  ['Budget', 'Estimate the cost of seed, fertilizer, labour and water before starting, and arrange inputs early.'],
  ['Reduce risk', 'Grow more than one crop, keep a crop calendar, and enrol for crop insurance before the last date.'],
  ['Keep records', 'Write down sowing date, inputs and cost. Records help you plan better next season.']
], [
  ['Kharif crops are sown with:', ['The monsoon', 'Winter frost', 'No water', 'Snow'], 0],
  ['Rabi crops are sown mainly in:', ['October to November', 'June to July', 'April only', 'August only'], 0],
  ['Zaid refers to:', ['The short summer season', 'Winter', 'Monsoon', 'Autumn'], 0],
  ['Before choosing a crop check:', ['Rainfall forecast and water availability', 'Only TV serial', 'Only price of bags', 'Nothing'], 0],
  ['Crop insurance should be taken:', ['Before the last date', 'After the crop is lost', 'Never', 'After harvest'], 0],
  ['Growing more than one crop helps:', ['Reduce risk', 'Increase risk', 'Stop income', 'Waste land'], 0],
  ['A crop calendar helps you:', ['Plan activities on time', 'Make rain', 'Fly', 'Avoid water'], 0],
  ['Estimating cost before the season is:', ['Good planning', 'A waste', 'Illegal', 'Harmful'], 0],
  ['Arranging seed and fertilizer early:', ['Avoids shortage and delay', 'Causes loss always', 'Is not allowed', 'Reduces yield'], 0],
  ['Keeping records helps to:', ['Plan better next season', 'Hide profit', 'Waste time', 'Stop farming'], 0]
]),
V('before-cultivation', 'prec', '🧰', 'Precautions Before Cultivation', 'Good preparation prevents most problems.', [
  ['Field preparation', 'Deep summer ploughing exposes pest eggs and weed roots to the sun and kills them. Level the field so that water spreads evenly.'],
  ['Test and treat', 'Test the soil and treat the seed before sowing.'],
  ['Check equipment', 'Repair the pump, pipes and sprayers before the season. Make drainage channels to avoid waterlogging.'],
  ['Clean surroundings', 'Clean the bunds and remove weeds that harbour pests.'],
  ['Buy safely', 'Buy seed and chemicals only from authorised shops and keep the bill.']
], [
  ['Deep summer ploughing helps to:', ['Expose and kill pests and weeds', 'Waste fuel only', 'Grow weeds', 'Dry the well'], 0],
  ['Levelling the field gives:', ['Even water distribution', 'Uneven water', 'More pests', 'Less yield'], 0],
  ['Before sowing you should:', ['Test soil and treat seed', 'Skip all steps', 'Burn the seed', 'Sell the field'], 0],
  ['Pumps and sprayers should be:', ['Repaired before the season', 'Ignored', 'Sold', 'Buried'], 0],
  ['Drainage channels prevent:', ['Waterlogging', 'Sunlight', 'Fertility', 'Germination'], 0],
  ['Weeds on bunds can:', ['Harbour pests', 'Cure disease', 'Make fertilizer', 'Stop wind'], 0],
  ['You should buy chemicals from:', ['Authorised shops with bill', 'Unknown seller', 'Roadside', 'Anywhere cheap'], 0],
  ['A bill is useful because it:', ['Is proof in case of complaint', 'Is useless', 'Increases price', 'Spoils seed'], 0],
  ['Cleaning bunds is done to:', ['Remove pest hosts', 'Grow more weeds', 'Make mud', 'Block water'], 0],
  ['Preparation before the season:', ['Prevents many problems', 'Is not needed', 'Causes loss', 'Is illegal'], 0]
]),
V('during-cultivation', 'prec', '🌿', 'Precautions During Cultivation', 'Look after the crop safely and on time.', [
  ['Weeds', 'The first thirty to forty-five days are the critical period for weed control. Weeds steal water, light and nutrients.'],
  ['Weekly scouting', 'Inspect the field every week for pests and disease. Remove and destroy diseased plants early.'],
  ['Inputs', 'Apply fertilizer in split doses and irrigate at critical stages. Never mix chemicals without expert advice.'],
  ['Spray safety', 'Wear mask, gloves and full clothing. Do not spray against the wind. Respect the waiting period before harvest.'],
  ['Records', 'Write every activity in your farm diary: date, input, quantity and cost.']
], [
  ['The critical period for weed control is the first:', ['30 to 45 days', 'One day only', 'Last day', 'Year after harvest'], 0],
  ['Weeds compete with the crop for:', ['Water, light and nutrients', 'Nothing', 'Only noise', 'Only air'], 0],
  ['How often should you scout the field?', ['Every week', 'Once in a year', 'Never', 'After harvest only'], 0],
  ['Diseased plants should be:', ['Removed and destroyed', 'Left to spread', 'Eaten raw', 'Planted again'], 0],
  ['Fertilizer is best given:', ['In split doses', 'All at once always', 'Never', 'On the road'], 0],
  ['Spraying should NOT be done:', ['Against the wind', 'With the wind behind you', 'In calm morning', 'With mask on'], 0],
  ['PHI means the waiting period:', ['Between last spray and harvest', 'Between seed and shop', 'Between rain and sun', 'Between loan and bank'], 0],
  ['Mixing different chemicals randomly is:', ['Dangerous without advice', 'Always good', 'Required', 'Free'], 0],
  ['During spraying wear:', ['Mask, gloves and full clothing', 'Nothing', 'Only a cap', 'Slippers only'], 0],
  ['A farm diary records:', ['Date, input, quantity and cost', 'Only jokes', 'Only songs', 'Nothing'], 0]
]),
V('post-harvest', 'prec', '🏚️', 'Harvest and Post-Harvest Care', 'Protect what you have grown.', [
  ['Right time', 'Harvest in dry weather and at the correct maturity. Separate damaged produce from good produce.'],
  ['Drying', 'Dry grain to a safe moisture of about twelve to fourteen percent before storing.'],
  ['Godown', 'Clean and dry the godown, repair cracks, and place bags on wooden pallets away from the walls. Check often for rodents and insects.'],
  ['Better bags', 'Hermetic bags protect grain from insects without chemicals. Do not store grain together with fertilizer or pesticide.'],
  ['Transport', 'Move produce in covered vehicles. Label bags with crop and date.']
], [
  ['Harvest is best done in:', ['Dry weather', 'Heavy rain', 'Cyclone', 'Flood'], 0],
  ['Safe moisture for storing grain is about:', ['12 to 14 percent', '40 percent', '60 percent', '80 percent'], 0],
  ['Bags should be kept:', ['On wooden pallets away from walls', 'Directly on wet floor', 'Outside in rain', 'Under leaks'], 0],
  ['Hermetic bags protect grain from:', ['Insects without chemicals', 'Sunlight only', 'Customers', 'Money'], 0],
  ['Do NOT store grain with:', ['Fertilizer or pesticide', 'Clean air', 'Dry floor', 'Labels'], 0],
  ['Damaged produce should be:', ['Separated from good produce', 'Mixed in', 'Sold as best', 'Hidden at bottom'], 0],
  ['Transport produce in:', ['Covered vehicles', 'Open rain', 'Wet bags', 'Torn bags'], 0],
  ['Check the godown often for:', ['Rodents and insects', 'Rainbows', 'Songs', 'Clouds'], 0],
  ['Before storage the godown should be:', ['Cleaned and repaired', 'Left dirty', 'Watered', 'Locked with wet grain'], 0],
  ['Labelling bags with crop and date helps:', ['Track stock', 'Nothing', 'Increase pests', 'Reduce weight'], 0]
]),
V('seed-storage', 'prec', '🫙', 'Safe Seed Storage', 'Keep your seed alive for the next season.', [
  ['Dry first', 'Sun-dry seed properly before storing. Wet seed grows fungus and loses its power to germinate.'],
  ['Containers', 'Use clean airtight containers or bins. Mix neem leaves or dry ash as a traditional protectant. Do not keep seed on bare floor.'],
  ['Labelling', 'Store each variety separately and label it with variety name and date.'],
  ['Cool and dry', 'Choose a cool, dry, rodent-proof place away from fertilizer and pesticide.'],
  ['Test before sowing', 'Always test germination of stored seed before sowing.']
], [
  ['Seed should be stored:', ['Dry', 'Wet', 'In puddle', 'Under rain'], 0],
  ['Wet seed in storage leads to:', ['Fungus and loss of germination', 'Better growth', 'More vitality', 'Nothing'], 0],
  ['A traditional seed protectant is:', ['Neem leaves or dry ash', 'Sugar', 'Plastic', 'Petrol'], 0],
  ['Seed containers should be:', ['Clean and airtight', 'Open and dirty', 'Leaking', 'Wet'], 0],
  ['Different varieties should be:', ['Stored and labelled separately', 'Mixed', 'Thrown', 'Unlabelled'], 0],
  ['Store seed in a place that is:', ['Cool, dry and rodent-proof', 'Hot and wet', 'Open to rain', 'Near fertilizer'], 0],
  ['Before sowing stored seed you should:', ['Test germination', 'Eat it', 'Soak in chemical', 'Burn it'], 0],
  ['Seed should NOT be kept:', ['On the bare floor', 'In a bin', 'On a raised platform', 'In a dry room'], 0],
  ['Label should show variety and:', ['Date', 'Weather', 'Movie', 'Bus'], 0],
  ['Sun-drying seed before storage:', ['Reduces moisture', 'Adds moisture', 'Kills all seed', 'Is not useful'], 0]
]),
V('disaster-safety', 'prec', '⛈️', 'Disaster Preparedness and Farm Safety', 'Stay ready for floods, drought, heat and accidents.', [
  ['Warnings', 'Follow IMD warnings for cyclone, heavy rain, heat wave and lightning. Share warnings with neighbours.'],
  ['Flood and drought', 'Before floods move animals, stored grain and tools to higher ground and keep documents in a waterproof cover. For drought use mulch and drought tolerant varieties.'],
  ['Heat and lightning', 'In heat waves work early morning and drink plenty of water. During lightning go indoors; do not shelter under a lone tree.'],
  ['Insurance', 'Under PMFBY report crop loss to the insurance company within seventy-two hours. Call Kisan Call Centre 1800 180 1551 for advice. For emergencies dial 112.'],
  ['Farm safety', 'Lock chemicals away from children, wear protective gear, and for snakebite keep the person calm and rush to the hospital immediately.']
], [
  ['Official cyclone and heavy rain warnings in India come from:', ['IMD', 'A rumour group', 'A shop', 'A stranger'], 0],
  ['Before a flood you should move animals and grain to:', ['Higher ground', 'The river bank', 'Low field', 'Ditch'], 0],
  ['Important documents should be kept in:', ['A waterproof cover', 'Open field', 'Rain', 'River'], 0],
  ['During lightning you should:', ['Go indoors', 'Shelter under a lone tree', 'Stand in open field', 'Hold metal tool up'], 0],
  ['In a heat wave work:', ['Early morning and drink water', 'At noon without water', 'Never drink', 'Only at 2 pm'], 0],
  ['Under PMFBY report crop loss within:', ['72 hours', '72 days', '72 months', 'Never'], 0],
  ['The Kisan Call Centre number is:', ['1800 180 1551', '100 only', '0000', '999999'], 0],
  ['The all-India emergency number is:', ['112', '12', '1122334', '5'], 0],
  ['In case of snakebite you should:', ['Keep calm and rush to hospital', 'Cut the wound with a knife', 'Wait at home', 'Tie very tightly and wait'], 0],
  ['Chemicals should be stored:', ['Locked, away from children', 'Beside food', 'In open', 'Within reach of kids'], 0]
])
];
// shuffle the position of correct answers deterministically so the right answer is not always option A
videos.forEach((v, vi) => v.questions.forEach((q, qi) => {
  const correctText = q.options[q.correct];
  const rot = (vi * 3 + qi * 7 + 1) % 4;
  const opts = q.options.slice(); const rotated = opts.slice(rot).concat(opts.slice(0, rot));
  q.options = rotated; q.correct = rotated.indexOf(correctText);
}));
module.exports = videos;
