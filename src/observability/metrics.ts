import { Registry, Counter, Histogram, Gauge } from 'prom-client';
import { config } from '../utils/config';

export interface MetricsCollector {
  counter: (name: string) => Counter<string>;
  histogram: (name: string, value: number, labels?: Record<string, string | number>) => void;
  gauge: (name: string) => Gauge<string>;
}

class PrometheusMetricsCollector implements MetricsCollector {
  private registry: Registry;
  private counters: Map<string, Counter<string>> = new Map();
  private histograms: Map<string, Histogram<string>> = new Map();
  private gauges: Map<string, Gauge<string>> = new Map();

  constructor() {
    this.registry = new Registry();
  }

  counter(name: string): Counter<string> {
    if (!this.counters.has(name)) {
      const counter = new Counter({
        name,
        help: `Counter metric: ${name}`,
        registers: [this.registry],
      });
      this.counters.set(name, counter);
    }
    return this.counters.get(name)!;
  }

  histogram(name: string, value: number, labels?: Record<string, string | number>): void {
    if (!this.histograms.has(name)) {
      const histogram = new Histogram({
        name,
        help: `Histogram metric: ${name}`,
        buckets: [0.1, 0.5, 1, 5, 10, 50, 100, 500, 1000],
        registers: [this.registry],
        labelNames: labels ? Object.keys(labels) : [],
      });
      this.histograms.set(name, histogram);
    }
    const histogram = this.histograms.get(name)!;
    if (labels) {
      histogram.observe(labels, value);
    } else {
      histogram.observe(value);
    }
  }

  gauge(name: string): Gauge<string> {
    if (!this.gauges.has(name)) {
      const gauge = new Gauge({
        name,
        help: `Gauge metric: ${name}`,
        registers: [this.registry],
      });
      this.gauges.set(name, gauge);
    }
    return this.gauges.get(name)!;
  }

  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }
}

let metricsInstance: PrometheusMetricsCollector | null = null;

export function getMetrics(): MetricsCollector {
  if (!metricsInstance) {
    metricsInstance = new PrometheusMetricsCollector();
  }
  return metricsInstance;
}

