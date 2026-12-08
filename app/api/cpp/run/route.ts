import { NextRequest, NextResponse } from 'next/server';
import { CURRICULUM_MODULES } from '@/lib/curriculum';
import { runCppPlayground } from '@/lib/cpp-runner';

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { passed: false, logs: [], error: 'Invalid JSON request body.', errorLine: null },
      { status: 400 }
    );
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json(
      { passed: false, logs: [], error: 'Request body must be an object.', errorLine: null },
      { status: 400 }
    );
  }

  const { moduleId, userCode } = body as { moduleId?: unknown; userCode?: unknown };

  if (typeof moduleId !== 'string' || typeof userCode !== 'string') {
    return NextResponse.json(
      { passed: false, logs: [], error: 'moduleId and userCode strings are required.', errorLine: null },
      { status: 400 }
    );
  }

  const mod = CURRICULUM_MODULES.find((m) => m.id === moduleId);
  if (!mod) {
    return NextResponse.json(
      { passed: false, logs: [], error: `Unknown module: ${moduleId}`, errorLine: null },
      { status: 404 }
    );
  }

  const result = await runCppPlayground(userCode, mod.playground.testHarness);
  return NextResponse.json(result);
}
