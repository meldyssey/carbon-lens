import { EmissionResult } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../ui/chart";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

export function MonthEmissionChart({ results }: { results: EmissionResult[] }) {
  const chartData = Object.entries(
    results.reduce(
      (acc, r) => {
        const month = r.activity.date.slice(0, 7);
        acc[month] = (acc[month] ?? 0) + r.emissionKgCo2e;
        return acc;
      },
      {} as Record<string, number>,
    ),
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, value]) => ({ month, value }));
  console.log(chartData);

  const chartConfig = {
    emission: { label: "배출량(kgCO₂e)" },
  } satisfies ChartConfig;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>2025년 월별 배출량 추이</CardTitle>
        </div>
        <span className="text-muted-foreground text-sm">단위: kgCO₂e</span>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[500px] w-full">
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={0}
              tickFormatter={(value) => value.slice(0, 7)}
            />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent nameKey="emission" />}
            />
            <Line
              dataKey="value"
              type="natural"
              strokeWidth={2}
              activeDot={{
                r: 6,
              }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
