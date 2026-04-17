import { Component, OnInit, Inject } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-add-medicine',
  templateUrl: './addMedicine.component.html',
  styleUrls: ['./addMedicine.component.scss']
})
export class addMedicine implements OnInit {
  medicineForm!: FormGroup;
  isEditMode = false;

  constructor(
    private http: HttpClient,
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<addMedicine>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.medicineForm = this.fb.group({
      medicineName: ['', Validators.required],
      batchNumber: ['', Validators.required],
      manufacturingDate: ['', Validators.required],
      expiryDate: ['', Validators.required],
      stockCount: ['', [Validators.required, Validators.min(0)]],
      price: ['', [Validators.required, Validators.min(0)]],
      discount: ['', [Validators.min(0)]],
      supplier: ['', Validators.required],
      category: ['', Validators.required],
      description: [''],
      packetsPerBox: ['', [Validators.required, Validators.min(0)]],
      tabletsPerPacket: ['', [Validators.required, Validators.min(0)]]
    });

    if (this.data) {
      this.isEditMode = true;
      const formattedData = {
        ...this.data,
        manufacturingDate: this.formatDate(this.data.manufacturingDate),
        expiryDate: this.formatDate(this.data.expiryDate),
        packetsPerBox: this.data.packetsPerBox || 0,
        tabletsPerPacket: this.data.tabletsPerPacket || 0
      };
      this.medicineForm.patchValue(formattedData);
      this.medicineForm.get('batchNumber')?.disable();
    }
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0];
  }

  isInvalid(controlName: string): boolean {
    const control = this.medicineForm.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  submitForm(): void {
    if (this.medicineForm.valid) {
      const payload = this.isEditMode
        ? { ...this.medicineForm.getRawValue(), stockid: this.data.stockid }
        : this.medicineForm.value;

      const url = this.isEditMode
        ? `http://localhost:8080/medical/${this.data.stockid}`
        : `http://localhost:8080/medical/medicineStock`;

      const request = this.isEditMode
        ? this.http.put(url, payload)
        : this.http.post(url, payload);

      request.subscribe({
        next: (response) => {
          console.log('Saved:', response);
          this.dialogRef.close(true);
        },
        error: (error) => {
          console.error('Error:', error);
          alert('Failed to save medicine');
        }
      });
    } else {
      this.medicineForm.markAllAsTouched();
    }
  }
}
