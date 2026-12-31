import { useEffect, useRef } from 'react'
import * as echarts from 'echarts/core'
import { GridComponent, LegendComponent, MarkPointComponent, TooltipComponent } from 'echarts/components'
import { LineChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsCoreOption } from 'echarts/core'
import type { IndicatorSeries } from '../contracts/indicator'
import { formatCompactValue, formatValue } from './formatValue'

echarts.use([GridComponent, LegendComponent, MarkPointComponent, TooltipComponent, LineChart, CanvasRenderer])

// Standalone chart options use the light palette. The mounted chart reads
// the live tokens from farger-og-linje.css, including the dark palette.
const lightColors = {
  background: '#FDFBF7',
  surface: '#FFFDFA',
  text: '#112946',
  muted: '#40566C',
  border: '#E5E0D8',
  latest: '#E97057',
}

type TooltipPoint = {
  axisValue: string
  marker: string
  seriesName: string
  value: number | null
}

type ChartOptions = {
  latestPeriod?: string
  reducedMotion?: boolean
  colors?: typeof lightColors
}

export function buildIndicatorChartOption(series: IndicatorSeries, options: ChartOptions = {}): EChartsCoreOption {
  const colors = options.colors ?? lightColors
  const periods = [...new Set(series.points.map((point) => point.period))]
  const values = new Map(series.points.map((point) => [`${point.region}:${point.period}`, point.value]))

  return {
    animation: !options.reducedMotion,
    animationDuration: options.reducedMotion ? 0 : 420,
    color: [colors.text],
    tooltip: {
      trigger: 'axis',
      triggerOn: 'mousemove|click',
      backgroundColor: colors.text,
      borderWidth: 0,
      textStyle: { color: colors.background, fontFamily: 'Inter, sans-serif' },
      padding: [12, 14],
      formatter: (params: unknown) => {
        const points = params as TooltipPoint[]
        if (points.length === 0) return ''
        return [
          `<strong>${points[0].axisValue}</strong>`,
          ...points.map((point) => `${point.marker} ${point.seriesName}: ${formatValue(point.value, series.unit)}`),
        ].join('<br/>')
      },
    },
    legend: {
      // A key only. Countries are chosen with the buttons, which also control the table.
      selectedMode: false,
      top: 2,
      right: 0,
      itemWidth: 38,
      itemHeight: 6,
      itemGap: 8,
      textStyle: { color: colors.muted, fontFamily: 'Inter, sans-serif', fontSize: 12 },
    },
    grid: { top: 56, right: 30, bottom: 34, left: 70 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: periods,
      axisLine: { lineStyle: { color: colors.border } },
      axisTick: { show: false },
      axisLabel: { color: colors.muted, fontFamily: 'Inter, sans-serif', fontSize: 11, hideOverlap: true },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: colors.border, type: 'dashed' } },
      axisLabel: {
        color: colors.muted,
        fontFamily: 'Inter, sans-serif',
        fontSize: 11,
        formatter: (value: number) => formatCompactValue(value, series.unit),
      },
    },
    series: series.regions.map((region, index) => {
      const data = periods.map((period) => values.get(`${region.code}:${period}`) ?? null)
      const latestValue = options.latestPeriod ? values.get(`${region.code}:${options.latestPeriod}`) : null
      return {
        name: region.name,
        type: 'line',
        data,
        symbol: 'none',
        lineStyle: {
          width: region.code === 'NO' ? 3.5 : 2,
          type: region.code === 'NO' ? 'solid' : region.code === 'SE' ? 'dashed' : 'dotted',
        },
        emphasis: { focus: 'series', lineStyle: { width: region.code === 'NO' ? 4 : 3 } },
        markPoint: options.latestPeriod && latestValue !== null && latestValue !== undefined
          ? {
            symbol: 'circle',
            symbolSize: region.code === 'NO' ? 12 : 10,
            itemStyle: { color: colors.latest, borderColor: colors.surface, borderWidth: 1 },
            label: { show: false },
            data: [{ coord: [options.latestPeriod, latestValue] }],
          }
          : undefined,
        z: index === 0 ? 3 : 2,
      }
    }),
  }
}

type IndicatorChartProps = {
  descriptionId: string
  latestPeriod?: string
  reducedMotion: boolean
  series: IndicatorSeries
}

export default function IndicatorChart({ series, latestPeriod, reducedMotion, descriptionId }: IndicatorChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const chart = echarts.init(container, undefined, { renderer: 'canvas' })
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)')
    const renderChart = () => {
      const styles = getComputedStyle(container)
      const colors = {
        background: styles.getPropertyValue('--bakgrunn').trim(),
        surface: styles.getPropertyValue('--kort').trim(),
        text: styles.getPropertyValue('--tekst').trim(),
        muted: styles.getPropertyValue('--tekst-dempet').trim(),
        border: styles.getPropertyValue('--kant').trim(),
        latest: styles.getPropertyValue('--prikk').trim(),
      }
      chart.setOption(buildIndicatorChartOption(series, { latestPeriod, reducedMotion, colors }))
    }
    renderChart()
    colorScheme.addEventListener('change', renderChart)

    const observer = new ResizeObserver(() => chart.resize())
    observer.observe(container)
    return () => {
      colorScheme.removeEventListener('change', renderChart)
      observer.disconnect()
      chart.dispose()
    }
  }, [series, latestPeriod, reducedMotion])

  return <div ref={containerRef} className="chart" role="img" aria-describedby={descriptionId} aria-label={`Linjegraf for ${series.title}`} />
}
