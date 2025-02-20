import { Component, EventEmitter, inject, Input, OnInit, Output, } from '@angular/core';
import { RolesApiService } from '@bugz-mono/shared-services';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SearchEmailTemplateModel } from 'maark-web/src/models/search/search-email-template.model';

@Component({
  selector: 'app-search-email-templates',
  templateUrl: './search-email-templates.component.html',
  styleUrls: ['./search-email-templates.component.scss'],
})

export class SearchEmailTemplatesComponent implements OnInit {
  @Input() filter: SearchEmailTemplateModel= new SearchEmailTemplateModel();
  @Output() onFilterChange = new EventEmitter<SearchEmailTemplateModel>(); 

  constructor(){
    this.filter= new SearchEmailTemplateModel();
  }

  ngOnInit() {
    
  }
  
  onItemSelect(item: any) {
    console.log(item);
  }

  onSelectAll(items: any) {
    console.log(items);
  }
  onModelChange(): void {
    this.filter.close=false;
    this.onFilterChange.emit(this.filter);
   
  }

  triggerSearch(): void {
    this.filter.close=true;
    this.onFilterChange.emit(this.filter);
  }

  clearFilters(){
    this.filter= new SearchEmailTemplateModel();
    this.onFilterChange.emit(this.filter);
  }

  
}
