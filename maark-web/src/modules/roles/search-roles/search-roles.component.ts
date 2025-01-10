import { Component, EventEmitter, Input, Output, } from '@angular/core';
import { ISearchRole } from '../../../models/search/search-role.interface';

@Component({
  selector: 'app-search-roles',
  templateUrl: './search-roles.component.html',
  styleUrls: ['./search-roles.component.scss'],
})

export class SearchRolesComponent {
  @Input() filter: ISearchRole ={ name:'',  close:false};
  @Output() onFilterChange = new EventEmitter<ISearchRole>(); 
  
  onNameChange(event: Event): void {
    //const inputValue = (event.target as HTMLInputElement).value;
    this.filter.close=false;
    this.onFilterChange.emit(this.filter);
    // console.log('Input value:', inputValue);
  }

  triggerSearch(): void {
    this.filter.close=true;
    this.onFilterChange.emit(this.filter);
  }

}
