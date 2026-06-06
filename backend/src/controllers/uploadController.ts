import { Response, NextFunction } from "express";
import { Readable } from "stream";
import { cloudinary } from "../config/cloudinary.js";
import { AuthRequest } from "../middleware/auth.js";
import { ApiError } from "../utils/apiError.js";

export async function uploadImage(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new ApiError(400, "No file uploaded");

    const result = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "pg-platform/listings", resource_type: "image" },
          (err, result) => {
            if (err || !result) reject(err ?? new Error("Upload failed"));
            else resolve({ secure_url: result.secure_url, public_id: result.public_id });
          }
        );
        Readable.from(req.file!.buffer).pipe(stream);
      }
    );

    res.json({ success: true, url: result.secure_url, publicId: result.public_id });
  } catch (e) {
    next(e);
  }
}

export async function uploadVideo(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new ApiError(400, "No file uploaded");

    const result = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "pg-platform/videos", resource_type: "video" },
          (err, result) => {
            if (err || !result) reject(err ?? new Error("Upload failed"));
            else resolve({ secure_url: result.secure_url, public_id: result.public_id });
          }
        );
        Readable.from(req.file!.buffer).pipe(stream);
      }
    );

    res.json({ success: true, url: result.secure_url, publicId: result.public_id });
  } catch (e) {
    next(e);
  }
}
