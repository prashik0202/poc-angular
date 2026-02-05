// --- View/Field Types ---
export type ViewType = 'TEXT_INPUT' | 'DATE_TIME' | 'COLUMN';

export interface BaseView {
  key?: string;
  type: ViewType;
  label?: string;
  placeholder?: string;
  readonly: boolean;
  mandatory: boolean;
}

export interface TextInputView extends BaseView {
  type: 'TEXT_INPUT';
  validationRegex: string | null;
  minLines: number | null;
  maxLines: number | null;
  prepopulatedText: string | null;
  errorMessage: string | null;
}

export interface DateTimeView extends BaseView {
  type: 'DATE_TIME';
  allowTimeSelection: boolean;
  allowDateSelection: boolean;
  minDate: any | null;
  maxDate: any | null;
  defaultDate: any | null;
  prepopulatedDate: any | null;
}

export interface ColumnView {
  type: 'COLUMN';
  verticalSpacing: number;
  children: (TextInputView | DateTimeView)[];
}

export type FieldConfig = TextInputView | DateTimeView;

// --- UI State Models ---

export interface Row {
  id: number;
  columns: (FieldConfig | null)[]; 
  uiState: { activeSlot: number | null; };
}

export interface Subactivity {
  id: number;
  name: string;
  subactivityKey: string;
  sequence: number; // Base sequence
  canSkip: boolean;
  rows: Row[];
}

// --- JSON Output Model ---
export interface FinalSubactivityJSON {
  name: string;
  subactivityKey: string;
  sequence: number;
  canSkip: boolean;
  view: FieldConfig | ColumnView;
}