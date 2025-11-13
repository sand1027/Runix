import express from 'express';
import puppeteer from 'puppeteer';

const router = express.Router();

const generateHTML = (data, template) => {
  const baseStyles = `
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
      .container { max-width: 595px; margin: 0 auto; background: white; padding: 32px; }
      .text-xs { font-size: 10px; line-height: 1.5; }
      .text-sm { font-size: 11px; }
      .text-base { font-size: 12px; }
      .text-2xl { font-size: 20px; }
      .text-3xl { font-size: 24px; }
      .font-bold { font-weight: bold; }
      .font-semibold { font-weight: 600; }
      .font-light { font-weight: 300; }
      .italic { font-style: italic; }
      .mb-1 { margin-bottom: 4px; }
      .mb-2 { margin-bottom: 8px; }
      .mb-3 { margin-bottom: 12px; }
      .mb-4 { margin-bottom: 16px; }
      .mb-5 { margin-bottom: 20px; }
      .mb-6 { margin-bottom: 24px; }
      .pb-1 { padding-bottom: 4px; }
      .pb-4 { padding-bottom: 16px; }
      .pl-3 { padding-left: 12px; }
      .flex { display: flex; }
      .justify-between { justify-content: space-between; }
      .items-baseline { align-items: baseline; }
      .items-start { align-items: flex-start; }
      .space-y-1 > * + * { margin-top: 4px; }
      .space-y-2 > * + * { margin-top: 8px; }
      .text-blue-600 { color: #2563eb; }
      .text-gray-500 { color: #6b7280; }
      .text-gray-600 { color: #4b5563; }
      .text-gray-700 { color: #374151; }
      .border-b { border-bottom: 1px solid #e5e7eb; }
      .border-b-2 { border-bottom: 2px solid black; }
      .border-l-2 { border-left: 2px solid #2563eb; }
      .bg-blue-600 { background-color: #2563eb; height: 4px; width: 80px; }
    </style>
  `;
  
  if (template === 'modern') {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        ${baseStyles}
      </head>
      <body>
        <div class="container">
          <div class="mb-6">
            <h1 class="text-3xl font-bold mb-2 text-blue-600">${data.name || 'Your Name'}</h1>
            <div class="bg-blue-600 mb-3"></div>
            <p class="text-xs text-gray-600">${data.email || 'email@example.com'} | ${data.phone || 'phone'}</p>
          </div>
          
          ${data.summary ? `
            <div class="mb-5">
              <h2 class="text-base font-bold mb-2 text-blue-600">Profile</h2>
              <p class="text-xs">${data.summary}</p>
            </div>
          ` : ''}
          
          ${data.experience.some(e => e.company) ? `
            <div class="mb-5">
              <h2 class="text-base font-bold mb-3 text-blue-600">Experience</h2>
              ${data.experience.map(exp => exp.company ? `
                <div class="mb-4 pl-3 border-l-2">
                  <div class="flex justify-between items-baseline">
                    <p class="text-sm font-bold">${exp.position}</p>
                    <p class="text-xs text-gray-500">${exp.duration}</p>
                  </div>
                  <p class="text-xs text-blue-600 mb-1">${exp.company}</p>
                  <p class="text-xs">${exp.description}</p>
                </div>
              ` : '').join('')}
            </div>
          ` : ''}
          
          ${data.education.some(e => e.institution) ? `
            <div class="mb-5">
              <h2 class="text-base font-bold mb-2 text-blue-600">Education</h2>
              ${data.education.map(edu => edu.institution ? `
                <div class="mb-2">
                  <div class="flex justify-between">
                    <p class="text-xs font-bold">${edu.degree}</p>
                    <p class="text-xs text-gray-500">${edu.year}</p>
                  </div>
                  <p class="text-xs text-gray-600">${edu.institution}</p>
                </div>
              ` : '').join('')}
            </div>
          ` : ''}
          
          ${(data.languages?.length > 0 || data.frameworks?.length > 0 || data.tools?.length > 0 || data.databases?.length > 0) ? `
            <div class="mb-5">
              <h2 class="text-base font-bold mb-2 text-blue-600">Technical Skills</h2>
              <div class="space-y-2">
                ${data.languages?.length > 0 ? `<div><span class="text-xs font-semibold">Languages: </span><span class="text-xs">${data.languages.join(', ')}</span></div>` : ''}
                ${data.frameworks?.length > 0 ? `<div><span class="text-xs font-semibold">Frameworks: </span><span class="text-xs">${data.frameworks.join(', ')}</span></div>` : ''}
                ${data.tools?.length > 0 ? `<div><span class="text-xs font-semibold">Tools: </span><span class="text-xs">${data.tools.join(', ')}</span></div>` : ''}
                ${data.databases?.length > 0 ? `<div><span class="text-xs font-semibold">Databases: </span><span class="text-xs">${data.databases.join(', ')}</span></div>` : ''}
              </div>
            </div>
          ` : ''}
        </div>
      </body>
      </html>
    `;
  }
  
  if (template === 'minimal') {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        ${baseStyles}
      </head>
      <body>
        <div class="container">
          <div class="mb-6">
            <h1 class="text-2xl font-light mb-1">${data.name || 'Your Name'}</h1>
            <p class="text-xs text-gray-500">${data.email || 'email@example.com'} | ${data.phone || 'phone'}</p>
          </div>
          
          ${data.summary ? `
            <div class="mb-6">
              <p class="text-xs text-gray-700">${data.summary}</p>
            </div>
          ` : ''}
          
          ${data.experience.some(e => e.company) ? `
            <div class="mb-6">
              <h2 class="text-xs font-semibold mb-3 pb-1 border-b">Experience</h2>
              ${data.experience.map(exp => exp.company ? `
                <div class="mb-4">
                  <div class="flex justify-between items-start mb-1">
                    <div>
                      <p class="font-semibold text-xs">${exp.position}</p>
                      <p class="text-xs text-gray-600">${exp.company}</p>
                    </div>
                    <p class="text-xs text-gray-500">${exp.duration}</p>
                  </div>
                  <p class="text-xs text-gray-700">${exp.description}</p>
                </div>
              ` : '').join('')}
            </div>
          ` : ''}
          
          ${data.education.some(e => e.institution) ? `
            <div class="mb-6">
              <h2 class="text-xs font-semibold mb-3 pb-1 border-b">Education</h2>
              ${data.education.map(edu => edu.institution ? `
                <div class="mb-3">
                  <p class="font-semibold text-xs">${edu.degree}</p>
                  <p class="text-xs text-gray-600">${edu.institution}</p>
                  <p class="text-xs text-gray-500">${edu.year}</p>
                </div>
              ` : '').join('')}
            </div>
          ` : ''}
          
          ${(data.languages?.length > 0 || data.frameworks?.length > 0 || data.tools?.length > 0 || data.databases?.length > 0) ? `
            <div class="mb-6">
              <h2 class="text-xs font-semibold mb-3 pb-1 border-b">Technical Skills</h2>
              <div class="space-y-1">
                ${data.languages?.length > 0 ? `<p class="text-xs text-gray-700"><span class="font-semibold">Languages:</span> ${data.languages.join(', ')}</p>` : ''}
                ${data.frameworks?.length > 0 ? `<p class="text-xs text-gray-700"><span class="font-semibold">Frameworks:</span> ${data.frameworks.join(', ')}</p>` : ''}
                ${data.tools?.length > 0 ? `<p class="text-xs text-gray-700"><span class="font-semibold">Tools:</span> ${data.tools.join(', ')}</p>` : ''}
                ${data.databases?.length > 0 ? `<p class="text-xs text-gray-700"><span class="font-semibold">Databases:</span> ${data.databases.join(', ')}</p>` : ''}
              </div>
            </div>
          ` : ''}
        </div>
      </body>
      </html>
    `;
  }
  
  const styles = baseStyles;

  // Classic template
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      ${styles}
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="name">${data.name || 'YOUR NAME'}</div>
          <div class="contact">${data.email || 'email@example.com'} • ${data.phone || 'phone'}</div>
          ${data.linkedin ? `<div class="contact">${data.linkedin}</div>` : ''}
        </div>
        
        ${data.summary ? `
          <div class="section">
            <div class="section-title">Professional Summary</div>
            <p class="text-xs">${data.summary}</p>
          </div>
        ` : ''}
        
        ${data.experience.some(e => e.company) ? `
          <div class="section">
            <div class="section-title">Experience</div>
            ${data.experience.map(exp => exp.company ? `
              <div class="mb-4">
                <div class="flex justify-between items-baseline">
                  <p class="text-sm font-bold">${exp.position}</p>
                  <p class="text-xs italic">${exp.duration}</p>
                </div>
                <p class="text-xs font-semibold mb-1">${exp.company}</p>
                <p class="text-xs">${exp.description}</p>
              </div>
            ` : '').join('')}
          </div>
        ` : ''}
        
        ${data.education.some(e => e.institution) ? `
          <div class="section">
            <div class="section-title">Education</div>
            ${data.education.map(edu => edu.institution ? `
              <div class="mb-2">
                <div class="flex justify-between">
                  <p class="text-xs font-bold">${edu.degree}</p>
                  <p class="text-xs italic">${edu.year}</p>
                </div>
                <p class="text-xs">${edu.institution}</p>
              </div>
            ` : '').join('')}
          </div>
        ` : ''}
        
        ${(data.languages?.length > 0 || data.frameworks?.length > 0 || data.tools?.length > 0 || data.databases?.length > 0) ? `
          <div class="section">
            <div class="section-title">Technical Skills</div>
            <div class="space-y-1">
              ${data.languages?.length > 0 ? `<p class="text-xs"><span class="font-semibold">Languages:</span> ${data.languages.join(', ')}</p>` : ''}
              ${data.frameworks?.length > 0 ? `<p class="text-xs"><span class="font-semibold">Frameworks:</span> ${data.frameworks.join(', ')}</p>` : ''}
              ${data.tools?.length > 0 ? `<p class="text-xs"><span class="font-semibold">Tools:</span> ${data.tools.join(', ')}</p>` : ''}
              ${data.databases?.length > 0 ? `<p class="text-xs"><span class="font-semibold">Databases:</span> ${data.databases.join(', ')}</p>` : ''}
            </div>
          </div>
        ` : ''}
      </div>
    </body>
    </html>
  `;

  return html;
};

router.post('/generate', async (req, res) => {
  const { resumeData, template } = req.body;

  try {
    const html = generateHTML(resumeData, template);
    
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();
    
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' }
    });
    
    await browser.close();
    
    const base64 = Buffer.from(pdf).toString('base64');
    res.json({ pdf: base64 });
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

export default router;
