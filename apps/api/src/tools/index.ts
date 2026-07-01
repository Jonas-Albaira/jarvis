import { toolRegistry } from './registry'
import { CalculatorTool } from './calculator'
import { WeatherTool } from './weather'

export function registerAllTools(): void {
  toolRegistry.registerAll([
    new CalculatorTool(),
    new WeatherTool(),
    // Future tools added here:
    // new WebSearchTool(),
    // new NotesTool(),
    // new CalendarTool(),
    // new GitHubTool(),
  ])
}

export { toolRegistry }
