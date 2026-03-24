import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = environment.backendBaseUrl;
  private http = inject(HttpClient);

  getPaginated<T>(module: string, page: number, pageSize: number): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}/${module}?PageNumber=${page}&PageSize=${pageSize}`);
  }

  getAll(entity: string, params: any = {}): Observable<any> {
    return this.http.get(`${this.baseUrl}/${entity}`, {
      params
    });
  }

  getById<T>(module: string, id: number): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}/${module}/${id}`);
  }

  create<T>(module: string, data: T): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}/${module}`, data);
  }

  update<T>(module: string, id: string, data: T): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}/${module}/${id}`, data);
  }

  delete<T>(module: string, id: string): Observable<T> {
    return this.http.delete<T>(`${this.baseUrl}/${module}/${id}`);
  }

  customGet<T>(url: string): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}/${url}`);
  }

  customPatch<T>(url: string, body: any): Observable<T> {
    return this.http.patch<T>(`${this.baseUrl}/${url}`, body);
  }

  customPost<T>(url: string, body: any): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}/${url}`, body);
  }

  deleteWithBody<T>(url: string, body: any): Observable<T> {
    return this.http.request<T>('delete', `${this.baseUrl}/${url}`, {
      body,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  customPostBlob(endpoint: string, body: any): Observable<Blob> {
    return this.http.post(
      `${this.baseUrl}/${endpoint}`,
      body,
      { responseType: 'blob' }
    );
  }
}
