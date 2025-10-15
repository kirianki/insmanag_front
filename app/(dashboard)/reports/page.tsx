'use client';

import React, { useState } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { ReportForm } from './components/ReportForm';
import { api } from '@/lib/api';
import { format } from 'date-fns';
import { toast } from 'sonner';

/**
 * Enhanced CSV download function with proper escaping and error handling.
 */
const downloadCsv = (data: Record<string, any>[], fileName: string) => {
  console.log('1. downloadCsv function called with', data.length, 'rows');

  if (!data || data.length === 0) {
    console.error('2. ERROR: Data is empty. Aborting download.');
    toast.error('No Data to Export', { description: 'The report query returned no results.' });
    return;
  }
  console.log('2. Data is valid, proceeding with CSV generation.');

  try {
    // Create the CSV Header
    const headers = Object.keys(data[0]);
    const csvHeader = headers.map(h => escapeCsvValue(h)).join(',');

    // Create CSV rows with proper escaping
    const csvRows = data.map(row => 
      headers.map(header => {
        const value = row[header];
        return escapeCsvValue(value);
      }).join(',')
    );

    const csvContent = [csvHeader, ...csvRows].join('\n');
    console.log('3. Generated CSV with', csvRows.length, 'rows');

    // Create a Blob with UTF-8 BOM for Excel compatibility
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    // Create a temporary link to trigger the download
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';

    document.body.appendChild(link);
    
    console.log('4. Triggering download:', fileName);
    link.click();
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      console.log('5. Download complete and cleaned up.');
    }, 100);

    toast.success('Download Started', { description: `${fileName} is downloading.` });
  } catch (error) {
    console.error('Error generating CSV:', error);
    toast.error('CSV Generation Failed', { description: 'An error occurred while creating the file.' });
  }
};

/**
 * Properly escape CSV values to handle commas, quotes, and newlines.
 */
const escapeCsvValue = (value: any): string => {
  if (value === null || value === undefined) {
    return '';
  }

  let stringValue = String(value);
  
  // Check if the value needs to be quoted
  const needsQuoting = stringValue.includes(',') || 
                       stringValue.includes('"') || 
                       stringValue.includes('\n') ||
                       stringValue.includes('\r');

  if (needsQuoting) {
    // Escape double quotes by doubling them
    stringValue = stringValue.replace(/"/g, '""');
    return `"${stringValue}"`;
  }

  return stringValue;
};

export default function ReportsPage() {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async (filters: Record<string, any>) => {
    setIsGenerating(true);
    toast.info('Fetching Report Data', { description: 'Preparing your report...' });

    const { reportType, ...apiParams } = filters;

    try {
      const response = await api.get(`/reports/${reportType}/`, {
        params: apiParams,
      });

      console.log('API Response Received:', {
        status: response.status,
        dataLength: Array.isArray(response.data) ? response.data.length : 'not an array',
        firstRow: response.data?.[0]
      });

      // Validate response data
      if (!Array.isArray(response.data)) {
        throw new Error('Invalid response format: expected an array');
      }

      if (response.data.length === 0) {
        toast.warning('No Data Found', { 
          description: 'The report returned no results for the selected filters.' 
        });
        return;
      }

      toast.success('Data Received!', { 
        description: `Processing ${response.data.length} records...` 
      });

      const fileName = `${reportType}_report_${format(new Date(), 'yyyy-MM-dd_HHmmss')}.csv`;
      downloadCsv(response.data, fileName);

    } catch (err: any) {
      console.error('Failed to fetch report data:', err);
      
      let errorMessage = 'Could not fetch the report data.';
      
      if (err.response) {
        const errorData = err.response.data;
        
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData?.detail) {
          errorMessage = errorData.detail;
        } else if (errorData?.message) {
          errorMessage = errorData.message;
        } else if (typeof errorData === 'object') {
          errorMessage = Object.entries(errorData)
            .map(([key, value]) => `${key}: ${value}`)
            .join(', ');
        }
      } else if (err.message) {
        errorMessage = err.message;
      }

      toast.error('Report Generation Failed', {
        description: errorMessage,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" />
      <ReportForm onGenerate={handleGenerate} isGenerating={isGenerating} />
    </div>
  );
}