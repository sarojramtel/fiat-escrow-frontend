import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EscrowList } from './escrow-list';

describe('EscrowList', () => {
  let component: EscrowList;
  let fixture: ComponentFixture<EscrowList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EscrowList],
    }).compileComponents();

    fixture = TestBed.createComponent(EscrowList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
