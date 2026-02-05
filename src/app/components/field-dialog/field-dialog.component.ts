import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-field-dialog',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './field-dialog.component.html',
  styleUrl: './field-dialog.component.css'
})
export class FieldDialogComponent implements OnInit {
@Input() type!: 'TEXT_INPUT' | 'DATE_TIME';
  @Input() initialData: any;
  @Output() save = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  form!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    // Base Controls
    const controls: any = {
      key: [this.initialData?.key || '', Validators.required],
      label: [this.initialData?.label || '', Validators.required],
      placeholder: [this.initialData?.placeholder || ''],
      mandatory: [false],
      readonly: [false]
    };

    // Specific Controls
    if (this.type === 'DATE_TIME') {
      controls.allowDateSelection = [true];
      controls.allowTimeSelection = [true];
    } else if (this.type === 'TEXT_INPUT') {
      controls.isTextArea = [false]; // Helper to set min/max lines
    }

    this.form = this.fb.group(controls);
  }

  submit() {
    if (this.form.valid) {
      const val = this.form.value;
      
      // Construct the specific JSON object
      let result: any = {
        key: val.key,
        type: this.type,
        label: val.label,
        placeholder: val.placeholder,
        readonly: val.readonly,
        mandatory: val.mandatory
      };

      if (this.type === 'DATE_TIME') {
        result.allowDateSelection = val.allowDateSelection;
        result.allowTimeSelection = val.allowTimeSelection;
        // Adding nulls for structure compliance
        result.minDate = null;
        result.maxDate = null;
        result.defaultDate = null;
        result.prepopulatedDate = null;
      } else {
        result.validationRegex = null;
        result.minLines = val.isTextArea ? 3 : null;
        result.maxLines = val.isTextArea ? 10 : null;
        result.prepopulatedText = null;
        result.errorMessage = null;
      }

      this.save.emit(result);
    }
  }

  close() { this.cancel.emit(); }

}
