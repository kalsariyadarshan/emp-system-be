import { Injectable } from '@nestjs/common';
// All imports are correct
import puppeteer, { Browser } from 'puppeteer-core'; // Import Browser type
import chromium from '@sparticuz/chromium';
import * as handlebars from 'handlebars';
import { Biodata } from './domain/biodata';
import { Company } from '../company/domain/company';

@Injectable()
export class PdfGenerationService {
  async generateBiodataPdf(
    biodata: Biodata,
    company?: Company,
  ): Promise<Buffer> {
    // 1. Explicitly type the browser variable to be either a Browser instance or null.
    let browser: Browser | null = null;

    try {
      console.log('Starting PDF generation...');
      console.log('Environment:', process.env.NODE_ENV);
      console.log('Railway Environment:', process.env.RAILWAY_ENVIRONMENT);

      // 2. Correct the launch options for better type safety and modern Puppeteer.
      //    'headless: "new"' is the recommended mode.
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

      console.log('Launch options:', launchOptions);
      browser = await puppeteer.launch(launchOptions);
      console.log('Browser launched successfully');

      const page = await browser.newPage();
      console.log('New page created');

      const htmlContent = this.generateBiodataHtml(biodata, company);

      await page.setContent(htmlContent, {
        waitUntil: 'networkidle0',
      });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '5mm',
          right: '5mm',
          bottom: '5mm',
          left: '5mm',
        },
      });

      return Buffer.from(pdfBuffer);
    } catch (error) {
      console.error('Error generating PDF:', error);
      if (error instanceof Error) {
        throw new Error(`PDF generation failed: ${error.message}`);
      }
      throw new Error('An unknown error occurred during PDF generation');
    } finally {
      // 3. This check is crucial and correctly handles the 'possibly null' error.
      if (browser) {
        try {
          await browser.close();
        } catch (closeError) {
          console.error('Error closing browser:', closeError);
        }
      }
    }
  }

  private generateBiodataHtml(biodata: Biodata, company?: Company): string {
    const template = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale-1.0">
        <title>BIODATA OF SECURITY PERSON</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
                line-height: 1.4;
                color: #000;
                background: white;
            }
            .header-container {
                display: flex;
                align-items: flex-start;
                margin-bottom: 20px;
                border-bottom: 1px solid #000;
                padding-bottom: 15px;
            }
            .logo-section {
                width: auto;
                margin-right: 20px;
                flex-shrink: 0;
            }
            .logo {
                width: 100%;
                height: 140px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
            }
            .logo img {
                width: 100%;
                height: 100%;
                object-fit: contain;
            }
            .company-info {
                flex: 1;
            }
            .company-name {
                font-size: 20px;
                font-weight: bold;
                color: #dc2626;
                margin-bottom: 8px;
                text-transform: uppercase;
            }
            .company-address {
                font-size: 14px;
                color: #000;
                margin-bottom: 5px;
                line-height: 1.3;
            }
            .company-contact {
                font-size: 14px;
                color: #1f2937;
                margin-bottom: 3px;
                font-weight: 500;
            }
            .photo-section {
                width: 140px;
                text-align: center;
                margin-left: 20px;
                flex-shrink: 0;
            }
            .photo {
                width: 120px;
                height: 140px;
                margin-bottom: 8px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                color: #666;
            }
            .photo img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }
            .biodata-title {
                font-size: 22px;
                font-weight: bold;
                text-align: left;
                margin: 20px 20px 15px 20px;
                text-transform: uppercase;
            }
            .content {
                display: flex;
                gap: 20px;
                margin: 0px 20px;
            }
            .details-section {
                flex: 1;
            }
            .detail-row {
                display: flex;
                margin-bottom: 10px;
                align-items: flex-start;
            }
            .label {
                font-weight: bold;
                width: 240px;
                flex-shrink: 0;
                font-size: 16px;
            }
            .value {
                flex: 1;
                word-wrap: break-word;
                font-size: 16px;
            }
            .signatures {
                position: fixed;
                bottom: 20px;
                left: 0;
                right: 0;
                display: flex;
                justify-content: space-between;
                padding: 0 20px;
            }
            .signature-section {
                text-align: center;
                width: 280px;
            }
            .signature-line {
                border-bottom: 1px solid #000;
                margin-bottom: 5px;
                height: 15px;
            }
            .signature-label {
                font-size: 17px;
                font-weight: bold;
            }
        </style>
    </head>
    <body>
        <div class="header-container">
            <div class="logo-section">
                <div class="logo">
                    {{#if company.logo}}
                        <img src="{{company.logo}}" alt="Company Logo">
                    {{else}}
                        LOGO
                    {{/if}}
                </div>
            </div>
            <div class="company-info">
                <div class="company-name">{{company.name}}</div>
                <div class="company-address"><b>{{company.address}}</b></div>
                <div class="company-contact"><b>Phone:</b> {{company.phone1}}{{#if company.phone2}}, {{company.phone2}}{{/if}}</div>
                <div class="company-contact">{{#if company.website}}<b>Website:</b> {{company.website}}{{/if}}</div>  
                <div class="company-contact">{{#if company.email}}<b>Email:</b> {{company.email}}{{/if}}</div>    
            </div>
            <div class="photo-section">
                <div class="photo">
                    {{#if biodata.photo}}
                        <img src="{{biodata.photo}}" alt="Photo">
                    {{else}}
                        PHOTO
                    {{/if}}
                </div>
            </div>
        </div>
        <div class="biodata-title">BIODATA OF SECURITY PERSON:</div>
        <div class="content">
            <div class="details-section">
                <div class="detail-row">
                    <div class="label">Name</div>
                    <div class="value">: {{biodata.name}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Father's Name</div>
                    <div class="value">: {{biodata.fathersName}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Name Of Nominee Children's</div>
                    <div class="value">: {{biodata.nomineeRelation}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Mother Name</div>
                    <div class="value">: {{biodata.mothersName}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Date of Birth</div>
                    <div class="value">: {{formatDate biodata.dateOfBirth}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Permanent Address</div>
                    <div class="value">: {{biodata.permanentAddress}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Local Address</div>
                    <div class="value">: {{biodata.localAddress}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Area</div>
                    <div class="value">: {{biodata.area}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Height</div>
                    <div class="value">: {{biodata.height}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Weight</div>
                    <div class="value">: {{biodata.weight}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Education</div>
                    <div class="value">: {{biodata.education}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Unit Deployed At</div>
                    <div class="value">: {{biodata.unitDeployedAt}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Deployed Date</div>
                    <div class="value">: {{formatDate biodata.deployedDate}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">POST</div>
                    <div class="value">: {{biodata.post}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Aadhar No.</div>
                    <div class="value">: {{biodata.aadharNumber}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Mobile No.</div>
                    <div class="value">: {{biodata.mobileNumber}}</div>
                </div>
                <div class="detail-row">
                    <div class="label">Name Of reference Person</div>
                    <div class="value">: {{biodata.referencePersonName}}</div>
                </div>
                {{#if biodata.gramSarpanchName}}
                <div class="detail-row">
                    <div class="label">Gram Sarpanch Name</div>
                    <div class="value">: {{biodata.gramSarpanchName}}</div>
                </div>
                {{/if}}
                {{#if biodata.gramSarpanchPhone}}
                <div class="detail-row">
                    <div class="label">Gram Sarpanch Phone</div>
                    <div class="value">: {{biodata.gramSarpanchPhone}}</div>
                </div>
                {{/if}}
            </div>
        </div>
        <div class="signatures">
            <div class="signature-section">
                <div class="signature-line"></div>
                <div class="signature-label">For Industrial Security Bureau</div>
                <div class="signature-label">Authorised Signatory</div>
            </div>
            <div class="signature-section">
                <div class="signature-line"></div>
                <div class="signature-label">Employee's Specimen Signatory</div>
            </div>
        </div>
    </body>
    </html>
    `;

    handlebars.registerHelper('formatDate', function (date) {
      if (!date) return '';
      const d = new Date(date);
      return d.toLocaleDateString('en-GB');
    });

    const compiledTemplate = handlebars.compile(template);
    return compiledTemplate({ biodata, company });
  }
}
