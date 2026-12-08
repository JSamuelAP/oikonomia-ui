import { afterNextRender, Component, DestroyRef, effect, ElementRef, inject, input, viewChild } from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  ChartData,
  Chart as ChartJs,
  ChartOptions,
  ChartType,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';

ChartJs.register(
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
);

@Component({
  selector: 'app-chart',
  template: '<canvas #canvas></canvas>',
  host: { class: 'relative block' },
})
export class Chart {
  readonly type = input.required<ChartType>();
  readonly data = input.required<ChartData>();
  readonly options = input<ChartOptions>({});

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: ChartJs;

  constructor() {
    afterNextRender(() => {
      ChartJs.defaults.font.family = getComputedStyle(document.body).fontFamily;
      this.chart = new ChartJs(this.canvas().nativeElement, {
        type: this.type(),
        data: this.data(),
        options: this.options(),
      });
    });

    effect(() => {
      const data = this.data();
      const options = this.options();
      if (!this.chart) return;
      this.chart.data = data;
      this.chart.options = options;
      this.chart.update();
    });

    inject(DestroyRef).onDestroy(() => this.chart?.destroy());
  }
}

// shortcut: colors are read when called, recompute if the app gets a runtime theme switch.
export function themeColor(name: string): string {
  const probe = document.createElement('span');
  probe.style.color = `var(${name})`;
  document.body.append(probe);
  // The browser resolves light-dark() and nested var(), which the canvas does not accept raw.
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}
