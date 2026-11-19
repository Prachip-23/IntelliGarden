// Starter plant library and knowledge base. Edit freely, or manage these from the Admin page.
// Disease names for diagnosable plants follow the PlantVillage dataset used to train the ML model.

type Disease = { name: string; symptoms: string; treatment: string };
type Care = {
  watering: string; sunlight: string; soil: string; temperature: string; humidity: string; fertilizer: string;
  growthStages: string[]; seasonalCare: string;
};
type PlantSeed = {
  slug: string; name: string; scientificName: string; category: string; description: string; mlPlant: string; imageUrl?: string;
  care: Care; wateringIntervalDays: number; fertilizerIntervalDays: number; diseases: Disease[];
};

const FUNGAL_GENERIC =
  'Remove affected leaves and throw them away (do not compost). Water at the base in the morning, space plants for airflow, and mulch to stop soil splashing onto leaves. If it keeps spreading, use a fungicide labelled for this plant and follow the label exactly.';

export const PLANTS: PlantSeed[] = [
  {
    slug: 'tomato', name: 'Tomato', scientificName: 'Solanum lycopersicum', category: 'Vegetable', mlPlant: 'tomato',
    description: 'A warm-season fruiting vegetable that grows well in pots and garden beds when it gets full sun and steady watering.',
    care: {
      watering: 'Deep watering 2-3 times a week; keep soil evenly moist. Irregular watering causes cracked fruit and blossom end rot.',
      sunlight: 'Full sun, at least 6-8 hours a day.',
      soil: 'Rich, well-drained loam with plenty of compost; pH 6.0-6.8.',
      temperature: '18-29Â°C is ideal. Flowers drop above about 35Â°C and growth stalls below 10Â°C.',
      humidity: 'Moderate (40-70%). Very humid conditions raise fungal disease risk.',
      fertilizer: 'Balanced fertiliser at planting, then a high-potassium feed every 2-3 weeks once fruit sets.',
      growthStages: ['Seedling (2-4 weeks)', 'Vegetative growth', 'Flowering', 'Fruit set and ripening (60-85 days after transplant)'],
      seasonalCare: 'Plant after the last frost or at the start of the warm season. Stake or cage plants early. In monsoon or humid spells, prune lower leaves and avoid overhead watering.',
    },
    wateringIntervalDays: 2, fertilizerIntervalDays: 14,
    diseases: [
      { name: 'Bacterial spot', symptoms: 'Small dark, greasy-looking spots on leaves and fruit, often with a yellow halo.', treatment: 'Remove infected leaves, avoid working with wet plants, and use copper-based spray as directed. Rotate crops and use clean seed.' },
      { name: 'Early blight', symptoms: 'Brown spots with concentric rings (a target pattern) on older leaves, which then yellow and drop.', treatment: FUNGAL_GENERIC + ' Rotate tomatoes to a different bed next season.' },
      { name: 'Late blight', symptoms: 'Large, irregular, water-soaked grey-green patches on leaves and stems; white fuzz underneath in damp weather. Spreads very fast.', treatment: 'Remove and bag the whole plant if badly affected, since it can spread to nearby tomatoes and potatoes. Protective fungicide on healthy plants nearby may help; check local guidance.' },
      { name: 'Leaf Mold', symptoms: 'Pale yellow patches on top of leaves with olive-green to grey mold underneath. Common in humid, poorly ventilated spots.', treatment: 'Improve airflow, lower humidity, and remove affected leaves. ' + FUNGAL_GENERIC },
      { name: 'Septoria leaf spot', symptoms: 'Many small round spots with dark edges and grey centres, starting on lower leaves.', treatment: FUNGAL_GENERIC },
      { name: 'Spider mites', symptoms: 'Tiny speckles on leaves, fine webbing underneath, and leaves turning bronze or dry in hot, dry weather.', treatment: 'Spray leaves (especially undersides) with water, then use insecticidal soap or neem oil. Raise humidity around plants.' },
      { name: 'Target Spot', symptoms: 'Brown spots with rings and a yellow border on leaves, sometimes on fruit.', treatment: FUNGAL_GENERIC },
      { name: 'Yellow Leaf Curl Virus', symptoms: 'Leaves curl upward, turn yellow at the edges, and plants stay small. Spread by whiteflies.', treatment: 'There is no cure. Remove infected plants, control whiteflies with yellow sticky traps or neem oil, and use virus-resistant varieties next time.' },
      { name: 'Mosaic virus', symptoms: 'Mottled light and dark green leaves, distorted or fern-like leaf shape, stunted growth.', treatment: 'There is no cure. Remove infected plants, wash hands and tools after handling, and do not smoke or handle tobacco near plants.' },
    ],
  },
  {
    slug: 'potato', name: 'Potato', scientificName: 'Solanum tuberosum', category: 'Vegetable', mlPlant: 'potato',
    description: 'A cool-season root crop grown from seed tubers; harvest when the foliage yellows and dies back.',
    care: {
      watering: 'About 2.5 cm of water a week; keep soil evenly moist while tubers form and avoid waterlogging.',
      sunlight: 'Full sun, 6+ hours.',
      soil: 'Loose, well-drained, slightly acidic soil (pH 5.0-6.5). Hill soil up around stems as plants grow.',
      temperature: '15-20Â°C is best for tuber growth; tubers stop forming above about 27Â°C.',
      humidity: 'Moderate. Prolonged wet weather encourages blight.',
      fertilizer: 'Compost at planting and a balanced fertiliser once shoots are about 15 cm tall.',
      growthStages: ['Sprouting', 'Vegetative growth', 'Tuber initiation and bulking', 'Maturation (foliage dies back)'],
      seasonalCare: 'Plant in cool weather. Hill soil two or three times. Stop watering as foliage dies back and cure tubers for a few days after harvest.',
    },
    wateringIntervalDays: 3, fertilizerIntervalDays: 21,
    diseases: [
      { name: 'Early blight', symptoms: 'Dark brown spots with concentric rings on older leaves, which yellow and die.', treatment: FUNGAL_GENERIC + ' Rotate potatoes to a new bed each year.' },
      { name: 'Late blight', symptoms: 'Dark, water-soaked blotches on leaves and stems with white fuzz in damp weather; tubers can rot.', treatment: 'Remove and bag affected plants, do not compost them, and do not save tubers from affected plants. Check local guidance on protective fungicides.' },
    ],
  },
  {
    slug: 'bell-pepper', name: 'Bell Pepper', scientificName: 'Capsicum annuum', category: 'Vegetable', mlPlant: 'pepper',
    description: 'A sweet pepper that likes warmth and steady moisture; fruits can be picked green or left to ripen to red, yellow or orange.',
    care: {
      watering: 'Keep soil evenly moist; water deeply 2-3 times a week and more often in heat.',
      sunlight: 'Full sun, 6-8 hours.',
      soil: 'Fertile, well-drained soil with compost; pH 6.0-6.8.',
      temperature: '20-30Â°C. Flowers drop in extreme heat or when nights are very cool.',
      humidity: 'Moderate (50-70%).',
      fertilizer: 'Balanced fertiliser at planting and a lower-nitrogen feed every 3 weeks once flowering starts.',
      growthStages: ['Seedling', 'Vegetative growth', 'Flowering', 'Fruiting (60-90 days after transplant)'],
      seasonalCare: 'Transplant when nights are reliably warm. Stake heavy plants and mulch to hold moisture in summer.',
    },
    wateringIntervalDays: 2, fertilizerIntervalDays: 21,
    diseases: [
      { name: 'Bacterial spot', symptoms: 'Small water-soaked spots that turn brown with a yellow halo; raised scabby spots on fruit.', treatment: 'Remove infected leaves, avoid overhead watering, use copper-based spray as directed, rotate crops, and use clean seed.' },
    ],
  },
  {
    slug: 'apple', name: 'Apple', scientificName: 'Malus domestica', category: 'Fruit', mlPlant: 'apple',
    description: 'A temperate fruit tree that needs winter chill, full sun and, for most varieties, a second tree nearby for pollination.',
    care: {
      watering: 'Deep watering every 7-10 days in dry weather, more often for young trees. Avoid waterlogged soil.',
      sunlight: 'Full sun, 6-8+ hours.',
      soil: 'Well-drained loam; pH 6.0-7.0.',
      temperature: 'Needs a cool winter period; grows best at 15-24Â°C in the growing season.',
      humidity: 'Moderate. Humid, wet springs raise scab risk.',
      fertilizer: 'Balanced fertiliser in early spring; avoid heavy nitrogen late in the season.',
      growthStages: ['Dormancy', 'Bud break and blossom', 'Fruit set', 'Fruit growth and ripening'],
      seasonalCare: 'Prune in late winter. Rake up and remove fallen leaves and fruit in autumn to reduce disease carry-over.',
    },
    wateringIntervalDays: 7, fertilizerIntervalDays: 0,
    diseases: [
      { name: 'Apple scab', symptoms: 'Olive-green to brown scabby spots on leaves and fruit; leaves may yellow and drop early.', treatment: 'Rake and remove fallen leaves, prune for airflow, and use a fungicide labelled for apple scab at bud break if it was a problem before. Consider scab-resistant varieties.' },
      { name: 'Black rot', symptoms: 'Brown "frog-eye" leaf spots, rotting fruit that turns black and shrivels, and cankers on branches.', treatment: 'Prune out dead wood and cankers, remove mummified fruit, and keep the area clear of debris.' },
      { name: 'Cedar apple rust', symptoms: 'Bright yellow-orange spots on leaves, sometimes with small tubes on the underside; fruit can be deformed.', treatment: 'Remove nearby juniper or cedar hosts if possible, and use a labelled fungicide from pink bud stage if rust is a recurring problem.' },
    ],
  },
  {
    slug: 'grape', name: 'Grape', scientificName: 'Vitis vinifera', category: 'Fruit', mlPlant: 'grape',
    description: 'A vigorous climbing vine that needs a strong trellis, sun and annual pruning.',
    care: {
      watering: 'Water deeply but infrequently (every 7-10 days) once established; avoid wetting foliage.',
      sunlight: 'Full sun, 7-8+ hours.',
      soil: 'Well-drained soil; pH 5.5-7.0.',
      temperature: '15-30Â°C during the growing season.',
      humidity: 'Low to moderate. Humid conditions increase fungal disease.',
      fertilizer: 'Light feeding in spring; too much nitrogen gives leaves instead of fruit.',
      growthStages: ['Dormancy', 'Bud break', 'Flowering', 'Fruit set', 'Ripening'],
      seasonalCare: 'Prune hard while dormant. Thin leaves around fruit clusters for airflow.',
    },
    wateringIntervalDays: 7, fertilizerIntervalDays: 0,
    diseases: [
      { name: 'Black rot', symptoms: 'Tan leaf spots with dark borders; berries shrivel into hard black mummies.', treatment: 'Remove mummified berries and infected leaves, improve airflow by pruning, and use a labelled fungicide from early in the season.' },
      { name: 'Esca (Black Measles)', symptoms: 'Tiger-stripe pattern of yellow and brown on leaves; berries with dark spots; vine may suddenly wilt.', treatment: 'There is no cure. Prune out dead wood in dry weather and protect cuts; badly affected vines may need replacing.' },
      { name: 'Leaf blight (Isariopsis Leaf Spot)', symptoms: 'Irregular dark brown spots on leaves that merge and cause early leaf drop.', treatment: FUNGAL_GENERIC },
    ],
  },
  {
    slug: 'corn', name: 'Corn (Maize)', scientificName: 'Zea mays', category: 'Cereal', mlPlant: 'corn',
    description: 'A tall warm-season cereal that is wind pollinated, so grow it in blocks rather than a single row.',
    care: {
      watering: 'About 2.5 cm a week; water deeply, especially when tassels and silks appear.',
      sunlight: 'Full sun.',
      soil: 'Fertile, well-drained soil rich in organic matter; pH 5.8-7.0.',
      temperature: '18-32Â°C; sow when soil is at least 16Â°C.',
      humidity: 'Moderate.',
      fertilizer: 'Nitrogen-rich feed when plants are knee-high and again at tasselling.',
      growthStages: ['Germination', 'Vegetative growth', 'Tasselling and silking', 'Kernel fill', 'Maturity'],
      seasonalCare: 'Sow in blocks of at least 4 rows. Hill soil around the base of tall plants for support.',
    },
    wateringIntervalDays: 4, fertilizerIntervalDays: 21,
    diseases: [
      { name: 'Cercospora leaf spot Gray leaf spot', symptoms: 'Long, narrow rectangular tan to grey spots running between leaf veins.', treatment: 'Rotate crops, bury or remove residue after harvest, and choose resistant varieties.' },
      { name: 'Common rust', symptoms: 'Small, powdery, cinnamon-brown pustules on both sides of the leaves.', treatment: 'Usually mild in home gardens. Plant resistant varieties and avoid crowding.' },
      { name: 'Northern Leaf Blight', symptoms: 'Long, cigar-shaped grey-green to tan lesions on leaves.', treatment: 'Rotate crops, remove residue, and use resistant varieties. A labelled fungicide may help if it starts early.' },
    ],
  },
  {
    slug: 'strawberry', name: 'Strawberry', scientificName: 'Fragaria Ã— ananassa', category: 'Fruit', mlPlant: 'strawberry',
    description: 'A low-growing perennial that does well in beds, hanging baskets and pots.',
    care: {
      watering: 'Keep soil lightly moist, about 2.5 cm a week; water at the base to keep fruit dry.',
      sunlight: 'Full sun, 6-8 hours.',
      soil: 'Well-drained, slightly acidic soil (pH 5.5-6.8) with compost.',
      temperature: '15-26Â°C.',
      humidity: 'Moderate. Good airflow reduces mould on fruit.',
      fertilizer: 'Balanced fertiliser in spring and a light feed after the first harvest.',
      growthStages: ['Establishment', 'Flowering', 'Fruiting', 'Runner production'],
      seasonalCare: 'Mulch with straw to keep fruit clean. Remove runners if you want bigger fruit. Replace plants every 3-4 years.',
    },
    wateringIntervalDays: 2, fertilizerIntervalDays: 21,
    diseases: [
      { name: 'Leaf scorch', symptoms: 'Many small purple spots on leaves that enlarge, with the leaf edges drying and curling as if scorched.', treatment: 'Remove affected leaves, avoid overhead watering, thin crowded plants, and renovate beds after harvest.' },
    ],
  },
  {
    slug: 'peach', name: 'Peach', scientificName: 'Prunus persica', category: 'Fruit', mlPlant: 'peach',
    description: 'A stone-fruit tree that needs sun, good drainage and annual pruning to fruit well.',
    care: {
      watering: 'Deep watering every 7-10 days in dry weather; do not let water pool around the trunk.',
      sunlight: 'Full sun, 6-8+ hours.',
      soil: 'Well-drained sandy loam; pH 6.0-7.0.',
      temperature: 'Needs winter chill; grows best at 15-28Â°C.',
      humidity: 'Low to moderate.',
      fertilizer: 'Balanced fertiliser in early spring.',
      growthStages: ['Dormancy', 'Blossom', 'Fruit set', 'Fruit growth and ripening'],
      seasonalCare: 'Prune to an open vase shape in late winter. Thin fruit to improve size.',
    },
    wateringIntervalDays: 7, fertilizerIntervalDays: 0,
    diseases: [
      { name: 'Bacterial spot', symptoms: 'Small angular dark spots on leaves that fall out leaving a shot-hole look; pitted spots on fruit.', treatment: 'Keep the tree well watered and fed, prune for airflow, and use copper-based spray in the dormant season as directed. Choose tolerant varieties.' },
    ],
  },
  {
    slug: 'cherry', name: 'Cherry', scientificName: 'Prunus avium / Prunus cerasus', category: 'Fruit', mlPlant: 'cherry',
    description: 'A fruit tree that needs winter chill and sun; sour cherries are often self-fertile.',
    care: {
      watering: 'Deep watering every 7-10 days when dry; avoid soggy soil.',
      sunlight: 'Full sun.',
      soil: 'Deep, well-drained loam; pH 6.0-7.0.',
      temperature: 'Cool winters and mild summers (15-25Â°C) suit it best.',
      humidity: 'Low to moderate.',
      fertilizer: 'Light feed in early spring.',
      growthStages: ['Dormancy', 'Blossom', 'Fruit set', 'Ripening'],
      seasonalCare: 'Prune in summer after harvest to lower disease risk. Net fruit against birds.',
    },
    wateringIntervalDays: 7, fertilizerIntervalDays: 0,
    diseases: [
      { name: 'Powdery mildew', symptoms: 'White powdery coating on young leaves and shoots; leaves may curl.', treatment: 'Prune for airflow, remove affected shoots, and use sulphur or a labelled fungicide early. Avoid excess nitrogen.' },
    ],
  },
  {
    slug: 'squash', name: 'Squash', scientificName: 'Cucurbita spp.', category: 'Vegetable', mlPlant: 'squash',
    description: 'A sprawling warm-season vegetable that needs space, sun and lots of water.',
    care: {
      watering: 'Deep watering 2-3 times a week at the base; avoid wetting leaves.',
      sunlight: 'Full sun.',
      soil: 'Rich, well-drained soil with compost; pH 6.0-6.8.',
      temperature: '18-30Â°C.',
      humidity: 'Moderate; humid still air favours mildew.',
      fertilizer: 'Compost at planting and a balanced feed at flowering.',
      growthStages: ['Germination', 'Vine growth', 'Flowering', 'Fruiting'],
      seasonalCare: 'Give each plant plenty of room. Hand-pollinate if few fruits set.',
    },
    wateringIntervalDays: 2, fertilizerIntervalDays: 21,
    diseases: [
      { name: 'Powdery mildew', symptoms: 'White powdery patches on the upper leaf surface that spread and make leaves yellow and dry out.', treatment: 'Water at the base, space plants, remove badly affected leaves, and use sulphur or a labelled fungicide early.' },
    ],
  },
  {
    slug: 'basil', name: 'Basil', scientificName: 'Ocimum basilicum', category: 'Herb', mlPlant: '',
    description: 'A fast-growing culinary herb that loves heat and light.',
    care: {
      watering: 'Keep soil lightly moist; water when the top 2 cm is dry.', sunlight: 'Full sun, at least 6 hours.',
      soil: 'Light, well-drained potting mix; pH 6.0-7.0.', temperature: '20-30Â°C; very sensitive to cold.',
      humidity: 'Moderate.', fertilizer: 'Light liquid feed every 3-4 weeks.',
      growthStages: ['Seedling', 'Leafy growth', 'Flowering (pinch off buds)'],
      seasonalCare: 'Pinch off flower buds to keep leaves coming. Bring pots indoors before cold nights.',
    },
    wateringIntervalDays: 2, fertilizerIntervalDays: 28,
    diseases: [{ name: 'Downy mildew', symptoms: 'Yellowing between leaf veins with grey fuzz underneath.', treatment: 'Water at the base, give airflow, and remove affected leaves. Plant resistant varieties next time.' }],
  },
  {
    slug: 'tulsi', name: 'Tulsi (Holy Basil)', scientificName: 'Ocimum tenuiflorum', category: 'Herb', mlPlant: '',
    description: 'A hardy, aromatic herb widely grown in homes; it does well in warm climates and pots.',
    care: {
      watering: 'Water when the top layer of soil is dry; do not let water stand in the pot.', sunlight: 'Full sun to bright light, 4-6+ hours.',
      soil: 'Well-drained, fertile soil with some compost.', temperature: '20-35Â°C; protect from cold.',
      humidity: 'Tolerates a wide range.', fertilizer: 'Compost or a light organic feed every 4-6 weeks.',
      growthStages: ['Seedling', 'Bushy growth', 'Flowering'],
      seasonalCare: 'Trim flower spikes regularly to keep plants bushy. Reduce watering in cool weather.',
    },
    wateringIntervalDays: 2, fertilizerIntervalDays: 35, diseases: [],
  },
  {
    slug: 'mint', name: 'Mint', scientificName: 'Mentha spp.', category: 'Herb', mlPlant: '',
    description: 'A vigorous herb that spreads fast, so it is best grown in its own pot.',
    care: {
      watering: 'Keep soil consistently moist but not soggy.', sunlight: 'Partial shade to full sun.',
      soil: 'Rich, moist, well-drained soil.', temperature: '15-27Â°C.', humidity: 'Moderate to high.',
      fertilizer: 'Light feed every 4-6 weeks.', growthStages: ['Establishment', 'Spreading growth', 'Flowering'],
      seasonalCare: 'Cut back regularly to keep growth fresh. Divide crowded pots every year or two.',
    },
    wateringIntervalDays: 2, fertilizerIntervalDays: 35, diseases: [],
  },
  {
    slug: 'aloe-vera', name: 'Aloe Vera', scientificName: 'Aloe vera', category: 'Succulent', mlPlant: '',
    description: 'A hardy succulent that stores water in its leaves and prefers to be left alone.',
    care: {
      watering: 'Water deeply but only when the soil is completely dry. Overwatering is the most common cause of death.', sunlight: 'Bright light; some direct morning sun.',
      soil: 'Gritty cactus mix with excellent drainage.', temperature: '15-30Â°C; protect from frost.', humidity: 'Low.',
      fertilizer: 'Diluted succulent feed once or twice a year in the growing season.', growthStages: ['Establishment', 'Mature rosette', 'Offsets (pups)'],
      seasonalCare: 'Water less in winter. Repot when offsets crowd the pot.',
    },
    wateringIntervalDays: 10, fertilizerIntervalDays: 0,
    diseases: [{ name: 'Root rot', symptoms: 'Soft, mushy, yellow or brown lower leaves and a sour smell from the soil.', treatment: 'Unpot, cut away rotten roots, let the plant dry for a day or two, and repot in fresh gritty mix. Water less often.' }],
  },
];

for (const plant of PLANTS) {
  plant.imageUrl = `/plants/${plant.slug}.jpg`;
}

export const KNOWLEDGE = [
  { title: 'How to tell if you are overwatering', tags: ['watering', 'yellow leaves', 'root rot'], content: 'Signs of overwatering include yellowing lower leaves, soft or mushy stems, a sour smell from the soil, and mould on the soil surface. Check the soil with a finger 2-3 cm down: if it is still wet, wait. Make sure pots have drainage holes and never leave water standing in the saucer.' },
  { title: 'Signs of underwatering', tags: ['watering', 'wilting'], content: 'Underwatered plants wilt, leaf edges turn crisp and brown, and soil pulls away from the pot edge. Water slowly and deeply until it drains from the bottom, rather than giving frequent small sips.' },
  { title: 'Best time of day to water', tags: ['watering'], content: 'Water early in the morning so leaves dry during the day and roots have moisture for the heat. Evening is second best. Water at the base of the plant and avoid wetting leaves, which helps prevent fungal diseases.' },
  { title: 'Why leaves turn yellow', tags: ['yellow leaves', 'nutrients'], content: 'Yellow leaves can come from overwatering, underwatering, low nitrogen, too little light, or disease. Look at the pattern: older lower leaves yellowing evenly often points to water or nitrogen; yellow patches with spots point to disease; yellow with fine webbing points to mites.' },
  { title: 'Fungal disease prevention', tags: ['fungus', 'humidity', 'disease'], content: 'Fungal diseases spread in warm, humid, still conditions. Space plants, prune for airflow, water at soil level in the morning, mulch to stop splash, remove infected leaves quickly, and clean up fallen debris. Rotate vegetable crops so the same family is not planted in the same bed year after year.' },
  { title: 'Organic pest control basics', tags: ['pests', 'aphids', 'mites', 'neem'], content: 'Start with a strong spray of water to knock off aphids and mites. Then use insecticidal soap or neem oil in the evening, covering the undersides of leaves, and repeat after a week. Encourage ladybirds and lacewings by avoiding broad-spectrum sprays.' },
  { title: 'Fertiliser basics', tags: ['fertilizer', 'nutrients', 'npk'], content: 'The three numbers on a fertiliser (N-P-K) stand for nitrogen (leaves), phosphorus (roots and flowers) and potassium (fruit and overall health). Leafy plants like more nitrogen; fruiting plants like more potassium once flowers appear. Always follow the label and water the plant before feeding.' },
  { title: 'Caring for plants in hot weather', tags: ['heat', 'summer', 'sun'], content: 'In very hot weather, water in the early morning, mulch the soil, move pots out of reflected afternoon heat, and give young or sensitive plants shade cloth during the hottest hours. Do not fertilise heat-stressed plants.' },
  { title: 'Caring for plants during monsoon or heavy rain', tags: ['rain', 'monsoon', 'humidity'], content: 'Check that pots drain freely and lift them off the ground if needed. Skip watering when the soil is wet, stake tall plants, and watch for fungal disease as humidity rises. Remove yellowing leaves and keep leaves from touching wet soil.' },
  { title: 'Protecting plants from cold nights', tags: ['cold', 'frost', 'winter'], content: 'Move pots against a warm wall or indoors. Cover garden plants overnight with cloth or fleece (not plastic touching the leaves) and remove the cover in the morning. Water the soil in the afternoon, as moist soil holds heat better than dry soil.' },
  { title: 'Starting a plant from seed', tags: ['seeds', 'germination', 'seedling'], content: 'Use a fine seed-starting mix, sow at about twice the seed diameter, keep it evenly moist and warm, and give seedlings strong light as soon as they emerge. Harden them off for a week before moving outdoors.' },
  { title: 'Repotting a plant', tags: ['repot', 'pots', 'roots'], content: 'Repot when roots circle the pot or come out of the drainage holes. Choose a pot only one size larger, use fresh potting mix, and water well afterwards. Avoid repotting during extreme heat or while the plant is flowering.' },
];

