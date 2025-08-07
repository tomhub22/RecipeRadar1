// Cloud Storage File Downloader
// Supports Google Drive, Dropbox, OneDrive, and direct HTTP links

import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';

export interface DownloadResult {
  success: boolean;
  filename: string;
  size: number;
  error?: string;
}

export class CloudDownloader {
  private destinationPath: string;

  constructor(destinationPath: string = 'attached_assets') {
    this.destinationPath = destinationPath;
    
    // Ensure destination directory exists
    if (!fs.existsSync(this.destinationPath)) {
      fs.mkdirSync(this.destinationPath, { recursive: true });
    }
  }

  /**
   * Convert Google Drive sharing link to direct download link
   */
  private convertGoogleDriveLink(url: string): string {
    // Handle various Google Drive URL formats
    const patterns = [
      // Standard sharing link: https://drive.google.com/file/d/FILE_ID/view?usp=sharing
      /https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)\/view/,
      // Open link: https://drive.google.com/open?id=FILE_ID
      /https:\/\/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/,
      // Already a direct download link
      /https:\/\/drive\.google\.com\/uc\?id=([a-zA-Z0-9_-]+)/,
      // Folder link: https://drive.google.com/drive/folders/FOLDER_ID?usp=sharing
      /https:\/\/drive\.google\.com\/drive\/folders\/([a-zA-Z0-9_-]+)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        const fileOrFolderId = match[1];
        // For folders, we'll need to list contents and download individual files
        if (url.includes('/folders/')) {
          throw new Error('Google Drive folder downloads require individual file links. Please share individual file links instead of the folder link.');
        }
        return `https://drive.google.com/uc?export=download&id=${fileOrFolderId}`;
      }
    }

    return url; // Return as-is if not a recognized Google Drive link
  }

  /**
   * Convert Dropbox sharing link to direct download link
   */
  private convertDropboxLink(url: string): string {
    if (url.includes('dropbox.com') && url.includes('?dl=0')) {
      return url.replace('?dl=0', '?dl=1');
    }
    return url;
  }

  /**
   * Convert OneDrive sharing link to direct download link
   */
  private convertOneDriveLink(url: string): string {
    if (url.includes('1drv.ms') || url.includes('onedrive.live.com')) {
      // OneDrive direct download requires replacing 'view' with 'download'
      return url.replace('/view?', '/download?');
    }
    return url;
  }

  /**
   * Convert various cloud storage links to direct download URLs
   */
  private getDirectDownloadUrl(url: string): string {
    url = url.trim();
    
    if (url.includes('drive.google.com')) {
      return this.convertGoogleDriveLink(url);
    } else if (url.includes('dropbox.com')) {
      return this.convertDropboxLink(url);
    } else if (url.includes('1drv.ms') || url.includes('onedrive.live.com')) {
      return this.convertOneDriveLink(url);
    }
    
    return url; // Assume it's already a direct download link
  }

  /**
   * Download file from cloud storage URL
   */
  async downloadFile(url: string, filename?: string): Promise<DownloadResult> {
    try {
      const directUrl = this.getDirectDownloadUrl(url);
      console.log(`Downloading from: ${directUrl}`);

      const response = await fetch(directUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // Determine filename
      let finalFilename = filename;
      if (!finalFilename) {
        // Try to get filename from Content-Disposition header
        const contentDisposition = response.headers.get('content-disposition');
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          if (filenameMatch) {
            finalFilename = filenameMatch[1].replace(/['"]/g, '');
          }
        }
        
        // Fallback to URL-based filename
        if (!finalFilename) {
          const urlPath = new URL(directUrl).pathname;
          finalFilename = path.basename(urlPath) || 'downloaded_file.csv';
        }
      }

      const filePath = path.join(this.destinationPath, finalFilename);
      const fileStream = fs.createWriteStream(filePath);

      if (!response.body) {
        throw new Error('No response body');
      }

      // Download with progress tracking
      const contentLength = response.headers.get('content-length');
      const fileSize = contentLength ? parseInt(contentLength, 10) : 0;
      let downloadedSize = 0;

      const reader = response.body.getReader();
      
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        downloadedSize += value.length;
        fileStream.write(value);
        
        if (fileSize > 0) {
          const progress = Math.round((downloadedSize / fileSize) * 100);
          console.log(`Download progress: ${progress}% (${Math.round(downloadedSize / 1024 / 1024)}MB)`);
        }
      }

      fileStream.end();

      // Wait for file to be fully written
      await new Promise((resolve, reject) => {
        fileStream.on('finish', resolve);
        fileStream.on('error', reject);
      });

      const stats = fs.statSync(filePath);
      
      console.log(`✅ Downloaded: ${finalFilename} (${Math.round(stats.size / 1024 / 1024)}MB)`);

      return {
        success: true,
        filename: finalFilename,
        size: stats.size
      };

    } catch (error) {
      console.error(`❌ Download failed:`, error);
      return {
        success: false,
        filename: filename || 'unknown',
        size: 0,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Download multiple files from cloud storage
   */
  async downloadMultipleFiles(downloads: Array<{url: string, filename?: string}>): Promise<DownloadResult[]> {
    const results: DownloadResult[] = [];
    
    for (const download of downloads) {
      console.log(`\n📥 Starting download: ${download.filename || 'file'}`);
      const result = await this.downloadFile(download.url, download.filename);
      results.push(result);
      
      if (!result.success) {
        console.error(`Failed to download ${download.filename}: ${result.error}`);
      }
    }
    
    return results;
  }
}

// Utility function for easy access
export async function downloadFromCloudStorage(
  urls: string | string[] | Array<{url: string, filename?: string}>,
  destinationPath?: string
): Promise<DownloadResult | DownloadResult[]> {
  const downloader = new CloudDownloader(destinationPath);
  
  if (typeof urls === 'string') {
    return await downloader.downloadFile(urls);
  } else if (Array.isArray(urls)) {
    if (typeof urls[0] === 'string') {
      const downloads = (urls as string[]).map(url => ({ url }));
      return await downloader.downloadMultipleFiles(downloads);
    } else {
      return await downloader.downloadMultipleFiles(urls as Array<{url: string, filename?: string}>);
    }
  }
  
  throw new Error('Invalid URL format');
}