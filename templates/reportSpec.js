/**
 * Declarative layout of the A&V valuation report (matches the final reference PDF).
 *
 *  - {{key}}  = dynamic field filled from the Excel row (shown highlighted only in the HTML
 *               preview when the highlight toggle is on; NEVER highlighted in Word)
 *  - **text** = bold
 *  - "\n"     = line break
 *
 * Block types: lhspace, meta, title, p, h, kv, table, sig, photo, pagebreak
 */

// kv row: [number, description, colons, value]   (colons undefined -> ":" ; for multi-line rows give one per line)
const kv = (n, d, v, c) => [n, d, c, v];

const SIGN_RIGHT = '**{{valuer_name}}**\nRegistered Valuer,\nRegi. No. IBBI/11/2025/15927\nChartered Engineer (India)';

const sig = (extraAfter) => ({
  t: 'sig',
  left: '**Place: {{place}}\nDate: {{date}}**',
  right: SIGN_RIGHT,
  extraAfter,
});

const spec = [
  // ============================ PAGE 1 ============================
  { t: 'lhspace' },
  { t: 'meta', l: 'Sr No. {{report_no}}', r: 'Date, {{date}}' },
  { t: 'title', text: 'VALUATION REPORT' },
  { t: 'p', text: '**To,\nThe Manager\n{{bank_name}}\n{{bank_branch}}**', after: 12 },
  {
    t: 'p',
    text: 'Subject: Valuation of the Immovable Property Owned by **{{name}} S/o {{father_name}}** Situated at **{{address}}**',
    after: 10,
  },
  { t: 'p', text: 'Dear Sir,', after: 8 },
  {
    t: 'p',
    text: 'As desired by you the Property Owned by **{{name}} S/o {{father_name}}** Situated at **{{address}}** was inspected by me for the purpose of assessing the present fair market value of the fixed assets in it.',
    justify: true,
    after: 10,
  },
  {
    t: 'p',
    text: 'In my opinion the present market value of the said Property is **Rs. {{market_value}} Lacs** (Rupees {{market_value_in_words}} Only.)',
    justify: true,
    after: 10,
  },
  { t: 'p', text: 'Further the other valuations are as below: -', after: 10 },
  {
    t: 'table',
    head: ['Market Value\nIn Lacs', 'Guide Line Value\nIn Lacs', 'Realisable Value\nIn Lacs', 'Distress Sale\nIn Lacs'],
    rows: [['Rs. {{market_value}}\nLacs', 'Rs {{guideline_value}}\nLacs', 'Rs. {{realisable_value}}\nLacs', 'Rs {{distress_value}}\nLacs']],
    border: true,
    bold: true,
    center: true,
  },
  { t: 'gap', size: 14 },
  sig(),

  // ============================ PAGE 2: I- General ============================
  { t: 'pagebreak' },
  { t: 'h', text: 'I- General' },
  {
    t: 'kv',
    rows: [
      kv('1-', 'Purpose for which the valuation is made', '{{purpose}}'),
      kv('2-', 'a)- Date of Inspection\nb)- Date on which the valuation is made', '{{date_of_inspection}}\n{{date_of_valuation}}', ':\n:'),
      kv('3-', 'List of documents produced for perusal', 'Xerox Copy of Sale deed, Namantran, Photograph Attached'),
      kv('4-', 'Name of the owner/(seller) and his/their address', '{{name}} S/o {{father_name}} and Add: - {{address}}'),
      kv('', 'Details of Share of each owner in case of joint ownership', 'Ownership'),
      kv('5-', 'Brief description of the property', 'The evaluated property is in the form of {{property_type}} Situated at {{address}}'),
      kv('6-', 'Location of the property', '{{property_location}}'),
      kv('7-', 'City/Town\nResidential Area\nCommercial Area\nIndustrial Area', '{{city_town}}\n{{residential_area}}\n{{commercial_area}}\n{{industrial_area}}', ':\n:\n:\n:'),
      kv('8-', 'Classification of the Area :\ni) High/Middle/Poor\nii) Urban/Semi-Urban/Rural', '\n{{area_economic_class}}\n{{area_urban_class}}', ':\n:\n:'),
      kv('9-', 'Coming under corporation limit/Village Panchayat/ Municipality', '{{municipality}}'),
      kv('10-', 'Whether covered under any State/Central Govt. enactments (e.g Urban Land Celling Act.) or notified under agency area/scheduled area/cantonment area', '--'),
      kv('11-', 'Incase if is an agriculture land, any conversion to house site plots is contemplated', '{{agriculture_conversion}}'),
      kv('12-', 'Boundaries of the property (as per sale deed)\nNorth\nSouth\nEast\nWest', '\n{{deed_north}}\n{{deed_south}}\n{{deed_east}}\n{{deed_west}}', '\n:\n:\n:\n:'),
      kv('13-', 'Boundaries of the property (as per actual)\nNorth\nSouth\nEast\nWest', '\n{{actual_north}}\n{{actual_south}}\n{{actual_east}}\n{{actual_west}}', '\n:\n:\n:\n:'),
    ],
  },
  { t: 'p', text: '(Actual boundaries were verified during site inspection and found as stated above).', before: 6, small: true },

  // ============================ PAGE 3 ============================
  { t: 'pagebreak' },
  { t: 'p', text: '**14- Dimensions**', after: 8 },
  {
    t: 'table',
    // columns line up with the kv rows below: number 6% | label 47% | A starts at 53% (same as the ":" value column)
    head: ['', '', 'A\nAs per the deed', 'B\nActuals'],
    rows: [
      ['', 'North', '{{deed_dim_north}}', '{{actual_dim_north}}'],
      ['', 'South', '{{deed_dim_south}}', '{{actual_dim_south}}'],
      ['', 'East', '{{deed_dim_east}}', '{{actual_dim_east}}'],
      ['', 'West', '{{deed_dim_west}}', '{{actual_dim_west}}'],
    ],
    border: false,
    widths: [6, 47, 20, 27],
    width: 100,
  },
  { t: 'gap', size: 10 },
  {
    t: 'kv',
    rows: [
      kv('15-', 'Extent of the site', '{{extent_site}} Sq.mt'),
      kv('16-', 'Extent of the site considered for valuation (least of 14a & 14b)', '{{extent_considered}}'),
      kv('17-', 'Whether occupied by the owner/ tenant? If occupied by tenant since how long? Rent received per month.', '{{occupied_by}}'),
      kv('18-', 'Is it freehold or leasehold land?', '{{tenure}}'),
    ],
  },
  { t: 'h', text: 'II- CHARACTERISTICS OF THE SITE', before: 10 },
  {
    t: 'kv',
    rows: [
      kv('1-', 'Classification of locality', '{{locality_classification}}'),
      kv('2-', 'Development of surrounding areas', '{{surrounding_development}}'),
      kv('3-', 'Possibility of frequent flooding', 'Nil'),
      kv('4-', 'Availability of the civic amenities like school, hospital, bus stop, market etc.', 'Near Distance'),
      kv('5-', 'Level of land with topographical conditions', 'N.A.'),
      kv('6-', 'Shape of land', '{{land_shape}}'),
      kv('7-', 'Type of use to which it can be put', '{{land_use_type}}'),
      kv('8-', 'Any usage restriction', 'Nil'),
      kv('9-', 'Is plot in town planning approved layout', '{{town_planning_approved}}'),
      kv('10-', 'Corner Plot of Intermediate Plot?', '{{corner_or_intermediate}}'),
      kv('11-', 'Road facilities', '{{road_facilities}}'),
      kv('12-', 'Type of road available at present', '{{road_type}}'),
      kv('13-', 'Which or road-is it below 20ft. or more than 20ft.', '{{road_width}}'),
      kv('14-', 'Water potentiality', '{{water_potentiality}}'),
      kv('15-', 'Underground sewerage system', '{{underground_sewerage}}'),
      kv('16-', 'Power supply is available in the site', '{{power_supply}}'),
      kv('17-', 'Advantages of the site', '{{site_advantages}}'),
    ],
  },

  // ============================ PAGE 4: PART-A ============================
  { t: 'pagebreak' },
  { t: 'h', text: 'PART-A (Valuation of Land)' },
  {
    t: 'kv',
    rows: [
      kv('1-', 'Size of Plot\nNorth & South\nEast & West', '\n{{plot_size_north_south}}\n{{plot_size_east_west}}', ':\n:\n:'),
      kv('2-', 'Total extant of the plot', '{{plot_area}} Sq.mt.'),
      kv('3-', 'Prevailing/considered market rate', '{{prevailing_market_rate}} /- Per Sq.mt.'),
      kv('4-', "Guideline rate obtained from the Register's Office (as evidence, thereof to be enclosed)", 'Rate is Rs. {{gdl_rate}} /- Per Sq.mt. “Rate adopted from {{dlc_reference}}”'),
      kv('5-', 'Assessed/adopted rate of valuation', '{{market_rate}} /- per Sq.mt.'),
      kv('6-', 'Estimated value of land as per Guideline\n{{plot_area}} Sq.mt. @ {{gdl_rate}} /- per Sq.mt.', 'Rs. {{land_gdv}}\n'),
      kv('7-', 'Estimated value of land as per market\n{{plot_area}} Sq.mt. @ {{market_rate}} /- per Sq.mt.', 'Rs. {{land_mv}}\n'),
    ],
  },
  { t: 'p', text: '**I. Mention the valuation as per Govt. Approved rates also**', before: 8, after: 6 },
  {
    t: 'p',
    text: '**ii. In case of variation of 20% or more in the valuation proposed by the valuer and the Guideline value provided in the State Govt. notification**',
    after: 6,
  },
  { t: 'p', text: '{{market_vs_guideline_note}}', after: 6 },
  { t: 'p', text: '**iii) Details of last two transactions in the locality/ area to provided, if available: -** Not Available', after: 6 },
  { t: 'p', text: '**iv) Market Rate Consideration:** {{market_rate_consideration}}', justify: true },

  // ============================ PAGE 5: PART-B ============================
  { t: 'pagebreak' },
  { t: 'h', text: 'PART-B (Valuation of Building)' },
  { t: 'p', text: '**Technical details of the building**', after: 10 },
  {
    t: 'kv',
    rows: [
      kv('(a)', 'Type of building (Residential/ Commercial /Industrial)', '{{bld_type}}'),
      kv('(b)', 'Type of Construction (Load bearing/RCC/ Steel Framed)', '{{bld_construction}}'),
      kv('(c)', 'Year of Construction', '{{bld_year}}'),
      kv('(d)', 'Number of floors & height of ach floor including basement, if any', '{{bld_floors_height}}'),
      kv('(e)', 'Plinth area floor-wise', '{{bld_plinth_area}}'),
      kv('(f)', 'Condition of the building\n(i) Exterior-Excellent, Good, Normal, Poor\n(ii) Interior-Excellent, Good, Normal, Poor', '\n{{bld_ext_condition}}\n{{bld_int_condition}}', '\n:\n:'),
      kv('g)', 'Date of issue and validity of layout of approved map/plan', '{{bld_layout_date}}'),
      kv('h)', 'Approved map/plan issuing authority', '{{bld_authority}}'),
      kv('i)', 'Whether genuineness or authenticity of approved map/plan is verified', '{{bld_authenticity}}'),
    ],
  },

  // ============================ PAGE 6: SPECIFICATION ============================
  { t: 'pagebreak' },
  { t: 'h', text: 'SPECIFICATION OF CONSTRUCTION (FLOOR-WISE)' },
  {
    t: 'kv',
    rows: [
      kv('1-', 'Foundation', '{{spec_foundation}}'),
      kv('2-', 'Basement', '{{spec_basement}}'),
      kv('3-', 'Super Structure', '{{spec_superstructure}}'),
      kv('4-', 'Joinery/ Doors & Windows (Please furnish details about size of frames, shutters, glazing, fitting etc., and specify the species of timber)', '{{spec_doors_windows}}'),
      kv('5-', 'RCC Work', '{{spec_rcc}}'),
      kv('6-', 'Plastering', '{{spec_plaster}}'),
      kv('7-', 'Flooring, Skirting, dadoing', '{{spec_flooring}}'),
      kv('8-', 'Special finish as marble, granite, wooden, paneling, drills etc.', '{{spec_special_finish}}'),
      kv('9-', 'Roofing including weather proof course', '{{spec_roofing}}'),
      kv('10-', 'Drainage', '{{spec_drainage}}'),
      kv('2-', 'COMPOUND WALL\nHeight\nLength\nType of Construction', 'N.A.\nN.A.\nN.A.\nN.A.', ':\n:\n:\n:'),
      kv('3-', 'Electrical Installation :\nType of wiring\nClass of fittings (Superior/Ordinary/Poor)\nNumber of Light Points\nFan Points\nSpare plug Points\nAny other item', '\n{{spec_wiring}}\n{{spec_elec_class}}\n{{spec_elec_light}}\n{{spec_elec_fan}}\n{{spec_elec_plug}}\n', '\n:\n:\n:\n:\n:\n:'),
      kv('4-', 'Plumbing Installation\na- No. of Water closets and their type\nb- No. of wash basins\nc- No. of Urinals\nd- No. of bath Tubs\ne- Water meters, taps etc.\nf- Any other Fixtures', '\n{{spec_plumb_closets}}\n{{spec_plumb_basins}}\n{{spec_plumb_urinals}}\n{{spec_plumb_tubs}}\n{{spec_plumb_taps}}\n{{spec_plumb_fixtures}}', '\n:\n:\n:\n:\n:\n:'),
    ],
  },
  { t: 'h', text: 'B- Construction:', before: 8, size: 'sm' },
  {
    t: 'table',
    head: ['No.', 'Particulars of\nItem & Size', 'Plinth Area\nSqm\napprox.', 'Roof\nHeight\napprox', 'Age of\nBuilding', 'Estimated\nreplacement rate of in\nRs. Plinth area', 'Replacement\ncost (in Rs.)', 'Depr. (in\n%) &\nYear', 'Net value\nafter depre.\n(in Rs.)'],
    rows: [['1-', 'Ground Floor', '{{bld_carpet_area}}', '{{bld_roof_height}}', '{{bld_age}}', '{{bld_rep_rate}}/-', '{{bld_rep_cost}}/-', '{{bld_depr_pct}}', '{{mbld_vlu}}/-']],
    totalRow: ['Total: -', '{{mbld_vlu}}/-'],
    widths: [5, 13, 10, 8, 9, 18, 13, 9, 15],
    border: true,
    boldHead: true,
    center: true,
    small: true,
  },
  {
    t: 'p',
    text: 'The Government/Guideline value of the building has been calculated on the basis of a built-up area of {{bld_builtup_area}} Sq.mt. at the rate of Rs. {{bld_dlc_rate}} /- per Sq.mt., as per the {{bld_dlc_ref}}. The gross Government/Guideline value of the building is Rs. {{gbv}} /-. After considering applicable depreciation of 20%, the net Government/Guideline Value of the building is Rs. {{ngbv}} /- (Say Rs. {{ngbv_lacs}} Lacs).',
    justify: true,
    before: 10,
    small: true,
  },

  // ============================ PAGE 7: ABSTRACT ============================
  { t: 'pagebreak' },
  { t: 'h', text: 'TOTAL ABSTRACT OF THE ENTIRE PROPERTY' },
  {
    t: 'kv3',
    rows: [
      ['PART-A Land', ':', 'Rs. {{land_mv}}'],
      ['PART-B Building', ':', 'Rs. {{part_b_value}}'],
      ['PART-C Extra items', ':', '0.00'],
      ['**Total: -**', '', '**Rs. {{total_val}}**'],
      ['**Or say**', '', '**Rs. {{total_say}}**'],
    ],
  },
  { t: 'gap', size: 8 },
  {
    t: 'table',
    head: ['Component', 'Guideline Value', 'Market Value'],
    rows: [
      ['**Land**', '{{land_gdv}}', '{{land_mv}}'],
      ['**Building**', '{{bld_guideline_value}}', '{{part_b_value}}'],
      ['**Total**', '{{total_gv_clean}}', '{{total_val}}'],
    ],
    border: true,
    boldHead: true,
    center: true,
    width: 70,
  },
  { t: 'h', text: 'VALUATION SUMMARY AND CONCLUSION', before: 12 },
  { t: 'p', text: 'Govt Value of The Property is Rs. {{total_gv_clean}}/- Say **Rs {{guideline_value}} Lacs**', after: 4 },
  { t: 'p', text: 'Market Value of the Property Rs. {{total_val}}/- Say **Rs. {{market_value}} Lacs**', after: 4 },
  { t: 'p', text: 'Realizable Sale value of the Property\nLess by {{realisable_pct}} I.e. Rs. {{realisable_val_clean}} Say **Rs. {{realisable_value}} Lacs**', after: 4 },
  { t: 'p', text: 'Distress Sale value of the Property\nLess by {{distress_pct}} I.e. Rs. {{distress_val_clean}} Say **Rs {{distress_value}} Lacs**', after: 8 },
  {
    t: 'p',
    text: "[**Valuation Approach and Rationale:** The land value has been assessed under the Market Approach, considering the property's location, commercial utility, road accessibility, corner/front-side characteristics, surrounding development and prevailing market conditions. The building value has been assessed on the basis of replacement cost with due consideration to its approximate age, present condition and applicable depreciation. The guideline value has been determined with reference to the applicable Sheopur DLC Calendar rates stated in this report.]",
    justify: true,
    small: true,
    after: 8,
  },
  {
    t: 'p',
    text: 'As a result of my appraisal and analysis it is my considered opinion that the present Distress Sale value of the above property in the prevailing condition with aforesaid specifications is\n**Rs {{distress_value}} Lacs (Rupees {{distress_value_in_words}} Only.)**',
    justify: true,
    after: 12,
  },
  sig(),
  { t: 'gap', size: 10 },
  {
    t: 'p',
    text: 'The undersigned have inspected the property detailed in the valuation report dated on {{date}} .I have gone through the report and am satisfied, to the best of my knowledge that the value of the property stated at **Rs. {{distress_value}} Lacs** by the registered valuer is realistic.',
    justify: true,
    small: true,
    after: 14,
  },
  { t: 'p', text: '**The Manager**\nOffice -in-charge of Advance\nDepartment', right: true, small: true },

  // ============================ PAGE 8: PHOTO SHEET ============================
  { t: 'pagebreak' },
  { t: 'meta', l: 'Sr No. {{report_no}}', r: 'Dated: {{date}}' },
  { t: 'h', text: 'PHOTOSHEET:-' },
  { t: 'photo', key: 'photo_1' },

  // ============================ PAGE 9: PHOTO SHEET (continued) ============================
  { t: 'pagebreak' },
  { t: 'meta', l: 'Sr No. {{report_no}}', r: 'Dated: {{date}}' },
  { t: 'h', text: 'PHOTOSHEET:- (Continued)' },
  { t: 'photo', key: 'photo_2' },

  // ============================ PAGE 10: DECLARATION ============================
  { t: 'pagebreak' },
  { t: 'h', text: 'DECLARATION' },
  { t: 'p', text: 'I hereby declare that:', after: 6 },
  { t: 'p', text: 'a) The information furnished in this valuation report is true and correct to the best of my knowledge and belief, and I have made an impartial and unbiased valuation of the property.', justify: true, after: 6, small: true },
  { t: 'p', text: 'b) I have no direct or indirect interest in the property valued.', after: 6, small: true },
  { t: 'p', text: 'c) I have personally inspected the property on {{date_of_inspection}} .', after: 6, small: true },
  { t: 'p', text: 'd) The valuation has been carried out based on the data, documents, and information provided to me by the owner/applicant.', justify: true, after: 6, small: true },
  { t: 'p', text: 'e) This report does not include verification of ownership, title, encumbrances, statutory approvals, or legal compliance of the property.', justify: true, after: 6, small: true },
  { t: 'p', text: 'f) The particulars and details contained in this report are based on information supplied by the owner(s)/applicant(s).', justify: true, after: 6, small: true },
  { t: 'p', text: 'g) This report shall not be used for any purpose other than the purpose stated herein.', after: 6, small: true },
  { t: 'p', text: 'h) The valuation expressed in this report is an opinion based on available information, assumptions, market conditions, and professional judgment. It does not constitute any legal or contractual obligation on my part.', justify: true, after: 6, small: true },
  { t: 'p', text: 'i) I shall not be held responsible if the property is already mortgaged, charged, encumbered, or otherwise used as security for any loan or obligation.', justify: true, after: 10, small: true },
  { t: 'h', text: 'DISCLAIMER', line: true, before: 8 },
  { t: 'p', text: 'The value of the property is influenced by various factors including economic conditions, market trends, prevailing laws and regulations, local by-laws, and demand-supply dynamics. Accordingly, the value assessed herein may vary with changes in any of these factors.', justify: true, after: 6, small: true },
  { t: 'p', text: 'The valuation stated in this report reflects the prevailing market conditions as on the date of valuation and is intended solely for the purpose for which it has been prepared. Any use of this report for any other purpose shall be entirely at the risk of the user.', justify: true, after: 6, small: true },
  { t: 'p', text: 'Valuation is based on documents and information made available to the valuer and physical inspection of the property. Title, ownership, encumbrances, statutory approvals and legal compliance have not been independently verified unless specifically stated.', justify: true, after: 6, small: true },
  { t: 'p', text: 'A&V Valuation and Consultancy Service and its partners shall not be liable for any loss, damage, or consequences arising from any unauthorized, improper, or unintended use of this valuation report.', justify: true, after: 14, small: true },
  sig(),
];

module.exports = spec;
