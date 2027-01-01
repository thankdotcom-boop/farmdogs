// The Green Hand, Philippines: everything about the place. See ../README.md for how to add another country.
const COUNTRY = {
  code: 'ph', name: 'Philippines', hello: h => `Magandang ${h < 11 ? 'umaga' : h < 13 ? 'tanghali' : h < 18 ? 'hapon' : 'gabi'}!`, placeWord: 'Province', locale: 'en-PH', tz: 'Asia/Manila', money: '₱',
  weather: 'PAGASA', weatherUrl: 'https://www.pagasa.dost.gov.ph/', office: 'municipal agriculture office', village: 'barangay', vet: 'municipal vet',
  pigNote: () => `In October 2026, ASF was active in 236 barangays across 23 provinces. Ask your municipal agriculture office before buying pigs. A vaccine was cleared for sale in August 2026, so ask your vet about it. <a href="${SOURCES.asf[1]}" target="_blank" rel="noopener">Daily Tribune, Nov 2026</a>`,
  sample: {prov: 'Nueva Ecija', elev: 60},
  // Usual farm height, in metres, where it is far from the lowland default of 60.
  height: {Benguet: 1400, 'Mountain Province': 1000, Ifugao: 800, 'Lanao del Sur': 700, Bukidnon: 600},
  // Monthly average temperature at sea level, how much each region swings around the yearly mean, and storm chance by month (0-1).
  climate: {mean: 27.4, base: [25.5,26,27.3,28.7,29,28.4,27.8,27.7,27.7,27.5,27,26], storm: [.1,.05,.05,.1,.25,.5,.9,.9,.9,1,.9,.6],
    swing: {'Zamboanga Peninsula': .4, 'Northern Mindanao': .4, 'Davao Region': .4, Soccsksargen: .4, Caraga: .4, 'Bangsamoro (BARMM)': .4, 'Western Visayas': .7, 'Negros Island Region': .7, 'Central Visayas': .7, 'Eastern Visayas': .7, Mimaropa: .7, 'Bicol Region': .7}},
  storm: {month: 6, text: 'often gets typhoons, mostly from July to December.'},
  // Steps that depend on national programs: [title, how, why, source key].
  acts: {
    register: ['Register as a farmer in the RSBSA', 'Go to your municipal agriculture office. Bring a valid ID and proof that you own, rent or farm the land. It is free.', 'You need it for free seeds, loans, insurance and other government help.', 'rsbsa'],
    permit: ['Ask for permission to keep animals', 'Visit your barangay and municipal office. Ask about distance from houses, waste rules and permits.', 'Local rules differ, and a pen in the wrong place can be closed.', 'setback'],
    insure: ['Ask PCIC about crop insurance', 'Ask for the exact cut-off for your crop. Apply right after planting.', 'It can cover typhoon, flood, drought, pests and disease. It is free for subsistence farmers in the RSBSA.', 'pcic'],
    insureFile: ['File your crop insurance', 'Bring your RSBSA number and planting date. If the crop is damaged later, report it at once and do not clear the field before inspection.', 'You must insure the crop before any damage happens.', 'pcic'],
  },
};

// Province: [name, rain pattern 1-4, typhoon exposure 0-3]. One main pattern per province; the farmer can change it.
const PLACES = {
  'Cordillera (CAR)': [['Abra',1,3],['Apayao',3,3],['Benguet',1,3],['Ifugao',3,3],['Kalinga',3,3],['Mountain Province',1,3]],
  'Ilocos Region': [['Ilocos Norte',1,3],['Ilocos Sur',1,3],['La Union',1,3],['Pangasinan',1,3]],
  'Cagayan Valley': [['Batanes',4,3],['Cagayan',3,3],['Isabela',3,3],['Nueva Vizcaya',3,3],['Quirino',3,3]],
  'Central Luzon': [['Aurora',4,3],['Bataan',1,2],['Bulacan',1,2],['Nueva Ecija',1,2],['Pampanga',1,2],['Tarlac',1,2],['Zambales',1,2]],
  'Metro Manila': [['Metro Manila',1,2]],
  'Calabarzon': [['Batangas',1,2],['Cavite',1,2],['Laguna',1,2],['Quezon',4,3],['Rizal',1,2]],
  'Mimaropa': [['Marinduque',3,2],['Occidental Mindoro',1,2],['Oriental Mindoro',3,2],['Palawan',3,1],['Romblon',3,2]],
  'Bicol Region': [['Albay',2,3],['Camarines Norte',2,3],['Camarines Sur',2,3],['Catanduanes',2,3],['Masbate',3,3],['Sorsogon',2,3]],
  'Western Visayas': [['Aklan',3,2],['Antique',1,2],['Capiz',3,2],['Guimaras',1,2],['Iloilo',1,2]],
  'Negros Island Region': [['Negros Occidental',3,2],['Negros Oriental',3,1],['Siquijor',3,1]],
  'Central Visayas': [['Bohol',4,2],['Cebu',3,2]],
  'Eastern Visayas': [['Biliran',4,3],['Eastern Samar',2,3],['Leyte',4,3],['Northern Samar',2,3],['Samar',4,3],['Southern Leyte',2,3]],
  'Zamboanga Peninsula': [['Sulu',4,0],['Zamboanga del Norte',4,0],['Zamboanga del Sur',3,0],['Zamboanga Sibugay',3,0]],
  'Northern Mindanao': [['Bukidnon',3,0],['Camiguin',4,1],['Lanao del Norte',3,0],['Misamis Occidental',4,0],['Misamis Oriental',3,1]],
  'Davao Region': [['Davao de Oro',4,1],['Davao del Norte',4,0],['Davao del Sur',4,0],['Davao Occidental',4,0],['Davao Oriental',2,1]],
  'Soccsksargen': [['Cotabato',3,0],['Sarangani',4,0],['South Cotabato',4,0],['Sultan Kudarat',4,0]],
  'Caraga': [['Agusan del Norte',2,1],['Agusan del Sur',2,1],['Dinagat Islands',2,3],['Surigao del Norte',2,3],['Surigao del Sur',2,2]],
  'Bangsamoro (BARMM)': [['Basilan',3,0],['Lanao del Sur',3,0],['Maguindanao del Norte',3,0],['Maguindanao del Sur',3,0],['Tawi-Tawi',4,0]],
};
// Typical rain per month in mm for each pattern (drafted estimate, January to December).
const RAIN = {
  1: [15,10,20,30,150,290,400,430,330,190,90,35],
  2: [390,270,210,150,160,190,200,170,200,300,420,480],
  3: [70,45,45,50,140,200,220,210,220,230,180,120],
  4: [170,130,130,125,175,205,195,185,185,205,195,190],
};
// Season forecast by month. Update this block when PAGASA issues a new outlook (monthly).
// k: way (far below usual rain), below, near. x: share of usual rain used in the scores (our estimate for each PAGASA class).
// nearIn: regions PAGASA expects to be near usual while the rest stay drier.
const FORECAST = {
  issued: '2026-12-22', event: 'El Niño',
  months: {
    '2027-01': {k: 'way', x: .4, warm: .5}, '2027-02': {k: 'way', x: .35, warm: .6}, '2027-03': {k: 'way', x: .35, warm: .6},
    '2027-04': {k: 'way', x: .35, warm: .6}, '2027-05': {k: 'way', x: .45, warm: .5},
    '2027-06': {k: 'below', x: .65, warm: .3, nearIn: ['Cagayan Valley', 'Zamboanga Peninsula', 'Northern Mindanao', 'Davao Region', 'Soccsksargen', 'Caraga', 'Bangsamoro (BARMM)'], nearPlaces: ['Palawan']},
  },
  later: {from: '2027-08', to: '2027-12', t: 'NOAA gives about a 1 in 2 chance of La Niña by September 2027. La Niña often brings more rain and flooding.'},
};
const PATTERNS = {1:'Dry from November to April, wet the rest', 2:'No dry season, heaviest rain December to February', 3:'Short dry season, 1 to 3 months', 4:'Rain spread through the year'};

