import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-subactivity-dialog',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './subactivity-dialog.component.html',
  styleUrl: './subactivity-dialog.component.css'
})
export class SubactivityDialogComponent {
  @Input() initialData: any = null; // Passed when editing
  @Output() save = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();
  
  form!: FormGroup;
  isEditMode = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.isEditMode = !!this.initialData;
    this.form = this.fb.group({
      name: [this.initialData?.name || '', Validators.required],
      subactivityKey: [this.initialData?.subactivityKey || '', [Validators.required, Validators.pattern(/^[A-Z_]+$/)]],
      canSkip: [this.initialData?.canSkip ?? true]
    });
  }

  submit() {
    if (this.form.valid) {
      this.save.emit(this.form.value);
    }
  }
}
