import { Response, NextFunction } from "express";
import { AuthRequest } from "../middleware/auth.js";
import * as contactUnlockService from "../services/contactUnlockService.js";

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export async function status(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await contactUnlockService.getUnlockStatus(
      req.userId!,
      paramId(req.params.listingId)
    );
    res.json({ success: true, ...data });
  } catch (e) {
    next(e);
  }
}

export async function masked(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await contactUnlockService.getMaskedContact(paramId(req.params.listingId));
    res.json({ success: true, ...data });
  } catch (e) {
    next(e);
  }
}

export async function revealed(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await contactUnlockService.getRevealedContact(
      req.userId!,
      paramId(req.params.listingId)
    );
    res.json({ success: true, contact: data });
  } catch (e) {
    next(e);
  }
}

export async function unlock(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await contactUnlockService.attemptUnlock(
      req.userId!,
      paramId(req.params.listingId)
    );
    res.json({ success: true, ...result });
  } catch (e) {
    next(e);
  }
}
