const {
  Document,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  AlignmentType,
  WidthType,
  BorderStyle,
  PageBreak,
  Packer,
} = require('docx');
const archiverPkg = require('archiver');
const { injectDataIntoTemplate } = require('./pdfService');

const createZipArchive = (options = {}) => {
  if (typeof archiverPkg === 'function') {
    return archiverPkg('zip', options);
  }
  if (archiverPkg.default && typeof archiverPkg.default === 'function') {
    return archiverPkg.default('zip', options);
  }
  if (archiverPkg.ZipArchive) {
    return new archiverPkg.ZipArchive(options);
  }
  throw new Error('Could not instantiate archiver');
};

const FONT = 'Times New Roman';

const noneBorder = {
  top: { style: BorderStyle.NONE, size: 0, color: 'auto' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'auto' },
  left: { style: BorderStyle.NONE, size: 0, color: 'auto' },
  right: { style: BorderStyle.NONE, size: 0, color: 'auto' },
};

const singleBorder = {
  top: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
  left: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
  right: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
};

/**
 * Clean helper to strip any HTML tags or unwanted highlights from text
 */
const cleanText = (val) => {
  if (val === undefined || val === null) return '';
  return String(val)
    .replace(/<mark\b[^>]*>([\s\S]*?)<\/mark>/gi, '$1')
    .replace(/<[^>]+>/g, '')
    .trim();
};

/**
 * Remove highlights from HTML string for preview
 */
const stripHighlights = (htmlContent) => {
  if (!htmlContent) return '';
  let cleaned = htmlContent;
  cleaned = cleaned.replace(/<mark\b[^>]*>([\s\S]*?)<\/mark>/gi, '$1');
  cleaned = cleaned.replace(/background-color:\s*#?ffff00[^;"]*;?/gi, '');
  cleaned = cleaned.replace(/background-color:\s*yellow[^;"]*;?/gi, '');
  cleaned = cleaned.replace(/background:\s*#?ffff00[^;"]*;?/gi, '');
  cleaned = cleaned.replace(/background:\s*yellow[^;"]*;?/gi, '');
  cleaned = cleaned.replace(/\.hl\s*\{[^}]*\}/gi, '.hl { background-color: transparent !important; color: inherit !important; font-weight: inherit !important; }');
  return cleaned;
};

/**
 * Helper row without visible borders for key-value list alignment
 */
const createKvRow = (col1, col2, col3) => new TableRow({
  children: [
    new TableCell({
      width: { size: 48, type: WidthType.PERCENTAGE },
      borders: noneBorder,
      children: [
        new Paragraph({
          spacing: { after: 60 },
          children: [new TextRun({ text: cleanText(col1), font: FONT, size: 22 })],
        }),
      ],
    }),
    new TableCell({
      width: { size: 4, type: WidthType.PERCENTAGE },
      borders: noneBorder,
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 60 },
          children: [new TextRun({ text: col2 || ':', font: FONT, size: 22 })],
        }),
      ],
    }),
    new TableCell({
      width: { size: 48, type: WidthType.PERCENTAGE },
      borders: noneBorder,
      children: [
        new Paragraph({
          spacing: { after: 60 },
          children: [new TextRun({ text: cleanText(col3), font: FONT, size: 22 })],
        }),
      ],
    }),
  ],
});

/**
 * Build exact Microsoft Word (.docx) document matching Mrs. Mamta Yadav's report
 */
const buildValuationDocx = (record = {}) => {
  const d = {
    report_no: cleanText(record.report_no || record['Report No'] || 'A&V/VEASB/2026-27/03'),
    date: cleanText(record.date || record['Date'] || '15-11-2026'),
    name: cleanText(record.name || record.owner_name || record['Owner Name'] || 'Mrs. Mamta Yadav'),
    father_name: cleanText(record.father_name || record['Father Name'] || 'Shri Sravan Yadav'),
    address: cleanText(record.address || record['Address'] || 'Salapura Nahar Ke Baad Pali Road Se Andar , Survey No. 39/2, Plot no. 36, teh & dist Sheopur, (M.P.)'),
    market_value: cleanText(record.market_value || record['Market Value'] || '14.88'),
    market_value_in_words: cleanText(record.market_value_in_words || record['Market Value in Words'] || 'Fourteen Eighty Eight Thousand'),
    guideline_value: cleanText(record.guideline_value || record['Guideline Value'] || '10.49'),
    realisable_value: cleanText(record.realisable_value || record['Realisable Value'] || '14.13'),
    distress_value: cleanText(record.distress_value || record['Distress Value'] || '13.39'),
    date_of_inspection: cleanText(record.date_of_inspection || record['Date of Inspection'] || '12-11-2026'),
    date_of_valuation: cleanText(record.date_of_valuation || record['Date of Valuation'] || '15-11-2026'),
    owner_address: cleanText(record.owner_address || record['Owner Address'] || 'Ward No. 10 , teh & dist Sheopur, (M.P.)'),
    property_brief_desc: cleanText(record.property_brief_desc || record['Property Brief Desc'] || 'Residential Plot Situated at Salapura Nahar Ke Baad Pali Road Se Andar, Survey No. 39/2, Plot no 36, teh & dist Sheopur, (M.P.)'),
    property_location: cleanText(record.property_location || record['Property Location'] || 'Salapura Nhar ke Baad Pali Road Andar Survey No. 39/2 Plot NO. 36 The.& dist. Sheopur (M.P.)'),
    city_town: cleanText(record.city_town || record['City Town'] || ''),
    residential_area: cleanText(record.residential_area || record['Residential Area'] || 'Residential use'),
    commercial_area: cleanText(record.commercial_area || record['Commercial Area'] || 'none'),
    industrial_area: cleanText(record.industrial_area || record['Industrial Area'] || 'None'),
    area_economic_class: cleanText(record.area_economic_class || record['Area Economic Class'] || 'Middle Class'),
    municipality: cleanText(record.municipality || record['Municipality'] || 'Village Panchayat'),
    agriculture_conversion: cleanText(record.agriculture_conversion || record['Agriculture Conversion'] || 'No'),
    deed_north: cleanText(record.deed_north || record['Deed North'] || 'Road 7.62m'),
    deed_south: cleanText(record.deed_south || record['Deed South'] || 'Plot no. 38'),
    deed_east: cleanText(record.deed_east || record['Deed East'] || 'Plot no. 37'),
    deed_west: cleanText(record.deed_west || record['Deed West'] || 'Plot no. 35'),
    deed_dim_north: cleanText(record.deed_dim_north || record['Deed Dim North'] || '5.10 m'),
    deed_dim_south: cleanText(record.deed_dim_south || record['Deed Dim South'] || '5.10m'),
    deed_dim_east: cleanText(record.deed_dim_east || record['Deed Dim East'] || '12.20 m'),
    deed_dim_west: cleanText(record.deed_dim_west || record['Deed Dim West'] || '12.20m'),
    actual_dim_north: cleanText(record.actual_dim_north || record['Actual Dim North'] || '5.10 m'),
    actual_dim_south: cleanText(record.actual_dim_south || record['Actual Dim South'] || '5.10 m'),
    actual_dim_east: cleanText(record.actual_dim_east || record['Actual Dim East'] || '12.20 m'),
    actual_dim_west: cleanText(record.actual_dim_west || record['Actual Dim West'] || '12.20 m'),
    extent_site: cleanText(record.extent_site || record['Extent of Site'] || '74.42 Sq.mt.'),
    locality_classification: cleanText(record.locality_classification || record['Locality Classification'] || 'Situated in Residential area'),
    surrounding_development: cleanText(record.surrounding_development || record['Surrounding Development'] || 'Surrounding area is developing Residential Area'),
    land_shape: cleanText(record.land_shape || record['Land Shape'] || 'Rectangular Area'),
    land_use_type: cleanText(record.land_use_type || record['Land Use Type'] || 'Residential use'),
    town_planning_approved: cleanText(record.town_planning_approved || record['Town Planning Approved'] || 'No'),
    corner_or_intermediate: cleanText(record.corner_or_intermediate || record['Corner or Intermediate'] || 'Intermitted plot'),
    road_facilities: cleanText(record.road_facilities || record['Road Facilities'] || 'Yes'),
    road_type: cleanText(record.road_type || record['Road Type'] || 'CC Road'),
    road_width: cleanText(record.road_width || record['Road Width'] || 'Road Width<20 feet'),
    water_potentiality: cleanText(record.water_potentiality || record['Water Potentiality'] || 'Yes'),
    underground_sewerage: cleanText(record.underground_sewerage || record['Underground Sewerage'] || 'Yes'),
    power_supply: cleanText(record.power_supply || record['Power Supply'] || 'Yes'),
    site_advantages: cleanText(record.site_advantages || record['Site Advantages'] || 'Property is at Developing Residential area hence Future of the property is positive'),
    plot_size_north_south: cleanText(record.plot_size_north_south || record['Plot Size North South'] || '5.10 m & 5.10 m.'),
    plot_size_east_west: cleanText(record.plot_size_east_west || record['Plot Size East West'] || '12.20 m & 12.20 m.'),
    plot_area: cleanText(record.plot_area || record['Plot Area'] || '74.42'),
    prevailing_market_rate: cleanText(record.prevailing_market_rate || record['Prevailing Market Rate'] || 'Not Applicable'),
    gdl_rate: cleanText(record.gdl_rate || record['GDL Rate'] || '4100'),
    market_rate: cleanText(record.market_rate || record['Market Rate'] || '10000'),
    land_gdv: cleanText(record.land_gdv || record['Land GDV'] || '305122.00'),
    land_mv: cleanText(record.land_mv || record['Land MV'] || '744200.00'),
    spec_superstructure: cleanText(record.spec_superstructure || record['Super Structure'] || 'R.C.C. Super Struture'),
    spec_doors_windows: cleanText(record.spec_doors_windows || record['Doors and Windows'] || 'Wooden Doors, Windows'),
    spec_elec_class: cleanText(record.spec_elec_class || record['Electrical Class'] || 'Ordinary'),
    bld_item_name: cleanText(record.bld_item_name || 'GF'),
    bld_carpet_area: cleanText(record.bld_carpet_area || record.bld_plinth_val || '74.42'),
    bld_roof_height: cleanText(record.bld_roof_height || record['Roof Height'] || '3mtr'),
    bld_age: cleanText(record.bld_age || record['Age of Building'] || '1yr'),
    bld_rep_rate: cleanText(record.bld_rep_rate || record['Replacement Rate'] || '10000'),
    bld_rep_cost: cleanText(record.bld_rep_cost || record['Replacement Cost'] || '744200'),
    bld_depr_pct: cleanText(record.bld_depr_pct || record['Depreciation Pct'] || '0%'),
    mbld_vlu: cleanText(record.mbld_vlu || record['Net Building Value'] || '744200'),
    total_val: cleanText(record.total_val || record['Total Market Value Say'] || '1488400.00'),
    total_gv_clean: cleanText(record.total_gv_clean || record['Total Guideline Value'] || '1049322.00'),
    realisable_val_clean: cleanText(record.realisable_val_clean || '1413980.00'),
    distress_val_clean: cleanText(record.distress_val_clean || '1339560.00'),
  };

  return new Document({
    sections: [{
      properties: {
        page: {
          margin: {
            top: 1000,
            right: 1100,
            bottom: 1000,
            left: 1100,
          },
        },
      },
      children: [
        // ==================== PAGE 1 ====================
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  borders: noneBorder,
                  children: [
                    new Paragraph({ children: [new TextRun({ text: 'A&V VALUATION', font: FONT, bold: true, size: 26, color: '0E4B85' })] }),
                    new Paragraph({ children: [new TextRun({ text: 'REGISTERED VALUER', font: FONT, size: 18, color: '555555' })] }),
                  ],
                }),
                new TableCell({
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  borders: noneBorder,
                  children: [
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'A&V Valuation and Consultancy Service', font: FONT, bold: true, size: 22, color: '1A365D' })] }),
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: '+91-8435680390', font: FONT, size: 18 })] }),
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'a&vvaluationandconsultancy@gmail.com', font: FONT, size: 18 })] }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new Paragraph({ spacing: { before: 180 } }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            new TableRow({
              children: [
                new TableCell({ borders: noneBorder, children: [new Paragraph({ children: [new TextRun({ text: `Sr No. ${d.report_no}`, font: FONT, size: 22 })] })] }),
                new TableCell({ borders: noneBorder, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `Date, ${d.date}`, font: FONT, size: 22 })] })] }),
              ],
            }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 300, after: 300 },
          children: [new TextRun({ text: 'VALUATION REPORT', font: FONT, bold: true, size: 36 })],
        }),
        new Paragraph({
          spacing: { after: 150 },
          children: [
            new TextRun({
              text: `Subject: Valuation of the Immovable Property Owned by ${d.name} S/o ${d.father_name} and Situated ${d.address}`,
              font: FONT,
              size: 22,
              bold: true,
            }),
          ],
        }),
        new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: 'Dear Sir,', font: FONT, size: 22 })] }),
        new Paragraph({
          spacing: { after: 150 },
          children: [
            new TextRun({
              text: `As desired by you the Property ${d.name} S/o ${d.father_name} and Situated ${d.address} was inspected by me for the purpose of assessing the present fair market value of the fixed assets in it.`,
              font: FONT,
              size: 22,
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 150 },
          children: [
            new TextRun({
              text: `In my opinion the present market value of the said Property is Rs. ${d.market_value} Lacs Only (Rupees ${d.market_value_in_words} Only)`,
              font: FONT,
              size: 22,
              bold: true,
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 200 },
          children: [new TextRun({ text: 'Further the other valuations are as below:-', font: FONT, size: 22 })],
        }),

        // 4-Column Summary Table
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          alignment: AlignmentType.CENTER,
          rows: [
            new TableRow({
              children: [
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Market Value\nIn Lacs', font: FONT, bold: true, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Guide Line Value\nIn Lacs', font: FONT, bold: true, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Realisable Value\nIn Lacs', font: FONT, bold: true, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Distress Sale\nIn Lacs', font: FONT, bold: true, size: 22 })] })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `Rs. ${d.market_value} Lacs`, font: FONT, bold: true, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `Rs ${d.guideline_value} Lacs`, font: FONT, bold: true, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `Rs. ${d.realisable_value} lacs`, font: FONT, bold: true, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `Rs ${d.distress_value} Lacs`, font: FONT, bold: true, size: 22 })] })] }),
              ],
            }),
          ],
        }),

        new Paragraph({ spacing: { before: 400 } }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  borders: noneBorder,
                  children: [
                    new Paragraph({ children: [new TextRun({ text: 'Place : Sheopur', font: FONT, size: 22, bold: true })] }),
                    new Paragraph({ children: [new TextRun({ text: `Date : ${d.date}`, font: FONT, size: 22, bold: true })] }),
                  ],
                }),
                new TableCell({
                  borders: noneBorder,
                  children: [
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'A&V VALUATION', font: FONT, size: 22, bold: true })] }),
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Registered Valuer,', font: FONT, size: 20 })] }),
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Regi. No. IBBI/11/2025/15927', font: FONT, size: 20 })] }),
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Chartered Engineer (India)', font: FONT, size: 20 })] }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new Paragraph({ spacing: { before: 300 } }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: 'Address :- Near Old SBI BANK Shivpuri Road Sheopur (476337)', font: FONT, size: 20, color: '1A365D' })],
        }),

        // ==================== PAGE 2: I- General ====================
        new Paragraph({ children: [new PageBreak()] }),
        new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: 'I- General :', font: FONT, bold: true, size: 26 })] }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            createKvRow('1- Purpose for which the valuation is made', ':', 'To determine the fair market value of the Prop. For security against Bank loan'),
            createKvRow('2- a)- Date of Inspection', ':', d.date_of_inspection),
            createKvRow('   b)- Date on which the valuation is made', ':', d.date_of_valuation),
            createKvRow('3- List of documents produced for perusal\n   i)-', ':', 'Xerox Copy of sale deed, Namantran,'),
            createKvRow('4- Name of the owner/(seller) and his/their address', ':', `${d.name} S/o ${d.father_name} and address- ${d.owner_address}`),
            createKvRow('   Details of Share of each owner in case of joint ownership', ':', 'Ownership'),
            createKvRow('5- Brief description of the property', ':', `The evaluated property is in the form of ${d.property_brief_desc}`),
            createKvRow('6- Location of the property', ':', d.property_location),
            createKvRow('7- City/Town\n   Residential Area\n   Commercial Area\n   Industrial Area', ':\n:\n:\n:', `${d.city_town}\n${d.residential_area}\n${d.commercial_area}\n${d.industrial_area}`),
            createKvRow('8- Classification of the Area :\n   i) High/Middle/Poor\n   ii) Urban/Semi-Urban/Rural', ':\n:\n:', `${d.area_economic_class}\n\n`),
            createKvRow('9- Coming under corporation limit/Village Panchayat/ Municipality', ':', d.municipality),
            createKvRow('10- Whether covered under any State/Central Govt. enactments (e.g Urban Land Celling Act.) or notified under agency area/scheduled area/cantenment area', ':', '--'),
            createKvRow('11- Incase if is an agriculture land, any conversion to house site plots is contemplated', ':', d.agriculture_conversion),
            createKvRow('12- Boundaries of the property\n   North\n   South\n   East\n   West', ':\n:\n:\n:', `\n${d.deed_north}\n${d.deed_south}\n${d.deed_east}\n${d.deed_west}`),
          ],
        }),

        // ==================== PAGE 3: Dimensions & Characteristics ====================
        new Paragraph({ children: [new PageBreak()] }),
        new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: '14- Dimensions of the Site :', font: FONT, bold: true, size: 24 })] }),
        new Table({
          width: { size: 75, type: WidthType.PERCENTAGE },
          alignment: AlignmentType.CENTER,
          rows: [
            new TableRow({
              children: [
                new TableCell({ borders: singleBorder, children: [new Paragraph({ children: [new TextRun({ text: '', font: FONT, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'A\nAs per the deed', font: FONT, bold: true, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'B\nActuals', font: FONT, bold: true, size: 22 })] })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ borders: singleBorder, children: [new Paragraph({ children: [new TextRun({ text: 'North', font: FONT, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.deed_dim_north, font: FONT, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.actual_dim_north, font: FONT, size: 22 })] })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ borders: singleBorder, children: [new Paragraph({ children: [new TextRun({ text: 'South', font: FONT, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.deed_dim_south, font: FONT, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.actual_dim_south, font: FONT, size: 22 })] })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ borders: singleBorder, children: [new Paragraph({ children: [new TextRun({ text: 'East', font: FONT, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.deed_dim_east, font: FONT, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.actual_dim_east, font: FONT, size: 22 })] })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ borders: singleBorder, children: [new Paragraph({ children: [new TextRun({ text: 'West', font: FONT, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.deed_dim_west, font: FONT, size: 22 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.actual_dim_west, font: FONT, size: 22 })] })] }),
              ],
            }),
          ],
        }),
        new Paragraph({ spacing: { before: 180 } }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            createKvRow('15- Extent of the site', ':', d.extent_site),
            createKvRow('16- Extent of the site considered for valuation (least of 14a & 14b)', ':', '14b'),
            createKvRow('17- Whether occupied by the owner/ tenant? If occupied by tenant since how long? Rent received per month.', ':', 'Occupied by Owners'),
            createKvRow('18- Is it freehold or leasehold land ?', ':', 'Free Hold'),
          ],
        }),

        new Paragraph({ spacing: { before: 200, after: 150 }, children: [new TextRun({ text: 'II- CHARACTERISTICS OF THE SITE', font: FONT, bold: true, size: 26 })] }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            createKvRow('1- Classification of locality', ':', d.locality_classification),
            createKvRow('2- Development of surrounding areas', ':', d.surrounding_development),
            createKvRow('3- Possibility of frequent flooding', ':', 'Nil'),
            createKvRow('4- Availability of the civic amenities like school, hospital, bus stop, market etc.', ':', 'Near distance'),
            createKvRow('5- Level of land with topographical conditions', ':', 'N.A.'),
            createKvRow('6- Shape of land', ':', d.land_shape),
            createKvRow('7- Type of use to which it can be put', ':', d.land_use_type),
            createKvRow('8- Any usage restriction', ':', 'Nil'),
            createKvRow('9- Is plot in town planning approved layout', ':', d.town_planning_approved),
            createKvRow('10- Corner Plot of Intermitted plot ?', ':', d.corner_or_intermediate),
            createKvRow('11- Road facilities', ':', d.road_facilities),
            createKvRow('12- Type of road available at present', ':', d.road_type),
            createKvRow('13- Which or road-is it below 20ft. or more than 20ft.', ':', d.road_width),
            createKvRow('14- Water potentiality', ':', d.water_potentiality),
            createKvRow('15- Underground sewerage system', ':', d.underground_sewerage),
            createKvRow('16- Power supply is available in the site', ':', d.power_supply),
            createKvRow('17- Advantages of the site', ':', d.site_advantages),
          ],
        }),

        // ==================== PAGE 4: PART-A (Valuation of Land) ====================
        new Paragraph({ children: [new PageBreak()] }),
        new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: 'PART-A (Valuation of Land)', font: FONT, bold: true, size: 26 })] }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            createKvRow('1- Size of Plot :\n   North & South\n   East & West', ':\n\n', `\n${d.plot_size_north_south}\n${d.plot_size_east_west}`),
            createKvRow('2- Total extant of the plot', ':', `${d.plot_area} Sq.mt.`),
            createKvRow('3- Prevailing market rate', ':', d.prevailing_market_rate),
            createKvRow('4- Guideline rate obtained from the Register\'s Office (as evidence, there of to be enclosed)', ':', `Rate is Rs. ${d.gdl_rate}/- Per Sq.mt.`),
            createKvRow('5- Assessed/adopted rate of valuation', ':', `${d.market_rate}/- per Sq.mt.`),
            createKvRow(`6- Estimated value of land as per Guideline\n   ${d.plot_area} Sq.mt. @ ${d.gdl_rate}/- per Sq.mt.`, ':\n', `\nRs. ${d.land_gdv}`),
            createKvRow(`7- Estimated value of land as per market\n   ${d.plot_area} Sq.mt. @ ${d.market_rate}/- per Sq.mt.`, ':\n', `\nRs. ${d.land_mv}`),
          ],
        }),

        // ==================== PAGE 5: SPECIFICATION & B- Construction ====================
        new Paragraph({ children: [new PageBreak()] }),
        new Paragraph({
          spacing: { after: 200 },
          children: [new TextRun({ text: 'SPECIFICATION OF CONSTRUCTION (FLOOR-WISE) IN RESPECT OF GROUND FLOOR', font: FONT, bold: true, size: 24 })],
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            createKvRow('1- Foundation', ':', 'Yes'),
            createKvRow('2- Basement', ':', 'NO'),
            createKvRow('3- Super Structure', ':', d.spec_superstructure),
            createKvRow('4- Joinery/ Doors & Windows (Please furnish details about size of frames, shutters, glazing, fitting etc., and specify the species of timber)', ':', d.spec_doors_windows),
            createKvRow('5- RCC Work', ':', ''),
            createKvRow('6- Plastering', ':', ''),
            createKvRow('7- Flooring, Skirting, dadoing', ':', ''),
            createKvRow('8- Special finish as marble, granite, wooden, paneling, drills etc.', ':', 'None'),
            createKvRow('9- Roofing including weather proof course', ':', 'None'),
            createKvRow('10- Drainage', ':', 'N.A.'),
            createKvRow('2- COMPOUND WALL\n   Height\n   Length\n   Type of Construction', ':\n:\n:\n:', 'N.A.\nN.A.\nN.A.\nN.A.'),
            createKvRow('3- Electrical Installation :\n   Type of wiring\n   Class of fittings (Superior/Ordinary/Poor)\n   Number of Light Points\n   Fan Points\n   Spare plug Points\n   Any other item', ':\n:\n:\n:\n:\n:\n:', 'Yes\nOrdinary\nNone\nNone\nNone\n'),
            createKvRow('4- Plumbing Installation\n   a- No. of Water closets and their type\n   b- No. of wash basins\n   c- No. of Urinals\n   d- No. of bath Tubs\n   e- Water meters, taps etc.\n   f- Any other Fixtures', ':\n:\n:\n:\n:\n:\n:', 'None\nNone\nNone\nNone\nNone\nNone'),
          ],
        }),
        new Paragraph({ spacing: { before: 200, after: 150 }, children: [new TextRun({ text: 'B- Construction :', font: FONT, bold: true, size: 24 })] }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          alignment: AlignmentType.CENTER,
          rows: [
            new TableRow({
              children: [
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'No.', font: FONT, bold: true, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Particulars of\nItem & Size', font: FONT, bold: true, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Carpet Area\nSq.M. approx.', font: FONT, bold: true, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Roof Height\napprox', font: FONT, bold: true, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Age of\nBuilding', font: FONT, bold: true, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Estimated\nreplacement rate', font: FONT, bold: true, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Replacement\ncost (in Rs.)', font: FONT, bold: true, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Depr. %\n& Year', font: FONT, bold: true, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Net value after\ndepre. (in Rs.)', font: FONT, bold: true, size: 20 })] })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '1-', font: FONT, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.bld_item_name, font: FONT, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.bld_carpet_area, font: FONT, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.bld_roof_height, font: FONT, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.bld_age, font: FONT, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.bld_rep_rate, font: FONT, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.bld_rep_cost, font: FONT, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.bld_depr_pct, font: FONT, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.mbld_vlu, font: FONT, size: 20 })] })] }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({ columnSpan: 8, borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Total :-  ', font: FONT, bold: true, size: 20 })] })] }),
                new TableCell({ borders: singleBorder, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.mbld_vlu, font: FONT, bold: true, size: 20 })] })] }),
              ],
            }),
          ],
        }),

        // ==================== PAGE 6: TOTAL ABSTRACT & VALUATION SUMMARY ====================
        new Paragraph({ children: [new PageBreak()] }),
        new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: 'TOTAL ABSTRACT OF THE ENTIRE PROPERTY', font: FONT, bold: true, size: 26 })] }),
        new Table({
          width: { size: 60, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            createKvRow('PART-A  Land', '', d.land_mv),
            createKvRow('PART-B  Building', ':', d.bld_rep_cost),
            createKvRow('PART-C  Extra items', ':', '0.00'),
            createKvRow('Total :-', '', `Rs. ${d.total_val}`),
            createKvRow('Or Say', '', `Rs. ${d.total_val}`),
          ],
        }),
        new Paragraph({ spacing: { before: 200, after: 120 }, children: [new TextRun({ text: 'As per Value of the Property', font: FONT, bold: true, size: 24 })] }),
        new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: `Govt Value of The Property is Rs. ${d.total_gv_clean} Say Rs ${d.guideline_value} Lacs`, font: FONT, size: 22 })] }),
        new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: `Market Value of the Property Rs. ${d.total_val} Say Rs. ${d.market_value} Lacs`, font: FONT, size: 22 })] }),
        new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: `Realizable Sale value of the Property\nLess by 5% I.e. Rs. ${d.realisable_val_clean} Say Rs. ${d.realisable_value} Lacs`, font: FONT, size: 22 })] }),
        new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: `Distress Sale value of the Property\nLess by 10% I.e. Rs. ${d.distress_val_clean} Say Rs ${d.distress_value} Lacs`, font: FONT, size: 22 })] }),
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: '[Valuation: Here the registered valuer should discuss in detail his approach to valuation of property and indicate how the value has been arrived at, supported by necessary calculations, Also such aspects as i ) salability ii) likely rental values in future and iii) any likely income if any generate may be discussed. The valuer should invariably bring out here onerous clauses, if any, regarding the title of the property which will have an adverse effect on the value of the property.]',
              font: FONT,
              size: 20,
              italics: true,
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 200 },
          children: [
            new TextRun({
              text: `As a result of my appraisal and analysis it is my considered opinion that the present Distress Sale value of the above property in the prevailing condition with aforesaid specifications is\nRs ${d.distress_value} Lacs`,
              font: FONT,
              bold: true,
              size: 22,
            }),
          ],
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  borders: noneBorder,
                  children: [
                    new Paragraph({ children: [new TextRun({ text: 'Place : Sheopur', font: FONT, size: 22, bold: true })] }),
                    new Paragraph({ children: [new TextRun({ text: `Date : ${d.date}`, font: FONT, size: 22, bold: true })] }),
                  ],
                }),
                new TableCell({
                  borders: noneBorder,
                  children: [
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'A&V VALUATION', font: FONT, size: 22, bold: true })] }),
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Registered Valuer,', font: FONT, size: 20 })] }),
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Regi. No. IBBI/11/2025/15927', font: FONT, size: 20 })] }),
                    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Chartered Engineer (India)', font: FONT, size: 20 })] }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new Paragraph({ spacing: { before: 200 } }),
        new Paragraph({
          children: [
            new TextRun({
              text: `The undersigned have inspected the property detailed in the valuation report dated ${d.date} on ............................. I have gone through the report and am satisfied, to the best of my knowledge that the value of the property stated at Rs. ${d.market_value} Lacs by the registered valuer is realistic.`,
              font: FONT,
              size: 20,
            }),
          ],
        }),

        // ==================== PAGE 7: PHOTO SHEET ====================
        new Paragraph({ children: [new PageBreak()] }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: noneBorder,
          rows: [
            new TableRow({
              children: [
                new TableCell({ borders: noneBorder, children: [new Paragraph({ children: [new TextRun({ text: `Sr No. ${d.report_no}`, font: FONT, size: 22 })] })] }),
                new TableCell({ borders: noneBorder, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `Dated : ${d.date}`, font: FONT, size: 22 })] })] }),
              ],
            }),
          ],
        }),
        new Paragraph({ spacing: { before: 150, after: 200 }, children: [new TextRun({ text: '1. PHOTO SHEET :-', font: FONT, bold: true, size: 24 })] }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          alignment: AlignmentType.CENTER,
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  borders: singleBorder,
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 600 }, children: [new TextRun({ text: '[ Property Inspection Photo 1 ]', font: FONT, size: 20, color: '666666' })] })],
                }),
                new TableCell({
                  borders: singleBorder,
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 600 }, children: [new TextRun({ text: '[ Property Inspection Photo 2 ]', font: FONT, size: 20, color: '666666' })] })],
                }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({
                  borders: singleBorder,
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 600 }, children: [new TextRun({ text: '[ Property Inspection Photo 3 ]', font: FONT, size: 20, color: '666666' })] })],
                }),
                new TableCell({
                  borders: singleBorder,
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 600 }, children: [new TextRun({ text: '[ Property Inspection Photo 4 ]', font: FONT, size: 20, color: '666666' })] })],
                }),
              ],
            }),
          ],
        }),
      ],
    }],
  });
};

/**
 * Generate a single native Word (.docx) document
 */
const generateSingleDocx = async (template, recordData) => {
  const doc = buildValuationDocx(recordData);
  const docxBuffer = await Packer.toBuffer(doc);

  const sanitizedName = (recordData.name || recordData.owner_name || recordData['Owner Name'] || 'Mrs_Mamta_Yadav')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .substring(0, 40);
  const docId = (recordData.report_no || recordData['Report No'] || 'A_V_VEASB_2026-27_03')
    .replace(/[^a-zA-Z0-9_-]/g, '_');

  const fileName = `${sanitizedName}_${docId}.docx`;

  return {
    fileName,
    docxBuffer: Buffer.from(docxBuffer),
  };
};

/**
 * Generate multiple native Word (.docx) documents bundled into a ZIP archive stream
 */
const generateBatchDocxZipStream = async (template, records) => {
  const archive = createZipArchive({
    zlib: { level: 6 },
  });

  const CHUNK_SIZE = 5;
  (async () => {
    try {
      for (let i = 0; i < records.length; i += CHUNK_SIZE) {
        const chunk = records.slice(i, i + CHUNK_SIZE);

        await Promise.all(
          chunk.map(async (record, chunkIdx) => {
            try {
              const overallIndex = i + chunkIdx + 1;
              const doc = buildValuationDocx(record);
              const docxBuffer = await Packer.toBuffer(doc);

              const sanitizedName = (record.name || record.owner_name || record['Owner Name'] || `Record_${overallIndex}`)
                .replace(/[^a-zA-Z0-9_-]/g, '_')
                .substring(0, 30);
              const safeId = (record.report_no || record['Report No'] || `ID_${overallIndex}`)
                .replace(/[^a-zA-Z0-9_-]/g, '_');
              const entryName = `${String(overallIndex).padStart(3, '0')}_${sanitizedName}_${safeId}.docx`;

              archive.append(Buffer.from(docxBuffer), { name: entryName });
            } catch (err) {
              console.error(`Failed to generate DOCX for record #${i + chunkIdx + 1}:`, err);
              archive.append(
                Buffer.from(`Error generating DOCX for record: ${JSON.stringify(record, null, 2)}\nError: ${err.message}`),
                { name: `ERROR_record_${i + chunkIdx + 1}.txt` }
              );
            }
          })
        );
      }

      await archive.finalize();
    } catch (archiveErr) {
      console.error('Error during DOCX archive generation:', archiveErr);
      archive.destroy(archiveErr);
    }
  })();

  return archive;
};

module.exports = {
  stripHighlights,
  buildValuationDocx,
  generateSingleDocx,
  generateBatchDocxZipStream,
};
