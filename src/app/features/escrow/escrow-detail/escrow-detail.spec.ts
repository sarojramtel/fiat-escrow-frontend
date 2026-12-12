import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EscrowDetail } from './escrow-detail';

describe('EscrowDetail', () => {
  let component: EscrowDetail;
  let fixture: ComponentFixture<EscrowDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EscrowDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(EscrowDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
