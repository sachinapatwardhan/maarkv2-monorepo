import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedWebDialogsComponent } from './shared-web-dialogs.component';

describe('SharedWebDialogsComponent', () => {
  let component: SharedWebDialogsComponent;
  let fixture: ComponentFixture<SharedWebDialogsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedWebDialogsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedWebDialogsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
