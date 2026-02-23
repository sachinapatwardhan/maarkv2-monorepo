import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CountryInfoDto } from '@bugz-mono/shared-dtos';
import { CountryApiService } from '@bugz-mono/shared-services';
import { OrderServiceApiService } from '@bugz-mono/shared-services';
import { SearchOrderServiceModel } from 'maark-web/src/models/search/search-order-service.model';

@Component({
  selector: 'app-search-order-service',
  templateUrl: './search-order-service.component.html',
  styleUrls: ['./search-order-service.component.scss'],
})
export class SearchOrderServiceComponent implements OnInit {
  private _snackBar = inject(MatSnackBar);
  @Input() filter: SearchOrderServiceModel = new SearchOrderServiceModel();
  @Output() onFilterChange = new EventEmitter<SearchOrderServiceModel>();

  statuses: any[] = [];
  countries?: CountryInfoDto[] = [];

  constructor(
    private readonly orderServiceApiService: OrderServiceApiService,
    private readonly countryApiService: CountryApiService
  ) {
  }

  ngOnInit() {
    this.loadStatuses();
    this.loadCountries();
  }
  async loadCountries() {
    this.countryApiService.getAll().subscribe({
      next: (res) => {
        // console.log('countries response:',res);
        if (!res.success) {
          return this._snackBar.open(res.message, 'Error');
        }
        return (this.countries = res.data?.result as CountryInfoDto[]);
      },
      error: (err) => {
        return this._snackBar.open('Unable to get countries.', 'API Error');
      },
    });
  }
  async loadStatuses() {
    this.orderServiceApiService.getOrderServiceStatuses().subscribe({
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

  onModelChange(): void {
    this.filter.close = false;
    if (this.filter.country) {
      this.filter.countryNames = this.filter.country
        ?.map(
          (id) => this.countries?.find((country) => country.id === id)?.name
        )
        .filter((name) => !!name) // Filter out undefined/null values
        .join(', ');
    }
    this.onFilterChange.emit(this.filter);
  }

  triggerSearch(): void {
    this.filter.close = true;
    this.onFilterChange.emit(this.filter);
  }

  clearFilters() {
    this.filter = new SearchOrderServiceModel();
    this.onFilterChange.emit(this.filter);
  }
  dateRangeChange(type: string, event: any) {
    console.log(`date range ${type} : ${event.value}`);
    if (type === 'start') {
      this.filter.startDate = event.value;
    }
    if (type === 'end') {
      this.filter.endDate = event.value;
    }
    // console.log('filter:', this.filter);
    this.onFilterChange.emit(this.filter);
  }
}
