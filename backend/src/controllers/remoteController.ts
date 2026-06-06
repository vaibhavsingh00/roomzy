import { Response, NextFunction } from "express";
import { z } from "zod";
import { AuthRequest } from "../middleware/auth.js";
import {
  parseSmartQuery,
  searchRemoteListings,
  getMapExplorerData,
  compareCities,
  listCitiesWithInsights,
  getCityInsight,
} from "../services/remoteSearchService.js";
import {
  chatWithRelocationAssistant,
  getRelocationChecklist,
  recommendLocalities,
  recommendCity,
} from "../services/relocationAssistantService.js";

export async function remoteSearch(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const q = req.query;
    let filters: Parameters<typeof searchRemoteListings>[0] = {
      city: q.city as string,
      locality: q.locality as string,
      minRent: q.minRent ? Number(q.minRent) : undefined,
      maxRent: q.maxRent ? Number(q.maxRent) : undefined,
      gender: q.gender as string,
      roomType: q.roomType as string,
      foodIncluded: q.foodIncluded === "true",
      furnished: q.furnished === "true",
      verifiedOwners: q.verifiedOwners === "true",
      virtualTourOnly: q.virtualTourOnly === "true",
      remoteBookingOnly: q.remoteBookingOnly === "true",
      maxMetroDistanceKm: q.maxMetroDistanceKm ? Number(q.maxMetroDistanceKm) : undefined,
      maxOfficeDistanceKm: q.maxOfficeDistanceKm ? Number(q.maxOfficeDistanceKm) : undefined,
      maxCollegeDistanceKm: q.maxCollegeDistanceKm ? Number(q.maxCollegeDistanceKm) : undefined,
      nearLandmark: q.nearLandmark as string,
      lat: q.lat ? Number(q.lat) : undefined,
      lng: q.lng ? Number(q.lng) : undefined,
      radiusKm: q.radiusKm ? Number(q.radiusKm) : undefined,
      page: q.page ? Number(q.page) : 1,
      limit: q.limit ? Number(q.limit) : 20,
    };

    if (q.q) {
      const parsed = parseSmartQuery(String(q.q));
      filters = { ...filters, ...parsed, city: filters.city ?? parsed.city };
    }

    const result = await searchRemoteListings(filters, req.userId);
    res.json({ success: true, ...result, filters });
  } catch (e) {
    next(e);
  }
}

export async function smartSearch(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { query } = z.object({ query: z.string().min(3) }).parse(req.body);
    const parsed = parseSmartQuery(query);
    const result = await searchRemoteListings(
      { ...parsed, page: 1, limit: 20 },
      req.userId
    );
    res.json({ success: true, parsed, ...result });
  } catch (e) {
    next(e);
  }
}

export async function cities(_req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cities = await listCitiesWithInsights();
    res.json({ success: true, cities });
  } catch (e) {
    next(e);
  }
}

export async function cityInsight(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const city = Array.isArray(req.params.city) ? req.params.city[0] : req.params.city;
    const insight = await getCityInsight(city);
    if (!insight) {
      res.status(404).json({ success: false, message: "City not found" });
      return;
    }
    res.json({ success: true, insight });
  } catch (e) {
    next(e);
  }
}

export async function compare(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { cities: cityList } = z
      .object({ cities: z.array(z.string()).min(2).max(5) })
      .parse(req.body);
    const comparison = await compareCities(cityList);
    res.json({ success: true, comparison });
  } catch (e) {
    next(e);
  }
}

export async function mapExplorer(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const city = String(req.query.city ?? "");
    if (!city) {
      res.status(400).json({ success: false, message: "city required" });
      return;
    }
    const data = await getMapExplorerData(city);
    res.json({ success: true, ...data });
  } catch (e) {
    next(e);
  }
}

export async function assistant(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { message } = z.object({ message: z.string().min(5) }).parse(req.body);
    const result = await chatWithRelocationAssistant(message);
    res.json({ success: true, ...result });
  } catch (e) {
    next(e);
  }
}

export async function checklist(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const city = String(req.query.city ?? "");
    const budget = req.query.budget ? Number(req.query.budget) : undefined;
    const data = await getRelocationChecklist(city, budget);
    res.json({ success: true, checklist: data });
  } catch (e) {
    next(e);
  }
}

export async function recommend(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = z
      .object({
        budget: z.number().positive(),
        city: z.string(),
        college: z.string().optional(),
        office: z.string().optional(),
        lifestyle: z.string().optional(),
      })
      .parse(req.body);
    const result = await recommendLocalities(body);
    res.json({ success: true, ...result });
  } catch (e) {
    next(e);
  }
}

export async function recommendCityHandler(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = z
      .object({
        budget: z.number().positive(),
        college: z.string().optional(),
        officeLocation: z.string().optional(),
        lifestyle: z.string().optional(),
        preferredCities: z.array(z.string()).optional(),
      })
      .parse(req.body);
    const result = await recommendCity(body);
    res.json({ success: true, ...result });
  } catch (e) {
    next(e);
  }
}
