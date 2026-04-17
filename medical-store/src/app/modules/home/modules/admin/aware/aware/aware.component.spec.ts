import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AwareComponent } from './aware.component';

describe('TokenComponent', () => {
  let component: AwareComponent;
  let fixture: ComponentFixture<AwareComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AwareComponent]
    });
    fixture = TestBed.createComponent(AwareComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
