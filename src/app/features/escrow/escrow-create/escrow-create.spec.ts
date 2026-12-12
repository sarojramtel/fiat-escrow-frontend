import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EscrowCreate } from './escrow-create';

describe('EscrowCreate', () => {
  let component: EscrowCreate;
  let fixture: ComponentFixture<EscrowCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EscrowCreate],
    }).compileComponents();

    fixture = TestBed.createComponent(EscrowCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
