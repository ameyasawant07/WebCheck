import { Router, Request, Response } from 'express';
import { runScan, cancelScan } from '../services/scanner.js';
import { validateTargetUrl } from '../services/security.js';

export const scanRouter = Router();

// Validate URL endpoint (for live client validation)
scanRouter.post('/validate', (req: Request, res: Response) => {
  const { url } = req.body;
  const result = validateTargetUrl(url);
  res.json(result);
});

// Run complete website scan
scanRouter.post('/', async (req: Request, res: Response) => {
  const { url } = req.body;

  if (!url) {
    res.status(400).json({ error: 'URL parameter is required.' });
    return;
  }

  const validation = validateTargetUrl(url);
  if (!validation.valid) {
    res.status(400).json({ error: validation.error });
    return;
  }

  try {
    const result = await runScan(url);
    res.status(200).json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Scan execution failed';
    res.status(500).json({ error: message });
  }
});

// Cancel ongoing scan
scanRouter.post('/cancel', async (req: Request, res: Response) => {
  const { scanId } = req.body;
  if (!scanId) {
    res.status(400).json({ error: 'scanId is required to cancel a scan.' });
    return;
  }

  const cancelled = await cancelScan(scanId);
  res.json({ success: cancelled, message: cancelled ? 'Scan cancelled successfully.' : 'Scan not found or already finished.' });
});
