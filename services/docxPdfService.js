const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { promisify } = require('util');
const run = promisify(execFile);

const SOFFICE = process.env.SOFFICE_PATH || 'soffice';

/** Convert a .docx buffer to a PDF buffer with LibreOffice (identical layout to the Word file). */
const docxBufferToPdf = async (docxBuffer) => {
  const dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'docx2pdf-'));
  try {
    const input = path.join(dir, 'report.docx');
    await fs.promises.writeFile(input, docxBuffer);
    await run(
      SOFFICE,
      [
        '--headless',
        '--norestore',
        `-env:UserInstallationDir=file://${path.join(dir, 'profile')}`,
        '--convert-to',
        'pdf',
        '--outdir',
        dir,
        input,
      ],
      { timeout: 120000 }
    );
    return await fs.promises.readFile(path.join(dir, 'report.pdf'));
  } finally {
    fs.promises.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
};

const isAvailable = async () => {
  try {
    await run(SOFFICE, ['--version'], { timeout: 15000 });
    return true;
  } catch (_) {
    return false;
  }
};

module.exports = { docxBufferToPdf, isAvailable };
