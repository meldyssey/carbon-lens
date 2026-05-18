import { EmissionResult } from "@/types";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card";

export default function SummaryCards({
  results,
}: {
  results: EmissionResult[];
}) {
  console.log(results);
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
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <Card className="@container/card flex flex-col">
        <CardHeader className="h-15">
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
      <Card className="@container/card flex flex-col">
        <CardHeader className="h-15">
          <CardDescription>Scope 1 배출량</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {scope1.toFixed(1)}
            <span className="text-muted-foreground text-lg">kgCO₂e</span>
          </CardTitle>
        </CardHeader>
        <CardFooter className="flex-1">
          기업이 직접 통제하는 시설/차량 등에서 발생하는 온실가스 배출량
        </CardFooter>
      </Card>
      <Card className="@container/card flex flex-col">
        <CardHeader className="h-15">
          <CardDescription>Scope 2 배출량</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {scope2.toFixed(1)}
            <span className="text-muted-foreground text-lg">kgCO₂e</span>
          </CardTitle>
        </CardHeader>
        <CardFooter className="flex-1">
          기업이 외부에서 구매해 사용하는 전기/열/스팀으로 인해 발생하는
          온실가스 배출량
        </CardFooter>
      </Card>
      <Card className="@container/card flex flex-col">
        <CardHeader className="h-15">
          <CardDescription>Scope 3 배출량</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {scope3.toFixed(1)}
            <span className="text-muted-foreground text-lg">kgCO₂e</span>
          </CardTitle>
        </CardHeader>
        <CardFooter className="flex-1">
          Scope 1, 2 외에 발생하는 온실가스 배출량
        </CardFooter>
      </Card>
    </div>
  );
}
