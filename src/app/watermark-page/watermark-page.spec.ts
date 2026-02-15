import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WatermarkPage } from './watermark-page';

describe('WatermarkPage', () => {
  let component: WatermarkPage;
  let fixture: ComponentFixture<WatermarkPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WatermarkPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WatermarkPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
