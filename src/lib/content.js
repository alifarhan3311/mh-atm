import cash from '@/assets/cash.webp';
import processing from '@/assets/processing.webp';
import equipment from '@/assets/equipment.webp';
import telecom from '@/assets/telecom.webp';
import maintenance from '@/assets/maintenance.webp';
import city from '@/assets/city.webp';
import retail from '@/assets/retail.webp';
import turnkey from '@/assets/turnkey.webp';
import force from '@/assets/force.webp';

export const PHONE = { label: '1-844-939-9378', href: 'tel:+18449399378' };
export const PHONE_LOCAL = { label: '(437) 410-2121', href: 'tel:+14374102121' };
export const EMAIL = 'info@mhatm.ca';

export const NAV = [
  { to: '/', label: 'Home' },
  { to: '/atm-machines', label: 'ATM machines' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export const CREDENTIALS = ['Interac® member', '10,000+ ATMs deployed', 'Level 1 PCI-PTS certified', 'UL-291 vaults', 'EMV chip and tap', '24/7 Ontario dispatch'];

export const PROGRAMS = [
  {
    id: 'turnkey', name: 'Turnkey Free Placement', short: 'Turnkey free', share: 0.4, figure: '$0', caption: 'capital outlay', image: retail,
    text: 'We supply the machine, install it, load the insured cash and keep it running. You get a share of the surcharge every month.',
    points: ['ATM, vault and signage included', 'Insured cash loading by our crews', 'Monthly surcharge share by direct deposit'],
    cta: 'Request free placement',
  },
  {
    id: 'cash-load', name: 'Merchant Cash Load', short: 'Merchant cash load', share: 0.8, figure: '80%', caption: 'of the surcharge, at most', image: cash,
    text: 'Load the vault with cash from your own register. Withdrawals settle to your bank the next business day, and you keep most of the fee.',
    points: ['Fewer trips to the bank', 'Next-business-day settlement', 'We still handle service and parts'],
    cta: 'Ask about cash load',
  },
  {
    id: 'own', name: 'Own ATM & Keep 100%', short: 'Own your ATM', share: 1, figure: '100%', caption: 'of the surcharge kept', image: force,
    text: 'Buy a Nautilus Hyosung or Genmega machine outright. We process the transactions at wholesale rates and you keep every surcharge dollar.',
    points: ['Outright hardware purchase', 'Wholesale processing', 'Service available when you want it'],
    cta: 'Price a machine',
  },
];

export const VENUES = [
  { id: 'convenience', label: 'Convenience store', tx: 35, fee: 3.25 },
  { id: 'bar', label: 'Bar and nightlife', tx: 70, fee: 3.75 },
  { id: 'cannabis', label: 'Cannabis retail', tx: 90, fee: 3.5 },
  { id: 'hotel', label: 'Hotel lobby', tx: 50, fee: 3.5 },
  { id: 'plaza', label: 'Plaza or cafe', tx: 25, fee: 3 },
];

export const STEPS = [
  { title: 'Site and traffic audit', when: 'Same business day', text: 'An Ontario placement specialist looks at foot traffic, floor visibility and the right surcharge for your venue.' },
  { title: '48-hour installation', when: 'No store disruption', text: 'Our technicians bolt down the UL-291 vault, switch on encrypted LTE and test Interac® tap.' },
  { title: 'Insured cash loading', when: 'Vault fully covered', text: 'Crews restock the cassettes from live low-cash alerts, or you load your own register cash.' },
  { title: 'Monthly CAD payouts', when: 'Direct EFT deposit', text: 'Your surcharge earnings land in your Canadian business account each month, with a clear statement.' },
];

const maps = (q) => ({
  embed: `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=14&output=embed`,
  link: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
});

export const HUBS = [
  {
    id: 'scarborough', city: 'Scarborough', region: 'East GTA', street: '3001 Markham Road, Unit #20', postal: 'Scarborough, ON M1X 1L6',
    covers: 'Toronto, Scarborough, Markham, Durham and Eastern Ontario', hours: 'Mon to Fri, 8:30 AM to 6:00 PM', note: 'Our main staging warehouse for the east side, where machines are prepared and cash routes start.',
    ...maps('3001 Markham Road Unit 20, Scarborough, ON M1X 1L6'),
  },
  {
    id: 'mississauga', city: 'Mississauga', region: 'West GTA', street: '7015 Tranmere Drive, Unit #2', postal: 'Mississauga, ON L5S 1T7',
    covers: 'Mississauga, Brampton, Oakville, Hamilton and Southwestern Ontario', hours: 'Mon to Fri, 8:30 AM to 6:00 PM', note: 'Next to Pearson Airport, serving the west side and the Golden Horseshoe.',
    ...maps('7015 Tranmere Drive Unit 2, Mississauga, ON L5S 1T7'),
  },
  {
    id: 'timmins', city: 'Timmins', region: 'Northern Ontario', street: '380 Pine Street South', postal: 'Timmins, ON P4N 2J9',
    covers: 'Timmins, Sudbury, North Bay, Sault Ste. Marie and Highways 11 and 17', hours: 'Mon to Fri, 8:30 AM to 5:30 PM', note: 'A permanent northern base with winter-ready vans, cash and parts.',
    ...maps('380 Pine Street South, Timmins, ON P4N 2J9'),
  },
];

export const MACHINES = [
  {
    id: 'halo', name: 'Nautilus Hyosung Halo II', short: 'Halo II', text: 'A compact machine for convenience stores, cafes and small shops, with a low cost to run.',
    specs: { 'Note capacity': '1,000 to 2,000', Cassettes: '1, up to 2', Display: '10.1" colour LCD', 'Card and tap': 'EMV chip and NFC tap', Connection: 'TCP/IP, 4G LTE, dial-up', Vault: 'UL-291 business hours', Weight: '210 lb', Accessibility: 'AODA audio and tactile keypad' },
  },
  {
    id: 'ce', name: 'Nautilus Hyosung 2700 CE', short: '2700 CE', text: 'A modular machine for bars, hotels and busy plazas that need more than one denomination.',
    specs: { 'Note capacity': '2,000 to 6,000', Cassettes: '1 to 3, modular', Display: '10.2" high-contrast LCD', 'Card and tap': 'EMV, NFC and PCI-PTS 3.0', Connection: 'Dual TCP/IP, LTE, dial-up', Vault: 'UL-291, Level 1 optional', Weight: '265 lb', Accessibility: 'Voice guidance and braille keypad' },
  },
  {
    id: 'force', name: 'Nautilus Hyosung Force MX2800SE', short: 'Force MX2800SE', text: 'The largest of the three, with a touchscreen, for event venues, casinos and sites that never close.',
    specs: { 'Note capacity': '2,000 to 6,000', Cassettes: 'Up to 3, lockable', Display: '12.1" anti-glare touch', 'Card and tap': 'EMV, NFC, anti-skim bezel', Connection: 'TLS 1.3 TCP/IP, dual-SIM LTE', Vault: 'UL-291 or Level 1', Weight: '315 lb', Accessibility: 'ADA and AODA reach and audio' },
  },
];
export const MACHINE_OPTIONS = [...MACHINES.map((m) => m.name), 'Not sure, recommend one'];

export const SERVICES = [
  {
    id: 'cash', name: 'Cash Management', image: cash, summary: 'We keep the vault stocked through weekends and holidays, so your staff never carry cash.',
    detail: 'We run armoured cash transport, vault forecasting and reconciliation across Ontario. Low-cash alerts reach us before the machine runs dry.',
    can: ['Full vault cash with no merchant capital on turnkey placements', 'Load forecasts by day of the week and season', 'Hybrid loading for venues that recycle register cash', 'Live vault balance with low-cash alerts', 'Reconciliation with a clear monthly statement'],
    included: ['Insured vault cash and transit', 'Scheduled and emergency fills', 'Online balance dashboard'],
  },
  {
    id: 'processing', name: 'Transaction Processing', image: processing, summary: 'Quick approvals for Interac®, Visa, Mastercard, Plus and Cirrus, settled to your bank the next business day.',
    detail: 'Transactions run over redundant, PCI-PTS certified Canadian switching. Every approved withdrawal settles electronically into your business account.',
    can: ['Sub-second routing on a Canadian network', 'EMV chip and PIN, plus contactless tap', 'Surcharge notices and prompts in English and French', 'Live portal for withdrawals, fees and settlements', 'No hidden statement fees'],
    included: ['Card network sponsorship', 'Daily CAD settlement and tax summaries', 'Merchant reporting portal'],
  },
  {
    id: 'equipment', name: 'Equipment and Supplies', image: equipment, summary: 'Machines, vaults, signs, receipt paper and spare parts, all stocked in our Ontario warehouses.',
    detail: 'We stock Nautilus Hyosung machines, UL-291 and Level 1 vaults, lit toppers, window decals and receipt rolls, ready to go out.',
    can: ['Machines set up and tested in Ontario before delivery', 'Steel floor bolting by our own installers', 'Lit toppers and storefront signs', 'Receipt paper restocked on each visit', 'Replacement parts held locally'],
    included: ['Chip and tap machine, bolted down', 'Sign and window decal kit', 'Ongoing receipt paper'],
  },
  {
    id: 'telecom', name: 'Telecommunications', image: telecom, summary: 'An encrypted 4G LTE link of its own. No phone line, and nothing touching your store Wi-Fi.',
    detail: 'Each machine gets a managed Canadian LTE modem with TLS 1.3 encryption and automatic failover, separate from your store network.',
    can: ['Canadian LTE data plan managed by us', 'VPN tunnel kept apart from your POS', 'Multi-carrier SIM for downtown and northern sites', 'Antenna kits for basements and concrete plazas', 'Round-the-clock signal checks'],
    included: ['Managed LTE router and SIM', 'TLS 1.3 encryption setup', 'Remote monitoring and reboot'],
  },
  {
    id: 'maintenance', name: 'Maintenance', image: maintenance, summary: 'Call at any hour and reach our Ontario dispatch desk, with technicians already on the road.',
    detail: 'Our own technicians work out of Scarborough, Mississauga and Timmins, in vans stocked with dispensers, keypads, card readers and power supplies.',
    can: ['Same-day visits across the GTA and northern hubs', 'Remote diagnostics that clear over 60% of resets', 'Preventive care for rollers, belts and card readers', 'Parts and labour covered on turnkey and managed plans', 'A technician on the phone 365 days a year'],
    included: ['24/7 support and fault alerts', 'Cleaning and firmware updates', 'On-site repair with OEM parts'],
  },
];
export const SERVICE_OPTIONS = [...SERVICES.map((s) => s.name), 'Full-Stack Turnkey Package'];

export const PHOTOS = [
  { image: cash, label: 'Cash management' }, { image: retail, label: 'Retail placement' }, { image: maintenance, label: 'Field maintenance' },
  { image: city, label: 'Downtown Toronto' }, { image: processing, label: 'Contactless payments' }, 
  { image: telecom, label: 'Wireless monitoring' }, { image: turnkey, label: 'Freestanding unit' }, { image: equipment, label: 'Equipment and supplies' }, { image: force, label: 'Hyosung Force' },
];
export { city as cityPhoto };

export const MILESTONES = [
  { year: 2007, title: 'Founded in Ontario', text: 'We start as a Canadian-owned ATM partner with a simple promise: local people, reliable cash and clear terms.' },
  { year: 2009, title: 'First GTA placements', text: 'Convenience stores, plazas, restaurants and venues across Toronto and Peel Region.' },
  { year: 2011, title: 'Interac® member', text: 'Direct access to the Canadian network, with no third-party broker in between.' },
  { year: 2013, title: 'Scarborough opens', text: 'An east-side base for installs, maintenance and vault management.' },
  { year: 2016, title: 'Mississauga opens', text: 'A west-side centre near Pearson for hospitality, fuel and retail.' },
  { year: 2018, title: 'North to Timmins', text: 'A permanent northern base for businesses along Highways 11 and 17.' },
  { year: 2022, title: '10,000 ATMs', text: 'More than 10,000 placements and upgrades across the province.' },
  { year: 2024, title: 'Tap on every machine', text: 'The fleet moves to Level 1 PCI-PTS keypads, chip and tap readers and LTE failover.' },
];

export const PILLARS = [
  { title: 'Reliability', stat: '99.6% fleet uptime', text: 'Low-cash alerts, two network paths and parts kept close by.' },
  { title: 'Compliance', stat: 'Interac® and PCI-PTS', text: 'Encrypted keypads, chip and tap, voice guidance and UL-291 vaults.' },
  { title: 'Local service', stat: '3 Ontario hubs', text: 'Our own technicians in stocked vans. No outsourced call centre.' },
  { title: 'Clear terms', stat: 'Plain merchant splits', text: 'See every withdrawal and payout, with no surprise deductions.' },
];

export const REGIONS = [
  { name: 'Greater Toronto Area', hub: 'Scarborough and Mississauga', cities: 'Toronto, Mississauga, Brampton, Markham, Vaughan', note: 'Same-day technicians and scheduled cash loads.' },
  { name: 'Golden Horseshoe', hub: 'Mississauga', cities: 'Oakville, Burlington, Hamilton, St. Catharines, Niagara Falls', note: 'Daily highway routes for venues, plazas and tourism.' },
  { name: 'Eastern Ontario', hub: 'Scarborough', cities: 'Oshawa, Belleville, Kingston, Ottawa Valley, Peterborough', note: 'Dedicated routes with LTE failover.' },
  { name: 'Southwestern Ontario', hub: 'Mississauga', cities: 'Kitchener-Waterloo, Guelph, London, Sarnia, Windsor', note: 'Turnkey and merchant-loaded machines in university and border cities.' },
  { name: 'Central Ontario', hub: 'Scarborough and Mississauga', cities: 'Barrie, Orillia, Collingwood, Muskoka, Kawartha Lakes', note: 'Ready for summer resorts and winter weekends.' },
  { name: 'Northern Ontario', hub: 'Timmins', cities: 'Timmins, Sudbury, North Bay, Sault Ste. Marie, Kapuskasing', note: 'Local dispatch from Pine Street South in every season.' },
];

export const TESTIMONIALS = [
  { quote: 'We have never missed a Friday night cash rush. The Mississauga crew reloads before the cassette runs low, and our commission arrives like clockwork.', who: 'Convenience store', where: 'Mississauga' },
  { quote: 'An in-house ATM lowered our card fees almost immediately and gave dinner guests an easy way to tip in cash.', who: 'Restaurant and lounge', where: 'Scarborough' },
  { quote: 'Because they work right out of Timmins, our ATM stays online through -35°C storms and keeps highway drivers stopping at our pumps.', who: 'Gas station', where: 'Timmins' },
];
