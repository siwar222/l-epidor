import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

export interface Visit {
  id?: string;
  day: string;
  time: string;
  directionId: string | null;
  directionName?: string;
  visitorId: string | number | null; 
  visitorName?: string;
  VisitTypeId: string | number | null; 
  visitName?: string;
  description?: string;
}

@Component({
  selector: 'app-visit',
  standalone: true,
  templateUrl: './visit.html',
  styleUrls: ['./visit.css'],
  imports: [CommonModule, FormsModule]
})
export class VisitComponent implements OnInit {

  visits: Visit[] = [];
  allVisits: Visit[] = []; 
  newVisit: Visit = { day: '', time: '', directionId: null, visitorId: null, VisitTypeId: null, description: '' };
  visitToDelete: Visit | null = null;

  directions: { id: string; name: string }[] = [];
  visitors: { id: string | number; lastName: string; firstName: string }[] = [];
  visitTypes: { id: string | number; name: string }[] = [];
  editingIndex: number | null = null;

  page: number = 1;
  pageSize: number = 5;
  totalPages: number = 1;
  pageSizes: number[] = [5, 10, 20, 50];

  searchQuery: string = '';
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  isEditing: boolean = false;
  isNew: boolean = true;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private apiService: ApiService, private authService: AuthService, private location: Location) { }

  ngOnInit(): void {
    this.loadDirections();
    this.loadVisitors();
    this.loadVisitTypes();
    setTimeout(() => {
      this.loadVisits();
    }, 1000);
  }
 loadDirections(): void {
    this.authService.getAll('directions').subscribe({
      next: (res: any) => {
        const items = Array.isArray(res.items) ? res.items : (Array.isArray(res) ? res : []);
        this.directions = items.map((d: any) => ({
          id: String(d.id || d.Id || ''),
          name: d.name || d.libelle || d.Name || ''
        }));
      },
      error: (err) => { console.error('Erreur directions:', err); this.directions = []; }
    });
  }

  loadVisitors(): void {
    this.apiService.getAll('visitors').subscribe({
      next: (res: any) => {
        const items = Array.isArray(res.items) ? res.items : [];
        this.visitors = items.map((v: any) => ({
          id: v.id || v.Id || '', 
          lastName: v.nom || v.lastName || '',
          firstName: v.prenom || v.firstName || ''
        }));
      },
      error: () => this.visitors = []
    });
  }

  loadVisitTypes(): void {
    this.apiService.getAll('visit-types').subscribe({
      next: (res: any) => {
        const items = Array.isArray(res.items) ? res.items : [];
        this.visitTypes = items.map((v: any) => ({
          id: v.IdGuid || v.id || '', 
          name: v.name || ''
        }));
      },
      error: () => this.visitTypes = []
    });
  }

  loadVisits(): void {
    this.apiService.getPaginated<any>('Visit', this.page, this.pageSize).subscribe({
      next: (res: any) => {
        this.allVisits = res.items.map((v: any) => this.normalizeVisit(v));
        this.visits = [...this.allVisits];
        this.totalPages = Math.ceil(res.totalCount / this.pageSize);
        this.updateFilteredVisits();
      },
      error: (err) => console.error('Erreur visites:', err)
    });
  }
  private normalizeVisit(v: any): Visit {
    const dateTime = v.dateTime || v.DateTime ? new Date(v.dateTime || v.DateTime) : new Date();
    const day = dateTime.toISOString().split('T')[0];
    const time = dateTime.toTimeString().split(' ')[0].substring(0, 5);
    const visitorId = v.visitorId || v.VisitorId || null;
    const directionId = v.directionId || v.DirectionId || null;
    const visitTypeId = v.visitTypeId || v.VisitTypeId || null;

    const visitorFromList = this.visitors.find(vis => String(vis.id || '').toLowerCase().trim() === String(visitorId || '').toLowerCase().trim());
    const directionFromList = this.directions.find(d => String(d.id || '').toLowerCase().trim() === String(directionId || '').toLowerCase().trim());
    const visitTypeFromList = this.visitTypes.find(vt => String(vt.id || '').toLowerCase().trim() === String(visitTypeId || '').toLowerCase().trim());

    return {
      id: v.id || v.Id || '',
      day,
      time,
      directionId: String(directionId || ''),
      directionName: v.directionName || v.DirectionName || (directionFromList ? directionFromList.name : 'Non spécifiée'),
      visitorId,
      visitorName: v.visitorName || v.VisitorName || (visitorFromList ? `${visitorFromList.lastName} ${visitorFromList.firstName}` : 'Non spécifié'),
      VisitTypeId: visitTypeId,
      visitName: v.visitTypeName || v.VisitTypeName || (visitTypeFromList ? visitTypeFromList.name : 'Non spécifiée'),
      description: v.description || v.Description || ''
    };
  }

  addVisit(): void {
    if (!this.validateVisit()) return;

    const payload = this.buildPayload(this.newVisit);
    this.apiService.create('Visit', payload).subscribe({
      next: () => {
        setTimeout(() => this.loadVisits(), 300);
        this.successMessage = 'Visit ajouté avec succès!';
        this.errorMessage = '';
        this.cancelEdit();
      },
      error: (err) => { this.errorMessage = err.error?.message || 'Erreur lors de la sauvegarde.'; this.successMessage = ''; }
    });
  }

  updateVisit(): void {
    if (!this.newVisit.id) return;
    const payload = this.buildPayload(this.newVisit);
    this.apiService.update('Visit', this.newVisit.id, payload).subscribe({
      next: () => {
        setTimeout(() => this.loadVisits(), 300);
        this.successMessage = 'Visit modifié avec succès!';
        this.errorMessage = '';
        this.cancelEdit();
      },
      error: (err) => { this.errorMessage = err.error?.message || 'Erreur lors de la modification.'; this.successMessage = ''; }
    });
  }

  deleteVisit(i: number): void {
    const visit = this.visits[i];
    if (!visit.id) return;
    this.apiService.delete('Visit', visit.id).subscribe({
      next: () => {
        this.visits.splice(i, 1);
        this.successMessage = 'Visit supprimé avec succès!';
        this.errorMessage = '';
      },
      error: () => { this.errorMessage = 'Erreur lors de la suppression.'; this.successMessage = ''; }
    });
  }

  openDeleteModal(v: Visit): void { this.visitToDelete = v; }
  confirmDelete(): void {
    if (this.visitToDelete) {
      const index = this.visits.indexOf(this.visitToDelete);
      if (index !== -1) this.deleteVisit(index);
      this.visitToDelete = null;
    }
  }

  filterVisit(): void {
    this.updateFilteredVisits(true);
  }

  updateFilteredVisits(resetPage: boolean = false): void {
    const query = this.searchQuery.trim().toLowerCase();
    this.visits = query
      ? this.allVisits.filter(v =>
          (v.visitorName?.toLowerCase().includes(query) ?? false) ||
          (v.visitName?.toLowerCase().includes(query) ?? false) ||
          (v.directionName?.toLowerCase().includes(query) ?? false) ||
          (v.day?.toLowerCase().includes(query) ?? false) ||
          (v.time?.toLowerCase().includes(query) ?? false)
        )
      : [...this.allVisits];

    this.sortVisits();

    if (resetPage) this.page = 1;
  }

  sortData(column: string): void {
    if (this.sortColumn === column) this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    else { this.sortColumn = column; this.sortDirection = 'asc'; }
    this.sortVisits();
  }

  private sortVisits(): void {
    if (!this.sortColumn) return;
    const dir = this.sortDirection === 'asc' ? 1 : -1;
    const col = this.sortColumn;

    const toTime = (t: string | undefined) => {
      if (!t) return 0;
      const [h, m] = t.split(':').map(n => Number(n));
      return (h || 0) * 60 + (m || 0);
    };

    const getValue = (v: Visit) => {
      switch (col) {
        case 'day': return v.day ? new Date(v.day).getTime() : 0;
        case 'time': return toTime(v.time);
        case 'visitorName': return (v.visitorName || '').toLowerCase();
        case 'visitName': return (v.visitName || '').toLowerCase();
        case 'directionName': return (v.directionName || '').toLowerCase();
        default: return '';
      }
    };

    this.visits = [...this.visits].sort((a, b) => {
      const va = getValue(a);
      const vb = getValue(b);
      if (va < vb) return -1 * dir;
      if (va > vb) return 1 * dir;
      return 0;
    });
  }

  private validateVisit(): boolean {
    const missingFields: string[] = [];
    if (!this.newVisit.visitorId) missingFields.push('Visiteur');
    if (!this.newVisit.VisitTypeId) missingFields.push('Visite');
    if (!this.newVisit.directionId) missingFields.push('Direction');
    if (!this.newVisit.day?.trim()) missingFields.push('Jour');
    if (!this.newVisit.time?.trim()) missingFields.push('Heure');

    if (missingFields.length) {
      this.errorMessage = `Veuillez remplir tous les champs obligatoires. Champs manquants: ${missingFields.join(', ')}`;
      this.successMessage = '';
      return false;
    }
    return true;
  }

  private buildPayload(v: Visit): any {
    const [hoursStr, minutesStr] = v.time.split(':');
    const dateTime = new Date(v.day);
    dateTime.setHours(Number(hoursStr) || 0, Number(minutesStr) || 0, 0, 0);
    return {
      DateTime: dateTime.toISOString(),
      DirectionId: String(v.directionId),
      VisitorId: String(v.visitorId),
      VisitTypeId: String(v.VisitTypeId),
      Description: v.description || ''
    };
  }
resetForm(): void {
  this.newVisit = {
    day: '',
    time: '',
    directionId: null,
    visitorId: null,
    VisitTypeId: null,
    description: ''
  };
}

cancelEdit(): void {
  this.isEditing = false;
  this.isNew = true;
  this.resetForm();
  this.editingIndex = null;
}

cancel(): void {
  this.cancelEdit();
  this.successMessage = '';
  this.errorMessage = '';
}

addNew(): void {
  this.isEditing = true;
  this.isNew = true;
  this.resetForm();
}

editVisit(index: number): void {
  this.newVisit = { ...this.visits[index] };
  this.isEditing = true;
  this.isNew = false;
  this.editingIndex = index;
}

edit(v: Visit): void {
  const index = this.visits.indexOf(v);
  if (index !== -1) this.editVisit(index);
}
totalPagesArray(): number[] {
  return Array.from({ length: this.totalPages }, (_, i) => i + 1);
}

changePage(page: number): void {
  if (page >= 1 && page <= this.totalPages) {
    this.page = page;
    this.loadVisits();
  }
}

changePageSize(size: number): void {
  this.pageSize = size;
  this.page = 1;
  this.loadVisits();
}
onVisitorChange(value: any): void {
  this.newVisit.visitorId = value ?? null;
}

onVisitTypeChange(value: any): void {
  this.newVisit.VisitTypeId = value ?? null;
}

onDirectionChange(value: any): void {
  this.newVisit.directionId = value != null ? String(value).trim() : null;
}
onSubmit(): void {
  if (this.isNew) this.addVisit();
  else this.updateVisit();
}

goBack(): void {
  this.location.back();
}}