const fs = require('fs');
const path = require('path');

/**
 * Normalizes a record (raw Excel row and/or mapped record) so every field used by the
 * valuation report is filled:
 *   1. raw column names are aliased to snake_case keys ("Land MV" -> land_mv)
 *   2. alternate column names are mapped to report fields ("Replacement Cost" -> bld_rep_cost)
 *   3. missing values are derived by calculation (Part B, totals, lacs, words ...)
 * Existing non-empty values are never overwritten.
 */

const snake = (s) => String(s).toLowerCase().trim().replace(/[_\W]+/g, '_').replace(/^_|_$/g, '');

// report field -> alternative Excel column names (any case / spacing / underscore)
const ALIASES = {
  purpose: ['purpose for which the valuation', 'purpose of valuation'],
  extent_considered: ['extent of site considered for valuation', 'extent considered'],
  occupied_by: ['whether occupied by the owner tenant', 'occupancy'],
  tenure: ['is it freehold or leasehold land', 'freehold or leasehold'],
  area_economic_class: ['high middle poor'],
  area_urban_class: ['urban semi urban rural'],
  corner_or_intermediate: ['corner or intermitted', 'corner or intermittent'],
  spec_wiring: ['type of wiring'],
  spec_foundation: ['foundation'],
  spec_basement: ['basement'],
  spec_rcc: ['rcc work'],
  spec_plaster: ['plastering'],
  spec_flooring: ['flooring skirting dadoing'],
  spec_special_finish: ['special finish as marble granite wooden paneling drills etc'],
  spec_roofing: ['roofing including weather proof course'],
  spec_drainage: ['drainage'],
  realisable_pct: ['realisable value decrase', 'realisable value decrease', 'realisable value pct'],
  distress_pct: ['distress value decrase', 'distress value decrease', 'distress value pct'],
  realisable_val_clean: ['realisable value 2'],
  distress_val_clean: ['distress value 2'],
  total_say: ['total market value say', 'total mv say'],
  name: ['owner name'],
  property_type: ['type of property', 'property kind'],
  bld_type: ['building type', 'type of building'],
  bld_construction: ['building construction', 'type of construction', 'building type of construction'],
  bld_year: ['year of construction', 'year built', 'construction year'],
  bld_floors_height: ['floors and height', 'floors height', 'number of floors', 'number of floors and height'],
  bld_plinth_area: ['plinth area floorwise', 'plinth area floor wise', 'plinth area floor-wise'],
  bld_ext_condition: ['exterior condition', 'exterior'],
  bld_int_condition: ['interior condition', 'interior'],
  bld_layout_date: ['layout date', 'date of issue of layout', 'date of issue and validity of layout'],
  bld_authority: ['plan issuing authority', 'map issuing authority', 'approved plan issuing authority'],
  bld_authenticity: ['plan authenticity', 'map authenticity', 'plan authenticity genuineness'],
  spec_superstructure: ['super structure', 'superstructure'],
  spec_doors_windows: ['doors and windows', 'doors windows', 'joinery'],
  spec_elec_class: ['electrical class', 'class of fittings', 'type of wiring electrical class'],
  spec_elec_light: ['light points', 'number of light points'],
  spec_elec_fan: ['fan points'],
  spec_elec_plug: ['spare plug points', 'plug points'],
  spec_plumb_closets: ['plumbing closets', 'water closets', 'no of water closets and their type'],
  spec_plumb_basins: ['plumbing basins', 'wash basins', 'no of wash basins'],
  spec_plumb_urinals: ['plumbing urinals', 'urinals', 'no of urinals'],
  spec_plumb_tubs: ['plumbing tubs', 'bath tubs', 'no of bath tubs'],
  spec_plumb_taps: ['plumbing taps', 'water meters taps', 'water meters taps etc'],
  spec_plumb_fixtures: ['plumbing fixtures', 'other fixtures', 'any other fixtures'],
  bld_carpet_area: ['bld plinth val', 'building plinth val', 'plinth area sqm', 'carpet area'],
  bld_roof_height: ['roof height'],
  bld_age: ['age of building', 'building age'],
  bld_rep_rate: ['replacement rate', 'estimated replacement rate', 'rep rate'],
  bld_rep_cost: ['replacement cost', 'rep cost', 'building replacement cost', 'part b', 'part b value'],
  bld_depr_pct: ['depreciation pct', 'depreciation', 'depreciation percent'],
  mbld_vlu: ['net building value', 'net value after depreciation', 'net value', 'building value'],
  bld_builtup_area: ['building builtup area', 'built up area'],
  bld_dlc_rate: ['building dlc rate', 'building guideline rate'],
  bld_dlc_ref: ['building dlc ref', 'building guideline reference'],
  gbv: ['gross building value', 'gross guideline building value'],
  ngbv: ['net guideline building value', 'net guideline value of building'],
  ngbv_lacs: ['ngbv lacs'],
  land_mv: ['land market value', 'market value of land'],
  land_gdv: ['land guideline value', 'guideline value of land'],
  total_val: ['total market value', 'total mv'],
  total_gv_clean: ['total guideline value', 'total gv'],
  guideline_value: ['guide line value', 'total gv lacs', 'govt value lacs'],
  market_value: ['total mv lacs', 'market value lacs'],
  realisable_value: ['realizable value', 'realisable value lacs', 'realizable value lacs'],
  distress_value: ['distress sale', 'distress value lacs', 'distress sale value'],
  gdl_rate: ['guideline rate', 'dlc rate'],
  market_rate: ['assessed rate', 'adopted rate', 'prevailing market rate'],
  plot_area: ['total extant of the plot', 'total plot area'],
  photo_1: ['photo 1 url', 'photo 1', 'photo1', 'site photo 1', 'site photo'],
  photo_2: ['photo 2 url', 'photo 2', 'photo2', 'site photo 2'],
};

// Applied only when the Excel has no value
const DEFAULTS = {
  bank_name: 'Vyavsayik Evam Audhyogik Sahakari Bank Ltd. Morena',
  bank_branch: 'Branch Sheopur',
  valuer_name: 'VIPIN NAGAR',
  place: 'Sheopur (M.P.)',
  purpose: 'To determine the fair market value of the Prop. For security against Bank loan',
  extent_considered: '14b',
  occupied_by: 'Occupied by Owners',
  tenure: 'Free Hold',
  spec_wiring: 'Yes',
  spec_foundation: 'Yes',
  spec_basement: 'No',
  spec_rcc: 'Yes',
  spec_plaster: 'Yes',
  spec_flooring: 'Yes',
  spec_special_finish: 'Yes',
  spec_roofing: 'Yes',
  spec_drainage: 'N.A.',
  realisable_pct: '5%',
  distress_pct: '10%',
};

/* -------------------------------- number helpers ------------------------------- */

// "7,44,200/-", "Rs. 14.88 Lacs Only", "10000" -> number (NaN if none)
const toNumber = (val) => {
  if (val === undefined || val === null) return NaN;
  const m = String(val).replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : NaN;
};

// purely a number (optionally Rs / commas / trailing "/-"), not "14.88 Lacs Only"
const isPlainAmount = (val) => /^\s*(rs\.?)?\s*[\d,]+(\.\d+)?\s*(\/-)?\s*$/i.test(String(val ?? ''));

const blank = (v) => v === undefined || v === null || String(v).trim() === '';

// 4059000 -> "40,59,000.00" (Indian digit grouping)
const money = (n) => {
  const [int, dec] = Math.abs(n).toFixed(2).split('.');
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
  return `${n < 0 ? '-' : ''}${grouped}.${dec}`;
};

// Reports truncate (not round) lacs to 2 decimals: 14.8840 -> 14.88, 13.3956 -> 13.39
const lacs = (n) => (Math.floor((n / 100000) * 100 + 1e-9) / 100).toFixed(2);

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const below100 = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ' ' + ONES[n % 10] : ''}`);
const below1000 = (n) =>
  [n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred` : '', below100(n % 100)].filter(Boolean).join(' ');

// 4432000 -> "Forty Four Lakh Thirty Two Thousand"
const rupeesInWords = (n) => {
  n = Math.round(n);
  const parts = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  if (crore) parts.push(`${below1000(crore)} Crore`);
  if (lakh) parts.push(`${below100(lakh)} Lakh`);
  if (thousand) parts.push(`${below100(thousand)} Thousand`);
  if (rest) parts.push(below1000(rest));
  return parts.join(' ');
};

// strip "Rs." prefix and trailing "/-" so the template controls those
const AMOUNT_KEYS = [
  'land_gdv', 'land_mv', 'total_val', 'total_gv_clean', 'realisable_val_clean', 'distress_val_clean',
  'gbv', 'ngbv', 'mbld_vlu', 'bld_rep_cost', 'bld_rep_rate', 'market_rate', 'gdl_rate', 'bld_dlc_rate',
];
const cleanAmount = (v) => String(v).replace(/^\s*rs\.?\s*/i, '').replace(/\s*\/-\s*$/, '').trim();

// "5%", "0.05", "5" -> "5%"  (fraction <= 1 is treated as a percentage, like Excel's 5% cell)
const normPct = (v, fallback) => {
  if (blank(v)) return fallback;
  const str = String(v).trim();
  const n = toNumber(str);
  if (isNaN(n)) return fallback;
  if (/%/.test(str)) return `${+n.toFixed(2)}%`;
  return `${+(n <= 1 ? n * 100 : n).toFixed(2)}%`;
};

// 210000 -> "2,10,000" (rates), 4735500 -> "47,35,500.00" (amounts); already formatted values are untouched
const groupInt = (n) => money(n).replace(/\.00$/, '');
const RATE_KEYS = ['prevailing_market_rate', 'market_rate', 'gdl_rate', 'bld_dlc_rate', 'bld_rep_rate'];
const formatPlainAmount = (key, v) => {
  if (!/^\s*\d+(\.\d+)?\s*$/.test(String(v))) return v;
  const n = parseFloat(v);
  return RATE_KEYS.includes(key) && Number.isInteger(n) ? groupInt(n) : money(n);
};

// "5.10 m & 5.10 m." -> ["5.10 m", "5.10 m"]
const splitDims = (v) =>
  String(v ?? '')
    .split('&')
    .map((x) => x.replace(/\.\s*$/, '').trim())
    .filter(Boolean);

/* ---------------------------------- normalize ---------------------------------- */

const normalizeRecord = (input = {}) => {
  const rec = { ...input };

  const index = {};
  for (const [k, v] of Object.entries(rec)) {
    if (!blank(v)) index[snake(k)] = v;
  }

  // 1. raw column "Land MV" -> land_mv
  for (const [k, v] of Object.entries(index)) {
    if (blank(rec[k])) rec[k] = v;
  }

  const set = (key, value) => {
    if (blank(rec[key]) && !blank(value)) rec[key] = value;
  };

  // 2. alias fill
  for (const [target, aliases] of Object.entries(ALIASES)) {
    if (!blank(rec[target])) continue;
    for (const a of aliases) {
      const hit = index[snake(a)];
      if (!blank(hit)) {
        rec[target] = hit;
        break;
      }
    }
  }

  for (const k of AMOUNT_KEYS) if (!blank(rec[k])) rec[k] = cleanAmount(rec[k]);
  for (const [k, v] of Object.entries(DEFAULTS)) set(k, v);

  // units/prefixes the template already prints
  for (const k of ['extent_site', 'plot_area']) {
    if (!blank(rec[k])) rec[k] = String(rec[k]).replace(/\s*sq\.?\s*m(?:t|tr|eters?)?\.?\s*$/i, '').trim();
  }
  if (!blank(rec.dlc_reference)) rec.dlc_reference = String(rec.dlc_reference).replace(/^\s*rate adopted from\s*/i, '').trim();
  if (!blank(rec.bld_dlc_ref)) rec.bld_dlc_ref = String(rec.bld_dlc_ref).replace(/\s*\.\s*$/, '').trim();
  for (const k of ['market_value_in_words', 'distress_value_in_words']) {
    if (!blank(rec[k])) rec[k] = String(rec[k]).replace(/^\s*rupees\s+/i, '').replace(/[\s.]*only[\s.]*$/i, '').trim();
  }
  rec.realisable_pct = normPct(rec.realisable_pct, '5%');
  rec.distress_pct = normPct(rec.distress_pct, '10%');
  if (!blank(rec.bld_depr_pct)) rec.bld_depr_pct = normPct(rec.bld_depr_pct, rec.bld_depr_pct);

  // building text derived from other columns when not given
  set('bld_floors_height', !blank(rec.bld_roof_height) ? `G.F ${String(rec.bld_roof_height).trim()},` : '');
  set('bld_plinth_area', !blank(rec.bld_carpet_area) ? `G.F (${String(rec.bld_carpet_area).replace(/\s*sq\.?\s*m\.?$/i, '').trim()} sqm)` : '');

  // boundary dimensions default to the plot size (N&S / E&W)
  const ns = splitDims(rec.plot_size_north_south);
  const ew = splitDims(rec.plot_size_east_west);
  for (const pre of ['deed_dim', 'actual_dim']) {
    set(`${pre}_north`, ns[0]);
    set(`${pre}_south`, ns[1] || ns[0]);
    set(`${pre}_east`, ew[0]);
    set(`${pre}_west`, ew[1] || ew[0]);
  }

  // simple fallbacks between related fields
  set('property_location', rec.address);
  set('property_brief_desc', rec.address);
  set('prevailing_market_rate', rec.market_rate);
  set('distress_value_lacs', rec.distress_value);

  // property type drives a few sentences
  const isCommercial = /commercial/i.test(`${rec.land_use_type || ''} ${rec.locality_classification || ''}`);
  set('property_type', isCommercial ? 'Commercial Plot' : 'Residential Plot');
  const useWord = /commercial/i.test(rec.property_type) ? 'commercial' : 'residential';

  // 3. Building (Part B)
  const area = toNumber(rec.bld_carpet_area);
  const rate = toNumber(rec.bld_rep_rate);
  if (blank(rec.bld_rep_cost) && !isNaN(area) && !isNaN(rate)) rec.bld_rep_cost = money(area * rate);
  if (blank(rec.mbld_vlu) && !blank(rec.bld_rep_cost)) {
    const cost = toNumber(rec.bld_rep_cost);
    const dep = toNumber(rec.bld_depr_pct);
    rec.mbld_vlu = !isNaN(cost) ? money(cost * (1 - (isNaN(dep) ? 0 : dep) / 100)) : rec.bld_rep_cost;
  }
  if (blank(rec.bld_rep_cost) && !blank(rec.mbld_vlu)) rec.bld_rep_cost = rec.mbld_vlu;
  // value against "PART-B Building" in the abstract = net building value
  rec.part_b_value = !blank(rec.mbld_vlu) ? rec.mbld_vlu : rec.bld_rep_cost || '';

  // building guideline value (20% depreciation): built-up area x guideline rate
  const bArea = toNumber(rec.bld_builtup_area);
  const bRate = toNumber(rec.bld_dlc_rate);
  if (blank(rec.gbv) && !isNaN(bArea) && !isNaN(bRate)) rec.gbv = money(bArea * bRate);
  const gbv = toNumber(rec.gbv);
  if (blank(rec.ngbv) && !isNaN(gbv)) rec.ngbv = money(gbv * 0.8);
  const ngbv = toNumber(rec.ngbv);
  if (blank(rec.ngbv_lacs) && !isNaN(ngbv)) rec.ngbv_lacs = lacs(ngbv);

  // 4. Land
  const plot = toNumber(rec.plot_area);
  const gdl = toNumber(rec.gdl_rate);
  const mrate = toNumber(rec.market_rate);
  if (blank(rec.land_gdv) && !isNaN(plot) && !isNaN(gdl)) rec.land_gdv = money(plot * gdl);
  if (blank(rec.land_mv) && !isNaN(plot) && !isNaN(mrate)) rec.land_mv = money(plot * mrate);

  // 5. Totals
  const landMv = toNumber(rec.land_mv);
  const landGdv = toNumber(rec.land_gdv);
  const partB = toNumber(rec.part_b_value);
  const bldGv = !isNaN(ngbv) ? ngbv : partB; // guideline value of building (falls back to Part B)
  set('bld_guideline_value', !isNaN(bldGv) ? money(bldGv) : '');

  let total = toNumber(rec.total_val);
  if (blank(rec.total_val) || !isPlainAmount(rec.total_val)) {
    if (!isNaN(landMv) && !isNaN(partB)) {
      total = landMv + partB;
      rec.total_val = money(total);
    } else if (!isNaN(total)) {
      rec.total_val = money(total);
    }
  } else {
    rec.total_val = cleanAmount(rec.total_val);
  }
  set('total_say', rec.total_val);

  if (blank(rec.total_gv_clean) || !isPlainAmount(rec.total_gv_clean)) {
    if (!isNaN(landGdv) && !isNaN(bldGv)) rec.total_gv_clean = money(landGdv + bldGv);
  }

  if (!isNaN(total)) {
    const rf = 1 - toNumber(rec.realisable_pct) / 100;
    const df = 1 - toNumber(rec.distress_pct) / 100;
    set('realisable_val_clean', money(total * rf));
    set('distress_val_clean', money(total * df));
    set('market_value', lacs(total));
    set('realisable_value', lacs(total * rf));
    set('distress_value', lacs(total * df));
  }
  const gv = toNumber(rec.total_gv_clean);
  if (!isNaN(gv)) set('guideline_value', lacs(gv));

  // amounts in words (Excel value wins)
  // Words are always generated from the number so they can never disagree with the digits
  // (the Excel "in Words" cells are only used when there is no number to convert).
  const mv = toNumber(rec.market_value);
  if (!isNaN(mv)) rec.market_value_in_words = rupeesInWords(mv * 100000);
  const dv = toNumber(rec.distress_value);
  if (!isNaN(dv)) rec.distress_value_in_words = rupeesInWords(dv * 100000);

  // plain numbers from Excel -> Indian-grouped amounts
  for (const k of [...AMOUNT_KEYS, 'total_say', 'part_b_value', 'prevailing_market_rate']) if (!blank(rec[k])) rec[k] = formatPlainAmount(k, cleanAmount(rec[k]));

  // narrative sentences that depend on property type
  set('market_vs_guideline_note', `The Market Value is higher than the Guideline Value due to the well-developed ${useWord} locality and surrounding development.`);
  const corner = /corner/i.test(rec.corner_or_intermediate || '') ? 'corner characteristics, ' : '';
  set(
    'market_rate_consideration',
    `The adopted market rate reflects the locational advantages of the property, its ${useWord} use, front/main road accessibility, ${corner}surrounding development and prevailing market conditions in the locality.`
  );

  return rec;
};

/* ---------------------------------- letterhead --------------------------------- */

const ASSET_DIR = path.join(__dirname, '..', 'assets');

// Minimal PNG/JPEG dimension reader (no extra dependency)
const imageSize = (buf, type) => {
  if (type === 'png') return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return { width: 1, height: 1 };
};

const detectType = (buf) => {
  if (buf.length > 8 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8) return 'jpg';
  return null; // gif/webp etc. are not supported
};

/** Full-page A4 letterhead (assets/letterhead-page.png|jpg). Null if not present. */
const loadLetterhead = () => {
  for (const ext of ['png', 'jpg', 'jpeg']) {
    const p = path.join(ASSET_DIR, `letterhead-page.${ext}`);
    if (fs.existsSync(p)) {
      const data = fs.readFileSync(p);
      const type = ext === 'jpeg' ? 'jpg' : ext;
      return { data, type, ...imageSize(data, type) };
    }
  }
  return null;
};

/**
 * Load a site photo from an http(s) URL, data: URI or local file path.
 * Returns { data, type, width, height } or null if it cannot be used (docx supports png/jpg).
 */
const loadPhoto = async (src) => {
  if (blank(src)) return null;
  try {
    let buf;
    const s = String(src).trim();
    if (/^data:image\//i.test(s)) {
      buf = Buffer.from(s.split(',')[1] || '', 'base64');
    } else if (/^https?:\/\//i.test(s)) {
      const res = await fetch(s, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) return null;
      buf = Buffer.from(await res.arrayBuffer());
    } else if (fs.existsSync(s)) {
      buf = fs.readFileSync(s);
    } else {
      return null;
    }
    const type = detectType(buf);
    if (!type) return null;
    return { data: buf, type, ...imageSize(buf, type) };
  } catch (e) {
    console.warn('Could not load photo:', String(src).slice(0, 80), e.message);
    return null;
  }
};

module.exports = { normalizeRecord, loadLetterhead, loadPhoto, toNumber, ALIASES, rupeesInWords };
