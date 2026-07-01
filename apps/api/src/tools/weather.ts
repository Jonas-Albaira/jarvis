import { BaseTool } from './base'
import type { ToolDefinition, ToolExecutionContext, ToolResult } from '@jarvis/shared'
import { env } from '../config/env'

interface WeatherInput {
  location: string
  unit?: 'celsius' | 'fahrenheit'
}

interface WeatherData {
  location: string
  temperature: number
  feelsLike: number
  humidity: number
  condition: string
  description: string
  windSpeed: number
  unit: string
}

export class WeatherTool extends BaseTool<WeatherInput> {
  readonly definition: ToolDefinition = {
    name: 'get_weather',
    description: 'Get current weather conditions for any city or location worldwide.',
    category: 'data',
    version: '1.0.0',
    enabled: Boolean(env.OPENWEATHER_API_KEY),
    parameters: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'City name and optional country code, e.g. "Toronto, CA"',
        },
        unit: {
          type: 'string',
          enum: ['celsius', 'fahrenheit'],
          description: 'Temperature unit (defaults to celsius)',
        },
      },
      required: ['location'],
    },
  }

  async execute(input: WeatherInput, _context: ToolExecutionContext): Promise<ToolResult<WeatherData>> {
    const start = Date.now()
    const units = input.unit === 'fahrenheit' ? 'imperial' : 'metric'
    const unitSymbol = units === 'metric' ? '°C' : '°F'

    try {
      const url = new URL('https://api.openweathermap.org/data/2.5/weather')
      url.searchParams.set('q', input.location)
      url.searchParams.set('appid', env.OPENWEATHER_API_KEY ?? '')
      url.searchParams.set('units', units)

      const response = await fetch(url.toString())

      if (!response.ok) {
        throw new Error(`Weather API error: ${response.statusText}`)
      }

      const data = await response.json() as {
        name: string
        main: { temp: number; feels_like: number; humidity: number }
        weather: Array<{ main: string; description: string }>
        wind: { speed: number }
      }

      return this.success(
        {
          location: data.name,
          temperature: Math.round(data.main.temp),
          feelsLike: Math.round(data.main.feels_like),
          humidity: data.main.humidity,
          condition: data.weather[0].main,
          description: data.weather[0].description,
          windSpeed: Math.round(data.wind.speed),
          unit: unitSymbol,
        },
        Date.now() - start
      )
    } catch (err) {
      return this.failure(String(err), Date.now() - start)
    }
  }
}
