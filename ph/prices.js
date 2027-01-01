// The Green Hand, Philippines: farm prices. Pesos a kilo paid to farmers, national average for each 3 months.
Object.assign(SOURCES, {
  vop26: ['PSA, value of production, third quarter 2026 (farm prices, tables 9.1 and 9.2)', 'https://psa.gov.ph/system/files/aad/Full%20Report_Third%20Quarter%202026%20Value%20of%20Production%20in%20Agriculture%20and%20Fisheries.pdf'],
  os1: ['PSA price database, green corn, monthly farm prices to September 2026', 'https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__2M__NFG/0032M4AFN01.px/'],
  os2: ['PSA price database, root crops, monthly farm prices to September 2026', 'https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__2M__NFG/0032M4AFN02.px/'],
  os3: ['PSA price database, beans and peanut, monthly farm prices to September 2026', 'https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__2M__NFG/0032M4AFN03.px/'],
  os4: ['PSA price database, garlic, ginger and peppers, monthly farm prices to September 2026', 'https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__2M__NFG/0032M4AFN04.px/'],
  os5: ['PSA price database, fruit vegetables, monthly farm prices to September 2026', 'https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__2M__NFG/0032M4AFN05.px/'],
  os6: ['PSA price database, leafy vegetables, monthly farm prices to September 2026', 'https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__2M__NFG/0032M4AFN06.px/'],
  os7: ['PSA price database, fruits, monthly farm prices to September 2026', 'https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__2M__NFG/0032M4AFN07.px/'],
  os8: ['PSA price database, copra and other long-term crops, monthly farm prices to September 2026', 'https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__2M__NFG/0032M4AFN08.px/'],
  manok: ['ManokNomics, poultry prices from PSA and the Bureau of Animal Industry', 'https://manoknomics.com/presyo'],
  lp26: ['PSA, livestock and poultry prices, January to March 2026', 'https://psa.gov.ph/statistics/lp/all-commodity/prices/node/1684083516'],
  lp25: ['PSA, livestock and poultry bulletin, October to December 2025', 'https://psa.gov.ph/sites/default/files/lpsd/Q4%202025%20Livestock%20and%20Poultry,%20February%202026.pdf'],
  pal26: ['GMA News, PSA palay farm price for November 2026', 'https://www.gmanetwork.com/news/topstories/nation/1012599/palay-farmgate-price-rises-29-4-to-p21-90-kg-in-nov-2026-psa/story/'],
  babo: ['BaboyPH, cost to raise 10 pigs, 2026', 'https://baboyph.com/blog/pig-farming-profit-10-pigs'],
  jmfree: ['Juan Magsasaka, free-range chicken costs, 2026', 'https://www.juanmagsasaka.com/2025/11/free-range-chicken-farming-cost-philippines.html'],
  fhgoat: ['FarmyHub, goats for sale, November 2026', 'https://farmyhub.com/products/livestock/goats'],
});
// First quarter in the lists below: [year, quarter]. All lists end in the same quarter.
const PRICE0 = [2024, 1], PRICEDAY = 'July to September 2026';
const PRICEQ = {
  palay: [24.94, 24.85, 23.60, 20.53, 19.92, 17.58, 16.31, 16.90, 22.13, 22.33, 21.79], corn: [17.82, 18.17, 14.82, 13.70, 14.35, 14.95, 15.63, 17.18, 18.39, 18.89, 19.37],
  banana: [23.70, 23.96, 23.12, 20.40, 21.26, 20.87, 17.12, 18.12, 18.07, 17.31, 18.35], coconut: [9.98, 9.27, 13.18, 12.60, 12.22, 14.61, 12.75, 12.25, 11.93, 11.73, 11.93],
  mango: [51.78, 33.59, 47.71, 62.60, 61.31, 53.46, 48.67, 53.95, 56.35, 45.50, 45.09], pineapple: [22.34, 31.51, 24.31, 26.11, 29.12, 18.71, 22.11, 22.85, 16.14, 17.19, 20.10],
  cassava: [11.47, 11.72, 14.36, 16.85, 9.46, 11.12, 14.32, 13.84, 10.99, 13.44, 19.60], camote: [27.95, 26.80, 30.91, 29.85, 29.05, 35.14, 34.06, 24.48, 31.39, 34.83, 32.58],
  onion: [67.12, 76.32, 54.05, 53.15, 61.67, 51.75, 65.78, 46.04, 38.72, 45.79, 76.96], eggplant: [36.67, 38.51, 41.31, 46.10, 46.64, 35.25, 38.95, 49.68, 40.63, 40.33, 46.64],
  coffee: [76.81, 88.95, 85.78, 113.27, 171.50, 153.12, 114.74, 151.76, 141.75, 132.76, 105.11], tomato: [38.61, 44.79, 43.72, 57.57, 40.51, 52.69, 43.69, 56.60, 26.72, 37.17, 38.19],
  potato: [54.96, 63.37, 50.83, 50.45, 37.02, 22.15, 45.37, 66.11, 33.62, 49.63, 68.71], ampalaya: [50.79, 49.08, 48.82, 51.09, 49.05, 59.19, 69.47, 65.47, 54.81, 51.96, 52.28],
  cabbage: [27.85, 30.89, 32.36, 38.60, 24.74, 34.74, 30.04, 28.82, 21.75, 32.27, 36.69], calamansi: [38.34, 50.01, 52.07, 41.05, 39.66, 48.33, 36.99, 40.55, 45.99, 38.66, 33.85],
  mungbean: [73.24, 81.41, 63.11, 66.38, 74.82, 74.08, 72.77, 71.54, 72.47, 69.42, 69.59], cacao: [101.80, 135.91, 157.57, 241.28, 252.01, 249.92, 212.62, 255.53, 147.98, 131.38, 175.69],
  hog: [182.76, 190.82, 177.10, 179.62, 209.83, 211.91, 191.51, 182.83, 176.03, 172.44, 155.06], cattle: [169.92, 178.51, 253.34, 198.52, 196.60, 215.00, 212.22, 218.94, 204.34, 221.65, 223.75],
  carabao: [170.00, 161.75, 155.74, 170.90, 179.92, 186.29, 186.41, 194.63, 193.28, 201.08, 194.61], goat: [253.45, 238.04, 247.01, 237.42, 230.15, 242.07, 250.68, 250.31, 246.99, 243.55, 242.68],
  milk: [63.66, 61.10, 61.57, 60.84, 63.64, 66.32, 70.70, 67.33, 65.93, 67.19, 72.57], chicken: [128.10, 139.55, 142.55, 126.49, 139.84, 137.41, 136.85, 136.09, 132.80, 128.57, 132.39],
  duck: [184.48, 194.67, 186.99, 198.16, 195.80, 190.81, 199.17, 196.30, 201.74, 213.64, 222.62], egg: [133.38, 116.26, 134.95, 139.83, 134.19, 129.49, 139.52, 136.19, 131.42, 116.83, 128.61], duckegg: [137.02, 129.66, 124.53, 135.26, 131.35, 134.11, 141.88, 150.34, 142.72, 135.12, 123.55],
  // From here, and tomato, potato and cabbage: PSA price database, each quarter is the plain average of its months. null = no price yet.
  greencorn: [null, 27.29, 30.73, 32.03, 15.08, 26.68, 22.53, 27.95, 20.39, 25.03, 34.21], peanut: [63.22, 62.02, 63.19, 78.45, 67.94, 61.92, 57.78, 70.88, 56.31, 66.80, 71.52],
  sitao: [41.62, 46.56, 40.67, 47.30, 44.89, 46.13, 46.29, 57.39, 51.07, 44.32, 47.92], squash: [23.07, 27.33, 22.27, 23.37, 23.13, 24.69, 26.71, 31.00, 25.46, 24.81, 22.85],
  okra: [37.34, 39.01, 34.96, 36.32, 29.27, 43.43, 41.01, 41.51, 40.22, 40.96, 36.93], chili: [53.18, 67.04, 59.79, 72.73, 35.61, 53.41, 66.31, 106.53, 47.46, 61.47, 71.67],
  bell: [82.50, 99.46, 94.12, 110.29, 111.48, 75.77, 108.37, 122.57, 73.42, 102.35, 82.17], pechay: [37.45, 45.22, 42.65, 41.79, 55.24, 52.04, 51.17, 57.71, 36.19, 45.05, 43.43],
  lettuce: [134.99, 162.40, 122.82, 214.07, 98.99, 56.53, 82.52, 108.16, 91.19, 134.91, 60.95], carrot: [35.66, 37.32, 57.01, 52.67, 33.66, 25.42, 65.01, 52.66, 35.29, 46.00, 29.91],
  ginger: [46.92, 76.22, 73.85, 81.91, 69.03, 78.76, 64.22, 67.84, 52.25, 59.75, 61.55], papaya: [19.91, 20.65, 21.68, 22.11, 19.79, 18.02, 21.01, 24.56, 22.21, 15.98, 16.95],
  copra: [23.94, 28.85, 34.35, 52.41, 48.84, 61.43, 52.82, 54.83, 49.81, 44.63, 37.98],
};
// Price of each crop. q: a list above, x: multiply it by this, one: a single price when no national list was found. sure: 3 national, 2 from one place or a close match, 1 rough estimate. gap: why there is no chart.
const CROPPRICE = {
  rice: {q: 'palay', s: ['vop26', 'pal26'], sure: 3, what: 'dry palay'}, 'upland-rice': {q: 'palay', s: ['vop26'], sure: 2, what: 'dry palay', note: 'This is the price of ordinary palay. Special upland rice often sells for more.'},
  corn: {q: 'corn', s: ['vop26'], sure: 3, what: 'dry corn grain'}, 'green-corn': {q: 'greencorn', s: ['os1'], sure: 3, what: 'fresh ears', note: 'This is the price of white green corn. No national price is listed for yellow or sweet corn.'},
  mungbean: {q: 'mungbean', s: ['vop26'], sure: 3}, peanut: {q: 'peanut', s: ['os3'], sure: 3, what: 'dry, in the shell'}, sitao: {q: 'sitao', s: ['os3'], sure: 3},
  eggplant: {q: 'eggplant', s: ['vop26'], sure: 3}, tomato: {q: 'tomato', s: ['os5'], sure: 3}, ampalaya: {q: 'ampalaya', s: ['vop26'], sure: 3},
  squash: {q: 'squash', s: ['os5'], sure: 3}, okra: {q: 'okra', s: ['os5'], sure: 3}, chili: {q: 'chili', s: ['os4'], sure: 3, what: 'long chili', note: 'This is the price of long green chili (siling haba). Small, hot labuyo was about 95 to 123 pesos a kilo in 2026, but it gives a much smaller harvest.'},
  'bell-pepper': {q: 'bell', s: ['os4'], sure: 3}, pechay: {q: 'pechay', s: ['os6'], sure: 3, what: 'native pechay'}, lettuce: {q: 'lettuce', s: ['os6'], sure: 3, note: 'The price moves a lot, and lettuce spoils in a few days. Find a steady buyer, such as a restaurant or hotel, before you plant.'},
  cabbage: {q: 'cabbage', s: ['os6'], sure: 3}, carrot: {q: 'carrot', s: ['os2'], sure: 3}, potato: {q: 'potato', s: ['os2'], sure: 3}, onion: {q: 'onion', s: ['vop26'], sure: 3}, garlic: {one: 95, s: ['os4'], sure: 3, day: 'national average, January to June 2026', what: 'dried bulbs', gap: 'PSA has no garlic price for many months outside the harvest season, so there is no chart. '},
  camote: {q: 'camote', s: ['vop26'], sure: 3}, cassava: {q: 'cassava', s: ['vop26'], sure: 3}, ginger: {q: 'ginger', s: ['os4'], sure: 3, note: 'This is the average of Hawaiian and native ginger.'}, papaya: {q: 'papaya', s: ['os7'], sure: 3, note: 'This is the average of Solo, Hawaiian and native papaya. Solo was lower in 2026, at about 10 to 21 pesos.'},
  pineapple: {q: 'pineapple', s: ['vop26'], sure: 3}, banana: {q: 'banana', s: ['vop26'], sure: 3, note: 'This is the average of all kinds. Lakatan often sells for more, and saba for less.'}, coconut: {q: 'copra', s: ['os8'], sure: 3, what: 'copra'},
  coffee: {q: 'coffee', s: ['vop26'], sure: 3, what: 'dried beans'}, cacao: {q: 'cacao', s: ['vop26'], sure: 3, what: 'dried beans'}, mango: {q: 'mango', s: ['vop26'], sure: 3}, calamansi: {q: 'calamansi', s: ['vop26'], sure: 3},
};
// Each animal product sold. kind: sale = grow and sell one batch, year = products through one year for one animal.
// buy: young animal, feedkg: bought feed for the batch or year, feed: price a kilo, other: medicine, power and repairs, live: part that survives, n: amount sold for each animal, end: income from the old animal for one year.
// Only the items named in `s` have a source. The rest are estimates.
const ANIMALPRICE = {
  'native-chicken': {kind: 'sale', one: 222.20, was: 209.46, day: 'September 2026', unit: 'kilo, live', s: ['manok', 'jmfree'], sure: 3, days: 120, n: 1.1, live: .85, buy: 60, feedkg: 4, feed: 30, other: 12, note: 'They find part of their own food.'},
  broiler: {kind: 'sale', q: 'chicken', x: .907, unit: 'kilo, live', s: ['vop26', 'lp26', 'manok'], sure: 3, days: 42, n: 1.5, live: .95, buy: 47.5, feedkg: 3, feed: 37, other: 12, note: 'Large farms were selling at only about 100 pesos a kilo in early November 2026, so find your buyer first.'},
  layer: {kind: 'year', q: 'egg', x: .0554, unit: 'egg', s: ['vop26', 'manok', 'jmfree'], sure: 3, days: 365, n: 280, live: .95, buy: 300, feedkg: 40, feed: 36, other: 80, end: 130, note: 'The cost of the young hen is spread over the time she lays.'},
  duck: {kind: 'year', q: 'duckegg', x: .0631, unit: 'egg', s: ['vop26', 'lp25'], sure: 3, days: 365, n: 220, live: .93, buy: 200, feedkg: 45, feed: 28, other: 50, end: 150, note: 'Salted eggs and balut sell for more. Ducks that find food in rice fields need less feed.'},
  pig: {kind: 'sale', q: 'hog', unit: 'kilo, live', s: ['vop26', 'babo'], sure: 3, days: 120, n: 90, live: .97, buy: 3500, feedkg: 230, feed: 36.69, other: 1050},
  goat: {kind: 'sale', q: 'goat', unit: 'kilo, live', s: ['vop26', 'fhgoat'], sure: 3, days: 180, n: 22, live: .93, buy: 2500, feedkg: 20, feed: 30, other: 250, note: 'Counts cut grass as free.'},
  sheep: {kind: 'sale', q: 'goat', x: .85, unit: 'kilo, live', s: ['vop26'], sure: 1, days: 180, n: 24, live: .93, buy: 2600, feedkg: 20, feed: 30, other: 250, note: 'No farm price for sheep was found. This is our guess, a little below the goat price.'},
  cattle: {kind: 'sale', q: 'cattle', unit: 'kilo, live', s: ['vop26'], sure: 3, days: 180, n: 300, live: .98, buy: 45000, feedkg: 270, feed: 30, other: 1800, note: 'Counts cut grass as free.'},
  dairy: {kind: 'year', q: 'milk', unit: 'kilo of milk', s: ['vop26'], sure: 3, days: 365, n: 1800, live: 1, buy: 18000, feedkg: 1100, feed: 30, other: 12000, note: 'The cost of the cow is spread over about 5 years. Milk needs a buyer and cooling every day.'},
  carabao: {kind: 'sale', q: 'carabao', unit: 'kilo, live', s: ['vop26'], sure: 3, days: 365, n: 380, live: .98, buy: 48000, feedkg: 360, feed: 28, other: 2500, note: 'Counts rice straw and cut grass as free. Work in the field is extra value.'},
};
// Shown at the top of the Prices tab. Update it with the season outlook.
const PRICENOTE = ['Dry weather can push prices up in 2027', 'PAGASA expects a very strong El Niño until about the middle of 2027. Harvests may be smaller and prices may go above these projections, but your own harvest can also be smaller. We did not add this to the numbers.'];
