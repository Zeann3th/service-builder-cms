import { toast } from 'sonner';

export interface JdbcMigrationRequest {
  type: 'jdbc';
  metadata: {
    url: string;
    username: string;
    password: string;
  }
}

export interface MermaidMigrationRequest {
  type: 'mermaid-erd';
  metadata: {
    content: string;
  }
}

export interface MigrationResponse {
  success: boolean;
  message: string;
  data?: any;
}

class CmsService {
  private baseUrl: string;

  constructor(baseUrl: string = process.env.NEXT_PUBLIC_API_BASE_URL || '/api') {
    this.baseUrl = baseUrl;
  }

  async migrateV1(request: JdbcMigrationRequest | MermaidMigrationRequest): Promise<MigrationResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/cms/migrate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      toast.success(data.message || 'Migration completed successfully!');

      return {
        success: true,
        message: data.message,
        data: data.data,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Migration failed';
      
      toast.error(errorMessage);

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  async migrateV2(file: File, type: 'jdbc' | 'mermaid-erd'): Promise<MigrationResponse> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);

      const response = await fetch(`${this.baseUrl}/v2/cms/migrate`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      toast.success(data.message || 'File migration completed successfully!');

      return {
        success: true,
        message: data.message,
        data: data.data,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'File migration failed';
      
      toast.error(errorMessage);

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  async migrate(formData: {
    type: 'jdbc' | 'mermaid-erd';
    url: string;
    username: string;
    password: string;
    content: string;
    file: File | null;
  }): Promise<MigrationResponse> {
    const loadingToast = toast.loading("Starting migration...");

    try {
      let result: MigrationResponse;

      if (formData.file) {
        result = await this.migrateV2(formData.file, formData.type);
      } else {
        if (formData.type === 'jdbc') {
          result = await this.migrateV1({
            type: 'jdbc',
            metadata: {
              url: formData.url,
              username: formData.username,
              password: formData.password,
            }
          });
        } else {
          result = await this.migrateV1({
            type: 'mermaid-erd',
            metadata: {
              content: formData.content,
            }
          });
        }
      }

      toast.dismiss(loadingToast);
      return result;
    } catch (error) {
      toast.dismiss(loadingToast);
      const errorMessage = error instanceof Error ? error.message : 'Migration failed';
      toast.error(errorMessage);

      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  showToast(type: 'success' | 'error' | 'info', message: string) {
    if (type === 'success') {
      toast.success(message);
    } else if (type === 'error') {
      toast.error(message);
    } else {
      toast.info(message);
    }
  }
}

export const cmsService = new CmsService();
export default CmsService;