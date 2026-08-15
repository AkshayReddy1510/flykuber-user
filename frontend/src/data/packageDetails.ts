export interface DayPlan {
  title: string
  points: string[]
}

export interface PackageDetailContent {
  startingPoint: string
  destinations: string
  note?: string
  itinerary: DayPlan[]
  inclusions: string[]
  exclusions: string[]
  hotels: { place: string; stay: string }[]
  priceNote: string
  termsAndConditions: string[]
  inquiryOnly?: boolean
  charterPricing?: boolean
  perPersonLabel?: boolean
  listPrice?: number
  charterPrice?: number
}

export const CHAR_DHAM_CHARTER_PRICE = 1260000

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Shared helicopter operator / service policies for heli packages. */
export const HELI_SERVICE_TERMS: string[] = [
  'Exact timings are tentative and may vary with weather, helicopter operator policies, and temple schedules.',
  'Flights may be delayed, rescheduled, or cancelled due to weather, technical snag, or flying restrictions. Extra stay arising from such situations is not included unless agreed in writing.',
  'Passenger weight limits apply as advised by the helicopter operator. Excess weight may attract additional charges (e.g. ₹2,500/kg or ₹1,500/kg where applicable).',
  'VIP darshan is subject to temple and government rules and is not guaranteed by FlyKuber or the heli operator.',
  'Personal expenses, extra sightseeing, travel insurance, tips, and special poojas (e.g. Mahaabhishek, Rudrabhishek) are not included unless expressly agreed in the quote.',
  'Final itinerary, aircraft allocation, and hotel category are confirmed only after FlyKuber and the operating heli service accept the booking.',
  'A 25% advance is payable to confirm the booking. The remaining 75% must be paid at least 15 days before departure.',
]

const CHAR_DHAM_DETAILS: PackageDetailContent = {
  startingPoint: 'Dehradun (Jolly Grant Airport / Sahastradhara Helipad)',
  destinations: 'Yamunotri, Gangotri, Kedarnath, Badrinath',
  note: 'Exact timings may vary with weather, helicopter operator policies, and temple schedules. All timings are tentative.',
  itinerary: [
    {
      title: 'Day 1: Arrival in Dehradun',
      points: [
        'Arrive at Jolly Grant Airport by 2:00 PM',
        'AC transfer to a 5/4-star hotel',
        'Welcome briefing, branded duffle bag (5 kg), and itinerary kit',
        'Overnight stay in Dehradun · Dinner',
      ],
    },
    {
      title: 'Day 2: Dehradun → Yamunotri',
      points: [
        'Helicopter to Kharsali Helipad (~35 min)',
        'Trek / palki / pony to Yamunotri Temple (VIP darshan)',
        'Overnight at premium guesthouse in Kharsali',
        'Meals: breakfast, lunch, dinner',
      ],
    },
    {
      title: 'Day 3: Yamunotri → Gangotri',
      points: [
        'Helicopter to Harsil Helipad (~35 min)',
        'AC vehicle to Gangotri Temple (~22 km)',
        'VIP darshan at Gangotri; overnight in Harsil',
        'Meals: breakfast, lunch, dinner',
      ],
    },
    {
      title: 'Day 4: Gangotri → Kedarnath',
      points: [
        'Helicopter to Sersi/Phata, then shuttle to Kedarnath',
        'VIP darshan at Kedarnath Temple',
        'Overnight at luxury hotel in Phata',
        'Meals: breakfast, lunch, dinner',
      ],
    },
    {
      title: 'Day 5: Kedarnath → Badrinath',
      points: [
        'Helicopter to Badrinath Helipad (~45 min)',
        'VIP darshan; optional Tapt Kund & Mana Village',
        'Overnight in Badrinath',
        'Meals: breakfast, lunch, dinner',
      ],
    },
    {
      title: 'Day 6: Badrinath → Dehradun',
      points: [
        'Helicopter return to Sahastradhara Helipad (~50 min)',
        'Transfer to Jolly Grant Airport or preferred drop-off',
        'Tour ends',
      ],
    },
  ],
  inclusions: [
    'All helicopter flights across the four Dhams (premium choppers)',
    'VIP darshan at all four Dhams (subject to temple/government rules)',
    '5 nights luxury hotels/guesthouses (best available at Dhams)',
    'All vegetarian meals',
    'AC vehicles for airport transfers and temple visits',
    'Palki, pony, and mule where applicable',
    'Dedicated tour manager and local guides',
    'Branded duffle bag and keepsake',
  ],
  exclusions: [
    'Personal expenses, extra sightseeing, travel insurance, and tips',
    'Special poojas (e.g. Mahaabhishek, Rudrabhishek)',
    'Extra stay due to weather, technical snag, or flying restrictions',
  ],
  hotels: [
    { place: 'Dehradun', stay: 'Welcome Hotel ITC / similar' },
    { place: 'Yamunotri (Kharsali)', stay: 'Snow Mountains / similar' },
    { place: 'Gangotri (Harsil)', stay: 'Harshil Residency / similar' },
    { place: 'Phata (Kedarnath)', stay: 'Turiya Heli Resort / similar' },
    { place: 'Badrinath', stay: 'Hotel Dikesh Inn / similar' },
  ],
  priceNote:
    'Offer ₹2,25,000 per person (was ₹2,35,000; all-inclusive, based on 6 passengers per helicopter, up to 75 kg body weight). Full charter ₹12,60,000 (up to 6 seats). Excess weight: ₹2,500/kg.',
  termsAndConditions: HELI_SERVICE_TERMS,
  perPersonLabel: true,
  listPrice: 235000,
  charterPrice: CHAR_DHAM_CHARTER_PRICE,
}

const DO_DHAM_3N4D_DETAILS: PackageDetailContent = {
  startingPoint: 'Dehradun (Jolly Grant Airport / Sahastradhara Helipad)',
  destinations: 'Kedarnath, Badrinath',
  note: 'Exact timings may vary with weather, helicopter operator policies, and temple schedules. All timings are tentative.',
  itinerary: [
    {
      title: 'Day 1: Arrival in Dehradun',
      points: [
        'Arrive at Jolly Grant Airport, Dehradun by 2:00 PM',
        'Luxurious AC vehicle transfer to a 5/4-star hotel',
        'Welcome briefing with refreshments; branded duffle bag (5 kg) and itinerary kit',
        'Overnight at a premium hotel in Dehradun · Dinner',
      ],
    },
    {
      title: 'Day 2: Kedarnath — Shiva’s Abode',
      points: [
        'Breakfast and check-out',
        'Helicopter to Sersi/Phata Helipad (~40 min), then shuttle to Kedarnath (~10 min; min. 2 hrs wait at Sersi/Phata)',
        'Arrive near Kedarnath Temple (500m walk; pony option included)',
        'VIP darshan at Kedarnath Temple',
        'Return to Sersi/Phata by shuttle; drive to Guptkashi (~30 min)',
        'Lunch and optional local temple visit or relaxation',
        'Overnight at a luxury hotel in Phata · Meals: breakfast, lunch, dinner',
      ],
    },
    {
      title: 'Day 3: Badrinath — Vishnu’s Sanctuary',
      points: [
        'Breakfast and check-out',
        'Helicopter to Badrinath Helipad (~45 min); check into a premium hotel',
        'VIP darshan at Badrinath Temple; optional dip at Tapt Kund',
        'Lunch and excursion to Mana Village',
        'Optional evening aarti or Mana Village visit',
        'Overnight in Badrinath · Meals: breakfast, lunch, dinner',
      ],
    },
    {
      title: 'Day 4: Badrinath → Dehradun',
      points: [
        'Breakfast and check-out',
        'Helicopter to Sahastradhara Helipad, Dehradun (~50 min)',
        'Transfer to Jolly Grant Airport or preferred drop-off',
        'Tour ends',
      ],
    },
  ],
  inclusions: [
    'All helicopter flights (Dehradun → Sersi/Phata → Kedarnath → Badrinath → Dehradun) on premium choppers',
    'VIP darshan at both Dhams (subject to temple/government rules)',
    '3 nights luxury hotels/guesthouses (best available at destinations)',
    'All vegetarian meals',
    'AC vehicles for airport transfers and temple visits',
    'Palki, pony, and mule where applicable',
    'Dedicated tour manager and local guides',
    'Branded duffle bag and keepsake',
  ],
  exclusions: [
    'Personal expenses, extra sightseeing, travel insurance, and tips',
    'Special poojas (e.g. Mahaabhishek, Rudrabhishek)',
    'Extra stay due to weather, technical snag, or flying restrictions',
  ],
  hotels: [
    { place: 'Dehradun', stay: 'Welcome Lemon Tree / similar' },
    { place: 'Phata (Kedarnath)', stay: 'Turiya Heli Resort / similar' },
    { place: 'Badrinath', stay: 'Hotel Dikesh Inn / similar' },
  ],
  priceNote:
    'Offer ₹1,29,999 per person (was ₹1,35,000; all-inclusive, based on 6 passengers per helicopter, up to 75 kg body weight). Excess weight: ₹1,500/kg. Baggage: up to 5 kg soft duffel.',
  termsAndConditions: HELI_SERVICE_TERMS,
  perPersonLabel: true,
  listPrice: 135000,
}

const DO_DHAM_SAME_DAY_DETAILS: PackageDetailContent = {
  startingPoint: 'Dehradun (Sahastradhara Helipad)',
  destinations: 'Kedarnath, Badrinath',
  note: 'Exact timings may vary with weather, helicopter operator policies, and temple schedules. All timings are tentative. Arrive 1 hour before departure.',
  itinerary: [
    {
      title: 'Morning: Arrival at Sahastradhara',
      points: [
        'Arrive at Sahastradhara Helipad early morning (1 hour before departure)',
        'Boarding assisted by ground staff',
        'Flight departs for Kedarnath as per ETD',
      ],
    },
    {
      title: 'Kedarnath — Shiva’s Abode',
      points: [
        'Helicopter arrives Sersi/Phata Helipad (~40 min)',
        'Shuttle to Kedarnath Helipad (~10 min; min. 2 hrs wait at Sersi/Phata)',
        'Arrive near Kedarnath Temple (500m walk; pony optional)',
        'VIP darshan at Kedarnath Temple',
        'Return to Sersi/Phata by shuttle',
        'Complimentary lunch, then proceed to Badrinath',
      ],
    },
    {
      title: 'Badrinath — Vishnu’s Sanctuary',
      points: [
        'Arrive at Badrinath; proceed for darshan with dedicated guide',
        'VIP darshan at Badrinath Temple',
      ],
    },
    {
      title: 'Return to Dehradun',
      points: [
        'Helicopter to Sahastradhara Helipad (~50 min)',
        'Evening arrival at Sahastradhara — tour ends',
      ],
    },
  ],
  inclusions: [
    'All helicopter flights (Dehradun → Sersi/Phata → Kedarnath → Badrinath → Dehradun) on premium choppers',
    'VIP darshan at both Dhams (subject to temple/government rules)',
    'Dedicated tour manager and local guides',
    'Branded duffle bag and keepsake',
    'Complimentary lunch',
  ],
  exclusions: [
    'Personal expenses, extra sightseeing, travel insurance, and tips',
    'Special poojas (not available for same-day guests)',
    'Accommodation (except if overnight is forced by weather or unforeseen events)',
    'Extra stay due to weather, technical snag, or flying restrictions',
  ],
  hotels: [],
  priceNote:
    'Offer ₹1,20,000 per person (was ₹1,25,000; all-inclusive, based on 6 passengers per helicopter, up to 75 kg body weight). Excess weight: ₹1,500/kg. Baggage: up to 3 kg soft handbag/duffel.',
  termsAndConditions: HELI_SERVICE_TERMS,
  perPersonLabel: true,
  listPrice: 125000,
}

const EK_DHAM_SAME_DAY_DETAILS: PackageDetailContent = {
  startingPoint: 'Dehradun (Sahastradhara Helipad)',
  destinations: 'Kedarnath or Badrinath (choose one)',
  note: 'Exact timings may vary with weather, helicopter operator policies, and temple schedules. All timings are tentative. Arrive 1 hour before departure. Full-charter pricing covers the aircraft (up to 6 passengers / 450 kg).',
  itinerary: [
    {
      title: 'Morning: Arrival at Sahastradhara',
      points: [
        'Arrive at Sahastradhara Helipad early morning (1 hour before departure)',
        'Boarding assisted by ground staff',
        'Flight departs for your chosen Dham as per ETD',
      ],
    },
    {
      title: 'Option A: Kedarnath — Shiva’s Abode',
      points: [
        'Helicopter arrives Sersi/Phata Helipad (~40 min)',
        'Shuttle to Kedarnath Helipad (~10 min; min. 2 hrs wait at Sersi/Phata)',
        'Arrive near Kedarnath Temple (500m walk; pony optional)',
        'VIP darshan at Kedarnath Temple',
        'Return via Sersi/Phata to Dehradun',
        'Complimentary lunch (time permitting)',
      ],
    },
    {
      title: 'Option B: Badrinath — Vishnu’s Sanctuary',
      points: [
        'Arrive at Badrinath in morning or afternoon',
        'Proceed for darshan with dedicated guide',
        'VIP darshan at Badrinath Temple',
        'Helicopter return to Sahastradhara Helipad (~50 min)',
        'Evening arrival — tour ends',
      ],
    },
  ],
  inclusions: [
    'Full-charter helicopter flights (Dehradun → Kedarnath or Badrinath → Dehradun) on premium choppers',
    'VIP darshan at the chosen Dham (subject to temple/government rules)',
    'Dedicated tour manager and local guides',
  ],
  exclusions: [
    'Personal expenses, extra sightseeing, travel insurance, and tips',
    'Special poojas (not available for same-day guests)',
    'Accommodation (except if overnight is forced by weather or unforeseen events)',
    'Extra stay due to weather, technical snag, or flying restrictions',
  ],
  hotels: [],
  priceNote:
    '₹6,00,000 full charter (all-inclusive, 6 seats / up to 6 passengers / 450 kg total). Per-passenger guide weight ~75 kg with 3 kg baggage. Excess weight: ₹1,500/kg where applicable.',
  termsAndConditions: HELI_SERVICE_TERMS,
  charterPricing: true,
}

const CUSTOM_PILGRIMAGE_DETAILS: PackageDetailContent = {
  startingPoint: 'As per your preference (e.g. Dehradun, Delhi, or another agreed gateway)',
  destinations: 'Tailored — single shrine, multi-Dham, or a route you choose with FlyKuber',
  note: 'Share your preferred dates, group size, shrines, and comfort level. Our concierge will design the journey with partner heli services and confirm availability.',
  itinerary: [
    {
      title: 'How we customize your journey',
      points: [
        'Contact FlyKuber with your preferred shrines, dates, and group size',
        'We propose a draft itinerary with helicopter sectors, stays, and transfers',
        'You review inclusions, timing windows, and the quote',
        'On confirmation, we lock operator slots, hotels, and ground support',
      ],
    },
  ],
  inclusions: [
    'Helicopter sectors as quoted for your chosen route',
    'Accommodation category agreed in the quote (best available at destination)',
    'Meals and transfers as specified in your customized plan',
    'Dedicated coordination through FlyKuber concierge',
    'VIP darshan arrangements where temple rules allow (subject to government rules)',
  ],
  exclusions: [
    'Anything not listed in your confirmed quote',
    'Personal expenses, travel insurance, tips, and optional sightseeing',
    'Special poojas unless added to the quote',
    'Extra stay due to weather, technical snag, or flying restrictions',
  ],
  hotels: [],
  priceNote:
    'Full charter on request (6 seats). Weight limitation: 75 kg per person (up to 450 kg total aircraft). Excess weight charged as applicable. Contact FlyKuber for a tailored quote.',
  termsAndConditions: HELI_SERVICE_TERMS,
  inquiryOnly: true,
  charterPricing: true,
}

/** Extra detail content keyed by package name (from package documents). */
export const PACKAGE_DETAILS: Record<string, PackageDetailContent> = {
  'Char Dham Circuit': CHAR_DHAM_DETAILS,
  'Do Dham 3N/4D': DO_DHAM_3N4D_DETAILS,
  'Do Dham Same Day': DO_DHAM_SAME_DAY_DETAILS,
  'Ek Dham Same Day': EK_DHAM_SAME_DAY_DETAILS,
  'Custom Pilgrimage': CUSTOM_PILGRIMAGE_DETAILS,
}

const CHAR_DHAM_NAME_RE = /char\s*dha?m/i
const DO_DHAM_3N_RE = /do\s*dha?m.*3/i
const DO_DHAM_SAME_DAY_RE = /do\s*dha?m.*same\s*day/i
const EK_DHAM_RE = /(ek|single)\s*dha?m/i
const CUSTOM_NAME_RE = /custom/i

/** Resolve detail content by package name or id (Char Dham is also id 2 in seed). */
export function getPackageDetails(pkg: { id: number; name: string }): PackageDetailContent | undefined {
  return (
    PACKAGE_DETAILS[pkg.name] ??
    (pkg.id === 2 || CHAR_DHAM_NAME_RE.test(pkg.name) ? CHAR_DHAM_DETAILS : undefined) ??
    (DO_DHAM_3N_RE.test(pkg.name) ? DO_DHAM_3N4D_DETAILS : undefined) ??
    (DO_DHAM_SAME_DAY_RE.test(pkg.name) ? DO_DHAM_SAME_DAY_DETAILS : undefined) ??
    (EK_DHAM_RE.test(pkg.name) ? EK_DHAM_SAME_DAY_DETAILS : undefined) ??
    (CUSTOM_NAME_RE.test(pkg.name) ? CUSTOM_PILGRIMAGE_DETAILS : undefined)
  )
}

/** True when the package should show On request / Contact instead of Book + fixed price. */
export function isInquiryOnlyPackage(pkg: { id: number; name: string }): boolean {
  return getPackageDetails(pkg)?.inquiryOnly === true
}

/** True when the package is priced as a flat full charter (not per passenger). */
export function isCharterPricingPackage(pkg: { id: number; name: string }): boolean {
  return getPackageDetails(pkg)?.charterPricing === true
}

/** Char Dham can be booked per person or as a full charter. */
export function allowsCharterChoice(pkg: { id: number; name: string }): boolean {
  return Boolean(getPackageDetails(pkg)?.charterPrice)
}

const DO_DHAM_NAME_RE = /do\s*dha?m/i

/** Excess body-weight rate (₹/kg) after the pooled 75 kg-per-person allowance. */
export function getExcessWeightRatePerKg(packageName: string): number {
  if (CHAR_DHAM_NAME_RE.test(packageName)) return 2500
  if (DO_DHAM_NAME_RE.test(packageName) || EK_DHAM_RE.test(packageName)) return 1500
  return 1500
}

export const WEIGHT_ALLOWANCE_KG_PER_PERSON = 75

export function parseWeightKg(value: string): number {
  const n = Number.parseFloat(String(value).replace(/[^\d.]/g, ''))
  return Number.isFinite(n) && n > 0 ? n : 0
}

export function computeWeightTotals(
  weights: string[],
  guestCount: number,
  packageName: string,
): { totalKg: number; allowedKg: number; excessKg: number; excessFee: number; ratePerKg: number } {
  const totalKg = weights.reduce((sum, w) => sum + parseWeightKg(w), 0)
  const allowedKg = Math.max(0, guestCount) * WEIGHT_ALLOWANCE_KG_PER_PERSON
  const excessKg = Math.max(0, totalKg - allowedKg)
  const ratePerKg = getExcessWeightRatePerKg(packageName)
  return { totalKg, allowedKg, excessKg, excessFee: excessKg * ratePerKg, ratePerKg }
}
