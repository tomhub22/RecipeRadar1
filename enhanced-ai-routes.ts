/**
 * Enhanced AI Recognition Routes
 * API endpoints for dataset-powered food recognition
 */

import { Router } from 'express';
import multer from 'multer';
import { enhancedAIDatasetService } from './enhanced-ai-dataset-service.js';

const router = Router();

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

/**
 * Enhanced AI food recognition from uploaded image
 */
router.post('/enhanced-recognize', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    console.log(`[Enhanced AI API] Processing image: ${req.file.originalname}, size: ${req.file.size} bytes`);

    // Convert image buffer to base64
    const imageBase64 = req.file.buffer.toString('base64');
    const dataUrl = `data:${req.file.mimetype};base64,${imageBase64}`;

    // Perform enhanced recognition
    const results = await enhancedAIDatasetService.recognizeWithDatasetEnhancement(dataUrl);

    // Get dataset statistics
    const stats = enhancedAIDatasetService.getDatasetStats();

    res.json({
      success: true,
      results,
      metadata: {
        processingTime: Date.now(),
        imageSize: req.file.size,
        datasetStats: stats,
        enhancementLevel: results.length > 0 ? 'high' : 'standard'
      }
    });

  } catch (error) {
    console.error('[Enhanced AI API] Recognition failed:', error);
    res.status(500).json({
      error: 'Enhanced recognition failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Get nutrition prediction enhanced by datasets
 */
router.post('/nutrition-prediction', async (req, res) => {
  try {
    const { foodName, portionGrams } = req.body;

    if (!foodName || !portionGrams) {
      return res.status(400).json({ 
        error: 'foodName and portionGrams are required' 
      });
    }

    const nutrition = await enhancedAIDatasetService.getNutritionPrediction(
      foodName, 
      Number(portionGrams)
    );

    if (nutrition) {
      res.json({
        success: true,
        nutrition,
        enhanced: true
      });
    } else {
      res.json({
        success: false,
        message: 'No enhanced nutrition data available for this food',
        enhanced: false
      });
    }

  } catch (error) {
    console.error('[Enhanced AI API] Nutrition prediction failed:', error);
    res.status(500).json({
      error: 'Nutrition prediction failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Initialize or download datasets
 */
router.post('/initialize-datasets', async (req, res) => {
  try {
    const { forceDownload } = req.body;

    console.log('[Enhanced AI API] Dataset initialization requested...');

    if (forceDownload) {
      await enhancedAIDatasetService.downloadEpicuriousDataset();
      await enhancedAIDatasetService.downloadNutrition5kDataset();
    }

    const stats = enhancedAIDatasetService.getDatasetStats();

    res.json({
      success: true,
      message: 'Datasets initialized successfully',
      stats,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('[Enhanced AI API] Dataset initialization failed:', error);
    res.status(500).json({
      error: 'Dataset initialization failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Get dataset statistics and status
 */
router.get('/dataset-stats', async (req, res) => {
  try {
    const stats = enhancedAIDatasetService.getDatasetStats();
    
    res.json({
      success: true,
      stats,
      status: {
        epicurious: stats.epicurious > 0 ? 'loaded' : 'not_loaded',
        nutrition5k: stats.nutrition5k > 0 ? 'loaded' : 'not_loaded',
        totalRecords: stats.epicurious + stats.nutrition5k
      },
      lastUpdated: new Date().toISOString()
    });

  } catch (error) {
    console.error('[Enhanced AI API] Stats retrieval failed:', error);
    res.status(500).json({
      error: 'Failed to get dataset stats',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Test endpoint for enhanced AI features
 */
router.get('/test', async (req, res) => {
  try {
    const stats = enhancedAIDatasetService.getDatasetStats();
    
    res.json({
      success: true,
      message: 'Enhanced AI service is operational',
      features: [
        'Dataset-powered food recognition',
        'Enhanced nutrition prediction',
        'Visual feature extraction',
        'Portion estimation',
        'Multi-source data integration'
      ],
      datasetStats: stats,
      apiVersion: '1.0.0',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('[Enhanced AI API] Test failed:', error);
    res.status(500).json({
      error: 'Enhanced AI test failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export { router as enhancedAIRoutes };