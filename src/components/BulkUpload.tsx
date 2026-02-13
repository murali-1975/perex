'use client';

import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, X } from 'lucide-react';
import { bulkUploadExpenses } from '@/app/actions';

export function BulkUpload() {
    const [fileName, setFileName] = useState('');
    const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const [uploadResult, setUploadResult] = useState<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setFileName(file.name);
        setStatus('idle');
        setMessage('');

        // Provide immediate feedback about file selection
    };

    const handleUpload = async () => {
        const file = fileInputRef.current?.files?.[0];
        if (!file) return;

        setStatus('uploading');
        const formData = new FormData();
        formData.append('file', file);

        try {
            const result = await bulkUploadExpenses(formData);
            setUploadResult(result);
            if (result.success) {
                setStatus('success');
                setMessage(`Successfully imported ${result.successCount} records. ${result.failCount > 0 ? `Failed: ${result.failCount}` : ''}`);
                // Clear file after success if desired, or keep to show success state
                if (fileInputRef.current) fileInputRef.current.value = '';
                setFileName('');
            } else {
                setStatus('error');
                setMessage('Upload failed. Please try again.');
            }
        } catch (error) {
            console.error(error);
            setStatus('error');
            setMessage('An unexpected error occurred during upload.');
        }
    };

    const reset = () => {
        setFileName('');
        setStatus('idle');
        setMessage('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-4 w-full">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-green-600" />
                Bulk Upload
            </h3>

            <div className="flex flex-col gap-3">
                <div className="relative">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx, .xls, .csv"
                        className="hidden"
                        onChange={handleFileChange}
                        id="bulk-upload-input"
                    />

                    {!fileName ? (
                        <label
                            htmlFor="bulk-upload-input"
                            className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                        >
                            <Upload className="w-6 h-6 text-gray-400 mb-1" />
                            <span className="text-xs text-gray-500">Click to upload Excel/CSV</span>
                        </label>
                    ) : (
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="flex items-center gap-3 overflow-hidden">
                                <FileSpreadsheet className="w-8 h-8 text-green-600 flex-shrink-0" />
                                <span className="text-sm font-medium text-gray-700 truncate">{fileName}</span>
                            </div>
                            <button onClick={reset} className="text-gray-400 hover:text-gray-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>

                {fileName && status !== 'success' && (
                    <button
                        onClick={handleUpload}
                        disabled={status === 'uploading'}
                        className="w-full bg-gray-900 text-white py-2 rounded-lg text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                    >
                        {status === 'uploading' ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                                Uploading...
                            </>
                        ) : (
                            'Upload File'
                        )}
                    </button>
                )}

                {status === 'success' && (
                    <div className="p-3 bg-green-50 text-green-700 text-sm rounded-lg flex flex-col gap-2">
                        <div className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 mt-0.5" />
                            <span>{message}</span>
                        </div>
                        {uploadResult?.errors && uploadResult.errors.length > 0 && (
                            <div className="mt-2 p-2 bg-yellow-50 rounded text-xs text-yellow-700 overflow-auto max-h-40 w-full">
                                <strong>Warnings/Partial Failures:</strong>
                                <ul className="list-disc list-inside mt-1">
                                    {(uploadResult.errors as string[]).map((err, i) => (
                                        <li key={i}>{err}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {status === 'error' && (
                    <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg flex flex-col gap-2">
                        <div className="flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 mt-0.5" />
                            <span>{message}</span>
                        </div>
                        {uploadResult?.errors && uploadResult.errors.length > 0 && (
                            <div className="mt-2 p-2 bg-red-100 rounded text-xs text-red-800 overflow-auto max-h-40 w-full">
                                <strong>Errors found:</strong>
                                <ul className="list-disc list-inside mt-1">
                                    {(uploadResult.errors as string[]).map((err, i) => (
                                        <li key={i}>{err}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                <div className="text-xs text-gray-400 mt-1">
                    Template: Date, Expense Details, Expense Sub Category, Expense Category, Amount, Expense Mode, Remarks
                </div>
            </div>
        </div>
    );
}
