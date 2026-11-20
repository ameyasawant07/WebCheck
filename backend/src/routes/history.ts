import { Router, Request, Response } from 'express';
import { getScans, getScanById, deleteScan, clearAllScans, compareScans } from '../db/database.js';

export const historyRouter = Router();

// Get scan history list (with search filter)
historyRouter.get('/', async (req: Request, res: Response) => {
  try {
    const q = req.query.q as string | undefined;
    const scans = await getScans(q);
    res.json(scans);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch scan history';
    res.status(500).json({ error: message });
  }
});

// Compare two scans
historyRouter.get('/compare/:id1/:id2', async (req: Request, res: Response) => {
  try {
    const id1 = String(req.params.id1);
    const id2 = String(req.params.id2);
    const comparison = await compareScans(id1, id2);
    if (!comparison) {
      res.status(404).json({ error: 'One or both scan records not found for comparison.' });
      return;
    }
    res.json(comparison);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to compare scans';
    res.status(500).json({ error: message });
  }
});

// Get single full scan result
historyRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    const scan = await getScanById(id);
    if (!scan) {
      res.status(404).json({ error: 'Scan record not found.' });
      return;
    }
    res.json(scan);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve scan';
    res.status(500).json({ error: message });
  }
});

// Delete single scan
historyRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id);
    await deleteScan(id);
    res.json({ success: true, message: 'Scan deleted successfully.' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to delete scan';
    res.status(500).json({ error: message });
  }
});

// Clear all scan history
historyRouter.delete('/', async (_req: Request, res: Response) => {
  try {
    await clearAllScans();
    res.json({ success: true, message: 'Scan history cleared.' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to clear scan history';
    res.status(500).json({ error: message });
  }
});
