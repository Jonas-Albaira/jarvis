import type {
  ToolDefinition,
  ToolExecutionContext,
  ToolResult,
  OpenAIToolDefinition,
} from '@jarvis/shared'

// Every tool extends this abstract class. The tool registry discovers
// and registers them automatically at startup.
export abstract class BaseTool<TInput = Record<string, unknown>> {
  abstract readonly definition: ToolDefinition

  abstract execute(
    input: TInput,
    context: ToolExecutionContext
  ): Promise<ToolResult>

  // Returns the OpenAI function calling schema for this tool
  toOpenAITool(): OpenAIToolDefinition {
    return {
      type: 'function',
      function: {
        name: this.definition.name,
        description: this.definition.description,
        parameters: this.definition.parameters,
      },
    }
  }

  protected time<T>(fn: () => Promise<T>): Promise<{ result: T; ms: number }> {
    const start = Date.now()
    return fn().then((result) => ({ result, ms: Date.now() - start }))
  }

  protected success<T>(data: T, executionTime: number): ToolResult<T> {
    return { success: true, data, executionTime }
  }

  protected failure(error: string, executionTime: number): ToolResult {
    return { success: false, error, executionTime }
  }
}
