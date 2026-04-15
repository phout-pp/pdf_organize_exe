import { PDFDocument, degrees } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';

// Fix for pdfjs-dist worker in Electron/Vite
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

/**
 * Helper to get ArrayBuffer from either a File object or an Electron file object
 */
async function getArrayBuffer(file) {
  if (file.content) {
    // Electron file object (Buffer/Uint8Array)
    return file.content.buffer || file.content;
  }
  // Standard Browser File object
  return await file.arrayBuffer();
}

/**
 * Gets the total number of pages in a PDF file.
 */
export async function getPageCount(file) {
  const arrayBuffer = await getArrayBuffer(file);
  const pdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  return pdf.getPageCount();
}

/**
 * Renders a specific page of a PDF to a Data URL (thumbnail).
 */
export async function renderPageThumbnail(file, pageNumber) {
  const arrayBuffer = await getArrayBuffer(file);
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(pageNumber);
  
  const viewport = page.getViewport({ scale: 0.5 });
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.height = viewport.height;
  canvas.width = viewport.width;

  await page.render({ canvasContext: context, viewport: viewport }).promise;
  return canvas.toDataURL();
}

/**
 * Merges multiple PDF files into one.
 */
export async function mergePDFs(files) {
  const mergedPdf = await PDFDocument.create();
  for (const file of files) {
    const arrayBuffer = await getArrayBuffer(file);
    let pdf;
    try {
      pdf = await PDFDocument.load(arrayBuffer);
    } catch (e) {
      if (e.message.includes('encrypted')) {
        let password = prompt(`"${file.name}" is password protected. Enter password:`);
        if (password === null) throw new Error('Password required.');
        try {
          pdf = await PDFDocument.load(arrayBuffer, { password });
        } catch (innerE) {
          if (innerE.message.includes('encrypted')) {
            throw new Error(`Failed to decrypt "${file.name}". The encryption algorithm might be unsupported (Acrobat 9+ / AES-256).`);
          }
          throw innerE;
        }
      } else {
        throw e;
      }
    }
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }
  return await mergedPdf.save();
}

/**
 * Splits a PDF into individual pages or specific selected pages.
 */
export async function splitPDF(file, indices = null) {
  const arrayBuffer = await getArrayBuffer(file);
  let pdf;
  try {
    pdf = await PDFDocument.load(arrayBuffer);
  } catch (e) {
    if (e.message.includes('encrypted')) {
      let password = prompt(`"${file.name}" is password protected. Enter password:`);
      if (password === null) throw new Error('Password required.');
      try {
        pdf = await PDFDocument.load(arrayBuffer, { password });
      } catch (innerE) {
        if (innerE.message.includes('encrypted')) {
          throw new Error(`Failed to decrypt "${file.name}". The encryption algorithm might be unsupported (Acrobat 9+ / AES-256).`);
        }
        throw innerE;
      }
    } else {
      throw e;
    }
  }
  
  const splitPdfs = [];
  const pagesToExtract = indices || pdf.getPageIndices();
  
  for (const index of pagesToExtract) {
    const newPdf = await PDFDocument.create();
    const [copiedPage] = await newPdf.copyPages(pdf, [index]);
    newPdf.addPage(copiedPage);
    const pdfBytes = await newPdf.save();
    splitPdfs.push({ data: pdfBytes, pageNumber: index + 1 });
  }
  return splitPdfs;
}

/**
 * Create a new PDF from a list of specific pages (potentially from different source PDFs).
 * @param {Array<{file: any, pageIndex: number, rotation: number}>} pageConfigs
 */
export async function createCustomPDF(pageConfigs) {
  const newPdf = await PDFDocument.create();
  
  // Cache loaded PDF documents
  const pdfCache = new Map();

  for (const config of pageConfigs) {
    let sourcePdf;
    const fileId = `${config.file.name}-${config.file.size}`;
    
    if (pdfCache.has(fileId)) {
      sourcePdf = pdfCache.get(fileId);
    } else {
      const arrayBuffer = await getArrayBuffer(config.file);
      try {
        sourcePdf = await PDFDocument.load(arrayBuffer);
      } catch (e) {
        if (e.message.includes('encrypted')) {
          let password = prompt(`"${config.file.name}" is password protected. Enter password:`);
          if (password === null) throw new Error('Password required.');
          try {
            sourcePdf = await PDFDocument.load(arrayBuffer, { password });
          } catch (innerE) {
            if (innerE.message.includes('encrypted')) {
              throw new Error(`Failed to decrypt "${config.file.name}". The encryption algorithm might be unsupported.`);
            }
            throw innerE;
          }
        } else {
          throw e;
        }
      }
      pdfCache.set(fileId, sourcePdf);
    }

    const [copiedPage] = await newPdf.copyPages(sourcePdf, [config.pageIndex]);
    
    // Apply rotation if provided (additive to existing rotation)
    const currentRotation = copiedPage.getRotation().angle;
    const additionalRotation = config.rotation || 0;
    copiedPage.setRotation(degrees((currentRotation + additionalRotation) % 360));
    
    newPdf.addPage(copiedPage);
  }
  
  return await newPdf.save();
}

export async function unlockPDF(file, initialPassword = null) {
  const arrayBuffer = await getArrayBuffer(file);
  let password = initialPassword;

  // 1. Verify password using pdfjs-dist (which supports AES-256)
  const verifyPassword = async (pwd) => {
    try {
      const loadingTask = pdfjsLib.getDocument({ 
        data: arrayBuffer.slice(0),
        password: pwd || undefined,
        stopAtErrors: true
      });
      const pdf = await loadingTask.promise;
      return { success: true, password: pwd, pdf };
    } catch (e) {
      if (e.name === 'PasswordException') {
        return { success: false, reason: 'INCORRECT_PASSWORD' };
      }
      return { success: false, reason: 'OTHER_ERROR', error: e };
    }
  };

  let verification = await verifyPassword(password);

  // 2. If initial password failed, prompt user
  if (!verification.success && verification.reason === 'INCORRECT_PASSWORD') {
    const promptedPassword = prompt(`"${file.name}" is password protected. Enter password:`);
    if (promptedPassword === null) throw new Error('Action cancelled.');
    password = promptedPassword;
    verification = await verifyPassword(password);
    if (!verification.success) {
      throw new Error(verification.reason === 'INCORRECT_PASSWORD' ? 'Incorrect password.' : 'Failed to open PDF.');
    }
  } else if (!verification.success) {
    throw new Error('Failed to open PDF: ' + (verification.error?.message || 'Unknown error'));
  }

  // 3. Try to save using pdf-lib (Standard Unlock - Keeps original Vector/Text quality)
  try {
    const pdf = await PDFDocument.load(arrayBuffer, { password: password || undefined });
    return await pdf.save();
  } catch (e) {
    if (e.message.includes('encrypted')) {
      // 4. FALLBACK: High-Resolution Reconstruction (for AES-256)
      console.warn('AES-256 encryption detected. Reconstructing at High-Res...');
      
      const pdfjsDoc = verification.pdf;
      const newPdf = await PDFDocument.create();
      
      for (let i = 1; i <= pdfjsDoc.numPages; i++) {
        const page = await pdfjsDoc.getPage(i);
        const viewport = page.getViewport({ scale: 3.0 }); 
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';
        
        await page.render({ canvasContext: context, viewport: viewport }).promise;
        const imageData = canvas.toDataURL('image/jpeg', 0.95);
        const image = await newPdf.embedJpg(imageData);
        
        const newPage = newPdf.addPage([viewport.width / 3, viewport.height / 3]);
        newPage.drawImage(image, {
          x: 0,
          y: 0,
          width: viewport.width / 3,
          height: viewport.height / 3,
        });
      }
      
      return await newPdf.save();
    }
    throw e;
  }
}

export async function removePagesFromPDF(file, pageIndicesToRemove) {
  const arrayBuffer = await getArrayBuffer(file);
  let pdf;
  try {
    pdf = await PDFDocument.load(arrayBuffer);
  } catch (e) {
    if (e.message.includes('encrypted')) {
      let password = prompt(`"${file.name}" is password protected. Enter password:`);
      if (password === null) throw new Error('Password required.');
      try {
        pdf = await PDFDocument.load(arrayBuffer, { password });
      } catch (innerE) {
        if (innerE.message.includes('encrypted')) {
          throw new Error(`Failed to decrypt "${file.name}". Unsupported encryption.`);
        }
        throw innerE;
      }
    } else {
      throw e;
    }
  }
  const sortedIndices = [...pageIndicesToRemove].sort((a, b) => b - a);
  sortedIndices.forEach(index => pdf.removePage(index));
  return await pdf.save();
}

/**
 * Saves a PDF using the native Electron save dialog.
 */
export async function downloadBlob(data, fileName) {
  if (window.ipcRenderer && window.ipcRenderer.savePdf) {
    // Desktop: Use native dialog
    await window.ipcRenderer.savePdf(data, fileName);
  } else {
    // Fallback: Browser download
    const blob = new Blob([data], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
