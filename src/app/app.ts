import { Component } from '@angular/core';
import { DynamicFormComponent } from './dynamic-form.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [DynamicFormComponent],
  template: `
    <div
      style="max-width: 1200px; margin: 30px auto; padding: 20px; font-family: system-ui, sans-serif;"
    >
      <h1>🚀 Config-Driven Dynamic UI Engine (Production Grade)</h1>
      <p style="color: #555;">
        Multi-step, conditional, array fields — used in real insurance journeys
      </p>
      <dynamic-form />
    </div>
  `,
})
export class App {}
