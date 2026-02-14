import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { SharedWebDialogsModule } from '../shared-web-dialogs.module';
import { AlertDialogComponent } from './alert-dialog.component';

describe('AlertDialogComponent', () => {
  let component: AlertDialogComponent;
  let fixture: ComponentFixture<AlertDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedWebDialogsModule, NoopAnimationsModule],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            type: 'info',
            title: 'Test title',
            message: 'Test message',
            showCancel: true,
          },
        },
        {
          provide: MatDialogRef,
          useValue: { close: jest.fn() },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AlertDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders title and message', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toContain('Test title');
    expect(element.textContent).toContain('Test message');
  });
});
