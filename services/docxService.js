const { Packer } = require('docx');
const archiverPkg = require('archiver');
const { normalizeRecord } = require('./recordNormalizer');
const { renderDocx } = require('./reportRenderers');
const spec = require('../templates/reportSpec');

const createZipArchive = (options = {}) => {
  if (typeof archiverPkg === 'function') return archiverPkg('zip', options);
  if (archiverPkg.default && typeof archiverPkg.default === 'function') return archiverPkg.default('zip', options);
  if (archiverPkg.ZipArchive) return new archiverPkg.ZipArchive(options);
  throw new Error('Could not instantiate archiver');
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
  cleaned = cleaned.replace(/\.hl\s*\{[^}]*\}/gi, '.hl { background-color: transparent !important; color: inherit !important; font-weight: inherit !important; padding: 0 !important; }');
  return cleaned;
};

/**
 * Build the Word (.docx) valuation report: letterhead on page 1, editable text, no highlights.
 */
const buildValuationDocx = async (record = {}) => {
  const data = normalizeRecord(record);
  return renderDocx(spec, data, `Valuation Report ${data.report_no || ''}`.trim());
};

const safeName = (s, max) => String(s || '').replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, max);

const fileNameFor = (record, fallbackName, fallbackId) => {
  const r = normalizeRecord(record);
  const name = safeName(r.name || r.owner_name || r['Owner Name'], 40) || fallbackName;
  const id = safeName(r.report_no || r['Report No'], 60) || fallbackId;
  return `${name}_${id}.docx`;
};

/**
 * Generate a single native Word (.docx) document
 */
const generateSingleDocx = async (template, recordData) => {
  const doc = await buildValuationDocx(recordData);
  const docxBuffer = await Packer.toBuffer(doc);
  return {
    fileName: fileNameFor(recordData, 'document', 'report'),
    docxBuffer: Buffer.from(docxBuffer),
  };
};

/**
 * Generate multiple native Word (.docx) documents bundled into a ZIP archive stream
 */
const generateBatchDocxZipStream = async (template, records) => {
  const archive = createZipArchive({ zlib: { level: 6 } });

  const CHUNK_SIZE = 5;
  (async () => {
    try {
      for (let i = 0; i < records.length; i += CHUNK_SIZE) {
        const chunk = records.slice(i, i + CHUNK_SIZE);

        await Promise.all(
          chunk.map(async (record, chunkIdx) => {
            const overallIndex = i + chunkIdx + 1;
            try {
              const docxBuffer = await Packer.toBuffer(await buildValuationDocx(record));
              const entryName = `${String(overallIndex).padStart(3, '0')}_${fileNameFor(
                record,
                `Record_${overallIndex}`,
                `ID_${overallIndex}`
              )}`;
              archive.append(Buffer.from(docxBuffer), { name: entryName });
            } catch (err) {
              console.error(`Failed to generate DOCX for record #${overallIndex}:`, err);
              archive.append(
                Buffer.from(`Error generating DOCX for record: ${JSON.stringify(record, null, 2)}\nError: ${err.message}`),
                { name: `ERROR_record_${overallIndex}.txt` }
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
