// ============================================
// AirCare — Demo Data
// All data below is simulated for demonstration
// ============================================

export const cities = [
  { id: 'delhi', name: 'Delhi', state: 'NCR' },
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra' },
  { id: 'kolkata', name: 'Kolkata', state: 'West Bengal' },
  { id: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh' },
  { id: 'patna', name: 'Patna', state: 'Bihar' },
  { id: 'chandigarh', name: 'Chandigarh', state: 'Punjab' },
];

export function getAqiLevel(aqi) {
  if (aqi <= 50) return { label: 'Good', color: '#4CAF50', bgColor: '#E8F5E9', textColor: '#1B5E20' };
  if (aqi <= 100) return { label: 'Moderate', color: '#FFB300', bgColor: '#FFF8E1', textColor: '#E65100' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive', color: '#FF9800', bgColor: '#FFF3E0', textColor: '#BF360C' };
  if (aqi <= 200) return { label: 'Unhealthy', color: '#E53935', bgColor: '#FFEBEE', textColor: '#B71C1C' };
  if (aqi <= 300) return { label: 'Very Unhealthy', color: '#8E24AA', bgColor: '#F3E5F5', textColor: '#4A148C' };
  return { label: 'Hazardous', color: '#880E4F', bgColor: '#FCE4EC', textColor: '#880E4F' };
}

export function getAqiGradient(aqi) {
  if (aqi <= 50) return 'linear-gradient(135deg, #66BB6A, #43A047)';
  if (aqi <= 100) return 'linear-gradient(135deg, #FFD54F, #FFB300)';
  if (aqi <= 150) return 'linear-gradient(135deg, #FFB74D, #FF9800)';
  if (aqi <= 200) return 'linear-gradient(135deg, #EF5350, #E53935)';
  if (aqi <= 300) return 'linear-gradient(135deg, #AB47BC, #8E24AA)';
  return 'linear-gradient(135deg, #AD1457, #880E4F)';
}

export const cityAirData = {
  delhi: {
    aqi: 287,
    pm25: 198,
    pm10: 312,
    no2: 67,
    so2: 24,
    co: 3.2,
    o3: 18,
    pollutionSource: 'Stubble burning + vehicular emissions + construction dust',
    recommendation: 'Avoid prolonged outdoor activity. Use N95 masks when outside. Keep windows closed.',
    hourlyData: [
      { hour: '6 AM', aqi: 310 },
      { hour: '7 AM', aqi: 325 },
      { hour: '8 AM', aqi: 298 },
      { hour: '9 AM', aqi: 287 },
      { hour: '10 AM', aqi: 265 },
      { hour: '11 AM', aqi: 248 },
      { hour: '12 PM', aqi: 232 },
      { hour: '1 PM', aqi: 220 },
      { hour: '2 PM', aqi: 215 },
      { hour: '3 PM', aqi: 228 },
      { hour: '4 PM', aqi: 255 },
      { hour: '5 PM', aqi: 278 },
      { hour: '6 PM', aqi: 302 },
      { hour: '7 PM', aqi: 318 },
      { hour: '8 PM', aqi: 330 },
    ],
  },
  mumbai: {
    aqi: 142,
    pm25: 78,
    pm10: 145,
    no2: 42,
    so2: 15,
    co: 1.8,
    o3: 32,
    pollutionSource: 'Vehicular emissions + industrial activity',
    recommendation: 'Sensitive groups should limit prolonged outdoor exertion.',
    hourlyData: [
      { hour: '6 AM', aqi: 128 },
      { hour: '7 AM', aqi: 135 },
      { hour: '8 AM', aqi: 148 },
      { hour: '9 AM', aqi: 155 },
      { hour: '10 AM', aqi: 142 },
      { hour: '11 AM', aqi: 130 },
      { hour: '12 PM', aqi: 125 },
      { hour: '1 PM', aqi: 118 },
      { hour: '2 PM', aqi: 115 },
      { hour: '3 PM', aqi: 122 },
      { hour: '4 PM', aqi: 138 },
      { hour: '5 PM', aqi: 152 },
      { hour: '6 PM', aqi: 158 },
      { hour: '7 PM', aqi: 148 },
      { hour: '8 PM', aqi: 140 },
    ],
  },
  kolkata: {
    aqi: 198,
    pm25: 132,
    pm10: 215,
    no2: 55,
    so2: 20,
    co: 2.4,
    o3: 25,
    pollutionSource: 'Industrial emissions + vehicular pollution + waste burning',
    recommendation: 'Limit prolonged outdoor activity. Children and elderly should stay indoors.',
    hourlyData: [
      { hour: '6 AM', aqi: 210 },
      { hour: '7 AM', aqi: 220 },
      { hour: '8 AM', aqi: 205 },
      { hour: '9 AM', aqi: 198 },
      { hour: '10 AM', aqi: 185 },
      { hour: '11 AM', aqi: 172 },
      { hour: '12 PM', aqi: 165 },
      { hour: '1 PM', aqi: 158 },
      { hour: '2 PM', aqi: 155 },
      { hour: '3 PM', aqi: 168 },
      { hour: '4 PM', aqi: 185 },
      { hour: '5 PM', aqi: 195 },
      { hour: '6 PM', aqi: 212 },
      { hour: '7 PM', aqi: 225 },
      { hour: '8 PM', aqi: 232 },
    ],
  },
  lucknow: {
    aqi: 256,
    pm25: 172,
    pm10: 278,
    no2: 58,
    so2: 22,
    co: 2.9,
    o3: 20,
    pollutionSource: 'Crop residue burning + road dust + brick kilns',
    recommendation: 'Avoid outdoor exercise. Use air purifier indoors if available.',
    hourlyData: [
      { hour: '6 AM', aqi: 275 },
      { hour: '7 AM', aqi: 285 },
      { hour: '8 AM', aqi: 268 },
      { hour: '9 AM', aqi: 256 },
      { hour: '10 AM', aqi: 238 },
      { hour: '11 AM', aqi: 222 },
      { hour: '12 PM', aqi: 210 },
      { hour: '1 PM', aqi: 200 },
      { hour: '2 PM', aqi: 195 },
      { hour: '3 PM', aqi: 208 },
      { hour: '4 PM', aqi: 230 },
      { hour: '5 PM', aqi: 252 },
      { hour: '6 PM', aqi: 270 },
      { hour: '7 PM', aqi: 288 },
      { hour: '8 PM', aqi: 298 },
    ],
  },
  patna: {
    aqi: 312,
    pm25: 225,
    pm10: 348,
    no2: 72,
    so2: 28,
    co: 3.8,
    o3: 15,
    pollutionSource: 'Agricultural burning + brick kilns + vehicular emissions',
    recommendation: 'Stay indoors. Seal windows. Hazardous air quality.',
    hourlyData: [
      { hour: '6 AM', aqi: 335 },
      { hour: '7 AM', aqi: 348 },
      { hour: '8 AM', aqi: 325 },
      { hour: '9 AM', aqi: 312 },
      { hour: '10 AM', aqi: 290 },
      { hour: '11 AM', aqi: 272 },
      { hour: '12 PM', aqi: 258 },
      { hour: '1 PM', aqi: 245 },
      { hour: '2 PM', aqi: 240 },
      { hour: '3 PM', aqi: 255 },
      { hour: '4 PM', aqi: 280 },
      { hour: '5 PM', aqi: 305 },
      { hour: '6 PM', aqi: 328 },
      { hour: '7 PM', aqi: 342 },
      { hour: '8 PM', aqi: 355 },
    ],
  },
  chandigarh: {
    aqi: 175,
    pm25: 112,
    pm10: 188,
    no2: 48,
    so2: 18,
    co: 2.1,
    o3: 28,
    pollutionSource: 'Stubble burning (seasonal) + vehicular emissions',
    recommendation: 'Reduce prolonged outdoor exertion. Sensitive groups should stay indoors.',
    hourlyData: [
      { hour: '6 AM', aqi: 192 },
      { hour: '7 AM', aqi: 198 },
      { hour: '8 AM', aqi: 185 },
      { hour: '9 AM', aqi: 175 },
      { hour: '10 AM', aqi: 162 },
      { hour: '11 AM', aqi: 148 },
      { hour: '12 PM', aqi: 138 },
      { hour: '1 PM', aqi: 130 },
      { hour: '2 PM', aqi: 128 },
      { hour: '3 PM', aqi: 140 },
      { hour: '4 PM', aqi: 158 },
      { hour: '5 PM', aqi: 172 },
      { hour: '6 PM', aqi: 188 },
      { hour: '7 PM', aqi: 195 },
      { hour: '8 PM', aqi: 202 },
    ],
  },
};

export function getActionPlan(cityId) {
  const data = cityAirData[cityId];
  if (!data) return [];
  const aqi = data.aqi;

  // Find the best outdoor window
  const bestHour = data.hourlyData.reduce((best, current) =>
    current.aqi < best.aqi ? current : best
  );

  const tasks = [
    {
      id: 'outdoor-time',
      icon: 'Sun',
      title: 'Best time to go outdoors',
      description: `${bestHour.hour} — AQI expected around ${bestHour.aqi}`,
      priority: aqi > 200 ? 'critical' : aqi > 150 ? 'high' : 'medium',
      category: 'timing',
    },
    {
      id: 'exercise',
      icon: 'Dumbbell',
      title: 'Exercise recommendation',
      description: aqi > 200
        ? 'Move all workouts indoors. Avoid jogging or cycling outside.'
        : aqi > 150
          ? 'Light indoor exercise only. Skip outdoor runs.'
          : 'Light outdoor exercise OK during low-AQI windows.',
      priority: aqi > 200 ? 'critical' : 'high',
      category: 'health',
    },
    {
      id: 'school-commute',
      icon: 'GraduationCap',
      title: 'School & commute precautions',
      description: aqi > 300
        ? 'Consider keeping children home. Use sealed transport for commute.'
        : aqi > 200
          ? 'N95 masks required for children. Use car/metro over auto-rickshaw.'
          : 'Standard precautions. Masks recommended for sensitive individuals.',
      priority: aqi > 250 ? 'critical' : 'high',
      category: 'commute',
    },
    {
      id: 'windows',
      icon: 'DoorOpen',
      title: 'Window opening advisory',
      description: aqi > 200
        ? 'Keep all windows and doors sealed. Use door draft stoppers.'
        : aqi > 150
          ? 'Open windows briefly during 1 PM – 3 PM only if AQI dips.'
          : 'Short ventilation OK during afternoon low-AQI period.',
      priority: aqi > 200 ? 'critical' : 'medium',
      category: 'home',
    },
    {
      id: 'indoor-clean',
      icon: 'SprayCanIcon',
      title: 'Indoor cleaning',
      description: 'Wet-mop floors (don\'t sweep — it resuspends particles). Wipe surfaces with damp cloth.',
      priority: 'medium',
      category: 'home',
    },
    {
      id: 'mask',
      icon: 'ShieldCheck',
      title: 'Mask recommendation',
      description: aqi > 200
        ? 'N95/N99 mask mandatory for ANY outdoor exposure. Cloth masks won\'t protect.'
        : aqi > 150
          ? 'N95 mask recommended when outdoors for more than 15 minutes.'
          : 'Mask optional for healthy adults. Recommended for sensitive groups.',
      priority: aqi > 200 ? 'critical' : aqi > 150 ? 'high' : 'low',
      category: 'protection',
    },
    {
      id: 'hydrate',
      icon: 'GlassWater',
      title: 'Stay hydrated',
      description: 'Drink warm water with tulsi or ginger. Jaggery and ghee can help reduce throat irritation.',
      priority: 'medium',
      category: 'health',
    },
    {
      id: 'purifier',
      icon: 'Wind',
      title: 'Air purifier usage',
      description: aqi > 200
        ? 'Run air purifier on highest setting in bedroom. Close doors between rooms.'
        : 'Run air purifier on medium. Focus on sleeping areas.',
      priority: aqi > 200 ? 'high' : 'medium',
      category: 'home',
    },
  ];

  return tasks;
}

export const indoorAirHacks = [
  {
    id: 'wet-towel',
    title: 'Wet towel on windows',
    description: 'Hang a damp towel or muslin cloth over windows. It traps fine dust particles entering from outside.',
    cost: 'Free',
    costType: 'free',
    whyItHelps: 'Moisture captures PM2.5/PM10 particles before they enter your room.',
    limitation: 'Needs re-wetting every few hours. Limited effectiveness for very fine particles.',
    icon: 'Droplets',
  },
  {
    id: 'indoor-plants',
    title: 'Indoor air-purifying plants',
    description: 'Keep money plant, snake plant, or areca palm indoors — they absorb some toxins naturally.',
    cost: '₹100–300 per plant',
    costType: 'low',
    whyItHelps: 'NASA studies show certain plants can absorb formaldehyde, benzene, and CO₂.',
    limitation: 'Plants alone can\'t substitute for purifiers in heavily polluted areas.',
    icon: 'Leaf',
  },
  {
    id: 'diy-purifier',
    title: 'DIY box fan purifier',
    description: 'Tape a HEPA filter (₹300–500) to a box fan or table fan. Run it in your bedroom.',
    cost: '₹500–800 total',
    costType: 'low',
    whyItHelps: 'Studies show DIY purifiers can reduce PM2.5 by 60–80% in a closed room.',
    limitation: 'Not as effective as commercial purifiers. Filter needs replacement every 2–3 months.',
    icon: 'Fan',
  },
  {
    id: 'seal-gaps',
    title: 'Seal door and window gaps',
    description: 'Use old towels, newspaper rolls, or foam tape to block gaps under doors and around windows.',
    cost: 'Free – ₹200',
    costType: 'free',
    whyItHelps: 'Prevents infiltration of outdoor polluted air through cracks and gaps.',
    limitation: 'May reduce ventilation. Open briefly during afternoon for fresh air exchange.',
    icon: 'DoorClosed',
  },
  {
    id: 'steam-inhalation',
    title: 'Steam inhalation',
    description: 'Inhale steam with eucalyptus oil or ajwain (carom seeds) for 5–10 mins before bed.',
    cost: 'Free – ₹50',
    costType: 'free',
    whyItHelps: 'Clears nasal passages, reduces throat irritation from PM2.5 exposure.',
    limitation: 'Provides symptom relief only — doesn\'t reduce indoor pollution.',
    icon: 'CloudFog',
  },
  {
    id: 'beeswax-candle',
    title: 'Beeswax candles',
    description: 'Burn pure beeswax candles — they release negative ions that bind to pollutant particles.',
    cost: '₹200–400',
    costType: 'low',
    whyItHelps: 'Negative ions cause airborne particles to settle, reducing inhalation risk.',
    limitation: 'Effect is mild and limited to small areas. Don\'t use scented/paraffin candles.',
    icon: 'Flame',
  },
  {
    id: 'salt-lamp',
    title: 'Himalayan salt lamp',
    description: 'Place a salt lamp in your room — it may help by releasing trace negative ions when heated.',
    cost: '₹400–800',
    costType: 'low',
    whyItHelps: 'Some studies suggest negative ions can reduce airborne allergens.',
    limitation: 'Scientific evidence is weak. Best used as a supplement, not a primary solution.',
    icon: 'Lightbulb',
  },
  {
    id: 'activated-charcoal',
    title: 'Activated charcoal bags',
    description: 'Place activated charcoal bags near windows and in corners of rooms.',
    cost: '₹150–300',
    costType: 'low',
    whyItHelps: 'Charcoal absorbs volatile organic compounds (VOCs) and odors.',
    limitation: 'Needs replacement every 1–2 months. Minimal impact on PM2.5.',
    icon: 'Package',
  },
];

export const cleanerRoutines = [
  {
    id: 'walking',
    activity: 'Walking',
    icon: 'Footprints',
    recommendations: [
      { label: 'Best time', value: '12 PM – 3 PM (lowest AQI window)' },
      { label: 'Duration', value: 'Max 20 minutes on high-AQI days' },
      { label: 'Route', value: 'Prefer tree-lined parks over main roads' },
      { label: 'Protection', value: 'N95 mask if AQI > 200' },
    ],
    alternativeIndoor: 'Walk on treadmill or do indoor walking workout videos',
  },
  {
    id: 'cycling',
    activity: 'Cycling',
    icon: 'Bike',
    recommendations: [
      { label: 'Best time', value: '1 PM – 3 PM only' },
      { label: 'Duration', value: 'Skip entirely if AQI > 200' },
      { label: 'Route', value: 'Avoid main roads and traffic junctions' },
      { label: 'Protection', value: 'N95 mask + eye protection' },
    ],
    alternativeIndoor: 'Stationary bike or indoor cycling class',
  },
  {
    id: 'commute',
    activity: 'Daily Commute',
    icon: 'Car',
    recommendations: [
      { label: 'Vehicle', value: 'Prefer car/metro with windows up over two-wheeler' },
      { label: 'Timing', value: 'Avoid 7–9 AM and 5–8 PM peak pollution' },
      { label: 'Inside car', value: 'Set AC to recirculation mode, use cabin air filter' },
      { label: 'Protection', value: 'N95 mask at bus stops and auto rides' },
    ],
    alternativeIndoor: 'Work from home when possible',
  },
  {
    id: 'outdoor-exercise',
    activity: 'Outdoor Exercise',
    icon: 'TreePine',
    recommendations: [
      { label: 'Best time', value: '12 PM – 2 PM when AQI is lowest' },
      { label: 'Intensity', value: 'Low-to-moderate only. No sprints or HIIT outdoors.' },
      { label: 'Duration', value: 'Max 30 mins on moderate days. Skip on bad days.' },
      { label: 'Location', value: 'Enclosed parks > open grounds. Avoid near traffic.' },
    ],
    alternativeIndoor: 'Yoga, bodyweight workouts, or indoor gym',
  },
];

export const aiResponses = {
  'Is it safe to go for a morning walk?': {
    answer: 'Based on current AQI levels, morning walks (6–8 AM) are NOT recommended as pollution peaks during early morning hours due to temperature inversion. The safest window is typically 12 PM – 3 PM when AQI dips. If you must walk in the morning, wear an N95 mask and limit duration to 15 minutes.',
    category: 'exercise',
  },
  'Should I send my child to school today?': {
    answer: 'With current AQI above 200, consider these precautions: Ensure your child wears a properly fitted N95 mask (not cloth). Prefer car-pool or enclosed transport over auto-rickshaws. Pack a water bottle for hydration. Check if the school has air purifiers in classrooms. If AQI crosses 400, many schools in Delhi-NCR close — check advisories.',
    category: 'children',
  },
  'What mask should I use?': {
    answer: 'For AQI above 200, only N95 or N99 masks provide meaningful protection against PM2.5 particles. Cloth masks and surgical masks do NOT filter fine particles. Look for masks with an exhalation valve for comfort. Replace disposable N95s every 2–3 days. Children need child-sized N95s — adult masks leave gaps around small faces.',
    category: 'protection',
  },
  'Can I open windows for ventilation?': {
    answer: 'During peak pollution (AQI > 200), keep windows sealed. The best ventilation window is typically 1 PM – 3 PM when AQI is at its daily low. Open windows for 10–15 minutes during this period for air exchange, then seal again. Use damp towels on window frames to filter incoming air if you must ventilate.',
    category: 'home',
  },
  'How do I protect my elderly parents?': {
    answer: 'Elderly individuals are at higher risk from air pollution. Key steps: Keep them indoors as much as possible. Run air purifier in their room 24/7. Ensure prescribed respiratory medications are stocked. Keep them hydrated with warm fluids. Watch for symptoms like breathlessness, chest tightness, or persistent cough — seek medical help immediately if these appear.',
    category: 'elderly',
  },
  'Is an air purifier worth buying?': {
    answer: 'Yes, an air purifier with a HEPA filter is one of the most effective indoor solutions. For a 150 sq ft room, purifiers starting at ₹5,000–8,000 can reduce PM2.5 by 80–90%. Budget option: DIY box-fan purifier with a HEPA filter (₹500–800 total). Close doors to the room you\'re purifying for maximum effect. Run it on high 30 mins before entering the room.',
    category: 'home',
  },
};

export const quickQuestions = [
  'Is it safe to go for a morning walk?',
  'Should I send my child to school today?',
  'What mask should I use?',
  'Can I open windows for ventilation?',
  'How do I protect my elderly parents?',
  'Is an air purifier worth buying?',
];
