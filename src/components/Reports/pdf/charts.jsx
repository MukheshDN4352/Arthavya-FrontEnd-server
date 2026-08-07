import React from "react";
import { View, Text, Svg, Path, Rect, Line, Circle } from "@react-pdf/renderer";
import { formatCurrency } from "./formatters";

// Hand-rolled vector charts (donut / bar / line) using react-pdf's own Svg
// primitives — deliberately not a screenshot/canvas-to-image pipeline, so
// the PDF stays fully vector (crisp at any zoom, small file size). Only
// the four chart types allowed by spec: donut (pie), horizontal bar,
// vertical bar, line. No 3D, no radar, no decorative extras.
//
// The underlying math/shape never changes between reports — only the
// `theme` prop's chrome colors (axis lines, muted labels) and the chart's
// own data-series colors (already caller-supplied) differ.

const polarToCartesian = (cx, cy, r, angleDeg) => {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
};

const describeArc = (cx, cy, rOuter, rInner, startAngle, endAngle) => {
  const outerStart = polarToCartesian(cx, cy, rOuter, endAngle);
  const outerEnd = polarToCartesian(cx, cy, rOuter, startAngle);
  const innerStart = polarToCartesian(cx, cy, rInner, startAngle);
  const innerEnd = polarToCartesian(cx, cy, rInner, endAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${rOuter} ${rOuter} 0 ${largeArcFlag} 0 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerStart.x} ${innerStart.y}`,
    `A ${rInner} ${rInner} 0 ${largeArcFlag} 1 ${innerEnd.x} ${innerEnd.y}`,
    "Z",
  ].join(" ");
};

// data: [{ label, value, color? }] — rendered as a donut (not a full pie):
// easier to read at this size, and the hollow center carries the total
// without a separate stat tile fighting it for space. `centerLabel`
// defaults to the sum of `value`s, formatted as currency; pass `false` to
// omit the center label entirely (e.g. when the values aren't currency).
export const PieChartPdf = ({ theme, data, size = 132, legendLimit = 8, centerLabel }) => {
  const c = theme.colors;
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 2;
  const rInner = rOuter * 0.6;

  let cumulativeAngle = 0;
  const slices = data.map((d, i) => {
    const angle = total > 0 ? (d.value / total) * 359.99 : 0;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + angle;
    cumulativeAngle = endAngle;
    return {
      path: describeArc(cx, cy, rOuter, rInner, startAngle, endAngle),
      color: d.color || theme.chartPalette[i % theme.chartPalette.length],
    };
  });

  const centerText = centerLabel === false ? null : centerLabel || formatCurrency(total);

  return (
    <View style={{ flexDirection: "row", alignItems: "center" }} wrap={false}>
      <View style={{ width: size, height: size, position: "relative" }}>
        <Svg width={size} height={size}>
          {total <= 0 ? (
            <Circle cx={cx} cy={cy} r={rOuter} fill={c.border} />
          ) : (
            slices.map((s, i) => <Path key={i} d={s.path} fill={s.color} />)
          )}
        </Svg>
        {centerText && total > 0 && (
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 7, color: c.textMuted, marginBottom: 2 }}>Total</Text>
            <Text style={{ fontSize: 9, fontFamily: theme.fonts.heading, color: c.text }}>{centerText}</Text>
          </View>
        )}
      </View>
      <View style={{ marginLeft: 18, flexDirection: "column" }}>
        {data.slice(0, legendLimit).map((d, i) => (
          <View key={i} style={{ flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: 1.5,
                backgroundColor: d.color || theme.chartPalette[i % theme.chartPalette.length],
                marginRight: 6,
              }}
            />
            <Text style={{ fontSize: 8, color: c.text }}>{d.label}</Text>
            <Text style={{ fontSize: 8, color: c.textMuted, marginLeft: 5 }}>
              ({total > 0 ? Math.round((d.value / total) * 100) : 0}%)
            </Text>
          </View>
        ))}
        {data.length > legendLimit && (
          <Text style={{ fontSize: 7.5, color: c.textLight, marginTop: 2 }}>+{data.length - legendLimit} more</Text>
        )}
      </View>
    </View>
  );
};

// data: [{ label, value }] — rendered left to right in the order given.
// A light max-value scale label gives the bars a sense of magnitude
// without a full gridline system, which would be noise at this size.
export const VerticalBarChartPdf = ({ theme, data, width = 460, height = 120, color }) => {
  const c = theme.colors;
  const barColor = color || c.accent;
  if (!data.length) {
    return <Text style={{ fontSize: 8, color: c.textMuted }}>No data available.</Text>;
  }

  const max = Math.max(...data.map((d) => d.value), 1);
  const gap = width / data.length;
  const barWidth = Math.min(gap * 0.55, 26);

  return (
    <View wrap={false}>
      <Text style={{ fontSize: 7, color: c.textLight, marginBottom: 4 }}>Scale: up to {formatCurrency(max)}</Text>
      <Svg width={width} height={height + 4}>
        {data.map((d, i) => {
          const barHeight = (d.value / max) * height;
          const x = i * gap + (gap - barWidth) / 2;
          const y = height - barHeight;
          return <Rect key={i} x={x} y={y} width={barWidth} height={Math.max(barHeight, 0.5)} fill={barColor} rx={2} />;
        })}
        <Line x1={0} y1={height} x2={width} y2={height} stroke={c.border} strokeWidth={1} />
      </Svg>
    </View>
  );
};

// data: [{ label, value }] — expects data pre-sorted (usually descending)
export const HorizontalBarChartPdf = ({ theme, data, width = 460, barHeight = 14, rowGap = 8, color }) => {
  const c = theme.colors;
  const barColor = color || c.accent;
  if (!data.length) {
    return <Text style={{ fontSize: 8, color: c.textMuted }}>No data available.</Text>;
  }

  const max = Math.max(...data.map((d) => d.value), 1);
  const labelWidth = 130;
  const valueWidth = 55;
  const chartWidth = width - labelWidth - valueWidth;

  return (
    <View>
      {data.map((d, i) => (
        <View key={i} style={{ flexDirection: "row", alignItems: "center", marginBottom: rowGap }} wrap={false}>
          <Text style={{ width: labelWidth, fontSize: 8, color: c.text }}>{d.label}</Text>
          <Svg width={chartWidth} height={barHeight}>
            <Rect x={0} y={0} width={chartWidth} height={barHeight} fill={c.backgroundMuted} rx={2} />
            <Rect x={0} y={0} width={Math.max((d.value / max) * chartWidth, 1)} height={barHeight} fill={barColor} rx={2} />
          </Svg>
          <Text style={{ width: valueWidth, fontSize: 8, color: c.textMuted, textAlign: "right" }}>
            {formatCurrency(d.value)}
          </Text>
        </View>
      ))}
    </View>
  );
};

// data: [{ label, value }] — expects chronological order
export const LineChartPdf = ({ theme, data, width = 460, height = 110, color }) => {
  const c = theme.colors;
  const lineColor = color || c.accent;
  if (!data.length) {
    return <Text style={{ fontSize: 8, color: c.textMuted }}>No data available.</Text>;
  }

  const max = Math.max(...data.map((d) => d.value), 1);
  const stepX = data.length > 1 ? width / (data.length - 1) : 0;

  const points = data.map((d, i) => ({
    x: data.length > 1 ? i * stepX : width / 2,
    y: height - (d.value / max) * height,
  }));

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ");
  // A soft fill under the line reads more like a finished trend chart than
  // a bare stroke — closes the path down to the baseline and back.
  const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(2)} ${height} L ${points[0].x.toFixed(2)} ${height} Z`;

  return (
    <View wrap={false}>
      <Text style={{ fontSize: 7, color: c.textLight, marginBottom: 4 }}>Scale: up to {formatCurrency(max)}</Text>
      <Svg width={width} height={height + 6}>
        <Line x1={0} y1={height} x2={width} y2={height} stroke={c.border} strokeWidth={1} />
        <Path d={areaD} fill={lineColor} fillOpacity={0.08} />
        <Path d={pathD} stroke={lineColor} strokeWidth={1.5} fill="none" />
        {points.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={1.8} fill={lineColor} />
        ))}
      </Svg>
    </View>
  );
};
