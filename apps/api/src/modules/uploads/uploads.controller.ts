import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { UserRole } from '@prisma/client';
import { diskStorage } from 'multer';
import * as crypto from 'crypto';
import * as path from 'path';
import { JwtAuthGuard, Roles, RolesGuard } from '../../common/guards/auth.guards';

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_VIDEO_MIME = new Set(['video/mp4', 'video/webm']);
const MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
};

function createImageOnlyInterceptor(prefix: string) {
  return FileInterceptor('file', {
    storage: diskStorage({
      destination: process.env.UPLOAD_DIR || './uploads',
      filename: (_req, file, cb) => {
        const ext = MIME_EXT[file.mimetype] || '.jpg';
        cb(null, `${prefix}-${crypto.randomUUID()}${ext}`);
      },
    }),
    limits: { fileSize: Number(process.env.MAX_IMAGE_SIZE_MB || 5) * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (ALLOWED_IMAGE_MIME.has(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new BadRequestException('فقط تصویر JPG، PNG یا WebP مجاز است.'), false);
      }
    },
  });
}

@Controller('uploads')
export class UploadsController {
  @Post('media')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: process.env.UPLOAD_DIR || './uploads',
        filename: (_req, file, cb) => {
          const ext = MIME_EXT[file.mimetype] || path.extname(file.originalname).toLowerCase();
          cb(null, `${crypto.randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: Number(process.env.MAX_VIDEO_SIZE_MB || 40) * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (ALLOWED_IMAGE_MIME.has(file.mimetype) || ALLOWED_VIDEO_MIME.has(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestException('فرمت فایل مجاز نیست. فقط JPG، PNG، WebP، MP4 و WebM پذیرفته می‌شود.'), false);
        }
      },
    }),
  )
  uploadMedia(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('هیچ فایلی ارسال نشده است.');
    const isVideo = ALLOWED_VIDEO_MIME.has(file.mimetype);
    const maxImgBytes = Number(process.env.MAX_IMAGE_SIZE_MB || 5) * 1024 * 1024;
    if (!isVideo && file.size > maxImgBytes) {
      throw new BadRequestException('حجم تصویر نباید بیشتر از ۵ مگابایت باشد.');
    }
    return {
      url: `/uploads/${file.filename}`,
      type: isVideo ? 'VIDEO' : 'IMAGE',
      mimeType: file.mimetype,
      sizeBytes: file.size,
    };
  }

  /** Customer Card-to-Card Receipt Upload (Authenticated Customers) */
  @Post('receipt')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UseInterceptors(createImageOnlyInterceptor('receipt'))
  uploadReceipt(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('تصویر رسید پرداخت ارسال نشده است.');
    return {
      url: `/uploads/${file.filename}`,
      mimeType: file.mimetype,
      sizeBytes: file.size,
    };
  }

  /** Customer Missing Part Photo Upload (Rate-Limited Public) */
  @Post('missing-part')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  @UseInterceptors(createImageOnlyInterceptor('part-req'))
  uploadMissingPartPhoto(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('تصویر قطعه ارسال نشده است.');
    return {
      url: `/uploads/${file.filename}`,
      mimeType: file.mimetype,
      sizeBytes: file.size,
    };
  }
}
