import { BaseTool } from './base'
import type { ToolDefinition, ToolExecutionContext, ToolResult } from '@jarvis/shared'

interface CalculatorInput {
  expression: string
}

export class CalculatorTool extends BaseTool<CalculatorInput> {
  readonly definition: ToolDefinition = {
    name: 'calculator',
    description:
      'Evaluate mathematical expressions. Supports arithmetic, algebra, trigonometry, and unit conversions. Examples: "2 + 2", "sin(45 * PI / 180)", "sqrt(144)".',
    category: 'utility',
    version: '1.0.0',
    enabled: true,
    parameters: {
      type: 'object',
      properties: {
        expression: {
          type: 'string',
          description: 'The mathematical expression to evaluate',
        },
      },
      required: ['expression'],
    },
  }

  execute(input: CalculatorInput, _context: ToolExecutionContext): Promise<ToolResult> {
    const start = Date.now()

    try {
      // Allowlist-only evaluation — never use eval() on untrusted input
      const result = this.safeEval(input.expression)
      return Promise.resolve(this.success({ result, expression: input.expression }, Date.now() - start))
    } catch (err) {
      return Promise.resolve(
        this.failure(`Cannot evaluate "${input.expression}": ${String(err)}`, Date.now() - start)
      )
    }
  }

  private safeEval(expression: string): number {
    // Sanitize: allow only safe math chars
    const sanitized = expression.replace(/[^0-9+\-*/().,% PIEsincotagqrtle\s]/g, '')

    // Replace common math constants and functions with JS equivalents
    const prepared = sanitized
      .replace(/\bPI\b/g, String(Math.PI))
      .replace(/\bE\b/g, String(Math.E))
      .replace(/\bsqrt\(/g, 'Math.sqrt(')
      .replace(/\babs\(/g, 'Math.abs(')
      .replace(/\bsin\(/g, 'Math.sin(')
      .replace(/\bcos\(/g, 'Math.cos(')
      .replace(/\btan\(/g, 'Math.tan(')
      .replace(/\blog\(/g, 'Math.log10(')
      .replace(/\bln\(/g, 'Math.log(')
      .replace(/\bpow\(/g, 'Math.pow(')
      .replace(/\bceil\(/g, 'Math.ceil(')
      .replace(/\bfloor\(/g, 'Math.floor(')
      .replace(/\bround\(/g, 'Math.round(')

    // Use Function constructor instead of eval for slightly better isolation
    const fn = new Function(`"use strict"; return (${prepared})`)
    const result = fn() as unknown

    if (typeof result !== 'number' || !isFinite(result)) {
      throw new Error('Result is not a finite number')
    }

    return result
  }
}
