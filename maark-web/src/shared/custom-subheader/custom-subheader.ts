import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-custom-subheader',
  templateUrl: './custom-subheader.html',
  styleUrls: ['./custom-subheader.scss'],
})
export class CustomSubheader {
  @Input()
  title: string = '';

  @Input()
  curved: boolean = true;
}
