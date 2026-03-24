import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface ExportJob {
  id: string;
  filename: string;
  title: string;
  status: 'queued' | 'pending' | 'done' | 'error';
  createdAt: Date;
  budgetIds: string[];
  blob?: Blob;
}

@Injectable({
  providedIn: 'root'
})
export class ExportService {
  private http = inject(HttpClient);
  private baseUrl = environment.backendBaseUrl;

  private exportsSignal = signal<ExportJob[]>([]);
  private exportMap = new Map<string, ExportJob>();

  readonly exports = this.exportsSignal.asReadonly();
  readonly pendingCount = computed(() =>
    this.exportsSignal().filter(job => job.status === 'pending').length
  );

  startExport(budgetIds: string[], title: string): void {
    if (!budgetIds.length) return;

    const jobId = crypto.randomUUID();
    const newJob: ExportJob = {
      id: jobId,
      filename: `${title}_${new Date().toISOString().slice(0, 10)}.xlsx`,
      title,
      status: 'queued',
      createdAt: new Date(),
      budgetIds
    };

    this.exportsSignal.update(jobs => [...jobs, newJob]);
    this.exportMap.set(jobId, newJob);
  }

  downloadJob(id: string): void {
    const job = this.exportMap.get(id);
    if (!job) return;

    job.status = 'pending';
    this.exportsSignal.update(jobs => [...jobs]);

    const dto = {
      budgetIds: job.budgetIds,
      title: job.title
    };

    this.http.post(`${this.baseUrl}/capex-budgets/export`, dto, {
      responseType: 'blob'
    }).subscribe({
      next: (blob: Blob) => {
        job.blob = blob;
        job.status = 'done';
        this.exportsSignal.update(jobs => [...jobs]);
        this.triggerDownload(blob, job.filename);
      },
      error: () => {
        job.status = 'error';
        this.exportsSignal.update(jobs => [...jobs]);
      }
    });
  }

  private triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  dismiss(id: string): void {
    this.exportsSignal.update(jobs => jobs.filter(job => job.id !== id));
    this.exportMap.delete(id);
  }
}
