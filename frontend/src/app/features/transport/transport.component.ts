import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

import { TransportService } from '../../core/services/transport.service';
import { StudentService } from '../../core/services/student.service';
import { NotificationService } from '../../core/services/notification.service';
import {
  VehicleDto,
  TransportRouteDto,
  StudentTransportAllocationDto,
  TransportStatsDto,
  VehicleStatus
} from '../../core/models/transport.model';

import { CreateVehicleDialogComponent } from './components/create-vehicle-dialog/create-vehicle-dialog.component';
import { CreateRouteDialogComponent } from './components/create-route-dialog/create-route-dialog.component';
import { AllocateTransportDialogComponent } from './components/allocate-transport-dialog/allocate-transport-dialog.component';

@Component({
  selector: 'app-transport',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDialogModule,
    MatTooltipModule,
    MatTabsModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    PageHeaderComponent,
    StatCardComponent,
    EmptyStateComponent
  ],
  template: `
    <div class="transport-container">
      <app-page-header
        title="Transport & Fleet Operations"
        subtitle="Manage school bus fleet, transit routes, designated stops, and student passenger allocations"
      >
        <button mat-stroked-button color="primary" class="header-action-btn" (click)="openCreateVehicleDialog()">
          <mat-icon>directions_bus</mat-icon>
          <span>Register Vehicle</span>
        </button>

        <button mat-stroked-button color="primary" class="header-action-btn" (click)="openCreateRouteDialog()">
          <mat-icon>alt_route</mat-icon>
          <span>Create Route</span>
        </button>

        <button mat-flat-button color="primary" class="header-action-btn" (click)="openAllocateDialog()">
          <mat-icon>person_add</mat-icon>
          <span>Allocate Student</span>
        </button>
      </app-page-header>

      <!-- KPI STAT CARDS -->
      <div class="stats-grid">
        <app-stat-card
          title="Fleet Vehicles"
          [value]="stats()?.totalVehicles ?? 0"
          icon="directions_bus"
          trend="{{ stats()?.activeVehicles ?? 0 }} Active"
          [trendPositive]="true"
        ></app-stat-card>

        <app-stat-card
          title="Transport Routes"
          [value]="stats()?.totalRoutes ?? 0"
          icon="route"
          trend="Operating Corridors"
          [trendPositive]="true"
        ></app-stat-card>

        <app-stat-card
          title="Total Fleet Capacity"
          [value]="(stats()?.totalCapacity ?? 0) + ' Seats'"
          icon="airline_seat_recline_normal"
          trend="Authorized Seating"
          [trendPositive]="true"
        ></app-stat-card>

        <app-stat-card
          title="Allocated Students"
          [value]="stats()?.allocatedStudents ?? 0"
          icon="groups"
          trend="Enrolled Commuters"
          [trendPositive]="true"
        ></app-stat-card>
      </div>

      <!-- TABS -->
      <mat-tab-group animationDuration="200ms" class="custom-tabs" [(selectedIndex)]="selectedTabIndex">
        <!-- TAB 1: ROUTES & STOPS -->
        <mat-tab label="Routes & Stop Sequences">
          <div class="tab-body">
            <div *ngIf="loadingRoutes()" class="loading-state">
              <mat-spinner diameter="40"></mat-spinner>
              <span>Loading transit corridors...</span>
            </div>

            <div *ngIf="!loadingRoutes() && routes().length === 0" class="empty-feed">
              <app-empty-state
                icon="alt_route"
                title="No Transport Routes Defined"
                description="Setup school transit corridors with start points, destination gates, and bus stops."
                actionLabel="Create First Route"
                actionIcon="add"
                (actionClick)="openCreateRouteDialog()"
              ></app-empty-state>
            </div>

            <div *ngIf="!loadingRoutes() && routes().length > 0" class="routes-grid">
              <div *ngFor="let r of routes()" class="route-card">
                <div class="route-card-header">
                  <div class="route-badge-title">
                    <span class="route-code-pill">{{ r.routeCode }}</span>
                    <h3 class="route-name">{{ r.routeName }}</h3>
                  </div>
                  <span class="fee-pill">₹{{ r.monthlyFee }}/month</span>
                </div>

                <div class="route-card-body">
                  <div class="endpoints-row">
                    <div class="endpoint">
                      <mat-icon class="point-icon green">trip_origin</mat-icon>
                      <div class="endpoint-text">
                        <span class="point-label">Origin (Morning Dep: {{ r.morningDepartureTime || 'N/A' }})</span>
                        <strong class="point-name">{{ r.startPoint }}</strong>
                      </div>
                    </div>
                    <div class="endpoint">
                      <mat-icon class="point-icon red">location_on</mat-icon>
                      <div class="endpoint-text">
                        <span class="point-label">Destination (Evening Dep: {{ r.eveningDepartureTime || 'N/A' }})</span>
                        <strong class="point-name">{{ r.destination }}</strong>
                      </div>
                    </div>
                  </div>

                  <!-- Assigned Vehicle Strip -->
                  <div class="vehicle-assigned-strip" *ngIf="r.vehicleRegistration">
                    <mat-icon>directions_bus</mat-icon>
                    <span>Bus: <strong>{{ r.vehicleRegistration }}</strong> ({{ r.vehicleModel }}) • Capacity: <strong>{{ r.vehicleCapacity }} Seats</strong></span>
                    <span class="driver-info" *ngIf="r.driverName">• Driver: <strong>{{ r.driverName }}</strong> (📞 {{ r.driverPhone }})</span>
                  </div>

                  <!-- Stops Timeline -->
                  <div class="stops-section">
                    <h4 class="stops-title">Stops & Schedules ({{ r.stopCount }} Stops):</h4>
                    <div class="stops-list" *ngIf="r.stops && r.stops.length > 0">
                      <div *ngFor="let stop of r.stops" class="stop-item">
                        <span class="stop-order">{{ stop.stopOrder }}</span>
                        <div class="stop-info">
                          <span class="stop-name">{{ stop.stopName }}</span>
                          <span class="stop-times">Pickup: {{ stop.pickupTime || 'N/A' }} | Drop: {{ stop.dropTime || 'N/A' }} <span *ngIf="stop.distanceKm">• {{ stop.distanceKm }} km</span></span>
                        </div>
                        <span class="stop-passengers" *ngIf="stop.allocatedStudentsCount > 0">
                          {{ stop.allocatedStudentsCount }} Students
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="route-card-footer">
                  <div class="occupancy-info">
                    <mat-icon>airline_seat_recline_normal</mat-icon>
                    <span><strong>{{ r.allocatedStudentsCount }}</strong> Students Allocated</span>
                  </div>

                  <button mat-stroked-button color="primary" (click)="viewManifestForRoute(r)">
                    <mat-icon>list_alt</mat-icon>
                    <span>Passenger List</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </mat-tab>

        <!-- TAB 2: VEHICLE FLEET -->
        <mat-tab label="Fleet Vehicles & Drivers">
          <div class="tab-body">
            <div *ngIf="loadingVehicles()" class="loading-state">
              <mat-spinner diameter="40"></mat-spinner>
              <span>Loading fleet vehicles...</span>
            </div>

            <div *ngIf="!loadingVehicles() && vehicles().length === 0" class="empty-feed">
              <app-empty-state
                icon="directions_bus"
                title="No Vehicles Registered"
                description="Register school buses, vans, and staff carriers in the system fleet."
                actionLabel="Register Vehicle"
                actionIcon="add"
                (actionClick)="openCreateVehicleDialog()"
              ></app-empty-state>
            </div>

            <div *ngIf="!loadingVehicles() && vehicles().length > 0" class="table-container">
              <table class="custom-table">
                <thead>
                  <tr>
                    <th>Registration No.</th>
                    <th>Model & Capacity</th>
                    <th>Driver & License</th>
                    <th>Helper / Conductor</th>
                    <th>Fleet Status</th>
                    <th>Insurance & Fitness</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let v of vehicles()">
                    <td><span class="font-mono font-bold">{{ v.registrationNumber }}</span></td>
                    <td>
                      <div class="model-col">
                        <span class="font-bold">{{ v.model }}</span>
                        <span class="text-muted">{{ v.capacity }} Passenger Seats</span>
                      </div>
                    </td>
                    <td>
                      <div class="crew-col">
                        <span class="font-bold">{{ v.driverName }}</span>
                        <span class="text-muted">📞 {{ v.driverPhone }} <span *ngIf="v.driverLicense">| {{ v.driverLicense }}</span></span>
                      </div>
                    </td>
                    <td>
                      <div class="crew-col" *ngIf="v.helperName">
                        <span class="font-bold">{{ v.helperName }}</span>
                        <span class="text-muted">📞 {{ v.helperPhone || 'N/A' }}</span>
                      </div>
                      <span *ngIf="!v.helperName" class="text-muted">—</span>
                    </td>
                    <td>
                      <span class="status-pill" [attr.data-status]="v.status">{{ v.status }}</span>
                    </td>
                    <td>
                      <div class="compliance-col">
                        <span *ngIf="v.insuranceExpiry">Ins: {{ v.insuranceExpiry | date:'mediumDate' }}</span>
                        <span *ngIf="v.fitnessExpiry">Fit: {{ v.fitnessExpiry | date:'mediumDate' }}</span>
                        <span *ngIf="!v.insuranceExpiry && !v.fitnessExpiry" class="text-muted">—</span>
                      </div>
                    </td>
                    <td class="text-right">
                      <button
                        mat-button
                        [color]="v.status === 'ACTIVE' ? 'warn' : 'primary'"
                        (click)="toggleVehicleStatus(v)"
                      >
                        {{ v.status === 'ACTIVE' ? 'Maintenance' : 'Activate' }}
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </mat-tab>

        <!-- TAB 3: STUDENT MANIFEST -->
        <mat-tab label="Student Passenger Allocations">
          <div class="tab-body">
            <!-- Filter Bar -->
            <div class="filter-card">
              <div class="filters-row">
                <mat-form-field appearance="outline" class="route-select-field">
                  <mat-label>Select Transport Route</mat-label>
                  <mat-select [value]="selectedRouteId()" (selectionChange)="onRouteFilterChange($event.value)">
                    <mat-option *ngFor="let r of routes()" [value]="r.id">
                      {{ r.routeCode }} - {{ r.routeName }} ({{ r.allocatedStudentsCount }} Students)
                    </mat-option>
                  </mat-select>
                </mat-form-field>
              </div>
            </div>

            <div *ngIf="loadingManifest()" class="loading-state">
              <mat-spinner diameter="40"></mat-spinner>
              <span>Loading passenger manifest...</span>
            </div>

            <div *ngIf="!loadingManifest() && allocations().length === 0" class="empty-feed">
              <app-empty-state
                icon="groups"
                title="No Students Allocated to Route"
                description="Allocate students to this route and their designated boarding stop."
                actionLabel="Allocate Student"
                actionIcon="add"
                (actionClick)="openAllocateDialog()"
              ></app-empty-state>
            </div>

            <div *ngIf="!loadingManifest() && allocations().length > 0" class="table-container">
              <table class="custom-table">
                <thead>
                  <tr>
                    <th>Student Particulars</th>
                    <th>Class & Section</th>
                    <th>Designated Bus Stop</th>
                    <th>Pickup Time</th>
                    <th>Emergency Contact</th>
                    <th class="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let alloc of allocations()">
                    <td>
                      <div class="student-col">
                        <span class="font-bold">{{ alloc.studentName }}</span>
                        <span class="text-muted font-mono">{{ alloc.admissionNumber }}</span>
                      </div>
                    </td>
                    <td>{{ alloc.className }} {{ alloc.sectionName ? 'Section ' + alloc.sectionName : '' }}</td>
                    <td>
                      <div class="stop-cell">
                        <mat-icon class="stop-icon">pin_drop</mat-icon>
                        <span class="font-bold">{{ alloc.stopName }}</span>
                      </div>
                    </td>
                    <td><strong>{{ alloc.pickupTime || 'Scheduled' }}</strong></td>
                    <td>📞 {{ alloc.emergencyPhone || 'N/A' }}</td>
                    <td class="text-right">
                      <button mat-stroked-button color="warn" (click)="cancelAllocation(alloc)">
                        <mat-icon>cancel</mat-icon>
                        <span>Cancel</span>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .transport-container {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .header-action-btn {
      mat-icon { margin-right: 6px; }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .custom-tabs {
      ::ng-deep .mat-mdc-tab-body-wrapper { padding-top: 16px; }
    }

    .tab-body {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .filter-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px 4px;

      .filters-row {
        display: flex;
        gap: 16px;
        .route-select-field { width: 380px; }
      }
    }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 0;
      gap: 16px;
      color: #64748b;
    }

    .empty-feed {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 40px 20px;
    }

    .routes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
      gap: 20px;
    }

    .route-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
      transition: transform 0.2s, box-shadow 0.2s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      }
    }

    .route-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 18px;
      background: #f8fafc;
      border-bottom: 1px solid #f1f5f9;

      .route-badge-title {
        display: flex;
        align-items: center;
        gap: 10px;

        .route-code-pill {
          background: #1e3a8a;
          color: #ffffff;
          font-size: 0.75rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 4px;
        }

        .route-name {
          margin: 0;
          font-size: 1.05rem;
          font-weight: 700;
          color: #0f172a;
        }
      }

      .fee-pill {
        font-size: 0.78rem;
        font-weight: 700;
        background: #dcfce7;
        color: #15803d;
        padding: 2px 8px;
        border-radius: 9999px;
      }
    }

    .route-card-body {
      padding: 16px 18px;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 12px;

      .endpoints-row {
        display: flex;
        flex-direction: column;
        gap: 8px;

        .endpoint {
          display: flex;
          align-items: center;
          gap: 8px;

          .point-icon {
            font-size: 18px;
            width: 18px;
            height: 18px;

            &.green { color: #16a34a; }
            &.red { color: #dc2626; }
          }

          .endpoint-text {
            display: flex;
            flex-direction: column;

            .point-label { font-size: 0.72rem; color: #64748b; }
            .point-name { font-size: 0.88rem; color: #1e293b; }
          }
        }
      }

      .vehicle-assigned-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        background: #eff6ff;
        border-radius: 8px;
        padding: 8px 12px;
        font-size: 0.78rem;
        color: #1d4ed8;

        mat-icon { font-size: 18px; width: 18px; height: 18px; }
      }

      .stops-section {
        .stops-title {
          margin: 4px 0 8px;
          font-size: 0.82rem;
          font-weight: 700;
          color: #475569;
        }

        .stops-list {
          display: flex;
          flex-direction: column;
          gap: 6px;

          .stop-item {
            display: flex;
            align-items: center;
            gap: 10px;
            background: #fafafa;
            border: 1px solid #f1f5f9;
            border-radius: 6px;
            padding: 6px 10px;

            .stop-order {
              width: 20px;
              height: 20px;
              border-radius: 50%;
              background: #e2e8f0;
              color: #334155;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 0.72rem;
              font-weight: 700;
            }

            .stop-info {
              flex: 1;
              display: flex;
              flex-direction: column;

              .stop-name { font-size: 0.82rem; font-weight: 600; color: #0f172a; }
              .stop-times { font-size: 0.72rem; color: #64748b; }
            }

            .stop-passengers {
              font-size: 0.7rem;
              font-weight: 700;
              color: #2563eb;
              background: #dbeafe;
              padding: 2px 6px;
              border-radius: 4px;
            }
          }
        }
      }
    }

    .route-card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 18px;
      background: #fafafa;
      border-top: 1px solid #f1f5f9;

      .occupancy-info {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.8rem;
        color: #475569;

        mat-icon { font-size: 18px; width: 18px; height: 18px; color: #3b82f6; }
      }
    }

    .table-container {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
    }

    .custom-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;

      th, td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; }
      th { background: #f8fafc; color: #475569; font-weight: 600; text-align: left; }
      tr:hover td { background: #fafafa; }
    }

    .font-mono { font-family: monospace; }
    .font-bold { font-weight: 700; }
    .text-muted { font-size: 0.78rem; color: #64748b; }
    .text-right { text-align: right; }

    .model-col, .crew-col, .compliance-col, .student-col {
      display: flex;
      flex-direction: column;
    }

    .stop-cell {
      display: flex;
      align-items: center;
      gap: 6px;

      .stop-icon { font-size: 16px; width: 16px; height: 16px; color: #ef4444; }
    }

    .status-pill {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 9999px;

      &[data-status="ACTIVE"] { background: #dcfce7; color: #15803d; }
      &[data-status="MAINTENANCE"] { background: #fef3c7; color: #b45309; }
      &[data-status="INACTIVE"] { background: #fee2e2; color: #dc2626; }
    }
  `]
})
export class TransportComponent implements OnInit {
  private transportService = inject(TransportService);
  private studentService = inject(StudentService);
  private dialog = inject(MatDialog);
  private notification = inject(NotificationService);

  selectedTabIndex = 0;
  routes = signal<TransportRouteDto[]>([]);
  vehicles = signal<VehicleDto[]>([]);
  allocations = signal<StudentTransportAllocationDto[]>([]);
  stats = signal<TransportStatsDto | null>(null);
  students: any[] = [];

  selectedRouteId = signal<number | null>(null);
  loadingRoutes = signal<boolean>(false);
  loadingVehicles = signal<boolean>(false);
  loadingManifest = signal<boolean>(false);

  ngOnInit(): void {
    this.loadStats();
    this.loadRoutes();
    this.loadVehicles();
    this.loadStudents();
  }

  loadStats(): void {
    this.transportService.getTransportStats().subscribe({
      next: (s) => this.stats.set(s),
      error: () => {}
    });
  }

  loadRoutes(): void {
    this.loadingRoutes.set(true);
    this.transportService.getAllRoutes().subscribe({
      next: (routes) => {
        this.routes.set(routes);
        this.loadingRoutes.set(false);
        if (routes.length > 0 && !this.selectedRouteId()) {
          this.selectedRouteId.set(routes[0].id);
          this.loadManifest(routes[0].id);
        }
      },
      error: () => this.loadingRoutes.set(false)
    });
  }

  loadVehicles(): void {
    this.loadingVehicles.set(true);
    this.transportService.getAllVehicles().subscribe({
      next: (v) => {
        this.vehicles.set(v);
        this.loadingVehicles.set(false);
      },
      error: () => this.loadingVehicles.set(false)
    });
  }

  loadStudents(): void {
    this.studentService.searchStudents({ size: 100 }).subscribe({
      next: (res) => {
        this.students = res.data?.content || [];
      }
    });
  }

  loadManifest(routeId: number): void {
    this.loadingManifest.set(true);
    this.transportService.getRouteManifest(routeId).subscribe({
      next: (allocs) => {
        this.allocations.set(allocs);
        this.loadingManifest.set(false);
      },
      error: () => this.loadingManifest.set(false)
    });
  }

  onRouteFilterChange(routeId: number): void {
    this.selectedRouteId.set(routeId);
    this.loadManifest(routeId);
  }

  viewManifestForRoute(route: TransportRouteDto): void {
    this.selectedRouteId.set(route.id);
    this.loadManifest(route.id);
    this.selectedTabIndex = 2; // Switch to Student Allocations tab
  }

  toggleVehicleStatus(v: VehicleDto): void {
    const nextStatus: VehicleStatus = v.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE';
    this.transportService.updateVehicleStatus(v.id, nextStatus).subscribe({
      next: () => {
        this.notification.success(`Vehicle status updated to ${nextStatus}`);
        this.loadVehicles();
        this.loadStats();
      },
      error: () => this.notification.error('Failed to update vehicle status')
    });
  }

  cancelAllocation(alloc: StudentTransportAllocationDto): void {
    if (!confirm(`Cancel transport allocation for ${alloc.studentName}?`)) return;

    this.transportService.cancelAllocation(alloc.id).subscribe({
      next: () => {
        this.notification.success('Transport allocation cancelled');
        const rId = this.selectedRouteId();
        if (rId) this.loadManifest(rId);
        this.loadRoutes();
        this.loadStats();
      },
      error: () => this.notification.error('Failed to cancel allocation')
    });
  }

  openCreateVehicleDialog(): void {
    const ref = this.dialog.open(CreateVehicleDialogComponent, {
      width: '700px'
    });

    ref.afterClosed().subscribe((created: boolean) => {
      if (created) {
        this.loadVehicles();
        this.loadStats();
      }
    });
  }

  openCreateRouteDialog(): void {
    const ref = this.dialog.open(CreateRouteDialogComponent, {
      width: '680px',
      data: { vehicles: this.vehicles() }
    });

    ref.afterClosed().subscribe((created: boolean) => {
      if (created) {
        this.loadRoutes();
        this.loadStats();
      }
    });
  }

  openAllocateDialog(): void {
    const ref = this.dialog.open(AllocateTransportDialogComponent, {
      width: '600px',
      data: {
        routes: this.routes(),
        students: this.students
      }
    });

    ref.afterClosed().subscribe((allocated: boolean) => {
      if (allocated) {
        const rId = this.selectedRouteId();
        if (rId) this.loadManifest(rId);
        this.loadRoutes();
        this.loadStats();
      }
    });
  }
}
