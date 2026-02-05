import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FieldDialogComponent } from './components/field-dialog/field-dialog.component';
import { FieldConfig, FinalSubactivityJSON, Subactivity } from '../types';
import { SubactivityDialogComponent } from './components/subactivity-dialog/subactivity-dialog.component';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FieldDialogComponent, SubactivityDialogComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  subactivities = signal<Subactivity[]>([]);

  // Dialog States
  subDialogState = { isOpen: false, data: null as any };
  fieldDialogState = { isOpen: false, type: null as 'TEXT_INPUT' | 'DATE_TIME' | null, data: null as any, context: null as any };

  // --- SUBACTIVITY LOGIC ---

  openNewSubDialog() {
    this.subDialogState = { isOpen: true, data: null };
  }

  editSubactivity(sub: Subactivity) {
    this.subDialogState = { isOpen: true, data: sub }; // Pass existing data
  }

  onSubactivitySaved(data: any) {
    // If editing existing
    if (this.subDialogState.data) {
      const existingId = this.subDialogState.data.id;
      this.subactivities.update(subs => subs.map(s => s.id === existingId ? { ...s, ...data } : s));
    } else {
      // Creating new
      this.subactivities.update(subs => [
        ...subs,
        {
          id: Date.now(),
          ...data,
          sequence: subs.length + 1,
          rows: [] // Start with empty rows
        }
      ]);
    }
    this.closeSubDialog();
  }

  closeSubDialog() { this.subDialogState = { isOpen: false, data: null }; }

  // --- ROW LOGIC ---

  addNewRowToSubactivity(subId: number) {
    this.subactivities.update(subs => subs.map(s => {
      if (s.id === subId) {
        return {
          ...s,
          rows: [
            ...s.rows,
            { id: Date.now(), columns: [null, null], uiState: { activeSlot: null } }
          ]
        };
      }
      return s;
    }));
  }

  deleteRow(subId: number, rowId: number) {
    this.subactivities.update(subs => subs.map(s => {
      if (s.id === subId) {
        return { ...s, rows: s.rows.filter(r => r.id !== rowId) };
      }
      return s;
    }));
  }

  // --- FIELD LOGIC ---

  startSelect(subId: number, rowId: number, colIdx: number) {
    this.updateRowState(subId, rowId, colIdx);
  }

  cancelSelect(subId: number, rowId: number) {
    this.updateRowState(subId, rowId, null);
  }

  selectType(subId: number, rowId: number, colIdx: number, type: 'TEXT_INPUT'|'DATE_TIME') {
    // Open Dialog directly
    this.fieldDialogState = {
      isOpen: true,
      type: type,
      data: null, // No initial data -> New Field
      context: { subId, rowId, colIdx }
    };
    this.updateRowState(subId, rowId, null); // Close menu
  }

  editField(subId: number, rowId: number, colIdx: number, field: FieldConfig) {
    this.fieldDialogState = {
      isOpen: true,
      type: field.type as any,
      data: field, // Pass existing data -> Edit Mode
      context: { subId, rowId, colIdx }
    };
  }

  onFieldSaved(fieldData: any) {
    const { subId, rowId, colIdx } = this.fieldDialogState.context;
    
    this.subactivities.update(subs => subs.map(s => {
      if (s.id === subId) {
        const updatedRows = s.rows.map(r => {
          if (r.id === rowId) {
            const newCols = [...r.columns];
            newCols[colIdx] = fieldData;
            return { ...r, columns: newCols };
          }
          return r;
        });
        return { ...s, rows: updatedRows };
      }
      return s;
    }));

    this.closeFieldDialog();
  }

  removeField(subId: number, rowId: number, colIdx: number) {
    this.subactivities.update(subs => subs.map(s => {
      if (s.id === subId) {
        const updatedRows = s.rows.map(r => {
          if (r.id === rowId) {
            const newCols = [...r.columns];
            newCols[colIdx] = null;
            return { ...r, columns: newCols };
          }
          return r;
        });
        return { ...s, rows: updatedRows };
      }
      return s;
    }));
  }

  closeFieldDialog() {
    this.fieldDialogState = { isOpen: false, type: null, data: null, context: null };
  }

  private updateRowState(subId: number, rowId: number, state: number | null) {
    this.subactivities.update(subs => subs.map(s => {
      if (s.id === subId) {
        return {
          ...s,
          rows: s.rows.map(r => r.id === rowId ? { ...r, uiState: { activeSlot: state } } : r)
        };
      }
      return s;
    }));
  }

  // --- JSON GENERATION ---

  get jsonOutput() {
    return () => {
      const output = {
        checklistId: "_gen_id",
        key: "PRE_ARRIVAL", // Hardcoded per requirement example
        sequence: 1,
        canSkip: true,
        checklistName: "Pre-Arrival",
        validationScript: null,
        subactivities: this.subactivities().map(sub => this.transformToJSON(sub)),
        status: true
      };
      return JSON.stringify(output, null, 2);
    };
  }

  transformToJSON(sub: Subactivity): FinalSubactivityJSON {
    // 1. Collect all valid fields from all rows
    const allFields: FieldConfig[] = [];
    sub.rows.forEach(row => {
      row.columns.forEach(col => {
        if (col) allFields.push(col);
      });
    });

    // 2. Determine View Type
    let view: any = null;
    
    if (allFields.length > 1) {
      // Multiple fields -> COLUMN View containing all children
      view = {
        type: "COLUMN",
        children: allFields,
        verticalSpacing: 12
      };
    } else if (allFields.length === 1) {
      // Single field -> Direct View
      view = allFields[0];
    }
    // If 0 fields, view remains null (or handle as needed)

    return {
      name: sub.name,
      subactivityKey: sub.subactivityKey,
      sequence: sub.sequence,
      canSkip: sub.canSkip,
      view: view
    };
  }
}
