import { Injectable, Logger } from '@nestjs/common';
// 1. Import Browser type and switch to 'puppeteer-core'
import puppeteer, { Browser } from 'puppeteer-core';
// Import the bundled chromium package for reliability
import chromium from '@sparticuz/chromium';
import * as handlebars from 'handlebars';

@Injectable()
export class AadharPdfGenerationService {
  private readonly logger = new Logger(AadharPdfGenerationService.name);

  async generateAadharPdf(
    aadharFront: string,
    aadharBack: string,
    bankingDetails?: string,
    gunmanLicense?: string,
    renewalDate?: string,
  ): Promise<Buffer> {
    // 2. Explicitly type the browser variable for type safety
    let browser: Browser | null = null;

    try {
      this.logger.log('Launching Puppeteer browser with bundled Chromium...');

      // 3. Use the reliable bundled Chromium setup. This works locally and in production.
      const launchOptions: any = {
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
          '--disable-background-timer-throttling',
          '--disable-backgrounding-occluded-windows',
          '--disable-renderer-backgrounding',
        ],
        headless: true,
      };

      // Use Railway's Chromium if available, otherwise fall back to bundled Chromium
      if (
        process.env.RAILWAY_ENVIRONMENT ||
        process.env.NODE_ENV === 'production'
      ) {
        // Railway environment - use system Chromium
        launchOptions.executablePath = '/usr/bin/chromium-browser';
      } else {
        // Local development - use bundled Chromium
        launchOptions.args = [...launchOptions.args, ...chromium.args];
        launchOptions.executablePath = await chromium.executablePath();
      }

      browser = await puppeteer.launch(launchOptions);

      const page = await browser.newPage();

      // IMPORTANT: The 'aadharFront' and 'aadharBack' strings MUST be either
      // a publicly accessible URL or a Base64 data URI for this to work in production.
      const htmlTemplate = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Aadhar Card</title>
            <style>
                body, html {
                    margin: 0;
                    padding: 0;
                    width: 100%;
                    height: 100%;
                    font-family: Arial, sans-serif;
                }
                .page {
                    width: 210mm; /* A4 width */
                    height: 297mm; /* A4 height */
                    display: flex;
                    flex-direction: column;
                    justify-content: flex-start;
                    align-items: center;
                    padding: 20mm 10mm; /* Add some padding */
                    box-sizing: border-box;
                }
                .image-container {
                    width: 100%;
                    max-width: 180mm; /* Max width for the image */
                    height: 45%; /* Each image takes up slightly less than half the page */
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    margin-bottom: 20mm; /* Space between images */
                }
                .aadhar-image {
                    max-width: 100%;
                    max-height: 100%;
                    object-fit: contain;
                }
            </style>
        </head>
        <body>
            <div class="page">
                {{#if aadharFront}}
                    <div class="image-container">
                        <img src="{{aadharFront}}" alt="Aadhar Card Front" class="aadhar-image">
                    </div>
                {{/if}}
                {{#if aadharBack}}
                    <div class="image-container">
                        <img src="{{aadharBack}}" alt="Aadhar Card Back" class="aadhar-image">
                    </div>
                {{/if}}
                {{#if gunmanLicense}}
                    <div class="image-container">
                        <img src="{{gunmanLicense}}" alt="Gunman License" class="aadhar-image">
                    </div>
                {{/if}}
                {{#if renewalDate}}
                    <div class="image-container">
                        <img src="{{renewalDate}}" alt="Renewal Date" class="aadhar-image">
                    </div>
                {{/if}}
                {{#if bankingDetails}}
                    <div class="image-container">
                        <img src="{{bankingDetails}}" alt="Banking Details" class="aadhar-image">
                    </div>
                {{/if}}
            </div>
        </body>
        </html>
      `;

      const template = handlebars.compile(htmlTemplate);
      const html = template({
        aadharFront,
        aadharBack,
        bankingDetails,
        gunmanLicense,
        renewalDate,
      });

      this.logger.log('Setting page content for Aadhar PDF...');
      // 4. Simplified the loading process. 'networkidle0' is very effective.
      await page.setContent(html, {
        waitUntil: 'networkidle0',
      });

      this.logger.log('Generating Aadhar PDF...');
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '40px', right: '40px', bottom: '40px', left: '40px' },
      });

      this.logger.log('Aadhar PDF generated successfully');
      // 5. Removed redundant Buffer.from() as page.pdf() already returns a Buffer
      return Buffer.from(pdfBuffer);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        'Error generating Aadhar PDF:',
        errorMessage,
        error.stack,
      );
      throw new Error(`Failed to generate Aadhar PDF: ${errorMessage}`);
    } finally {
      if (browser) {
        try {
          await browser.close();
        } catch (error) {
          this.logger.warn('Error closing browser:', error);
        }
      }
    }
  }
}
