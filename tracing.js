const { trace, context, SpanStatusCode } = require('@opentelemetry/api');
const { NodeTracerProvider, SimpleSpanProcessor, ConsoleSpanExporter } = require('@opentelemetry/sdk-trace-node');

// ── Step 1: Set up the SDK (replaces the Proxy with a real provider) ──────────
const provider = new NodeTracerProvider({
  spanProcessors: [new SimpleSpanProcessor(new ConsoleSpanExporter())]
});
provider.register(); // calls trace.setGlobalTracerProvider(provider) internally

// ── Step 2: Get a tracer (this is what your library/app code does) ────────────
const tracer = trace.getTracer('my-service', '1.0.0');

// ── Step 3: Create a root span ────────────────────────────────────────────────
const rootSpan = tracer.startSpan('http.request');

rootSpan.setAttribute('http.method', 'GET');
rootSpan.setAttribute('http.url', '/api/users');
rootSpan.addEvent('request.started');

// ── Step 4: Create a child span inside the root span ─────────────────────────
const ctx = trace.setSpan(context.active(), rootSpan);

context.with(ctx, () => {
  const childSpan = tracer.startSpan('db.query');

  childSpan.setAttribute('db.system', 'postgresql');
  childSpan.setAttribute('db.statement', 'SELECT * FROM users');

  // simulate work
  childSpan.addEvent('query.executed');
  childSpan.setStatus({ code: SpanStatusCode.OK });
  childSpan.end(); // ← always end spans
});

// ── Step 5: End the root span ─────────────────────────────────────────────────
rootSpan.setStatus({ code: SpanStatusCode.OK });
rootSpan.end();

console.log('\n✓ Done. Above is what a real span looks like when exported.\n');
