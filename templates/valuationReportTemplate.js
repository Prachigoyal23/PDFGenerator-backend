/**
 * Valuation Report Template HTML & Metadata (Matching Mrs. Mamta Yadav's Format)
 */
const valuationReportTemplate = {
  id: 'valuation-report',
  name: 'Official Property Valuation Report (Mamta Yadav Format)',
  description: 'Official 7-page property valuation report matching Mrs. Mamta Yadav format with letterhead, clean tables, and dynamic fields imported from Excel.',
  orientation: 'portrait',
  pageSize: 'A4',
  fields: [
    'report_no', 'date', 'name', 'father_name', 'address', 'owner_address',
    'market_value', 'market_value_in_words', 'guideline_value', 'realisable_value', 'distress_value',
    'date_of_inspection', 'date_of_valuation', 'property_brief_desc', 'property_location',
    'city_town', 'residential_area', 'commercial_area', 'industrial_area',
    'area_economic_class', 'municipality', 'agriculture_conversion',
    'deed_north', 'deed_south', 'deed_east', 'deed_west',
    'deed_dim_north', 'deed_dim_south', 'deed_dim_east', 'deed_dim_west',
    'actual_dim_north', 'actual_dim_south', 'actual_dim_east', 'actual_dim_west',
    'extent_site', 'locality_classification', 'surrounding_development', 'land_shape',
    'land_use_type', 'town_planning_approved', 'corner_or_intermediate', 'road_facilities',
    'road_type', 'road_width', 'water_potentiality', 'underground_sewerage',
    'power_supply', 'site_advantages', 'plot_size_north_south', 'plot_size_east_west',
    'plot_area', 'prevailing_market_rate', 'gdl_rate', 'market_rate',
    'land_gdv', 'land_mv', 'spec_superstructure', 'spec_doors_windows', 'spec_elec_class',
    'bld_item_name', 'bld_carpet_area', 'bld_roof_height', 'bld_age',
    'bld_rep_rate', 'bld_rep_cost', 'bld_depr_pct', 'mbld_vlu',
    'total_val', 'total_gv_clean', 'realisable_val_clean', 'distress_val_clean'
  ],
  sampleData: {
    report_no: 'A&V/VEASB/2026-27/03',
    date: '15-11-2026',
    name: 'Mrs. Mamta Yadav',
    father_name: 'Shri Sravan Yadav',
    address: 'Salapura Nahar Ke Baad Pali Road Se Andar , Survey No. 39/2, Plot no. 36, teh & dist Sheopur, (M.P.)',
    owner_address: 'Ward No. 10 , teh & dist Sheopur, (M.P.)',
    market_value: '14.88',
    market_value_in_words: 'Fourteen Eighty Eight Thousand',
    guideline_value: '10.49',
    realisable_value: '14.13',
    distress_value: '13.39',
    date_of_inspection: '12-11-2026',
    date_of_valuation: '15-11-2026',
    property_brief_desc: 'Residential Plot Situated at Salapura Nahar Ke Baad Pali Road Se Andar, Survey No. 39/2, Plot no 36, teh & dist Sheopur, (M.P.)',
    property_location: 'Salapura Nhar ke Baad Pali Road Andar Survey No. 39/2 Plot NO. 36 The.& dist. Sheopur (M.P.)',
    city_town: '',
    residential_area: 'Residential use',
    commercial_area: 'none',
    industrial_area: 'None',
    area_economic_class: 'Middle Class',
    municipality: 'Village Panchayat',
    agriculture_conversion: 'No',
    deed_north: 'Road 7.62m',
    deed_south: 'Plot no. 38',
    deed_east: 'Plot no. 37',
    deed_west: 'Plot no. 35',
    deed_dim_north: '5.10 m',
    deed_dim_south: '5.10m',
    deed_dim_east: '12.20 m',
    deed_dim_west: '12.20m',
    actual_dim_north: '5.10 m',
    actual_dim_south: '5.10 m',
    actual_dim_east: '12.20 m',
    actual_dim_west: '12.20 m',
    extent_site: '74.42 Sq.mt.',
    locality_classification: 'Situated in Residential area',
    surrounding_development: 'Surrounding area is developing Residential Area',
    land_shape: 'Rectangular Area',
    land_use_type: 'Residential use',
    town_planning_approved: 'No',
    corner_or_intermediate: 'Intermitted plot',
    road_facilities: 'Yes',
    road_type: 'CC Road',
    road_width: 'Road Width<20 feet',
    water_potentiality: 'Yes',
    underground_sewerage: 'Yes',
    power_supply: 'Yes',
    site_advantages: 'Property is at Developing Residential area hence Future of the property is positive',
    plot_size_north_south: '5.10 m & 5.10 m.',
    plot_size_east_west: '12.20 m & 12.20 m.',
    plot_area: '74.42',
    prevailing_market_rate: 'Not Applicable',
    gdl_rate: '4100',
    market_rate: '10000',
    land_gdv: '305122.00',
    land_mv: '744200.00',
    spec_superstructure: 'R.C.C. Super Struture',
    spec_doors_windows: 'Wooden Doors, Windows',
    spec_elec_class: 'Ordinary',
    bld_item_name: 'GF',
    bld_carpet_area: '74.42',
    bld_roof_height: '3mtr',
    bld_age: '1yr',
    bld_rep_rate: '10000',
    bld_rep_cost: '744200',
    bld_depr_pct: '0%',
    mbld_vlu: '744200',
    total_val: '1488400.00',
    total_gv_clean: '1049322.00',
    realisable_val_clean: '1413980.00',
    distress_val_clean: '1339560.00'
  },
  htmlContent: `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @page {
    size: A4 portrait;
    margin: 15mm 15mm 15mm 15mm;
  }
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  body {
    font-family: 'Times New Roman', Times, Georgia, serif;
    color: #111;
    font-size: 13.5px;
    line-height: 1.45;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page {
    page-break-after: always;
    min-height: 1040px;
    position: relative;
    padding-bottom: 25px;
  }
  .page:last-child {
    page-break-after: avoid;
  }
  .hl {
    background-color: #ffff00;
    color: #000;
    padding: 1px 3px;
    font-weight: bold;
    border-radius: 2px;
    display: inline;
  }
  .clean-view .hl {
    background-color: transparent !important;
    font-weight: normal;
  }
  .header-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 15px;
  }
  .header-table td {
    vertical-align: middle;
    border: none !important;
  }
  .brand-logo-area {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .brand-logo-svg {
    width: 65px;
    height: 52px;
  }
  .brand-logo-text {
    font-weight: 800;
    font-size: 17px;
    color: #0e4b85;
    letter-spacing: 0.5px;
    font-family: 'Segoe UI', Arial, sans-serif;
    line-height: 1.15;
  }
  .brand-logo-sub {
    font-size: 10px;
    color: #555;
    letter-spacing: 1px;
    font-weight: 600;
    font-family: 'Segoe UI', Arial, sans-serif;
  }
  .consultancy-text {
    text-align: right;
  }
  .consultancy-title {
    font-size: 16px;
    font-weight: 700;
    color: #1a365d;
    margin-bottom: 2px;
  }
  .consultancy-contact {
    font-size: 11.5px;
    color: #222;
    line-height: 1.35;
    font-family: 'Segoe UI', Arial, sans-serif;
  }
  .top-meta-row {
    display: flex;
    justify-content: space-between;
    margin-top: 15px;
    margin-bottom: 20px;
    font-size: 13.5px;
    color: #333;
  }
  .main-heading {
    text-align: center;
    font-size: 24px;
    font-weight: bold;
    letter-spacing: 2px;
    margin: 20px 0 25px 0;
    font-family: 'Times New Roman', Times, serif;
    text-transform: uppercase;
  }
  .subject-line {
    font-weight: bold;
    margin: 18px 0;
    line-height: 1.5;
  }
  .salutation {
    margin-bottom: 12px;
  }
  .body-p {
    margin-bottom: 14px;
    line-height: 1.5;
    text-align: justify;
  }
  .summary-table {
    width: 100%;
    border-collapse: collapse;
    margin: 25px 0;
    text-align: center;
  }
  .summary-table th, .summary-table td {
    border: 1.2px solid #000;
    padding: 10px 8px;
    font-size: 13.5px;
  }
  .summary-table th {
    font-weight: bold;
    background-color: #fbfbfb;
  }
  .summary-table td {
    font-weight: bold;
    height: 44px;
    vertical-align: middle;
  }
  .signature-row {
    display: flex;
    justify-content: space-between;
    margin-top: 35px;
    align-items: flex-start;
  }
  .signature-left {
    line-height: 1.6;
    font-size: 14px;
    font-weight: bold;
  }
  .signature-right {
    text-align: right;
    line-height: 1.4;
  }
  .page-footer-banner {
    position: absolute;
    bottom: 0;
    left: -15mm;
    right: -15mm;
    background: #7ba7cc;
    color: #ffffff;
    text-align: center;
    padding: 7px 15px;
    font-size: 12px;
    font-family: 'Segoe UI', Arial, sans-serif;
    font-weight: 500;
  }
  .section-header {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 14px;
    font-family: 'Times New Roman', serif;
  }
  .kv-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 12px;
  }
  .kv-table td {
    padding: 4px 0;
    vertical-align: top;
    line-height: 1.45;
    border: none !important;
  }
  .kv-col-desc {
    width: 48%;
    padding-right: 12px;
  }
  .kv-col-sep {
    width: 4%;
    text-align: center;
  }
  .kv-col-val {
    width: 48%;
  }
  .bordered-table {
    width: 100%;
    border-collapse: collapse;
    margin: 15px 0;
  }
  .bordered-table th, .bordered-table td {
    border: 1px solid #000;
    padding: 7px 6px;
    font-size: 12px;
  }
  .bordered-table th {
    font-weight: bold;
    text-align: center;
    background: #fbfbfb;
  }
  .photo-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
    margin-top: 20px;
  }
  .photo-box {
    border: 1px solid #ccc;
    background: #f8fafc;
    height: 340px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #64748b;
    font-size: 12px;
  }
</style>
</head>
<body>

  <!-- ==================== PAGE 1 ==================== -->
  <div class="page">
    <table class="header-table">
      <tr>
        <td style="width: 50%;">
          <div class="brand-logo-area">
            <svg class="brand-logo-svg" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 44 L38 20 L64 44 V72 H12 Z" stroke="#0099dd" stroke-width="4.5" fill="#e6f5fd"/>
              <path d="M42 36 L68 12 L94 36 V72 H42 Z" stroke="#0e4b85" stroke-width="4.5" fill="#ffffff"/>
              <rect x="22" y="50" width="10" height="10" fill="#0099dd"/>
              <rect x="52" y="46" width="10" height="10" fill="#0e4b85"/>
              <rect x="70" y="46" width="10" height="10" fill="#0e4b85"/>
            </svg>
            <div>
              <div class="brand-logo-text">A&V VALUATION</div>
              <div class="brand-logo-sub">REGISTERED VALUER</div>
            </div>
          </div>
        </td>
        <td style="width: 50%;" class="consultancy-text">
          <div class="consultancy-title">A&V Valuation and Consultancy Service</div>
          <div class="consultancy-contact">
            +91-8435680390<br>
            a&vvaluationandconsultancy@gmail.com
          </div>
        </td>
      </tr>
    </table>

    <div class="top-meta-row">
      <div>Sr No. <mark class="hl">{{report_no}}</mark></div>
      <div>Date, <mark class="hl">{{date}}</mark></div>
    </div>

    <div class="main-heading">VALUATION REPORT</div>

    <div class="subject-line">
      Subject: Valuation of the Immovable Property Owned by <mark class="hl">{{name}}</mark> S/o <mark class="hl">{{father_name}}</mark> and Situated <mark class="hl">{{address}}</mark>
    </div>

    <div class="salutation">Dear Sir,</div>

    <div class="body-p">
      As desired by you the Property <mark class="hl">{{name}}</mark> S/o <mark class="hl">{{father_name}}</mark> and Situated <mark class="hl">{{address}}</mark> was inspected by me for the purpose of assessing the present fair market value of the fixed assets in it.
    </div>

    <div class="body-p">
      In my opinion the present market value of the said Property is <strong>Rs. <mark class="hl">{{market_value}}</mark> Lacs Only (Rupees <mark class="hl">{{market_value_in_words}}</mark> Only)</strong>
    </div>

    <div style="margin-top: 15px; margin-bottom: 10px;">
      Further the other valuations are as below:-
    </div>

    <table class="summary-table">
      <thead>
        <tr>
          <th style="width: 25%;">Market Value<br>In Lacs</th>
          <th style="width: 25%;">Guide Line Value<br>In Lacs</th>
          <th style="width: 25%;">Realisable Value<br>In Lacs</th>
          <th style="width: 25%;">Distress Sale<br>In Lacs</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Rs. <mark class="hl">{{market_value}}</mark> Lacs</td>
          <td>Rs <mark class="hl">{{guideline_value}}</mark> Lacs</td>
          <td>Rs. <mark class="hl">{{realisable_value}}</mark> lacs</td>
          <td>Rs <mark class="hl">{{distress_value}}</mark> Lacs</td>
        </tr>
      </tbody>
    </table>

    <div class="signature-row">
      <div class="signature-left">
        <div>Place : Sheopur</div>
        <div style="margin-top: 8px;">Date : <mark class="hl">{{date}}</mark></div>
      </div>
      <div class="signature-right">
        <div style="font-weight: bold;">A&V VALUATION</div>
        <div>Registered Valuer,</div>
        <div>Regi. No. IBBI/11/2025/15927</div>
        <div>Chartered Engineer (India)</div>
      </div>
    </div>

    <div class="page-footer-banner">
      Address :- Near Old SBI BANK Shivpuri Road Sheopur (476337)
    </div>
  </div>

  <!-- ==================== PAGE 2: I- General ==================== -->
  <div class="page">
    <div class="section-header">I- General :</div>

    <table class="kv-table">
      <tr>
        <td class="kv-col-desc">1- Purpose for which the valuation is made</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">To determine the fair market value of the Prop. For security against Bank loan</td>
      </tr>
      <tr>
        <td class="kv-col-desc">2- a)- Date of Inspection<br>&nbsp;&nbsp;&nbsp;&nbsp;b)- Date on which the valuation is made</td>
        <td class="kv-col-sep">:<br>:</td>
        <td class="kv-col-val"><mark class="hl">{{date_of_inspection}}</mark><br><mark class="hl">{{date_of_valuation}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">3- List of documents produced for perusal<br>&nbsp;&nbsp;&nbsp;&nbsp;i)-</td>
        <td class="kv-col-sep"><br>:</td>
        <td class="kv-col-val"><br>Xerox Copy of sale deed, Namantran,</td>
      </tr>
      <tr>
        <td class="kv-col-desc">4- Name of the owner/(seller) and his/their address</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{name}}</mark> S/o <mark class="hl">{{father_name}}</mark> and address- <mark class="hl">{{owner_address}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">&nbsp;&nbsp;&nbsp;&nbsp;Details of Share of each owner in case of joint ownership</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">Ownership</td>
      </tr>
      <tr>
        <td class="kv-col-desc">5- Brief description of the property</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">The evaluated property is in the form of <mark class="hl">{{property_brief_desc}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">6- Location of the property</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{property_location}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">7- City/Town<br>&nbsp;&nbsp;&nbsp;&nbsp;Residential Area<br>&nbsp;&nbsp;&nbsp;&nbsp;Commercial Area<br>&nbsp;&nbsp;&nbsp;&nbsp;Industrial Area</td>
        <td class="kv-col-sep">:<br>:<br>:<br>:</td>
        <td class="kv-col-val"><mark class="hl">{{city_town}}</mark><br><mark class="hl">{{residential_area}}</mark><br><mark class="hl">{{commercial_area}}</mark><br><mark class="hl">{{industrial_area}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">8- Classification of the Area :<br>&nbsp;&nbsp;&nbsp;&nbsp;i) High/Middle/Poor<br>&nbsp;&nbsp;&nbsp;&nbsp;ii) Urban/Semi-Urban/Rural</td>
        <td class="kv-col-sep">:<br>:<br>:</td>
        <td class="kv-col-val"><mark class="hl">{{area_economic_class}}</mark><br><br></td>
      </tr>
      <tr>
        <td class="kv-col-desc">9- Coming under corporation limit/Village Panchayat/ Municipality</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{municipality}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">10- Whether covered under any State/Central Govt. enactments (e.g Urban Land Celling Act.) or notified under agency area/scheduled area/cantenment area</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">--</td>
      </tr>
      <tr>
        <td class="kv-col-desc">11- Incase if is an agriculture land, any conversion to house site plots is contemplated</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{agriculture_conversion}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">12- Boundaries of the property<br>&nbsp;&nbsp;&nbsp;&nbsp;North<br>&nbsp;&nbsp;&nbsp;&nbsp;South<br>&nbsp;&nbsp;&nbsp;&nbsp;East<br>&nbsp;&nbsp;&nbsp;&nbsp;West</td>
        <td class="kv-col-sep"><br>:<br>:<br>:<br>:</td>
        <td class="kv-col-val"><br><mark class="hl">{{deed_north}}</mark><br><mark class="hl">{{deed_south}}</mark><br><mark class="hl">{{deed_east}}</mark><br><mark class="hl">{{deed_west}}</mark></td>
      </tr>
    </table>
  </div>

  <!-- ==================== PAGE 3: Dimensions & Characteristics ==================== -->
  <div class="page">
    <div style="margin-bottom: 12px; font-weight: bold; font-size: 14px;">14- Dimensions of the Site :</div>
    <table style="width: 75%; border-collapse: collapse; margin-bottom: 18px; font-size: 13.5px;">
      <tr>
        <td style="width: 25%; padding: 4px; border: none;"></td>
        <td style="font-weight: bold; width: 37%; padding: 4px; border: none;">A<br>As per the deed</td>
        <td style="font-weight: bold; width: 38%; padding: 4px; border: none;">B<br>Actuals</td>
      </tr>
      <tr>
        <td style="padding: 4px; border: none;">North</td>
        <td style="padding: 4px; border: none;"><mark class="hl">{{deed_dim_north}}</mark></td>
        <td style="padding: 4px; border: none;"><mark class="hl">{{actual_dim_north}}</mark></td>
      </tr>
      <tr>
        <td style="padding: 4px; border: none;">South</td>
        <td style="padding: 4px; border: none;"><mark class="hl">{{deed_dim_south}}</mark></td>
        <td style="padding: 4px; border: none;"><mark class="hl">{{actual_dim_south}}</mark></td>
      </tr>
      <tr>
        <td style="padding: 4px; border: none;">East</td>
        <td style="padding: 4px; border: none;"><mark class="hl">{{deed_dim_east}}</mark></td>
        <td style="padding: 4px; border: none;"><mark class="hl">{{actual_dim_east}}</mark></td>
      </tr>
      <tr>
        <td style="padding: 4px; border: none;">West</td>
        <td style="padding: 4px; border: none;"><mark class="hl">{{deed_dim_west}}</mark></td>
        <td style="padding: 4px; border: none;"><mark class="hl">{{actual_dim_west}}</mark></td>
      </tr>
    </table>

    <table class="kv-table" style="margin-bottom: 20px;">
      <tr>
        <td class="kv-col-desc">15- Extent of the site</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{extent_site}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">16- Extent of the site considered for valuation (least of 14a & 14b)</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">14b</td>
      </tr>
      <tr>
        <td class="kv-col-desc">17- Whether occupied by the owner/ tenant? If occupied by tenant since how long? Rent received per month.</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">Occupied by Owners</td>
      </tr>
      <tr>
        <td class="kv-col-desc">18- Is it freehold or leasehold land ?</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">Free Hold</td>
      </tr>
    </table>

    <div class="section-header">II- CHARACTERISTICS OF THE SITE</div>

    <table class="kv-table">
      <tr>
        <td class="kv-col-desc">1- Classification of locality</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{locality_classification}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">2- Development of surrounding areas</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{surrounding_development}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">3- Possibility of frequent flooding</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">Nil</td>
      </tr>
      <tr>
        <td class="kv-col-desc">4- Availability of the civic amenities like school, hospital, bus stop, market etc.</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">Near distance</td>
      </tr>
      <tr>
        <td class="kv-col-desc">5- Level of land with topographical conditions</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">N.A.</td>
      </tr>
      <tr>
        <td class="kv-col-desc">6- Shape of land</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{land_shape}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">7- Type of use to which it can be put</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{land_use_type}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">8- Any usage restriction</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">Nil</td>
      </tr>
      <tr>
        <td class="kv-col-desc">9- Is plot in town planning approved layout</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{town_planning_approved}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">10- Corner Plot of Intermitted plot ?</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{corner_or_intermediate}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">11- Road facilities</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{road_facilities}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">12- Type of road available at present</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{road_type}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">13- Which or road-is it below 20ft. or more than 20ft.</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{road_width}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">14- Water potentiality</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{water_potentiality}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">15- Underground sewerage system</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{underground_sewerage}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">16- Power supply is available in the site</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{power_supply}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">17- Advantages of the site</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{site_advantages}}</mark></td>
      </tr>
    </table>
  </div>

  <!-- ==================== PAGE 4: PART-A (Valuation of Land) ==================== -->
  <div class="page">
    <div class="section-header">PART-A (Valuation of Land)</div>

    <table class="kv-table">
      <tr>
        <td class="kv-col-desc">1- Size of Plot<br>&nbsp;&nbsp;&nbsp;&nbsp;North & South<br>&nbsp;&nbsp;&nbsp;&nbsp;East & West</td>
        <td class="kv-col-sep">:<br><br></td>
        <td class="kv-col-val"><br><mark class="hl">{{plot_size_north_south}}</mark><br><mark class="hl">{{plot_size_east_west}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">2- Total extant of the plot</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{plot_area}}</mark> Sq.mt.</td>
      </tr>
      <tr>
        <td class="kv-col-desc">3- Prevailing market rate</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{prevailing_market_rate}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">4- Guideline rate obtained from the Register's Office (as evidence, there of to be enclosed)</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val">Rate is Rs. <mark class="hl">{{gdl_rate}}</mark>/- Per Sq.mt.</td>
      </tr>
      <tr>
        <td class="kv-col-desc">5- Assessed/adopted rate of valuation</td>
        <td class="kv-col-sep">:</td>
        <td class="kv-col-val"><mark class="hl">{{market_rate}}</mark>/- per Sq.mt.</td>
      </tr>
      <tr>
        <td class="kv-col-desc">6- Estimated value of land as per Guideline<br>&nbsp;&nbsp;&nbsp;&nbsp;<mark class="hl">{{plot_area}}</mark> Sq.mt. @ <mark class="hl">{{gdl_rate}}</mark>/- per Sq.mt.</td>
        <td class="kv-col-sep">:<br></td>
        <td class="kv-col-val"><br>Rs. <mark class="hl">{{land_gdv}}</mark></td>
      </tr>
      <tr>
        <td class="kv-col-desc">7- Estimated value of land as per market<br>&nbsp;&nbsp;&nbsp;&nbsp;<mark class="hl">{{plot_area}}</mark>Sq.mt. @ <mark class="hl">{{market_rate}}</mark>/- per Sq.mt.</td>
        <td class="kv-col-sep">:<br></td>
        <td class="kv-col-val"><br>Rs. <mark class="hl">{{land_mv}}</mark></td>
      </tr>
    </table>
  </div>

  <!-- ==================== PAGE 5: SPECIFICATION & B- Construction ==================== -->
  <div class="page">
    <div class="section-header">SPECIFICATION OF CONSTRUCTION (FLOOR-WISE) IN RESPECT OF GROUND FLOOR</div>

    <table class="kv-table" style="font-size: 13px;">
      <tr>
        <td style="width: 48%;">1- Foundation</td>
        <td style="width: 4%; text-align: center;">:</td>
        <td style="width: 48%;">Yes</td>
      </tr>
      <tr>
        <td>2- Basement</td>
        <td style="text-align: center;">:</td>
        <td>NO</td>
      </tr>
      <tr>
        <td>3- Super Structure</td>
        <td style="text-align: center;">:</td>
        <td><mark class="hl">{{spec_superstructure}}</mark></td>
      </tr>
      <tr>
        <td>4- Joinery/ Doors & Windows (Please furnish details about size of frames, shutters, glazing, fitting etc., and specify the species of timber)</td>
        <td style="text-align: center;">:</td>
        <td><mark class="hl">{{spec_doors_windows}}</mark></td>
      </tr>
      <tr>
        <td>5- RCC Work</td>
        <td style="text-align: center;">:</td>
        <td></td>
      </tr>
      <tr>
        <td>6- Plastering</td>
        <td style="text-align: center;">:</td>
        <td></td>
      </tr>
      <tr>
        <td>7- Flooring, Skirting, dadoing</td>
        <td style="text-align: center;">:</td>
        <td></td>
      </tr>
      <tr>
        <td>8- Special finish as marble, granite, wooden, paneling, drills etc.</td>
        <td style="text-align: center;">:</td>
        <td>None</td>
      </tr>
      <tr>
        <td>9- Roofing including weather proof course</td>
        <td style="text-align: center;">:</td>
        <td>None</td>
      </tr>
      <tr>
        <td>10- Drainage</td>
        <td style="text-align: center;">:</td>
        <td>N.A.</td>
      </tr>
      <tr>
        <td>2- COMPOUND WALL<br>&nbsp;&nbsp;&nbsp;&nbsp;Height<br>&nbsp;&nbsp;&nbsp;&nbsp;Length<br>&nbsp;&nbsp;&nbsp;&nbsp;Type of Construction</td>
        <td style="text-align: center;">:<br>:<br>:<br>:</td>
        <td>N.A.<br>N.A.<br>N.A.<br>N.A.</td>
      </tr>
      <tr>
        <td>3- Electrical Installation :<br>&nbsp;&nbsp;&nbsp;&nbsp;Type of wiring<br>&nbsp;&nbsp;&nbsp;&nbsp;Class of fittings (Superior/Ordinary/Poor)<br>&nbsp;&nbsp;&nbsp;&nbsp;Number of Light Points<br>&nbsp;&nbsp;&nbsp;&nbsp;Fan Points<br>&nbsp;&nbsp;&nbsp;&nbsp;Spare plug Points<br>&nbsp;&nbsp;&nbsp;&nbsp;Any other item</td>
        <td style="text-align: center;"><br>:<br>:<br>:<br>:<br>:<br>:</td>
        <td><br>Yes<br><mark class="hl">{{spec_elec_class}}</mark><br>None<br>None<br>None<br></td>
      </tr>
      <tr>
        <td>4- Plumbing Installation<br>&nbsp;&nbsp;&nbsp;&nbsp;a- No. of Water closets and their type<br>&nbsp;&nbsp;&nbsp;&nbsp;b- No. of wash basins<br>&nbsp;&nbsp;&nbsp;&nbsp;c- No. of Urinals<br>&nbsp;&nbsp;&nbsp;&nbsp;d- No. of bath Tubs<br>&nbsp;&nbsp;&nbsp;&nbsp;e- Water meters, taps etc.<br>&nbsp;&nbsp;&nbsp;&nbsp;f- Any other Fixtures</td>
        <td style="text-align: center;"><br>:<br>:<br>:<br>:<br>:<br>:</td>
        <td><br>None<br>None<br>None<br>None<br>None<br>None</td>
      </tr>
    </table>

    <div class="section-header" style="margin-top: 15px;">B- Construction :</div>

    <table class="bordered-table">
      <thead>
        <tr>
          <th>No.</th>
          <th>Particulars of Item & Size</th>
          <th>Carpet Area Sq.M. approx.</th>
          <th>Roof Height approx</th>
          <th>Age of Building</th>
          <th>Estimated replacement rate of in Rs. carpet area</th>
          <th>Replacement cost (in Rs.)</th>
          <th>Depr. (in %) & Year</th>
          <th>Net value after depre. (in Rs.)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="text-align: center;">1-</td>
          <td><mark class="hl">{{bld_item_name}}</mark></td>
          <td style="text-align: center;"><mark class="hl">{{bld_carpet_area}}</mark></td>
          <td style="text-align: center;"><mark class="hl">{{bld_roof_height}}</mark></td>
          <td style="text-align: center;"><mark class="hl">{{bld_age}}</mark></td>
          <td style="text-align: center;"><mark class="hl">{{bld_rep_rate}}</mark></td>
          <td style="text-align: center;"><mark class="hl">{{bld_rep_cost}}</mark></td>
          <td style="text-align: center;"><mark class="hl">{{bld_depr_pct}}</mark></td>
          <td style="text-align: center;"><mark class="hl">{{mbld_vlu}}</mark></td>
        </tr>
        <tr style="font-weight: bold;">
          <td colspan="8" style="text-align: right; padding-right: 15px;">Total :-</td>
          <td style="text-align: center;"><mark class="hl">{{mbld_vlu}}</mark></td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- ==================== PAGE 6: TOTAL ABSTRACT & VALUATION SUMMARY ==================== -->
  <div class="page">
    <div class="section-header">TOTAL ABSTRACT OF THE ENTIRE PROPERTY</div>

    <table style="width: 60%; margin-bottom: 12px; font-size: 13.5px; border-collapse: collapse;">
      <tr>
        <td style="width: 45%; padding: 3px 0; border: none;">PART-A Land</td>
        <td style="width: 5%; border: none;"></td>
        <td style="width: 50%; border: none;"><mark class="hl">{{land_mv}}</mark></td>
      </tr>
      <tr>
        <td style="padding: 3px 0; border: none;">PART-B Building</td>
        <td style="border: none;">:</td>
        <td style="border: none;"><mark class="hl">{{bld_rep_cost}}</mark></td>
      </tr>
      <tr>
        <td style="padding: 3px 0; border: none;">PART-C Extra items</td>
        <td style="border: none;">:</td>
        <td style="border: none;">0.00</td>
      </tr>
      <tr style="font-weight: bold;">
        <td style="padding: 4px 0; border: none;">Total :-</td>
        <td style="border: none;">Rs.</td>
        <td style="border: none;"><mark class="hl">{{total_val}}</mark></td>
      </tr>
      <tr style="font-weight: bold;">
        <td style="padding: 4px 0; border: none;">Or Say</td>
        <td style="border: none;">Rs.</td>
        <td style="border: none;"><mark class="hl">{{total_val}}</mark></td>
      </tr>
    </table>

    <div style="font-size: 13.5px; line-height: 1.8; margin-top: 15px;">
      <div style="font-weight: bold;">As per Value of the Property</div>
      <div>Govt Value of The Property is Rs. <mark class="hl">{{total_gv_clean}}</mark> Say <strong>Rs <mark class="hl">{{guideline_value}}</mark> Lacs</strong></div>
      <div>Market Value of the Property Rs. <mark class="hl">{{total_val}}</mark> Say <strong>Rs. <mark class="hl">{{market_value}}</mark> Lacs</strong></div>
      <div>Realizable Sale value of the Property</div>
      <div>Less by 5% I.e. Rs. <mark class="hl">{{realisable_val_clean}}</mark> Say <strong>Rs. <mark class="hl">{{realisable_value}}</mark> Lacs</strong></div>
      <div>Distress Sale value of the Property</div>
      <div>Less by 10% I.e. Rs. <mark class="hl">{{distress_val_clean}}</mark> Say <strong>Rs <mark class="hl">{{distress_value}}</mark> Lacs</strong></div>
    </div>

    <div style="margin-top: 15px; font-size: 12.5px; line-height: 1.45; text-align: justify; font-style: italic;">
      [Valuation: Here the registered valuer should discuss in detail his approach to valuation of property and indicate how the value has been arrived at, supported by necessary calculations, Also such aspects as i ) salability ii) likely rental values in future and iii) any likely income if any generate may be discussed. The valuer should invariably bring out here onerous clauses, if any, regarding the title of the property which will have an adverse effect on the value of the property.]
    </div>

    <div style="margin-top: 15px; font-size: 13.5px; line-height: 1.5;">
      As a result of my appraisal and analysis it is my considered opinion that the present Distress Sale value of the above property in the prevailing condition with aforesaid specifications is<br>
      <strong>Rs <mark class="hl">{{distress_value}}</mark> Lacs</strong>
    </div>

    <div class="signature-row" style="margin-top: 25px;">
      <div class="signature-left">
        <div>Place : Sheopur</div>
        <div style="margin-top: 8px;">Date : <mark class="hl">{{date}}</mark></div>
      </div>
      <div class="signature-right">
        <div style="font-weight: bold;">A&V VALUATION</div>
        <div>Registered Valuer,</div>
        <div>Regi. No. IBBI/11/2025/15927</div>
        <div>Chartered Engineer (India)</div>
      </div>
    </div>

    <div style="margin-top: 25px; font-size: 12.5px; line-height: 1.45; text-align: justify;">
      The undersigned have inspected the property detailed in the valuation report dated <mark class="hl">{{date}}</mark> on ............................. I have gone through the report and am satisfied, to the best of my knowledge that the value of the property stated at <strong>Rs. <mark class="hl">{{market_value}}</mark> Lacs</strong> by the registered valuer is realistic.
    </div>
  </div>

  <!-- ==================== PAGE 7: PHOTO SHEET ==================== -->
  <div class="page">
    <div class="top-meta-row" style="margin-bottom: 15px;">
      <div>Sr No. <mark class="hl">{{report_no}}</mark></div>
      <div>Dated : <mark class="hl">{{date}}</mark></div>
    </div>

    <div class="section-header">1. PHOTO SHEET :-</div>

    <div class="photo-grid">
      <div class="photo-box">[ Property Site Photo 1 ]</div>
      <div class="photo-box">[ Property Site Photo 2 ]</div>
      <div class="photo-box">[ Property Site Photo 3 ]</div>
      <div class="photo-box">[ Property Site Photo 4 ]</div>
    </div>
  </div>

</body>
</html>`
};

module.exports = valuationReportTemplate;
