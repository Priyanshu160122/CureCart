import { ComponentFixture, TestBed } from '@angular/core/testing';
import { addMedicine } from './addMedicine.component';
describe('addMedicine', () => {
  let component: addMedicine;
  let fixture: ComponentFixture<addMedicine>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [addMedicine]
    });
    fixture = TestBed.createComponent(addMedicine);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
