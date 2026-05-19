import { EmissionResult } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../ui/chart";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

export function MonthEmissionChart({
  results,
  year,
}: {
  results: EmissionResult[];
  year: string;
}) {
  const monthlyTotals = results.reduce(
    (acc, r) => {
      const month = r.activity.date.slice(0, 7);
      acc[month] = (acc[month] ?? 0) + r.emissionKgCo2e;
      return acc;
    },
    {} as Record<string, number>,
  );

  const chartData = Array.from({ length: 12 }, (_, i) => {
    const month = `${year}-${String(i + 1).padStart(2, "0")}`;
    return { month, value: monthlyTotals[month] ?? 0 };
  });

  const chartConfig = {
    emission: { label: "배출량(kgCO₂e)" },
  } satisfies ChartConfig;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>월별 배출량 추이</CardTitle>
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
              content={
                <ChartTooltipContent
                  nameKey="emission"
                  formatter={(value) => (
                    <span className="tabular-nums">
                      {Number(value).toFixed(1)}
                      <span className="text-muted-foreground">kgCO₂e</span>
                    </span>
                  )}
                />
              }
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
