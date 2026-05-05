import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormArray } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'dynamic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div style="display: grid; grid-template-columns: 7fr 3fr; gap: 30px;">
      <!-- Form -->
      <div
        style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);"
      >
        <h2>Step {{ currentStep() + 1 }} / {{ steps.length }}</h2>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          @for (field of currentStepFields(); track field.name) {
            @if (shouldShowField(field)) {
              <div style="margin-bottom: 25px;">
                <label style="display: block; margin-bottom: 8px; font-weight: 600;">
                  {{ field.label }}
                  @if (field.required) {
                    <span style="color: red;">*</span>
                  }
                </label>

                @if (
                  field.type === 'text' ||
                  field.type === 'email' ||
                  field.type === 'number' ||
                  field.type === 'date'
                ) {
                  <input
                    [formControlName]="field.name"
                    [type]="field.type"
                    style="width:100%; padding:14px; border:1px solid #ccc; border-radius:8px;"
                  />
                }

                @if (field.type === 'select') {
                  <select
                    [formControlName]="field.name"
                    style="width:100%; padding:14px; border:1px solid #ccc; border-radius:8px;"
                  >
                    <option value="">-- Select --</option>
                    @for (opt of field.options; track opt.value) {
                      <option [value]="opt.value">{{ opt.label }}</option>
                    }
                  </select>
                }

                @if (field.type === 'textarea') {
                  <textarea
                    [formControlName]="field.name"
                    rows="3"
                    style="width:100%; padding:14px; border:1px solid #ccc; border-radius:8px;"
                  ></textarea>
                }
              </div>
            }
          }

          <!-- Dynamic Beneficiaries Array -->
          @if (currentStep() === 2) {
            <h3>Beneficiaries</h3>
            <div formArrayName="beneficiaries">
              @for (beneficiary of beneficiaries.controls; track beneficiary; let i = $index) {
                <div
                  [formGroupName]="i"
                  style="border:1px solid #ddd; padding:15px; margin-bottom:15px; border-radius:8px;"
                >
                  <input
                    formControlName="name"
                    placeholder="Beneficiary Name"
                    style="margin-right:10px;"
                  />
                  <input
                    formControlName="relationship"
                    placeholder="Relationship"
                    style="margin-right:10px;"
                  />
                  <button type="button" (click)="removeBeneficiary(i)" style="color:red;">
                    Remove
                  </button>
                </div>
              }
            </div>
            <button type="button" (click)="addBeneficiary()" style="margin-bottom:20px;">
              + Add Beneficiary
            </button>
          }

          <div style="display:flex; gap:15px; margin-top:30px;">
            <button
              type="button"
              (click)="prevStep()"
              [disabled]="currentStep() === 0"
              style="flex:1; padding:14px;"
            >
              Previous
            </button>
            <button
              type="button"
              (click)="nextStep()"
              *ngIf="currentStep() < steps.length - 1"
              style="flex:1; padding:14px; background:#2196f3; color:white;"
            >
              Next
            </button>
            <button
              type="submit"
              *ngIf="currentStep() === steps.length - 1"
              style="flex:1; padding:14px; background:#4caf50; color:white;"
            >
              Submit Application
            </button>
          </div>
        </form>
      </div>

      <!-- Live Preview -->
      <div
        style="background:#f8f9fa; padding:25px; border-radius:12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);"
      >
        <h3>Live Data Preview</h3>
        <pre
          style="background:white; padding:15px; border-radius:8px; font-size:13px; overflow:auto; height:100%;"
          >{{ formValue() | json }}</pre
        >
      </div>
    </div>
  `,
})
export class DynamicFormComponent {
  form: FormGroup;
  currentStep = signal(0);

  steps = [0, 1, 2]; // 0=Personal, 1=Product, 2=Beneficiaries

  schema = {
    fields: [
      // Step 0
      { step: 0, name: 'fullName', label: 'Full Name', type: 'text', required: true },
      { step: 0, name: 'email', label: 'Email', type: 'email', required: true },
      { step: 0, name: 'mobile', label: 'Mobile', type: 'text', required: true },

      // Step 1
      {
        step: 1,
        name: 'productType',
        label: 'Product Type',
        type: 'select',
        options: [
          { label: 'Term Life', value: 'term-life' },
          { label: 'Annuity', value: 'annuity' },
          { label: 'ULIP', value: 'ulip' },
        ],
        required: true,
      },
      {
        step: 1,
        name: 'sumAssured',
        label: 'Sum Assured (₹)',
        type: 'number',
        required: true,
        condition: { field: 'productType', value: 'term-life' },
      },
    ],
  };

  formValue = signal({});

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      beneficiaries: this.fb.array([]),
    });
    this.buildForm();
    this.form.valueChanges.subscribe((v) => this.formValue.set(v));
  }

  buildForm() {
    const group: any = {};
    this.schema.fields.forEach((field) => {
      group[field.name] = [null, field.required ? Validators.required : []];
    });
    this.form = this.fb.group({ ...group, beneficiaries: this.fb.array([]) });
  }

  get beneficiaries(): FormArray {
    return this.form.get('beneficiaries') as FormArray;
  }

  addBeneficiary() {
    const beneficiaryGroup = this.fb.group({
      name: ['', Validators.required],
      relationship: ['', Validators.required],
    });
    this.beneficiaries.push(beneficiaryGroup);
  }

  removeBeneficiary(index: number) {
    this.beneficiaries.removeAt(index);
  }

  currentStepFields() {
    return this.schema.fields.filter((f) => f.step === this.currentStep());
  }

  shouldShowField(field: any) {
    if (!field.condition) return true;
    const value = this.form.get(field.condition.field)?.value;
    return value === field.condition.value;
  }

  nextStep() {
    if (this.currentStep() < this.steps.length - 1) this.currentStep.update((s) => s + 1);
  }

  prevStep() {
    if (this.currentStep() > 0) this.currentStep.update((s) => s - 1);
  }

  onSubmit() {
    if (this.form.valid) {
      console.log('Final Data:', this.form.value);
      alert(
        '✅ Application Submitted Successfully!\n\nThis is how real config-driven journeys work.',
      );
    } else {
      alert('Please fill all required fields');
    }
  }
}
