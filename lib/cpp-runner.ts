import { execFile } from 'node:child_process';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export interface PlaygroundRunResult {
  passed: boolean;
  logs: string[];
  error: string | null;
  errorLine: number | null;
}

const MAX_USER_CODE_LENGTH = 32000;
const COMPILE_TIMEOUT_MS = 8000;
const RUN_TIMEOUT_MS = 2500;
const MAX_BUFFER_BYTES = 256 * 1024;

const ALLOWED_HEADERS = new Set([
  'iostream',
  'vector',
  'string',
  'queue',
  'stack',
  'algorithm',
  'map',
  'unordered_map',
  'set',
  'unordered_set',
  'climits',
  'cmath',
  'utility',
  'sstream',
  'memory',
  'functional',
  'numeric',
  'iomanip',
  'cstddef',
  'cstdint',
  'deque',
  'list',
  'limits',
]);

const FORBIDDEN_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  { pattern: /#\s*line\b/i, reason: '#line directives are not permitted in playground code.' },
  { pattern: /#\s*pragma\b/i, reason: '#pragma directives are not permitted in playground code.' },
  { pattern: /#\s*embed\b/i, reason: '#embed directives are not permitted in playground code.' },
  { pattern: /\b(system|popen|pclose|fork|vfork|exec[lv][a-z]*|getenv|setenv|putenv)\s*\(/, reason: 'Process/environment calls are blocked in sandbox.' },
  { pattern: /\b(fopen|freopen|fdopen|remove|rename|tmpfile)\s*\(/, reason: 'File I/O functions are blocked in sandbox.' },
  { pattern: /\b(ifstream|ofstream|fstream|filesystem)\b/, reason: 'Filesystem APIs are blocked in sandbox.' },
  { pattern: /\b(__asm__|__asm|asm)\b/, reason: 'Inline assembly is blocked in sandbox.' },
  { pattern: /\b__builtin_/, reason: 'Compiler builtins are blocked in sandbox.' },
];

export function validateCppUserCode(userCode: string): string | null {
  if (typeof userCode !== 'string') {
    return 'Code payload must be a string.';
  }
  if (userCode.trim().length === 0) {
    return 'Editor is empty. Write C++17 code before running.';
  }
  if (userCode.length > MAX_USER_CODE_LENGTH) {
    return `Code exceeds maximum allowed length (${MAX_USER_CODE_LENGTH} characters).`;
  }
  if (userCode.includes('\0')) {
    return 'Null bytes are not permitted in source code.';
  }

  const lines = userCode.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith('#')) {
      const incMatch = /^#\s*include\s*<([a-zA-Z0-9_/.+-]+)>\s*$/.exec(trimmed);
      if (incMatch) {
        if (!ALLOWED_HEADERS.has(incMatch[1])) {
          return `Line ${i + 1}: Header <${incMatch[1]}> is not permitted in the sandbox.`;
        }
      } else if (/^#\s*include\b/.test(trimmed)) {
        return `Line ${i + 1}: Only standard C++ STL <header> includes are permitted.`;
      }
    }
  }

  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.pattern.test(userCode)) {
      return rule.reason;
    }
  }

  return null;
}

const CPP_PRELUDE = `#include <iostream>
#include <vector>
#include <string>
#include <queue>
#include <stack>
#include <algorithm>
#include <map>
#include <unordered_map>
#include <set>
#include <unordered_set>
#include <climits>
#include <cmath>
#include <utility>
#include <sstream>
#include <memory>
#include <functional>
#include <numeric>
#include <iomanip>
#include <cstdlib>

using namespace std;

namespace dsa_harness {
  inline string fmt(const string& v) {
    return "\\"" + v + "\\"";
  }
  inline string fmt(const char* v) {
    return string("\\"") + (v ? v : "") + "\\"";
  }
  inline string fmt(char v) {
    return string("'") + v + "'";
  }
  inline string fmt(bool v) {
    return v ? "true" : "false";
  }
  template <typename T>
  inline string fmt(const T& v) {
    ostringstream oss;
    oss << v;
    return oss.str();
  }
  template <typename T>
  inline string fmt(const vector<T>& vec) {
    string out = "[";
    for (size_t i = 0; i < vec.size(); ++i) {
      if (i > 0) out += ", ";
      out += fmt(vec[i]);
    }
    out += "]";
    return out;
  }

  template <typename T>
  void assertEq(const T& actual, const T& expected, const string& label) {
    if (!(actual == expected)) {
      cerr << "Assertion failed [" << label << "]: expected "
           << fmt(expected) << ", got " << fmt(actual) << "\\n";
      exit(1);
    }
    cout << "PASS: " << label << " == " << fmt(expected) << "\\n";
  }

  inline void assertEq(const string& actual, const char* expected, const string& label) {
    assertEq(actual, string(expected), label);
  }

  inline void assertEq(const char* actual, const string& expected, const string& label) {
    assertEq(string(actual), expected, label);
  }
}

using dsa_harness::assertEq;
`;

function parseCompileError(stderr: string): { message: string; errorLine: number | null } {
  const lines = stderr.split('\n').map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const pgMatch = /^playground\.cpp:(\d+):(?:\d+:)?\s*(?:fatal )?error:\s*(.+)$/.exec(line);
    if (pgMatch) {
      return {
        errorLine: Number(pgMatch[1]),
        message: pgMatch[2],
      };
    }
  }
  for (const line of lines) {
    const anyErr = /^(?:playground|harness)\.cpp:(\d+):(?:\d+:)?\s*(?:fatal )?error:\s*(.+)$/.exec(line);
    if (anyErr) {
      return {
        errorLine: null,
        message: anyErr[2],
      };
    }
  }
  const summary = lines.slice(0, 3).join(' | ') || 'C++ compilation failed.';
  return { errorLine: null, message: summary };
}

export async function runCppPlayground(
  userCode: string,
  testHarness: string
): Promise<PlaygroundRunResult> {
  const validationError = validateCppUserCode(userCode);
  if (validationError) {
    return {
      passed: false,
      logs: [],
      error: validationError,
      errorLine: null,
    };
  }

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dsa-cpp-'));
  const srcPath = path.join(tempDir, 'main.cpp');
  const binPath = path.join(tempDir, 'playground_bin');

  const source = `${CPP_PRELUDE}\n#line 1 "playground.cpp"\n${userCode}\n#line 1 "harness.cpp"\nint main() {\n${testHarness}\n  return 0;\n}\n`;

  try {
    await fs.writeFile(srcPath, source, 'utf8');

    try {
      await execFileAsync(
        '/usr/bin/g++',
        ['-std=c++17', '-O1', '-Wall', '-Wextra', '-o', binPath, srcPath],
        {
          cwd: tempDir,
          timeout: COMPILE_TIMEOUT_MS,
          maxBuffer: MAX_BUFFER_BYTES,
        }
      );
    } catch (compileErr: unknown) {
      const errObj = compileErr as { stderr?: string; message?: string; killed?: boolean };
      if (errObj.killed) {
        return {
          passed: false,
          logs: [],
          error: 'Compilation timed out.',
          errorLine: null,
        };
      }
      const parsed = parseCompileError(errObj.stderr || errObj.message || '');
      return {
        passed: false,
        logs: [],
        error: parsed.message,
        errorLine: parsed.errorLine,
      };
    }

    try {
      const { stdout, stderr } = await execFileAsync(binPath, [], {
        cwd: tempDir,
        timeout: RUN_TIMEOUT_MS,
        maxBuffer: MAX_BUFFER_BYTES,
      });

      const logs = stdout
        .split('\n')
        .map((line) => line.trimEnd())
        .filter((line) => line.length > 0);
      if (stderr && stderr.trim().length > 0) {
        for (const errLine of stderr.split('\n').filter(Boolean)) {
          logs.push(`STDERR: ${errLine}`);
        }
      }
      return {
        passed: true,
        logs,
        error: null,
        errorLine: null,
      };
    } catch (runErr: unknown) {
      const errObj = runErr as {
        stdout?: string;
        stderr?: string;
        message?: string;
        killed?: boolean;
        signal?: string;
      };
      const logs = (errObj.stdout || '')
        .split('\n')
        .map((line) => line.trimEnd())
        .filter((line) => line.length > 0);

      if (errObj.killed || errObj.signal === 'SIGTERM') {
        return {
          passed: false,
          logs,
          error: 'Execution timed out (possible infinite loop).',
          errorLine: null,
        };
      }

      const stderrMsg = (errObj.stderr || '').trim();
      return {
        passed: false,
        logs,
        error: stderrMsg || errObj.message || 'Runtime execution failed.',
        errorLine: null,
      };
    }
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}
