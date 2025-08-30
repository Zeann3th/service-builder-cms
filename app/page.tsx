'use client';

import React, { useState, ChangeEvent, JSX } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, Database, FileText, Send, Loader2 } from 'lucide-react';
import { cmsService } from '@/service/cms.service';

interface FormData {
  type: 'jdbc' | 'mermaid-erd';
  url: string;
  username: string;
  password: string;
  content: string;
  file: File | null;
}

export default function Home(): JSX.Element {
  const [formData, setFormData] = useState<FormData>({
    type: 'jdbc',
    url: '',
    username: '',
    password: '',
    content: '',
    file: null
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleTypeChange = (value: 'jdbc' | 'mermaid-erd'): void => {
    setFormData(prev => ({
      ...prev,
      type: value,
      // Reset fields when type changes
      url: '',
      username: '',
      password: '',
      content: '',
      file: null
    }));
  };

  const handleInputChange = (field: keyof FormData, value: string): void => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0] || null;
    setFormData(prev => ({
      ...prev,
      file: file
    }));
  };

  const validateForm = (): boolean => {
    if (formData.type === 'jdbc' && !formData.file) {
      if (!formData.url || !formData.username || !formData.password) {
        cmsService.showToast('error', 'Please fill in all database connection fields');
        return false;
      }
    }

    if (formData.type === 'mermaid-erd' && !formData.file) {
      if (!formData.content.trim()) {
        cmsService.showToast('error', 'Please provide Mermaid ERD content or upload a file');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (): Promise<void> => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const result = await cmsService.migrate(formData);
      
      if (result.success) {
        // Optionally reset form on success
        // setFormData({
        //   type: 'jdbc',
        //   url: '',
        //   username: '',
        //   password: '',
        //   content: '',
        //   file: null
        // });
      }
    } catch (error) {
      console.error('Migration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isSubmitDisabled = isLoading || (
    formData.type === 'jdbc' && !formData.file && (!formData.url || !formData.username || !formData.password)
  ) || (
    formData.type === 'mermaid-erd' && !formData.file && !formData.content.trim()
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="bg-white border border-gray-200 shadow-lg">
          <CardHeader className="text-center border-b border-gray-100 pb-6">
            <CardTitle className="text-2xl font-semibold text-gray-900 flex items-center justify-center gap-3">
              <Database className="w-7 h-7 text-red-500" />
              Service Builder - Database Layer
            </CardTitle>
            <p className="text-gray-600 mt-2">Configure your data source</p>
          </CardHeader>

          <CardContent className="p-8 space-y-6">
            <div className="space-y-6">
              {/* Type Selection */}
              <div className="space-y-3">
                <Label htmlFor="type" className="text-sm font-medium text-gray-700">
                  Migration Type
                </Label>
                <Select value={formData.type} onValueChange={handleTypeChange}>
                  <SelectTrigger className="bg-white border-gray-300 text-gray-900 focus:border-gray-400 focus:ring-0 focus:shadow-md">
                    <SelectValue placeholder="Select migration type" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-200 shadow-lg">
                    <SelectItem value="jdbc" className="text-gray-900 hover:bg-gray-50 focus:bg-gray-50">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-gray-600" />
                        JDBC Database
                      </div>
                    </SelectItem>
                    <SelectItem value="mermaid-erd" className="text-gray-900 hover:bg-gray-50 focus:bg-gray-50">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-600" />
                        Mermaid ERD
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Conditional Fields */}
              {formData.type === 'jdbc' && (
                <div className="space-y-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                    <Database className="w-5 h-5 text-red-500" />
                    Database Configuration
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="url" className="text-sm font-medium text-gray-700">
                        Database URL
                      </Label>
                      <Input
                        id="url"
                        type="url"
                        placeholder="jdbc:postgresql://localhost:5432/database"
                        value={formData.url}
                        onChange={(e) => handleInputChange('url', e.target.value)}
                        className="mt-2 bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-gray-400 focus:ring-0 focus:shadow-md"
                        disabled={isLoading}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="username" className="text-sm font-medium text-gray-700">
                          Username
                        </Label>
                        <Input
                          id="username"
                          type="text"
                          placeholder="database_user"
                          value={formData.username}
                          onChange={(e) => handleInputChange('username', e.target.value)}
                          className="mt-2 bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-gray-400 focus:ring-0 focus:shadow-md"
                          disabled={isLoading}
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                          Password
                        </Label>
                        <Input
                          id="password"
                          type="password"
                          placeholder="••••••••"
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          className="mt-2 bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-gray-400 focus:ring-0 focus:shadow-md"
                          disabled={isLoading}
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {formData.type === 'mermaid-erd' && (
                <div className="space-y-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-red-500" />
                    Mermaid ERD Configuration
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="content" className="text-sm font-medium text-gray-700">
                        Mermaid Content
                      </Label>
                      <Textarea
                        id="content"
                        placeholder="Enter your Mermaid ERD syntax here..."
                        value={formData.content}
                        onChange={(e) => handleInputChange('content', e.target.value)}
                        className="mt-2 h-40 bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-gray-400 focus:ring-0 focus:shadow-md resize-none"
                        rows={8}
                        disabled={isLoading}
                      />
                    </div>

                    <div className="relative">
                      <div className="flex items-center justify-center">
                        <span className="px-3 py-1 bg-white text-gray-500 text-sm rounded border border-gray-200">OR</span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="file-upload" className="text-sm font-medium text-gray-700">
                        Upload Mermaid File
                      </Label>
                      <div className="mt-2 relative">
                        <input
                          id="file-upload"
                          type="file"
                          accept=".md,.txt,.mermaid"
                          onChange={handleFileChange}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          disabled={isLoading}
                        />
                        <div className={`flex items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg bg-white transition-colors cursor-pointer ${
                          isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'
                        }`}>
                          <div className="text-center">
                            <Upload className="w-7 h-7 text-gray-400 mx-auto mb-2" />
                            <p className="text-gray-700 font-medium">
                              {formData.file ? formData.file.name : 'Click to upload or drag file here'}
                            </p>
                            <p className="text-gray-500 text-sm mt-1">
                              Supports .md, .txt, .mermaid files
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-6 border-t border-gray-200">
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitDisabled}
                  className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 hover:shadow-lg focus:ring-0 focus:shadow-lg"
                  size="lg"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing Migration...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2" />
                      Start Migration
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}