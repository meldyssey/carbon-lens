import { EmissionResult } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../ui/chart";
import {
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
} from "recharts";

const scopeChartConfig = {
  scope1: { label: "Scope 1", color: "var(--chart-1)" },
  scope2: { label: "Scope 2", color: "var(--chart-2)" },
  scope3: { label: "Scope 3", color: "var(--chart-3)" },
} satisfies ChartConfig;

export default function SummaryCards({
  results,
}: {
  results: EmissionResult[];
  year: string;
}) {
  const total = results.reduce((sum, r) => sum + r.emissionKgCo2e, 0);

  const scope1 = results
    .filter((r) => r.factor.scope === 1)
    .reduce((sum, r) => sum + r.emissionKgCo2e, 0);
  const scope2 = results
    .filter((r) => r.factor.scope === 2)
    .reduce((sum, r) => sum + r.emissionKgCo2e, 0);
  const scope3 = results
    .filter((r) => r.factor.scope === 3)
    .reduce((sum, r) => sum + r.emissionKgCo2e, 0);

  const scopeData = [{ scope1, scope2, scope3 }];

  const types = [...new Set(results.map((r) => r.activity.type))];

  const typeChartConfig = Object.fromEntries(
    types.map((type, i) => [
      type,
      { label: type, color: `var(--chart-${i + 1})` },
    ]),
  ) satisfies ChartConfig;

  const typeData = types.map((type) => ({
    type,
    value: results
      .filter((r) => r.activity.type === type)
      .reduce((sum, r) => sum + r.emissionKgCo2e, 0),
  }));

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Card className="@container/card flex flex-col">
        <CardHeader className="h-30">
          <CardDescription>총 배출량</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {total.toFixed(1)}
            <span className="text-muted-foreground text-lg">kgCO₂e</span>
          </CardTitle>
        </CardHeader>
        <CardFooter className="flex-1">
          제품 전체 수명 주기 동안 발생하는 온실가스 배출 총량
        </CardFooter>
      </Card>

      {/* 카드 2: Scope별 Radial Chart */}
      <Card className="flex flex-col">
        <CardHeader>
          <CardDescription>Scope별 배출량</CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          <ChartContainer config={scopeChartConfig} className="h-20 w-full">
            <RadialBarChart
              data={scopeData}
              innerRadius={45}
              outerRadius={75}
              startAngle={180}
              endAngle={0}
              cy="100%"
            >
              <PolarAngleAxis
                type="number"
                domain={[0, Math.max(total, 1)]}
                tick={false}
              />
              <RadialBar
                dataKey="scope1"
                stackId="scope"
                fill="var(--chart-1)"
                cornerRadius={0}
              />
              <RadialBar
                dataKey="scope2"
                stackId="scope"
                fill="var(--chart-2)"
                cornerRadius={0}
              />
              <RadialBar
                dataKey="scope3"
                stackId="scope"
                fill="var(--chart-3)"
                cornerRadius={4}
              />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            </RadialBarChart>
          </ChartContainer>
          <div className="mt-2 space-y-1 text-sm">
            {[
              { label: "Scope 1", value: scope1, color: "var(--chart-1)" },
              { label: "Scope 2", value: scope2, color: "var(--chart-2)" },
              { label: "Scope 3", value: scope3, color: "var(--chart-3)" },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ background: color }}
                  />
                  <span className="text-muted-foreground">{label}</span>
                </div>
                <span className="font-medium tabular-nums">
                  {value.toFixed(1)} kgCO₂e
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 카드 3: 타입별 Horizontal Bar Chart */}
      <Card className="flex flex-col">
        <CardHeader>
          <CardDescription>활동 유형별 배출량</CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          <ChartContainer config={typeChartConfig} className="h-[180px] w-full">
            <BarChart
              data={typeData}
              layout="vertical"
              margin={{ left: 8, right: 24 }}
            >
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                tickMargin={4}
                fontSize={12}
              />
              <YAxis
                type="category"
                dataKey="type"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={12}
                width={40}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    nameKey="type"
                    formatter={(value) => (
                      <span className="tabular-nums">
                        {Number(value).toFixed(1)}
                        <span className="text-muted-foreground">kgCO₂e</span>
                      </span>
                    )}
                  />
                }
              />
              <Bar dataKey="value" radius={4}>
                {typeData.map((entry) => (
                  <Cell key={entry.type} fill={`var(--color-${entry.type})`} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
