const {
  parseExcelBuffer,
  transformRowsWithMapping,
  generateSampleExcel,
} = require('../services/excelService');
const {
  injectDataIntoTemplate,
  generateSinglePdf,
  generateBatchZipStream,
} = require('../services/pdfService');
const {
  stripHighlights,
  generateSingleDocx,
  generateSinglePdfFromDocx,
  generateBatchPdfFromDocxZipStream,
  generateBatchDocxZipStream,
} = require('../services/docxService');
const { isAvailable: libreOfficeAvailable } = require('../services/docxPdfService');

// The valuation report PDF is converted from the Word file so both outputs look identical.
let loCache;
const canUseWordPdf = async (template) => {
  if (!template || template.id !== 'valuation-report') return false;
  if (loCache === undefined) loCache = await libreOfficeAvailable();
  return loCache;
};
const { normalizeRecord, loadLetterhead } = require('../services/recordNormalizer');
const defaultTemplates = require('../templates/defaultTemplates');
const Template = require('../models/Template');
const GenerationJob = require('../models/GenerationJob');
const { getDBStatus } = require('../config/db');

/**
 * Helper to fetch template by ID from DB or defaults
 */
const resolveTemplate = async (templateId, customTemplate) => {
  if (customTemplate && customTemplate.htmlContent) {
    return customTemplate;
  }

  if (templateId) {
    if (getDBStatus()) {
      const dbTpl = await Template.findOne({ templateId });
      if (dbTpl) {
        return {
          id: dbTpl.templateId,
          name: dbTpl.name,
          orientation: dbTpl.orientation,
          pageSize: dbTpl.pageSize,
          htmlContent: dbTpl.htmlContent,
        };
      }
    }

    const saved = require('../services/templateStore').find(templateId);
    if (saved) return saved;

    const found = defaultTemplates.find((t) => t.id === templateId);
    if (found) return found;
  }

  // Fallback to first default template
  return defaultTemplates[0];
};

/**
 * Normalize a record (aliases + derived values) and add letterhead hooks for the HTML preview/PDF template
 */
const prepareRecord = (record) => {
  const rec = normalizeRecord(record);
  const img = loadLetterhead();
  rec.letterhead_css = img
    ? `background-image: url(data:image/${img.type === 'jpg' ? 'jpeg' : 'png'};base64,${img.data.toString('base64')});`
    : '';
  return rec;
};

/**
 * POST /api/pdf/parse-excel
 * Accepts multipart/form-data with file
 */
const parseExcel = async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please upload a valid .xlsx, .xls, or .csv file.',
      });
    }

    const parsed = parseExcelBuffer(req.file.buffer);

    return res.json({
      success: true,
      message: `Parsed ${parsed.totalRows} rows successfully`,
      data: parsed,
    });
  } catch (error) {
    console.error('Error parsing Excel:', error);
    return res.status(400).json({
      success: false,
      message: error.message || 'Failed to process Excel spreadsheet.',
    });
  }
};

/**
 * GET /api/pdf/sample-excel
 * Download pre-populated sample Excel workbook
 */
const downloadSampleExcel = async (req, res) => {
  try {
    const templateId = req.query.templateId || 'valuation-report';
    const buffer = generateSampleExcel(templateId);
    const fileName = templateId === 'valuation-report'
      ? 'Valuation_Report_Dynamic_Data_Sample.xlsx'
      : 'Dynamic_PDF_Users_Sample.xlsx';

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${fileName}"`
    );
    return res.send(buffer);
  } catch (error) {
    console.error('Error generating sample Excel:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate sample Excel file',
      error: error.message,
    });
  }
};

/**
 * POST /api/pdf/preview-html
 * Returns rendered HTML with placeholders filled
 */
const previewHtml = async (req, res) => {
  try {
    const { templateId, customTemplate, record, showHighlights = true } = req.body;
    const template = await resolveTemplate(templateId, customTemplate);
    const data = prepareRecord(record || template.sampleData || {});

    let html = injectDataIntoTemplate(template.htmlContent, data);
    if (showHighlights === false) {
      html = stripHighlights(html);
    }

    return res.json({
      success: true,
      html,
      templateName: template.name,
      orientation: template.orientation || 'portrait',
    });
  } catch (error) {
    console.error('Error previewing HTML:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to preview HTML',
      error: error.message,
    });
  }
};

// PDF output never carries the yellow highlight (same as the Word file)
const cleanForPdf = (tpl) => ({ ...tpl, htmlContent: stripHighlights(tpl.htmlContent) });

/**
 * POST /api/pdf/generate-single
 * Generates and returns a single PDF (or Word doc if format === 'docx')
 */
const generateSingle = async (req, res) => {
  try {
    const { templateId, customTemplate, record, format } = req.body;

    if (!record) {
      return res.status(400).json({
        success: false,
        message: 'Record data is required.',
      });
    }

    const template = await resolveTemplate(templateId, customTemplate);

    if (format === 'docx' || format === 'word') {
      const { fileName, docxBuffer } = await generateSingleDocx(template, record);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Content-Length', docxBuffer.length);
      return res.end(docxBuffer);
    }

    let result;
    if (await canUseWordPdf(template)) {
      try {
        result = await generateSinglePdfFromDocx(template, record);
      } catch (e) {
        console.warn('Word->PDF conversion failed, falling back to HTML renderer:', e.message);
      }
    }
    const { fileName, pdfBuffer } = result || (await generateSinglePdf(cleanForPdf(template), prepareRecord(record)));
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    return res.end(pdfBuffer);
  } catch (error) {
    console.error('Error generating single document:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate document',
      error: error.message,
    });
  }
};

/**
 * POST /api/pdf/generate-single-docx
 * Generates and returns a single Word (.docx) file with no highlights
 */
const generateSingleDocxController = async (req, res) => {
  try {
    const { templateId, customTemplate, record } = req.body;

    if (!record) {
      return res.status(400).json({
        success: false,
        message: 'Record data is required.',
      });
    }

    const template = await resolveTemplate(templateId, customTemplate);
    const { fileName, docxBuffer } = await generateSingleDocx(template, record);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Length', docxBuffer.length);

    return res.end(docxBuffer);
  } catch (error) {
    console.error('Error generating single Word document:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate Word document',
      error: error.message,
    });
  }
};

/**
 * POST /api/pdf/generate-batch-zip
 * Generates all documents from provided records and streams a ZIP
 */
const generateBatchZip = async (req, res) => {
  try {
    const { templateId, customTemplate, records, mapping, format } = req.body;

    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Records array is required and must contain at least one item.',
      });
    }

    const template = await resolveTemplate(templateId, customTemplate);
    const finalRecords = (mapping ? transformRowsWithMapping(records, mapping) : records).map(prepareRecord);

    if (format === 'docx' || format === 'word') {
      const zipFileName = `Generated_Word_Docs_${template.id || 'batch'}_${Date.now()}.zip`;
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${zipFileName}"`);

      const zipStream = await generateBatchDocxZipStream(template, finalRecords);
      return zipStream.pipe(res);
    }

    const zipFileName = `Generated_PDFs_${template.id || 'batch'}_${Date.now()}.zip`;

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipFileName}"`);

    const zipStream = (await canUseWordPdf(template))
      ? await generateBatchPdfFromDocxZipStream(template, finalRecords)
      : await generateBatchZipStream(cleanForPdf(template), finalRecords);
    zipStream.pipe(res);

    // Save job history in background if DB is connected
    if (getDBStatus()) {
      GenerationJob.create({
        jobId: `job_${Date.now()}`,
        templateId: template.id || 'custom',
        templateName: template.name || 'Custom Template',
        totalRecords: finalRecords.length,
        successCount: finalRecords.length,
        records: finalRecords.map((r) => ({
          name: r.name,
          email: r.email,
          phone: r.phone,
          amount: r.amount,
          address: r.address,
          status: 'success',
        })),
      }).catch((e) => console.warn('Could not save job to DB:', e.message));
    }
  } catch (error) {
    console.error('Error generating batch ZIP:', error);
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate batch documents',
        error: error.message,
      });
    }
  }
};

/**
 * POST /api/pdf/generate-batch-docx-zip
 * Generates all Word (.docx) files without highlights and streams a ZIP
 */
const generateBatchDocxZipController = async (req, res) => {
  try {
    const { templateId, customTemplate, records, mapping } = req.body;

    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Records array is required and must contain at least one item.',
      });
    }

    const template = await resolveTemplate(templateId, customTemplate);
    const finalRecords = (mapping ? transformRowsWithMapping(records, mapping) : records).map(prepareRecord);

    const zipFileName = `Generated_Word_Docs_${template.id || 'batch'}_${Date.now()}.zip`;

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipFileName}"`);

    const zipStream = await generateBatchDocxZipStream(template, finalRecords);
    zipStream.pipe(res);
  } catch (error) {
    console.error('Error generating batch Word ZIP:', error);
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate batch Word documents',
        error: error.message,
      });
    }
  }
};

module.exports = {
  parseExcel,
  downloadSampleExcel,
  previewHtml,
  generateSingle,
  generateSingleDocxController,
  generateBatchZip,
  generateBatchDocxZipController,
};
