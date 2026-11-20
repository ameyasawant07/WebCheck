import { Router, Request, Response } from 'express';
import { getScanById } from '../db/database.js';
import { generateJsonReport, generateCsvReport, generatePdfReport } from '../services/reportGenerator.js';

export const reportRouter = Router();

// Export JSON
reportRouter.get('/:id/json', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const scan = await getScanById(id);
    if (!scan) {
      res.status(404).json({ error: 'Scan record not found.' });
      return;
    }
    const json = generateJsonReport(scan);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="webcheck-${scan.id}.json"`);
    res.send(json);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate JSON report';
    res.status(500).json({ error: message });
  }
});

// Export CSV
reportRouter.get('/:id/csv', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const scan = await getScanById(id);
    if (!scan) {
      res.status(404).json({ error: 'Scan record not found.' });
      return;
    }
    const csv = generateCsvReport(scan);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="webcheck-${scan.id}.csv"`);
    res.send(csv);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate CSV report';
    res.status(500).json({ error: message });
  }
});

// Export PDF
reportRouter.get('/:id/pdf', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const scan = await getScanById(id);
    if (!scan) {
      res.status(404).json({ error: 'Scan record not found.' });
      return;
    }
    const pdfBuffer = await generatePdfReport(scan);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="webcheck-${scan.id}.pdf"`);
    res.send(pdfBuffer);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate PDF report';
    res.status(500).json({ error: message });
  }
});
