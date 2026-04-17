import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-consultation',
  templateUrl: './addbill.component.html',
  styleUrls: ['./addbill.component.scss']
})
export class AddbillComponent implements OnInit {
  billingForm!: FormGroup;
  filteredMedicines: any[][] = [];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private dialogRef: MatDialogRef<AddbillComponent>
  ) {}

  ngOnInit(): void {
    this.billingForm = this.fb.group({
      customerName: ['', Validators.required],
      phone: ['', Validators.required],
      gst: [0],
      items: this.fb.array([])
    });

    this.addItem();
    this.billingForm.valueChanges.subscribe(() => this.calculateTotal());
  }

  get items(): FormArray {
    return this.billingForm.get('items') as FormArray;
  }

  createItem(): FormGroup {
    return this.fb.group({
      medicine: ['', Validators.required],
      unitType: ['units'],
      quantity: [1, [Validators.required, Validators.min(1)]],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      basePrice: [0], // Store the original box price
      discount: [0],
      maxStock: [0],
      stockCount: [0],
      packetsCount: [0],
      tabletsCount: [0],
      packetsPerBox: [0],
      tabletsPerPacket: [0]
    });
  }

  addItem(): void {
    const index = this.items.length;
    const itemGroup = this.createItem();
    this.items.push(itemGroup);
    this.filteredMedicines.push([]);

    itemGroup.get('medicine')?.valueChanges.subscribe((value: string) => {
      if (value && typeof value === 'string') {
        const url = `http://localhost:8080/medical/searchMedicines?query=${encodeURIComponent(value)}`;
        this.http.get<any[]>(url)
          .subscribe({
            next: (data) => this.filteredMedicines[index] = data,
            error: () => this.filteredMedicines[index] = []
          });
      }
    });

    itemGroup.get('unitType')?.valueChanges.subscribe(() => {
      this.updateMaxStock(index);
      this.updateUnitPrice(index);
    });

    itemGroup.get('quantity')?.valueChanges.subscribe((qty: number) => {
      const item = this.items.at(index);
      const unitType = item.get('unitType')?.value;
      const maxStock = item.get('maxStock')?.value;
      const qtyCtrl = item.get('quantity');

      if (unitType === 'units' && maxStock && qty > maxStock) {
        qtyCtrl?.setErrors({ exceedsStock: true });
      } else {
        if (qtyCtrl?.hasError('exceedsStock')) {
          qtyCtrl.setErrors(null);
        }
      }
    });
  }

  removeItem(index: number): void {
    this.items.removeAt(index);
    this.filteredMedicines.splice(index, 1);
    this.calculateTotal();
  }

  onMedicineSelected(selectedMedicineName: string, index: number): void {
    const url = `http://localhost:8080/medical/medicineDetails?name=${encodeURIComponent(selectedMedicineName)}`;
    this.http.get<any>(url)
      .subscribe({
        next: (medicine) => {
          const itemGroup = this.items.at(index);
          const price = parseFloat(medicine.price) || 0;

          itemGroup.patchValue({
            unitPrice: price,
            basePrice: price, // Store original box price
            discount: parseFloat(medicine.discount) || 0,
            unitType: 'units',
            stockCount: parseInt(medicine.stockCount) || 0,
            packetsCount: medicine.packetsCount ?? 0,
            tabletsCount: medicine.tabletsCount ?? 0,
            packetsPerBox: parseInt(medicine.packetsPerBox) || 1,
            tabletsPerPacket: parseInt(medicine.tabletsPerPacket) || 1
          });

          this.updateMaxStock(index);
          this.updateUnitPrice(index);
        },
        error: (err) => console.error('Error fetching medicine details:', err),
      });
  }

  updateMaxStock(index: number): void {
    const item = this.items.at(index);
    const unitType = item.get('unitType')?.value;
    let maxStock = 0;

    switch (unitType) {
      case 'units':
        maxStock = item.get('stockCount')?.value || 0;
        break;
      case 'packets':
        maxStock = item.get('packetsCount')?.value || 0;
        break;
      case 'tablets':
        maxStock = item.get('tabletsCount')?.value || 0;
        break;
    }

    item.get('maxStock')?.setValue(maxStock);
  }

  updateUnitPrice(index: number): void {
    const item = this.items.at(index);
    const basePrice = parseFloat(item.get('basePrice')?.value || 0); // Use base price
    const unitType = item.get('unitType')?.value;
    const packetsPerBox = item.get('packetsPerBox')?.value || 1;
    const tabletsPerPacket = item.get('tabletsPerPacket')?.value || 1;

    let updatedPrice = basePrice;

    if (unitType === 'packets') {
      updatedPrice = basePrice / packetsPerBox;
    } else if (unitType === 'tablets') {
      updatedPrice = basePrice / (packetsPerBox * tabletsPerPacket);
    }

    item.get('unitPrice')?.setValue(parseFloat(updatedPrice.toFixed(2)), { emitEvent: false });
  }

  calculateTotal(): number {
    const items = this.items.value;
    const gst = this.billingForm.get('gst')?.value || 0;
    let subtotal = 0, discountAmount = 0;

    for (const item of items) {
      const itemTotal = item.unitPrice * item.quantity;
      const itemDiscount = (itemTotal * item.discount) / 100;
      subtotal += itemTotal;
      discountAmount += itemDiscount;
    }

    return (subtotal - discountAmount) + ((subtotal - discountAmount) * gst) / 100;
  }

  get generatedTotal(): number {
    return this.calculateTotal();
  }

  get totalDiscount(): number {
    return this.items.value.reduce((total: number, item: any) => {
      const itemTotal = item.quantity * item.unitPrice;
      return total + (itemTotal * item.discount) / 100;
    }, 0);
  }

  submitBill(): void {
    if (this.billingForm.invalid) return;

    const formValue = this.billingForm.value;
    const total = this.calculateTotal();

    const customerData = {
      customerName: formValue.customerName,
      phoneNumber: formValue.phone,
      items: JSON.stringify(formValue.items),
      billAmount: total,
      discount: this.totalDiscount
    };

    const stockUpdateItems = formValue.items.map((item: any) => ({
      medicineName: item.medicine,
      stockCount: item.quantity.toString(),
      unitType: item.unitType
    }));

    this.http.post('http://localhost:8080/bill/addCustomer', customerData).subscribe({
      next: () => {
        this.http.post<{ message: string }>('http://localhost:8080/medical/processBill', stockUpdateItems).subscribe({
          next: () => {
            this.billingForm.reset();
            this.items.clear();
            this.addItem();
            this.dialogRef.close();
          },
          error: (err) => {
            alert(err?.error?.error || 'Stock update failed');
          }
        });
      },
      error: (err) => {
        console.error('Error submitting bill:', err);
      }
    });
  }

  cancelBill(): void {
    this.billingForm.reset();
    this.items.clear();
    this.addItem();
    this.dialogRef.close();
  }
}
