import { useEffect, useRef } from 'react'
import * as echarts from 'echarts/core'
import { GridComponent, LegendComponent, MarkPointComponent, TooltipComponent } from 'echarts/components'
import { BarChart, LineChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsCoreOption } from 'echarts/core'
import type { IndicatorSeries } from '../contracts/indicator'
import { formatCompactValue, formatValue } from './formatValue'
import { lineStyles } from './lineStyles'

echarts.use([GridComponent, LegendComponent, MarkPointComponent, TooltipComponent, LineChart, BarChart, CanvasRenderer])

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

export const BAR_INDICATORS = new Set(['trend_bedrifter_og_naringer','trend_energi_og_kraft','trend_kultur_og_fritid','trend_ressursbruk_og_avfall'])
export function indicatorChartKind(series:IndicatorSeries) { return BAR_INDICATORS.has(series.indicator) && series.regions.length===1 ? 'bar' : 'line' }

type TooltipPoint = {
  axisValue: string
  marker: string
  seriesName: string
  value: number | null
}

type ChartOptions = {
  latestPeriod?: string
  selectedPeriod?: string
  reducedMotion?: boolean
  colors?: typeof lightColors
}

export function buildIndicatorChartOption(series: IndicatorSeries, options: ChartOptions = {}): EChartsCoreOption {
  const kind = indicatorChartKind(series)
  const colors = options.colors ?? lightColors
  const styles = lineStyles(series.regions.map((region) => region.code))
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
    // The key is drawn in HTML (ChartLegend).
    legend: { show: false, selectedMode: false },
    grid: { top: 16, right: 30, bottom: 34, left: 70 },
    xAxis: {
      type: 'category',
      boundaryGap: kind === 'bar',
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
      const style = styles.get(region.code)!
      const data = periods.map((period) => values.get(`${region.code}:${period}`) ?? null)
      const latestValue = options.latestPeriod ? values.get(`${region.code}:${options.latestPeriod}`) : null
      const selectedValue = options.selectedPeriod && options.selectedPeriod !== options.latestPeriod ? values.get(`${region.code}:${options.selectedPeriod}`) : null
      const selectedPoint = selectedValue != null ? [{ coord: [options.selectedPeriod,selectedValue], itemStyle:{color:colors.surface,borderColor:colors.text,borderWidth:2},symbolSize:12 }] : []
      return {
        name: region.name,
        type: kind,
        data,
        ...(kind==='bar'?{barMaxWidth:32}:{symbol:series.indicator==='trend_demokrati_og_deltakelse'?'circle':'none',symbolSize:6}),
        lineStyle: {
          width: style.width,
          type: style.dash === 'solid' ? 'solid' : region.code === 'SE' ? 'dashed' : region.code === 'DK' ? 'dotted' : [...style.dash],
          color: style.muted ? colors.muted : colors.text,
        },
        itemStyle: { color: style.muted ? colors.muted : colors.text },
        emphasis: { focus: 'series', lineStyle: { width: style.width + 0.5 } },
        markPoint: (options.latestPeriod && latestValue != null) || selectedPoint.length
          ? {
            symbol: 'circle',
            symbolSize: region.code === 'NO' ? 12 : 10,
            itemStyle: { color: colors.latest, borderColor: colors.surface, borderWidth: 1 },
            label: { show: false },
            data: [...(options.latestPeriod&&latestValue!=null?[{coord:[options.latestPeriod,latestValue]}]:[]),...selectedPoint],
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
  selectedPeriod?: string
  reducedMotion: boolean
  series: IndicatorSeries
}

export default function IndicatorChart({ series, latestPeriod, selectedPeriod, reducedMotion, descriptionId }: IndicatorChartProps) {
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
      chart.setOption(buildIndicatorChartOption(series, { latestPeriod, selectedPeriod, reducedMotion, colors }))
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
  }, [series, latestPeriod, selectedPeriod, reducedMotion])

  return <div ref={containerRef} className="chart" role="img" aria-describedby={descriptionId} aria-label={`${indicatorChartKind(series)==='bar'?'Søylediagram':'Linjegraf'} for ${series.title}`} />
}
