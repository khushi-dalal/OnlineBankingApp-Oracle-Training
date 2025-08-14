import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatementComponent } from './statement';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { HttpClient } from '@angular/common/http'; // for email
import { inject } from '@angular/core'; // Angular standalone-style DI

describe('Statement', () => {
  let component: StatementComponent;
  let fixture: ComponentFixture<StatementComponent>;
  

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StatementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  


  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
});
