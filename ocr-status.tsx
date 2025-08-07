import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, CheckCircle, XCircle, AlertCircle, Zap } from 'lucide-react';

interface OCRProvider {
  name: string;
  enabled: boolean;
  priority: number;
}

interface OCRStatusResponse {
  providers: OCRProvider[];
  totalProviders: number;
  enabledProviders: number;
}

export function OCRStatus() {
  const { data: ocrStatus, isLoading } = useQuery<OCRStatusResponse>({
    queryKey: ['/api/ocr/status'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Eye className="h-5 w-5" />
            <span>OCR Services</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!ocrStatus) return null;

  const getProviderIcon = (enabled: boolean) => {
    return enabled ? (
      <CheckCircle className="h-4 w-4 text-green-600" />
    ) : (
      <XCircle className="h-4 w-4 text-red-600" />
    );
  };

  const getProviderBadge = (enabled: boolean, priority: number) => {
    if (!enabled) {
      return <Badge variant="secondary">Disabled</Badge>;
    }
    
    const priorityLabels = {
      1: 'Primary',
      2: 'Secondary', 
      3: 'Tertiary',
      4: 'Quaternary'
    };
    
    return (
      <Badge variant={priority === 1 ? 'default' : 'outline'}>
        {priorityLabels[priority as keyof typeof priorityLabels] || `Priority ${priority}`}
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Eye className="h-5 w-5" />
            <span>OCR Text Extraction</span>
          </div>
          <div className="flex items-center space-x-2">
            {ocrStatus.enabledProviders > 0 ? (
              <div className="flex items-center space-x-1 text-green-600">
                <Zap className="h-4 w-4" />
                <span className="text-sm font-medium">Active</span>
              </div>
            ) : (
              <div className="flex items-center space-x-1 text-red-600">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Inactive</span>
              </div>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-600 dark:text-gray-400">Total Providers</p>
            <p className="font-semibold">{ocrStatus.totalProviders}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Enabled</p>
            <p className="font-semibold text-green-600">{ocrStatus.enabledProviders}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-medium">Provider Status</h4>
          {ocrStatus.providers.map((provider) => (
            <div
              key={provider.name}
              className="flex items-center justify-between p-2 border rounded-lg dark:border-gray-700"
            >
              <div className="flex items-center space-x-3">
                {getProviderIcon(provider.enabled)}
                <span className="font-medium">{provider.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                {getProviderBadge(provider.enabled, provider.priority)}
              </div>
            </div>
          ))}
        </div>

        {ocrStatus.enabledProviders === 0 && (
          <div className="p-3 bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                No OCR providers are configured. Text extraction features will not work.
              </p>
            </div>
          </div>
        )}

        <div className="text-xs text-gray-500 space-y-1">
          <p><strong>OCRSpace:</strong> Primary provider with high accuracy</p>
          <p><strong>Google Vision:</strong> Excellent for complex layouts</p>
          <p><strong>Azure Vision:</strong> Good for handwritten text</p>
          <p><strong>AWS Textract:</strong> Advanced document analysis</p>
        </div>
      </CardContent>
    </Card>
  );
}