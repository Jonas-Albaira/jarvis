import type { OpenAIToolDefinition, ToolExecutionContext, ToolResult } from '@jarvis/shared'
import type { BaseTool } from './base'
import { logger } from '../utils/logger'

// Singleton registry — all tools register here at startup.
// The chat handler queries this to build the OpenAI tool list and dispatch calls.
class ToolRegistry {
  private readonly tools = new Map<string, BaseTool>()

  register(tool: BaseTool): void {
    if (!tool.definition.enabled) {
      logger.debug({ tool: tool.definition.name }, 'Tool disabled, skipping registration')
      return
    }

    this.tools.set(tool.definition.name, tool)
    logger.debug({ tool: tool.definition.name }, 'Tool registered')
  }

  registerAll(tools: BaseTool[]): void {
    tools.forEach((t) => this.register(t))
    logger.info({ count: this.tools.size }, 'Tool registry initialized')
  }

  get(name: string): BaseTool | undefined {
    return this.tools.get(name)
  }

  getAll(): BaseTool[] {
    return Array.from(this.tools.values())
  }

  getOpenAITools(): OpenAIToolDefinition[] {
    return this.getAll().map((t) => t.toOpenAITool())
  }

  async execute(
    name: string,
    input: Record<string, unknown>,
    context: ToolExecutionContext
  ): Promise<ToolResult> {
    const tool = this.get(name)

    if (!tool) {
      return { success: false, error: `Unknown tool: ${name}`, executionTime: 0 }
    }

    logger.info({ tool: name, input }, 'Executing tool')
    const start = Date.now()

    try {
      const result = await tool.execute(input, context)
      logger.info({ tool: name, success: result.success, ms: result.executionTime }, 'Tool complete')
      return result
    } catch (err) {
      const ms = Date.now() - start
      logger.error({ err, tool: name }, 'Tool execution failed')
      return { success: false, error: String(err), executionTime: ms }
    }
  }
}

export const toolRegistry = new ToolRegistry()
