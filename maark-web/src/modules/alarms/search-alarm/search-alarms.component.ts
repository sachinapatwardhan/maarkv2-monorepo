import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { AlarmsApiService } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchAlarmModel } from '../../../models/search/search-alarm.model';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-search-alarms',
  templateUrl: './search-alarms.component.html',
  styleUrls: ['./search-alarms.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchAlarmsComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchAlarmModel = new SearchAlarmModel();
  @Output() onFilterChange = new EventEmitter<SearchAlarmModel>();

  // frmSearch!: FormGroup;
  alarmCodes?: any[] = [];
  gpsPositionings?: any[] = [];
  statuses: any[] = [];

  constructor(
    private fb: FormBuilder,
    private readonly alarmsService: AlarmsApiService
  ) {
    this.filter = new SearchAlarmModel();
  }

  ngOnInit() {
    this.loadAlarmCodes();
    this.loadGpsPositionings();
    this.loadStatuses();
  }
  async initForms() {
    // this.frmSearch = this.fb.group({
    //   startDate: new FormControl<Date | null>(null),
    //   endDate: new FormControl<Date | null>(null),
    // });
  }
  async loadAlarmCodes() {
    this.alarmsService.getAlarmCodes().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, 'Error');
        }
        return (this.alarmCodes = res.data?.result ?? []);
      },
      error: (err) => {
        return this._snackBar.open('Unable to get alarm codes.', 'API Error');
      },
    });
  }
  async loadGpsPositionings() {
    this.alarmsService.getGpsPositionings().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, 'Error');
        }
        return (this.gpsPositionings = res.data?.result ?? []);
      },
      error: (err) => {
        return this._snackBar.open(
          'Unable to get gps positionings.',
          'API Error'
        );
      },
    });
  }
  async loadStatuses() {
    this.alarmsService.getStatuses().subscribe({
      next: (res) => {
        if (!res.success) {
          return this._snackBar.open(res.message, 'Error');
        }
        return (this.statuses = res.data?.result ?? []);
      },
      error: (err) => {
        return this._snackBar.open('Unable to get statuses.', 'API Error');
      },
    });
  }

  onItemSelect(item: any) {
    console.log(item);
  }

  onSelectAll(items: any) {
    console.log(items);
  }

  dateRangeChange(type: string, event: any) {
    if (type === 'start') {
      this.filter.startDate = event.value;
    }
    if (type === 'end') {
      this.filter.endDate = event.value;
    }
    this.onFilterChange.emit(this.filter);
  }

  onModelChange(): void {
    this.filter.close = false;
    if (
      this.filter.deviceId === null ||
      this.filter.deviceId === undefined ||
      (typeof this.filter.deviceId === 'string' &&
        this.filter.deviceId.trim().length < 10)
    ) {
      return;
    }
    this.onFilterChange.emit(this.filter);
  }

  triggerSearch(): void {
    this.filter.close = true;
    this.onFilterChange.emit(this.filter);
  }

  clearFilters() {
    this.filter = new SearchAlarmModel();
    this.onFilterChange.emit(this.filter);
  }
}
