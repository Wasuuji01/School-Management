import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { RouterModule } from '@angular/router';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    PageHeaderComponent,
    StatCardComponent,
    StatusBadgeComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  authService = inject(AuthService);

  readonly currentDate = new Date();
  readonly academicSession = '2026–2027';

  // Sample KPI metrics aligned with PRD §3.1
  readonly metrics = [
    {
      title: 'Active Students',
      value: '2,148',
      icon: 'people',
      subtitle: 'Nursery to Class XII',
      trend: '+4.2% YoY',
      trendPositive: true,
      link: '/students'
    },
    {
      title: 'Teaching Staff',
      value: '112',
      icon: 'badge',
      subtitle: '100% assigned',
      trend: 'Full capacity',
      trendPositive: true,
      link: '/staff'
    },
    {
      title: "Today's Attendance",
      value: '94.6%',
      icon: 'event_available',
      subtitle: '2,032 present today',
      trend: '+1.1% vs yesterday',
      trendPositive: true,
      link: '/attendance'
    },
    {
      title: 'Pending Admissions',
      value: '28',
      icon: 'how_to_reg',
      subtitle: 'Applications in review',
      trend: 'Requires review',
      trendPositive: false,
      link: '/admissions'
    }
  ];

  readonly recentNotices = [
    {
      title: 'CBSE Term 1 Examination Schedule Released',
      target: 'Classes IX–XII',
      date: 'Today, 10:30 AM',
      type: 'info'
    },
    {
      title: 'Parent-Teacher Meeting Scheduled for Class X',
      target: 'Class X Parents',
      date: 'Yesterday',
      type: 'neutral'
    },
    {
      title: 'Annual Sports Day Registrations Open',
      target: 'All Students',
      date: '14 Nov 2026',
      type: 'success'
    }
  ];
}
