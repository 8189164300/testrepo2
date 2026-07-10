// File storage on any S3-compatible provider (AWS S3 / Cloudflare R2 / Wasabi).
// Configured by the Integrations panel — reads S3_* from the environment.
import { S3Client } from '@aws-sdk/client-s3'

export const S3_BUCKET = process.env.S3_BUCKET || ''
export const S3_PUBLIC_URL = process.env.S3_PUBLIC_URL || ''

export const s3 = new S3Client({
  region: process.env.S3_REGION || 'auto',
  endpoint: process.env.S3_ENDPOINT || undefined,
  // Custom endpoints (R2/Wasabi/MinIO) generally need path-style addressing.
  forcePathStyle: !!process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  },
})

/** Presigned PUT URL for direct browser uploads. */
export async function presignUpload(key: string, contentType?: string, expiresIn = 3600) {
  const { PutObjectCommand } = await import('@aws-sdk/client-s3')
  const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner')
  return getSignedUrl(s3, new PutObjectCommand({ Bucket: S3_BUCKET, Key: key, ContentType: contentType }), { expiresIn })
}

/** Presigned GET URL for private downloads. */
export async function presignDownload(key: string, expiresIn = 3600) {
  const { GetObjectCommand } = await import('@aws-sdk/client-s3')
  const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner')
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: S3_BUCKET, Key: key }), { expiresIn })
}

/** Public URL for an object, when a public base URL is configured. */
export function publicUrl(key: string): string {
  if (!S3_PUBLIC_URL) return ''
  return `${S3_PUBLIC_URL.replace(/\/$/, '')}/${key.replace(/^\//, '')}`
}
